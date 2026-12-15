import { assessmentClient, assessmentError, submitLabGrade } from '../../../../../portal/assessment-client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Eye,
  FileJson,
  FileText,
  HelpCircle,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { WeeklyLabAssessment } from '../../data/labAssessments';
import { runPythonCode } from '../../engines/pyodideEngine';
import { useProgress } from '../../store/progressStore';
import { PythonEditor } from './PythonEditor';

interface LabAssessmentCardProps {
  week: number;
}

interface GradedTestResult {
  id: string;
  label: string;
  weight: number;
  hidden: boolean;
  passed: boolean;
  error?: string;
}

interface GraderPayload {
  compileError?: string;
  tests: GradedTestResult[];
  earnedWeight: number;
  totalWeight: number;
  scorePct: number;
}

async function computeSha256Hex(message: string): Promise<string> {
  const bytes = new TextEncoder().encode(message);
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if subtle crypto is unavailable (non-HTTPS localhost)
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < bytes.length; i++) {
    h1 = Math.imul(h1 ^ bytes[i], 2654435761);
    h2 = Math.imul(h2 ^ bytes[i], 1597334677);
  }
  return (
    ((h1 >>> 0).toString(16).padStart(8, '0') +
      (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4)
  );
}

export const LabAssessmentCard: React.FC<LabAssessmentCardProps> = ({ week }) => (
  <ControlledLab key={week} week={week} />
);

function ControlledLab({ week }: LabAssessmentCardProps) {
  const [assessment, setAssessment] = useState<WeeklyLabAssessment | null>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError('');
    const unitId = 'week-' + String(week).padStart(2, '0');
    Promise.resolve().then(() => assessmentClient().assessmentMaterial('lab', unitId))
      .then((data) => {
        if (active) setAssessment((data as { assessment: WeeklyLabAssessment | null }).assessment);
      })
      .catch((exception) => {
        if (active) setError(assessmentError(exception));
      });
    return () => { active = false; };
  }, [week, attempt]);
  if (assessment === null) return null;
  if (assessment) return <LabForm week={week} assessment={assessment} />;
  return (
    <section className="rounded-xl border border-slate-300 p-5" aria-live="polite">
      <h3 className="font-bold">Graded lab</h3>
      <p>{error || 'Loading the lab…'}</p>
      {error && <button type="button" className="underline" onClick={() => setAttempt(attempt + 1)}>Retry</button>}
    </section>
  );
}

const LabForm: React.FC<LabAssessmentCardProps & { assessment: WeeklyLabAssessment }> = ({ week, assessment }) => {
  const { state, setStudentName, setMatricNumber, recordLabAssessment } = useProgress();

  const draftKey = `csc723_lab_draft_w${week}`;

  const [code, setCode] = useState<string>(() => {
    if (!assessment) return '';
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved !== null) return saved;
    } catch {
      // ignore storage errors
    }
    return assessment.starterCode;
  });

  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [running, setRunning] = useState(false);
  const [graderResult, setGraderResult] = useState<GraderPayload | null>(null);
  const [runtimeStderr, setRuntimeStderr] = useState<string | null>(null);
  const [receiptHash, setReceiptHash] = useState<string | null>(null);
  const [gradedAtIso, setGradedAtIso] = useState<string | null>(null);
  const [lastMode, setLastMode] = useState<'independent' | 'guided'>('independent');

  useEffect(() => {
    if (!assessment) return;
    let initial = assessment.starterCode;
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved !== null) initial = saved;
    } catch {
      // ignore
    }
    setCode(initial);
    setHintLevel(0);
    setSolutionRevealed(false);
    setGraderResult(null);
    setRuntimeStderr(null);
    setReceiptHash(null);
    setGradedAtIso(null);
  }, [week, assessment, draftKey]);

  const handleCodeChange = (val: string) => {
    setCode(val);
    try {
      localStorage.setItem(draftKey, val);
    } catch {
      // ignore quota errors
    }
  };

  const wp = state.weeks[week];
  const bestScore = wp?.labAssessmentBestScore ?? null;
  const bestMode = wp?.labAssessmentMode ?? null;

  const totalWeight = useMemo(
    () => (assessment ? assessment.testCases.reduce((s, t) => s + t.weight, 0) : 100),
    [assessment]
  );

  if (!assessment) return null;

  const handleReset = () => {
    handleCodeChange(assessment.starterCode);
    setGraderResult(null);
    setRuntimeStderr(null);
    setReceiptHash(null);
    setGradedAtIso(null);
  };

  const handleLoadSolution = () => {
    setSolutionRevealed(true);
    handleCodeChange(assessment.referenceSolution);
  };

  const [submissionError, setSubmissionError] = useState('');

  const handleGrade = async () => {
    setSubmissionError('');
    setRunning(true);
    setRuntimeStderr(null);
    setGraderResult(null);
    setReceiptHash(null);

    const payloadSpec = JSON.stringify({
      userCode: code,
      tests: assessment.testCases.map((t) => ({
        id: t.id,
        label: t.label,
        weight: t.weight,
        hidden: Boolean(t.hidden),
        assertionCode: t.assertionCode,
      })),
    });

    const harness = `
import json, traceback

_spec = json.loads(${JSON.stringify(payloadSpec)})
_user_code = _spec["userCode"]
_tests = _spec["tests"]
_ns = {}
_out = {"tests": [], "earnedWeight": 0, "totalWeight": sum(t["weight"] for t in _tests), "scorePct": 0}

try:
    exec(compile(_user_code, "<student_submission>", "exec"), _ns)
except Exception as _exc:
    _out["compileError"] = f"{type(_exc).__name__}: {_exc}"
    for _t in _tests:
        _out["tests"].append({
            "id": _t["id"],
            "label": _t["label"],
            "weight": _t["weight"],
            "hidden": _t["hidden"],
            "passed": False,
            "error": "Skipped due to syntax or runtime error in submission."
        })
else:
    for _t in _tests:
        try:
            exec(compile(_t["assertionCode"], f"<test_{_t['id']}>", "exec"), _ns)
            _out["tests"].append({
                "id": _t["id"],
                "label": _t["label"],
                "weight": _t["weight"],
                "hidden": _t["hidden"],
                "passed": True
            })
            _out["earnedWeight"] += _t["weight"]
        except Exception as _exc:
            _err_msg = (
                f"Hidden test failed ({type(_exc).__name__})"
                if _t["hidden"]
                else f"{type(_exc).__name__}: {_exc}"
            )
            _out["tests"].append({
                "id": _t["id"],
                "label": _t["label"],
                "weight": _t["weight"],
                "hidden": _t["hidden"],
                "passed": False,
                "error": _err_msg
            })

_tw = _out["totalWeight"]
_out["scorePct"] = round((_out["earnedWeight"] / _tw) * 100) if _tw > 0 else 0
print("__LAB_GRADER_JSON__:" + json.dumps(_out))
`;

    try {
      const res = await runPythonCode(harness);
      const marker = '__LAB_GRADER_JSON__:';
      const markerLine = res.stdout
        .split('\n')
        .reverse()
        .find((line) => line.startsWith(marker));

      if (!markerLine) {
        setRuntimeStderr(
          res.stderr || 'Auto-grader did not receive structured output from Pyodide.'
        );
        return;
      }

      const parsed = JSON.parse(markerLine.slice(marker.length)) as GraderPayload;
      const attemptMode: 'independent' | 'guided' = solutionRevealed
        ? 'guided'
        : 'independent';
      const timestamp = new Date().toISOString();

      const canonicalReceipt = JSON.stringify({
        course: 'CSC 723: Data Structures & Algorithms Using Python',
        week,
        title: assessment.title,
        studentName: state.studentName.trim() || 'Student',
        matricNumber: state.matricNumber.trim() || 'N/A',
        timestampUtc: timestamp,
        attemptMode,
        scorePct: parsed.scorePct,
        earnedWeight: parsed.earnedWeight,
        totalWeight: parsed.totalWeight,
        tests: parsed.tests.map((t) => ({ id: t.id, passed: t.passed, weight: t.weight })),
        submittedCode: code,
      });

      const digest = await computeSha256Hex(canonicalReceipt);

      const grade = await submitLabGrade({
        courseId: 'csc723',
        unitId: `week-${String(week).padStart(2, '0')}`,
        studentName: state.studentName.trim() || 'Student',
        matricNumber: state.matricNumber.trim() || 'N/A',
        scorePct: parsed.scorePct,
        attemptMode,
        sha256: digest,
      });
      setGraderResult(parsed);
      setLastMode(attemptMode);
      setGradedAtIso(timestamp);
      setReceiptHash(digest);
      if (!grade.preview) recordLabAssessment(week, parsed.scorePct, attemptMode);
    } catch (err) {
      setSubmissionError(err instanceof Error ? err.message : String(err));
      setRuntimeStderr(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportReceiptMd = () => {
    if (!graderResult || !receiptHash || !gradedAtIso) return;
    const rows = graderResult.tests
      .map(
        (t) =>
          `| ${t.id} | ${t.label}${t.hidden ? ' (Hidden)' : ''} | ${t.weight}% | ${
            t.passed ? 'PASS' : 'FAIL'
          } |`
      )
      .join('\n');

    const md = `# CSC 723 Practical Lab Assessment Receipt

- **Course:** CSC 723 — Data Structures & Algorithms Using Python
- **Assessment:** Week ${String(week).padStart(2, '0')} — ${assessment.title}
- **Student Name:** ${state.studentName.trim() || 'Student'}
- **Student / Matric ID:** ${state.matricNumber.trim() || 'N/A'}
- **Timestamp (UTC):** ${gradedAtIso}
- **Attempt Mode:** ${lastMode === 'independent' ? 'Independent' : 'Guided (Reference Viewed)'}
- **Auto-Graded Score:** **${graderResult.scorePct}%** (${graderResult.earnedWeight}/${graderResult.totalWeight} weight)
- **SHA-256 Verification Digest:** \`${receiptHash}\`

## Automated Unit Test Breakdown

| Test ID | Criterion | Weight | Result |
| :--- | :--- | :---: | :---: |
${rows}

## Submitted Python 3 Code

\`\`\`python
${code.trimEnd()}
\`\`\`
`;

    downloadFile(
      md,
      `csc723-week${String(week).padStart(2, '0')}-lab-receipt.md`,
      'text/markdown;charset=utf-8'
    );
  };

  const handleExportReceiptJson = () => {
    if (!graderResult || !receiptHash || !gradedAtIso) return;
    const bundle = {
      course: 'CSC 723: Data Structures & Algorithms Using Python',
      week,
      title: assessment.title,
      studentName: state.studentName.trim() || 'Student',
      matricNumber: state.matricNumber.trim() || 'N/A',
      timestampUtc: gradedAtIso,
      attemptMode: lastMode,
      scorePct: graderResult.scorePct,
      earnedWeight: graderResult.earnedWeight,
      totalWeight: graderResult.totalWeight,
      tests: graderResult.tests.map((t) => ({
        id: t.id,
        label: t.label,
        hidden: t.hidden,
        weight: t.weight,
        passed: t.passed,
      })),
      submittedCode: code,
      sha256: receiptHash,
    };

    downloadFile(
      JSON.stringify(bundle, null, 2),
      `csc723-week${String(week).padStart(2, '0')}-lab-receipt.json`,
      'application/json;charset=utf-8'
    );
  };

  return (
    <section
      aria-label={`Week ${week} Graded Practical Lab Assessment`}
      className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-900/70 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-4"
    >
      {submissionError && <p role="alert" className="mb-3 font-medium">{submissionError}</p>}
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Award className="w-3.5 h-3.5" />
              Graded Practical Assessment
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {assessment.testCases.length} Automated Tests ({totalWeight}% Weight)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              SHA-256 Receipt
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {assessment.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {assessment.prompt}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          {bestScore !== null ? (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-right">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-300">
                Best Recorded Score
              </p>
              <p className="text-lg font-black text-emerald-800 dark:text-emerald-200">
                {bestScore}%
                {bestMode && (
                  <span className="ml-1.5 text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300">
                    {bestMode === 'independent' ? 'Independent' : 'Guided'}
                  </span>
                )}
              </p>
            </div>
          ) : (
            <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              Not yet graded
            </span>
          )}
        </div>
      </div>

      {/* Student identity bar for signed receipt */}
      <div className="grid sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 text-xs">
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            Student Name (for Submission Receipt)
          </span>
          <input
            type="text"
            value={state.studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Enter full name"
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-medium"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            Student / Matriculation ID
          </span>
          <input
            type="text"
            value={state.matricNumber}
            onChange={(e) => setMatricNumber(e.target.value)}
            placeholder="e.g., CS-PGD-001"
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-medium font-mono"
          />
        </label>
      </div>

      {/* Code Editor */}
      <PythonEditor
        value={code}
        onChange={handleCodeChange}
        defaultValue={assessment.starterCode}
        title={`week${String(week).padStart(2, '0')}_assessment.py`}
        height="280px"
        actions={
          <button
            type="button"
            onClick={handleGrade}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold transition-colors cursor-pointer"
          >
            {running ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Grading...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Submit &amp; Grade</span>
              </>
            )}
          </button>
        }
      />

      {/* Action & Progressive Hints Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleGrade}
            disabled={running}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            {running ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {running ? 'Running Pyodide Unit Tests...' : 'Submit & Grade Lab'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Starter
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hintLevel < 2 && (
            <button
              type="button"
              onClick={() => setHintLevel((prev) => (prev === 0 ? 1 : 2))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {hintLevel === 0 ? 'Show Hint 1' : 'Show Hint 2'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setSolutionRevealed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            {solutionRevealed ? 'Hide Reference Solution' : 'Show Reference Solution'}
          </button>
        </div>
      </div>

      {/* Progressive Hints Drawer */}
      {hintLevel > 0 && (
        <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 p-4 space-y-2 text-xs sm:text-sm">
          <p className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4" />
            Progressive Hints
          </p>
          <p className="text-amber-900/90 dark:text-amber-100/90">
            <span className="font-semibold">Hint 1:</span> {assessment.hints[0]}
          </p>
          {hintLevel >= 2 && (
            <p className="text-amber-900/90 dark:text-amber-100/90 pt-1 border-t border-amber-200/70 dark:border-amber-800/60">
              <span className="font-semibold">Hint 2:</span> {assessment.hints[1]}
            </p>
          )}
        </div>
      )}

      {/* Reference Solution Drawer */}
      {solutionRevealed && (
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Reference Solution (Viewing marks this attempt as <span className="text-amber-600 dark:text-amber-400">Guided</span> on the receipt)
            </p>
            <button
              type="button"
              onClick={handleLoadSolution}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              Load into Editor
            </button>
          </div>
          <pre className="text-xs font-mono bg-slate-950 text-emerald-200 p-3 rounded-lg overflow-x-auto leading-relaxed">
            {assessment.referenceSolution}
          </pre>
        </div>
      )}

      {/* Runtime Error */}
      {runtimeStderr && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 text-xs text-rose-800 dark:text-rose-200 font-mono whitespace-pre-wrap">
          {runtimeStderr}
        </div>
      )}

      {/* Grading Results & SHA-256 Receipt Export */}
      {graderResult && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Auto-Grader Score ({lastMode === 'independent' ? 'Independent Attempt' : 'Guided Attempt'})
              </p>
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {graderResult.scorePct}%{' '}
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  ({graderResult.earnedWeight}/{graderResult.totalWeight} pts)
                </span>
              </p>
            </div>

            {receiptHash && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportReceiptMd}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Export Receipt (.md)
                </button>
                <button
                  type="button"
                  onClick={handleExportReceiptJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  Export Receipt (.json)
                </button>
              </div>
            )}
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                graderResult.scorePct >= 70
                  ? 'bg-emerald-500'
                  : graderResult.scorePct >= 40
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${graderResult.scorePct}%` }}
            />
          </div>

          {graderResult.compileError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-mono text-rose-800 dark:text-rose-200">
              <strong>Syntax / Runtime Error:</strong> {graderResult.compileError}
            </div>
          )}

          <ul className="space-y-2">
            {graderResult.tests.map((t) => (
              <li
                key={t.id}
                className={`p-3 rounded-xl border text-xs flex flex-col gap-1 ${
                  t.passed
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/70'
                    : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    {t.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                    <span>{t.label}</span>
                    {t.hidden && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                        <Lock className="w-2.5 h-2.5" />
                        Hidden
                      </span>
                    )}
                  </span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0">
                    {t.passed ? `+${t.weight}%` : `0/${t.weight}%`}
                  </span>
                </div>
                {!t.passed && t.error && (
                  <p className="font-mono text-[11px] text-rose-700 dark:text-rose-300 pl-5">
                    {t.error}
                  </p>
                )}
              </li>
            ))}
          </ul>

          {receiptHash && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono truncate">
                <Download className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                SHA-256: <strong className="text-slate-700 dark:text-slate-200">{receiptHash.slice(0, 24)}…</strong>
              </span>
              <span>Upload the downloaded receipt to Moodle / Google Classroom / Email.</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
