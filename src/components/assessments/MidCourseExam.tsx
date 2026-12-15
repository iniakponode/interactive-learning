import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const MIDCOURSE_QUESTIONS: QuizQuestion[] = [{"id":"mc-1","question":"","options":[],"correctIndex":-1,"explanation":""}];

export const MidCourseExam: React.FC = () => {
  const { state, recordMidCourseResult } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="rounded-2xl border border-amber-200 dark:border-amber-900/70 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-slate-900 p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-xs font-bold mb-2">
          <ClipboardCheck className="w-4 h-4" />
          Syllabus Weight: 10% • Covers Weeks 1–7
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Mid-Course Assessment
        </h1>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5">
          Test your understanding of Internet foundations, CIDR subnetting, DNS diagnostics, HTTP/3, TLS 1.3, WCAG accessibility, responsive CSS, and asynchronous JavaScript. Your highest score counts toward your 10% mid-course grade.
        </p>
      </header>

      <QuizEngine
        assessmentKind="midterm"
        title="CSC 817 Mid-Course Examination (10 Questions)"
        subtitle="Answer all 10 scenario questions and submit to update your Gradebook."
        questions={MIDCOURSE_QUESTIONS}
        bestScore={state.midCourseBestScore}
        onComplete={recordMidCourseResult}
      />
    </div>
  );
};
