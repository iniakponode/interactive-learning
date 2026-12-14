import React, { useMemo, useState } from 'react';
import { Award, BookOpen, ChevronDown, ClipboardCheck, Mic, Sparkles, Terminal } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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

/** Interactive parameter chart companion for quantitative ML weeks (GD, Sigmoid, Bias-Variance) */
const InteractiveMLChart: React.FC<{ week: number }> = ({ week }) => {
  const [lr, setLr] = useState(0.2);
  const [temp, setTemp] = useState(1.0);

  const gdData = useMemo(() => {
    let theta = -2.0;
    const pts = [];
    for (let step = 0; step <= 12; step++) {
      const loss = Number(((theta - 3.0) ** 2 + 2.0).toFixed(3));
      pts.push({ step, theta: Number(theta.toFixed(2)), loss: Math.min(loss, 40) });
      theta = theta - lr * 2 * (theta - 3.0);
    }
    return pts;
  }, [lr]);

  const sigmoidData = useMemo(() => {
    const pts = [];
    for (let z = -6; z <= 6; z += 1) {
      const prob = 1 / (1 + Math.exp(-(z * temp)));
      pts.push({ z, prob: Number(prob.toFixed(3)) });
    }
    return pts;
  }, [temp]);

  const bvData = useMemo(
    () => [
      { complexity: 'Deg 1', trainErr: 0.42, valErr: 0.45 },
      { complexity: 'Deg 2', trainErr: 0.18, valErr: 0.21 },
      { complexity: 'Deg 3', trainErr: 0.11, valErr: 0.14 },
      { complexity: 'Deg 5', trainErr: 0.06, valErr: 0.22 },
      { complexity: 'Deg 8', trainErr: 0.02, valErr: 0.44 },
      { complexity: 'Deg 12', trainErr: 0.005, valErr: 0.78 },
    ],
    [],
  );

  if (week === 2) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Interactive Learning Rate (α) Explorer
            </h4>
            <p className="text-xs text-slate-500">
              Slide α to see slow convergence (0.05), clean convergence (0.20), vs. oscillation/divergence (0.95+).
            </p>
          </div>
          <label className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
            α = {lr.toFixed(2)}
            <input
              type="range"
              min="0.05"
              max="1.05"
              step="0.05"
              value={lr}
              onChange={(e) => setLr(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={gdData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="step" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="loss" name="Loss J(θ)" stroke="#d97706" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (week === 5) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Interactive Sigmoid Steepness σ(w·z) Explorer
            </h4>
            <p className="text-xs text-slate-500">
              Adjust weight magnitude w to see how larger weights sharpen the probability transition around z = 0.
            </p>
          </div>
          <label className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
            w = {temp.toFixed(1)}
            <input
              type="range"
              min="0.3"
              max="3.0"
              step="0.1"
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sigmoidData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="z" />
              <YAxis domain={[0, 1]} />
              <Tooltip />
              <Line type="monotone" dataKey="prob" name="σ(w·z)" stroke="#4f46e5" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (week === 11 || week === 4) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Bias-Variance U-Curve: Training Error vs. Validation Error
          </h4>
          <p className="text-xs text-slate-500">
            Notice training error keeps falling as polynomial degree increases, while validation error hits its minimum at Deg 3 then rises sharply (overfitting).
          </p>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={bvData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="complexity" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="trainErr" name="Training Error" stroke="#059669" strokeWidth={2.5} />
              <Line type="monotone" dataKey="valErr" name="Validation Error" stroke="#dc2626" strokeWidth={2.5} />
            </LineChart>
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
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-sm text-slate-800 dark:text-slate-200">
            <strong className="text-amber-800 dark:text-amber-300">Week {week} Overview:</strong>{' '}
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
                    <details className="group rounded-xl border border-amber-200/80 dark:border-amber-900/70 bg-amber-50/40 dark:bg-amber-950/20 overflow-hidden">
                      <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer select-none hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                          <Mic className="w-3.5 h-3.5 shrink-0" />
                          <span>Lecturer Lesson Notes</span>
                          <span className="font-normal text-[11px] text-amber-700/80 dark:text-amber-400/80">
                            (MSc Spoken Explanation)
                          </span>
                        </span>
                        <ChevronDown className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                      </summary>
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-amber-100 dark:border-amber-900/50 space-y-2.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                        {noteParagraphs.map((para, pIdx) => (
                          <p key={pIdx}>{para}</p>
                        ))}
                      </div>
                    </details>
                  )}
                  {card.callout && (
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-3 text-xs text-amber-900 dark:text-amber-200">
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
                <strong>Week 7 Milestone:</strong> Ready to test Weeks 1–7? Take the Mid-Course
                Assessment (10% weight).
              </div>
              <button
                type="button"
                onClick={() => onSelectView({ type: 'mid-course' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Open Mid-Course Assessment
              </button>
            </div>
          )}

          {week === 14 && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                <strong>Week 14 Capstone Milestones:</strong> Complete your Comparative 3-Algorithm
                Project Studio (20%) and Final Mock Exam (50%).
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
            week={week}
            title={content.animationTitle}
            subtitle={content.animationSubtitle}
            steps={content.animationSteps}
          />
          <InteractiveMLChart week={week} />
        </div>
      }
      lab={
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-amber-600" />
              {syllabus.labTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">{content.labPrompt}</p>
            <p className="text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-1.5 pt-1">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              {content.productionNote}
            </p>
          </div>

          <PythonLabRunner
            key={`ml-lab-w${week}`}
            title={syllabus.labTitle}
            subtitle="Pure Python 3 stdlib · Executes live in your browser via Pyodide WebAssembly"
            filename={`week${String(week).padStart(2, '0')}_ml_lab.py`}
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
          key={`ml-quiz-w${week}`}
          title={`Week ${week} Knowledge Check`}
          questions={content.quizzes}
          bestScore={wp?.quizBestScore ?? 0}
          onComplete={(pct) => recordWeekQuiz(week, pct)}
        />
      }
    />
  );
};
