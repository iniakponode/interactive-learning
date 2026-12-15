import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const MID_SEMESTER_QUESTIONS: QuizQuestion[] = [{"id":"eai-mid-1","question":"","options":[],"correctIndex":-1,"explanation":""}];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-6">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ClipboardCheck className="w-4 h-4" />
          Week 7 Mid-Course Exam · 6% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Environmental AI Mid-Course Examination (Weeks 1–7)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers environmental systems, sustainability baselines, ML foundations, IoT sensor QA,
          leakage-free preprocessing, supervised metrics, clustering, and anomaly detection. Best score:{' '}
          <strong>
            {state.midSemesterBestScore !== null ? `${state.midSemesterBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        assessmentKind="midterm"
        title="Mid-Course Examination — 8 Questions"
        questions={MID_SEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore ?? 0}
        onComplete={recordMidSemesterScore}
      />
    </div>
  );
};
