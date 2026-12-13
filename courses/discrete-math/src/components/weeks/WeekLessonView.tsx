import React, { useMemo, useState } from 'react';
import { Award, BookOpen, ChevronDown, ClipboardCheck, Mic, ShieldAlert, Terminal } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { WEEKS_1_TO_7 } from '../../data/weeks1to7';
import { WEEKS_8_TO_14 } from '../../data/weeks8to14';
import { getLessonNoteParagraphs } from '../../data/lessonNotes';
import { useProgress } from '../../store/progressStore';
import { CourseView } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { AnimatedStepWalkthrough } from '../common/AnimatedStepWalkthrough';
import { ConceptDiagram } from '../common/ConceptDiagram';
import { CONCEPT_DIAGRAMS } from '../../data/conceptDiagrams';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';

interface WeekLessonViewProps {
  week: number;
  onSelectView: (view: CourseView) => void;
}

const ALL_WEEKS = { ...WEEKS_1_TO_7, ...WEEKS_8_TO_14 };

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

const InteractiveDMWidget: React.FC<{ week: number }> = ({ week }) => {
  const [decVal, setDecVal] = useState(42);
  const [binomP, setBinomP] = useState(0.5);

  const binomData = useMemo(() => {
    const n = 10;
    return Array.from({ length: n + 1 }, (_, k) => ({
      k: String(k),
      prob: Number((comb(n, k) * Math.pow(binomP, k) * Math.pow(1 - binomP, n - k)).toFixed(4)),
    }));
  }, [binomP]);

  if (week === 1) {
    const safe = Math.max(0, Math.min(1023, Number.isFinite(decVal) ? Math.floor(decVal) : 0));
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Interactive Base Converter (Decimal ↔ Binary / Octal / Hex)
            </h4>
            <p className="text-xs text-slate-500">
              Slide or type any integer from 0 to 1023 to inspect its positional representations live.
            </p>
          </div>
          <label className="text-xs font-bold text-sky-700 dark:text-sky-400 flex items-center gap-2">
            Decimal: {safe}
            <input
              type="range"
              min="0"
              max="255"
              value={Math.min(255, safe)}
              onChange={(e) => setDecVal(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
            <span className="text-[10px] uppercase text-slate-400 block">Binary (Base 2)</span>
            <strong className="text-sm text-sky-700 dark:text-sky-400">{safe.toString(2)}₂</strong>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
            <span className="text-[10px] uppercase text-slate-400 block">Octal (Base 8)</span>
            <strong className="text-sm text-emerald-700 dark:text-emerald-400">{safe.toString(8)}₈</strong>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
            <span className="text-[10px] uppercase text-slate-400 block">Hexadecimal (Base 16)</span>
            <strong className="text-sm text-purple-700 dark:text-purple-400">
              0x{safe.toString(16).toUpperCase()}
            </strong>
          </div>
        </div>
      </div>
    );
  }

  if (week === 13) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Interactive Binomial(n = 10, p) Distribution Explorer
            </h4>
            <p className="text-xs text-slate-500">
              Slide success probability p to see E[X] = {(10 * binomP).toFixed(1)} and Var(X) ={' '}
              {(10 * binomP * (1 - binomP)).toFixed(2)} shift live.
            </p>
          </div>
          <label className="text-xs font-bold text-sky-700 dark:text-sky-400 flex items-center gap-2">
            p = {binomP.toFixed(2)}
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={binomP}
              onChange={(e) => setBinomP(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={binomData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="k" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="prob" name="P(X = k)" fill="#0284c7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return null;
};

export const WeekLessonView: React.FC<WeekLessonViewProps> = ({ week, onSelectView }) => {
  const { state, updateLabChecks, recordWeekQuiz } = useProgress();
  const syllabus = SYLLABUS_WEEKS.find((w) => w.week === week) ?? SYLLABUS_WEEKS[0];
  const content = ALL_WEEKS[week] ?? ALL_WEEKS[1];

  const [lastRun, setLastRun] = useState<{ code: string; stdout: string }>({
    code: content.starterCode,
    stdout: '',
  });

  const wp = state.weeks[week];
  const passedIds = wp?.labChecksPassed ?? [];

  const handleLabRun = (code: string, stdout: string) => {
    setLastRun({ code, stdout });
    const newlyPassed = content.labChecks
      .filter((chk) => chk.verify(code, stdout))
      .map((chk) => chk.id);
    updateLabChecks(week, newlyPassed, content.labChecks.length);
  };

  return (
    <LessonLayout
      week={syllabus}
      onNavigateWeek={(nextWeek) => onSelectView({ type: 'week', week: nextWeek })}
      concepts={
        <div className="space-y-5">
          <div className="rounded-xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/70 dark:bg-sky-950/30 p-4 text-sm text-slate-800 dark:text-slate-200">
            <strong className="text-sky-800 dark:text-sky-300">Week {week} Overview:</strong>{' '}
            {content.summary}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.concepts.map((card, idx) => {
              const noteParagraphs = getLessonNoteParagraphs(week, idx);
              return (
              <article
                key={card.heading}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {card.heading}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.body}
                  </p>
                  <ConceptDiagram diagram={CONCEPT_DIAGRAMS[content.week][idx]} />
                  {card.bullets && (
                    <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                      {card.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="space-y-2.5">
                  {noteParagraphs.length > 0 && (
                    <details className="group rounded-xl border border-sky-200/80 dark:border-sky-900/70 bg-sky-50/40 dark:bg-sky-950/20 overflow-hidden">
                      <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer select-none hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-300">
                          <Mic className="w-3.5 h-3.5 shrink-0" />
                          <span>Lecturer Lesson Notes</span>
                          <span className="font-normal text-[11px] text-sky-700/80 dark:text-sky-400/80">
                            (Spoken Lecture Explanation)
                          </span>
                        </span>
                        <ChevronDown className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                      </summary>
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-sky-100 dark:border-sky-900/50 space-y-2.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                        {noteParagraphs.map((para, pIdx) => (
                          <p key={pIdx}>{para}</p>
                        ))}
                      </div>
                    </details>
                  )}
                  {card.callout && (
                    <div className="rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 p-3 text-xs text-sky-900 dark:text-sky-200">
                      <strong>Key Insight:</strong> {card.callout}
                    </div>
                  )}
                </div>
              </article>
              );
            })}
          </div>

          {week === 7 && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                <strong>Week 7 Milestone:</strong> Test Weeks 1–7 in the Mid-Semester Proof &amp;
                Foundations Exam (10% weight).
              </div>
              <button
                type="button"
                onClick={() => onSelectView({ type: 'mid-semester' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Open Mid-Semester Exam
              </button>
            </div>
          )}

          {week === 14 && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                <strong>Week 14 Capstone Milestones:</strong> Complete your Integrated Modelling
                Project Studio (10%) and 70% Final Mock Exam.
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSelectView({ type: 'project' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  Project Studio
                </button>
                <button
                  type="button"
                  onClick={() => onSelectView({ type: 'final-exam' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  Final Mock Exam
                </button>
              </div>
            </div>
          )}
        </div>
      }
      visualizer={
        <div className="space-y-5">
          <AnimatedStepWalkthrough
            title={content.animationTitle}
            subtitle={content.animationSubtitle}
            steps={content.animationSteps}
            accentColor="#0284c7"
          />
          <InteractiveDMWidget week={week} />
        </div>
      }
      lab={
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-sky-600" />
              {syllabus.labTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">{content.labPrompt}</p>
            <p className="text-[11px] text-sky-800 dark:text-sky-300 flex items-center gap-1.5 pt-1">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <strong>Proof vs. Testing Note:</strong> {content.proofNote}
            </p>
          </div>

          <PythonLabRunner
            key={`dm-lab-w${week}`}
            title={syllabus.labTitle}
            subtitle="Pure Python 3 stdlib · Executes live in your browser via Pyodide WebAssembly"
            filename={`week${String(week).padStart(2, '0')}_discrete_math.py`}
            starterCode={content.starterCode}
            onRunResult={(res) => handleLabRun(res.code, res.stdout)}
          />

          <LabVerifier
            checks={content.labChecks}
            passedIds={passedIds}
            lastCode={lastRun.code}
            lastOutput={lastRun.stdout}
          />
        </div>
      }
      quiz={
        <QuizEngine
          key={`dm-quiz-w${week}`}
          title={`Week ${week} Knowledge Check`}
          questions={content.quizzes}
          bestScore={wp?.quizBestScore ?? 0}
          onComplete={(pct) => recordWeekQuiz(week, pct)}
        />
      }
    />
  );
};
