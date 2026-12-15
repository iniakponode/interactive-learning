import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const MIDSEMESTER_QUESTIONS: QuizQuestion[] = [{"id":"ms-1","question":"","options":[],"correctIndex":-1,"explanation":""}];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterResult } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-slate-900 p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-xs font-bold mb-2">
          <ClipboardCheck className="w-4 h-4" />
          Syllabus Weight: 6% • Covers Weeks 1–8
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          CSC 723 Mid-Semester Assessment
        </h1>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5">
          Test your mastery of Python references, ADTs, Big-O &amp; amortised analysis, arrays, linked lists, stacks, circular queues, and recursion.
        </p>
      </header>

      <QuizEngine
        assessmentKind="midterm"
        title="Mid-Semester Examination (8 Questions)"
        subtitle="Your best score is recorded automatically toward the 6% Mid-Course Exam weight."
        questions={MIDSEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore}
        onComplete={recordMidSemesterResult}
      />
    </div>
  );
};
