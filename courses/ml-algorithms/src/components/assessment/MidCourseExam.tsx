import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { useProgress } from '../../store/progressStore';
import { QuizEngine } from '../common/QuizEngine';

const MID_COURSE_QUESTIONS: QuizQuestion[] = [{"id":"mc-1","question":"","options":[],"correctIndex":-1,"explanation":""}];

export const MidCourseExam: React.FC = () => {
  const { state, recordMidCourseScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-6">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ClipboardCheck className="w-4 h-4" />
          Week 7 Continuous Assessment · 6% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Mid-Course Assessment (Weeks 1–7)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers ML paradigms, linear algebra &amp; gradient descent, leakage-aware pipelines,
          regression &amp; regularization, logistic/k-NN/Naive Bayes, decision trees/SVMs, and
          ensembles. Best score:{' '}
          <strong>
            {state.midCourseBestScore !== null ? `${state.midCourseBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        assessmentKind="midterm"
        title="Mid-Course Assessment — 8 Questions"
        questions={MID_COURSE_QUESTIONS}
        bestScore={state.midCourseBestScore ?? 0}
        onComplete={recordMidCourseScore}
      />
    </div>
  );
};
