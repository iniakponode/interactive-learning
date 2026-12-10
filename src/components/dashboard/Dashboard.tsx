import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  FlaskConical,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { COURSE_INFO, SYLLABUS_WEEKS } from '../../data/syllabus';
import { CourseView } from '../../types/course';
import { useProgress } from '../../store/progressStore';

interface DashboardProps {
  onSelectView: (view: CourseView) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectView }) => {
  const {
    state,
    grades,
    setStudentName,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  } = useProgress();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const handleExport = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `csc817-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportTranscript = () => {
    const rows = SYLLABUS_WEEKS.map((w) => {
      const wp = state.weeks[w.week];
      const labAssScore =
        wp?.labAssessmentBestScore !== undefined && wp?.labAssessmentBestScore !== null
          ? `${wp.labAssessmentBestScore}% (${wp.labAssessmentMode === 'guided' ? 'Guided' : 'Independent'})`
          : 'Not attempted';
      const demoChecks = `${wp?.labChecksPassed.length ?? 0}/${wp?.labChecksTotal ?? 3}`;
      const quiz = `${wp?.quizBestScore ?? 0}%`;
      return `| Week ${String(w.week).padStart(2, '0')} | ${w.shortTitle} | ${labAssScore} | ${demoChecks} | ${quiz} |`;
    }).join('\n');

    const md = `# CSC 817 / CSC 815 — Course Assessment Transcript

- **Course:** ${COURSE_INFO.code} / ${COURSE_INFO.bridgeCode} — ${COURSE_INFO.title}
- **Student Name:** ${state.studentName.trim() || 'Student'}
- **Student / Matric ID:** ${(state.matricNumber || '').trim() || 'N/A'}
- **Generated (UTC):** ${new Date().toISOString()}

## Weighted Gradebook Summary

| Component | Weight | Score |
| :--- | :---: | :---: |
| Weekly Practical Labs & Quizzes | 20% | ${grades.labsScore} / 20 |
| Mid-Course Assessment | 10% | ${grades.midCourseScore} / 10 |
| Capstone Project & Report | 20% | ${grades.capstoneScore} / 20 |
| Final Exam Readiness | 50% | ${grades.finalExamScore} / 50 |
| **Total Weighted Score** | **100%** | **${grades.totalScore} / 100 (${grades.letterGrade})** |

## Weekly Practical Lab & Quiz Breakdown

| Week | Topic | Graded Lab Assessment | Demo Checks | Weekly Quiz |
| :--- | :--- | :---: | :---: | :---: |
${rows}
`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `csc817-transcript-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importProgressJson(String(reader.result || ''));
      setImportMsg(
        res.ok
          ? 'Progress restored successfully!'
          : res.error || 'Import failed.'
      );
      setTimeout(() => setImportMsg(null), 3500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const gradeCards = [
    {
      label: 'Weekly Practical Labs',
      weight: '20%',
      score: grades.labsScore,
      max: 20,
      color: 'bg-indigo-600',
      note: 'Automated lab checks & weekly quizzes (Weeks 1–13)',
      action: () =>
        onSelectView({ type: 'week', weekNumber: state.lastVisitedWeek || 1 }),
    },
    {
      label: 'Mid-Course Assessment',
      weight: '10%',
      score: grades.midCourseScore,
      max: 10,
      color: 'bg-amber-500',
      note:
        state.midCourseBestScore !== null
          ? `Best attempt: ${state.midCourseBestScore}% (${state.midCourseAttempts} tries)`
          : 'Covers Weeks 1–7 concepts & practical debugging',
      action: () => onSelectView({ type: 'midcourse' }),
    },
    {
      label: 'Capstone Project & Report',
      weight: '20%',
      score: grades.capstoneScore,
      max: 20,
      color: 'bg-emerald-500',
      note: `${state.capstone.completedCriteria.length} / 8 syllabus rubric milestones ready`,
      action: () => onSelectView({ type: 'capstone' }),
    },
    {
      label: 'Final Exam Readiness',
      weight: '50%',
      score: grades.finalExamScore,
      max: 50,
      color: 'bg-violet-600',
      note:
        state.finalExamBestScore !== null
          ? `Best mock exam: ${state.finalExamBestScore}%`
          : 'Comprehensive 14-week mock examination',
      action: () => onSelectView({ type: 'final-exam' }),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-xs">
              <span>{COURSE_INFO.code} / {COURSE_INFO.bridgeCode}</span>
              <span>•</span>
              <span>{COURSE_INFO.level}</span>
              <span>•</span>
              <span>{COURSE_INFO.credits} Credits</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {COURSE_INFO.title} — Interactive Lab
            </h1>
            <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
              Learn every topic from packet switching to HTTP/3, live Python servers, real SQLite queries, and OWASP security—explained in simple, clear English with interactive animations and browser-native code sandboxes.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  onSelectView({
                    type: 'week',
                    weekNumber: state.lastVisitedWeek || 1,
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                Continue Week {state.lastVisitedWeek || 1}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectView({ type: 'midcourse' })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Mid-Course Exam
              </button>
            </div>
          </div>

          {/* Total Score Gauge Card */}
          <div className="rounded-2xl bg-white/10 border border-white/15 p-5 min-w-[220px] backdrop-blur-xs text-center">
            <p className="text-xs uppercase tracking-wider text-indigo-200 font-semibold">
              Weighted Course Score
            </p>
            <p className="text-4xl font-black mt-1">
              {grades.totalScore}
              <span className="text-lg font-semibold text-indigo-200">/100</span>
            </p>
            <p className="text-xs font-semibold mt-1 inline-block px-2.5 py-0.5 rounded-full bg-white/20">
              {grades.letterGrade}
            </p>
            <p className="text-xs text-indigo-100 mt-3">
              {grades.completedWeeks} of 14 weeks mastered • {grades.overallCompletionPct}% overall
            </p>
          </div>
        </div>
      </section>

      {/* Syllabus Assessment Breakdown (20 / 10 / 20 / 50) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Syllabus Assessment & Gradebook
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Tracks your progress using the exact CSC 817 / CSC 815 weighting (20% Labs, 10% Mid-Course, 20% Capstone, 50% Final Exam).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={state.studentName}
              onChange={(e) => setStudentName(e.target.value)}
              aria-label="Student name"
              placeholder="Your name"
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 w-36"
            />
            <button
              type="button"
              onClick={handleExportTranscript}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Export Transcript (.md)
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all saved course progress on this browser?')) {
                  resetProgress();
                }
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {importMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200">
            {importMsg}
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {gradeCards.map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={card.action}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-indigo-500 transition-all shadow-xs cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    Weight: {card.weight}
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {card.score} / {card.max}
                  </span>
                </div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">
                  {card.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {card.note}
                </p>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-3">
                <div
                  className={`h-full ${card.color} transition-all duration-300`}
                  style={{ width: `${(card.score / card.max) * 100}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 14-Week Interactive Curriculum Grid */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          14-Week Curriculum Roadmap
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SYLLABUS_WEEKS.map((w) => {
            const wp = state.weeks[w.week];
            const isWeek14 = w.week === 14;
            const labPassed = isWeek14
              ? state.capstone.completedCriteria.length
              : wp?.labChecksPassed.length ?? 0;
            const labTotal = isWeek14 ? 8 : wp?.labChecksTotal ?? 3;
            const labAssessBest = wp?.labAssessmentBestScore ?? null;
            const quizBest = isWeek14
              ? state.finalExamBestScore ?? 0
              : wp?.quizBestScore ?? 0;
            const isComplete =
              (labPassed >= labTotal || (labAssessBest !== null && labAssessBest >= 70)) &&
              quizBest >= 70;

            return (
              <button
                key={w.week}
                type="button"
                onClick={() => onSelectView({ type: 'week', weekNumber: w.week })}
                className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-indigo-500 transition-all shadow-xs flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      Week {String(w.week).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {w.sandboxEngine}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {w.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2">
                    {w.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <FlaskConical className="w-3.5 h-3.5" />
                    {labAssessBest !== null ? `Graded Lab ${labAssessBest}%` : `Lab ${labPassed}/${labTotal}`}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    Quiz {quizBest}%
                  </span>
                  {isComplete ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Done
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold">
                      Open
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
