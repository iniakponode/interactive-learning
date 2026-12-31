import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  ExternalLink,
  FileText,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { COURSE_INFO, SYLLABUS_WEEKS } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';
import { CourseView } from '../../types/course';

interface DashboardProps {
  onSelectView: (view: CourseView) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectView }) => {
  const { state, grades, setStudentProfile, resetAllProgress } = useProgress();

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

    const md = `# COS 201 — Computer Programming I (C++17) Transcript

- **Course:** ${COURSE_INFO.title}
- **Student Name:** ${state.studentName.trim() || 'Student'}
- **Student / Matric ID:** ${state.matricNumber.trim() || 'N/A'}
- **Generated (UTC):** ${new Date().toISOString()}

## Weighted Gradebook Summary

| Component | Weight | Score |
| :--- | :---: | :---: |
| Weekly C++17 Labs & Quizzes | 12% | ${grades.labsScore} / 12 |
| Mid-Course Exam | 6% | ${grades.midSemesterScore} / 6 |
| Capstone Project | 12% | ${grades.projectScore} / 12 |
| Final Examination | 70% | ${grades.finalExamScore} / 70 |
| **Total Weighted Score** | **100%** | **${grades.totalScore} / 100** |

## Weekly Practical Lab & Quiz Breakdown

| Week | Topic | Graded Lab Assessment | Demo Checks | Weekly Quiz |
| :--- | :--- | :---: | :---: | :---: |
${rows}
`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cos201-cpp-transcript-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-100 mb-2">
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20">
            {COURSE_INFO.level}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20">
            16 Weeks · Offline Instant C++17 Sandbox
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {COURSE_INFO.code} — {COURSE_INFO.title}
        </h1>
        <p className="mt-2 text-sm text-blue-50/90 max-w-3xl leading-relaxed">
          Develop computational thinking and independent software engineering skills through
          portable C++17. Progress from algorithms, flowcharts, types, and control flow to modular
          functions, std::vector, strings, safe memory use, encapsulated classes, file persistence,
          exceptions, runtime polymorphism, and real-world desktop GUI applications with Qt 6
          Widgets, interactive trace animations, and auto-graded C++17 laboratories.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onSelectView({ type: 'week', week: state.lastVisitedWeek || 1 })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-sky-800 font-bold text-xs shadow-xs hover:bg-sky-50 transition cursor-pointer"
          >
            Continue Week {state.lastVisitedWeek || 1}
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectView({ type: 'project' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-xs transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Capstone Project Studio (12%)
          </button>
          <button
            type="button"
            onClick={() => onSelectView({ type: 'final-exam' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-xs transition cursor-pointer"
          >
            <Award className="w-4 h-4" />
            Final Mock Exam (70%)
          </button>
        </div>
      </div>

      {/* Assessment Breakdown (12 / 6 / 12 / 70) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold text-slate-500">Weekly Labs &amp; Quizzes (12%)</p>
          <p className="text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
            {grades.labsScore} <span className="text-xs font-normal text-slate-400">/ 12</span>
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold text-slate-500">Mid-Course Exam (6%)</p>
          <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
            {grades.midSemesterScore}{' '}
            <span className="text-xs font-normal text-slate-400">/ 6</span>
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold text-slate-500">Capstone Project (12%)</p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {grades.projectScore} <span className="text-xs font-normal text-slate-400">/ 12</span>
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-semibold text-slate-500">Final Examination (70%)</p>
          <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">
            {grades.finalExamScore} <span className="text-xs font-normal text-slate-400">/ 70</span>
          </p>
        </div>
        <div className="rounded-xl border-2 border-sky-500/40 bg-sky-50/70 dark:bg-sky-950/30 p-4">
          <p className="text-xs font-bold text-sky-800 dark:text-sky-300">Total Weighted Score</p>
          <p className="text-2xl font-extrabold text-sky-700 dark:text-sky-300 mt-1">
            {grades.totalScore} <span className="text-xs font-normal">/ 100</span>
          </p>
        </div>
      </div>

      {/* Learner Profile */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Student Name:
            <input
              type="text"
              value={state.studentName}
              onChange={(e) => setStudentProfile(e.target.value, state.matricNumber)}
              className="ml-2 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-xs"
            />
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Student ID:
            <input
              type="text"
              value={state.matricNumber}
              onChange={(e) => setStudentProfile(state.studentName, e.target.value)}
              className="ml-2 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-xs"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportTranscript}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-xs font-semibold text-white cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Export Transcript (.md)
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all local progress for Discrete Mathematics?')) {
                resetAllProgress();
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progress
          </button>
        </div>
      </div>

      {/* 14-Week Roadmap */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Code2 className="w-5 h-5 text-sky-600" />
          14-Week Interactive Curriculum
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SYLLABUS_WEEKS.map((w) => {
            const wp = state.weeks[w.week];
            const labDone = wp?.labChecksPassed.length ?? 0;
            const labAssessBest = wp?.labAssessmentBestScore ?? null;
            const quizBest = wp?.quizBestScore ?? 0;
            const complete =
              wp &&
              wp.conceptsRead &&
              wp.visualizerExplored &&
              (w.week === 14
                ? state.project.completedCriteria.length > 0 && state.finalExamBestScore !== null
                : (labDone >= 2 || (labAssessBest !== null && labAssessBest >= 70)) && quizBest >= 60);

            return (
              <button
                key={w.week}
                type="button"
                onClick={() => onSelectView({ type: 'week', week: w.week })}
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-sky-500 transition shadow-xs flex flex-col gap-2 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300">
                    Week {String(w.week).padStart(2, '0')} · {w.phase}
                  </span>
                  {complete ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{w.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {w.coreConcepts}
                </p>
                <div className="mt-auto pt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5" />
                    {labAssessBest !== null
                      ? `Graded Lab: ${labAssessBest}%`
                      : w.week === 14
                      ? 'Project + Exam'
                      : `Lab: ${labDone}/${wp?.labChecksTotal ?? 3}`}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    Quiz: {quizBest}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Open Academic Resources */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Recommended Open Textbooks &amp; References
        </h3>
        <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
          {COURSE_INFO.references.map((ref) => (
            <li key={ref.label}>
              {ref.url ? (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  {ref.label}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                ref.label
              )}
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          Created &amp; developed by <strong>{COURSE_INFO.creator}</strong> ({COURSE_INFO.creatorAffiliations}) ·{' '}
          <a
            href={COURSE_INFO.creatorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-700 dark:text-sky-400 underline"
          >
            iniakpothompson.com
          </a>
        </p>
      </div>
    </div>
  );
};
