import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { useProgress } from '../../store/progressStore';
import { QuizEngine } from '../common/QuizEngine';

const MID_SEMESTER_QUESTIONS: QuizQuestion[] = [{"id":"dm-mid-1","question":"","options":[],"correctIndex":-1,"explanation":""}];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-6">
        <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ClipboardCheck className="w-4 h-4" />
          Week 7 Mid-Course Exam · 6% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Mid-Semester Proof &amp; Foundations Exam (Weeks 1–7)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers number bases, propositional logic, quantifiers &amp; proofs, set theory, relations
          &amp; functions, number theory, and induction. Best score:{' '}
          <strong>
            {state.midSemesterBestScore !== null ? `${state.midSemesterBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        assessmentKind="midterm"
        title="Mid-Semester Assessment — 8 Questions"
        questions={MID_SEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore ?? 0}
        onComplete={recordMidSemesterScore}
      />
    </div>
  );
};
