import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const MID_SEMESTER_QUESTIONS: QuizQuestion[] = [{"id":"mid-1","question":"","options":[],"correctIndex":-1,"explanation":""}];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Mid-Course Examination (Weeks 1–7)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weight: 6% of Final Grade · 12 Statistical Computing Questions · Best score saved automatically
            </p>
          </div>
        </div>
        {state.midSemesterBestScore !== null && (
          <p className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Recorded Best Score: {state.midSemesterBestScore}% ({((state.midSemesterBestScore / 100) * 6).toFixed(1)} / 6 marks) · Attempts: {state.midSemesterAttempts}
          </p>
        )}
      </div>

      <QuizEngine
        assessmentKind="midterm"
        title="Statistical Computing Mid-Course Assessment (Weeks 1–7)"
        questions={MID_SEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore ?? 0}
        onComplete={(pct) => recordMidSemesterScore(pct)}
      />
    </div>
  );
};
