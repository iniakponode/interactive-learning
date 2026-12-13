import React from 'react';
import {
  ArrowLeft,
  Award,
  BookMarked,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  X,
} from 'lucide-react';
import { COURSE_INFO, SYLLABUS_WEEKS } from '../../data/syllabus';
import { CourseView, PhaseGroup } from '../../types/course';
import { useProgress } from '../../store/progressStore';

interface SidebarProps {
  currentView: CourseView;
  onSelectView: (view: CourseView) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const GROUPS: PhaseGroup[] = [
  'Foundations, Math & Data',
  'Supervised Learning & Ensembles',
  'Unsupervised, Neural & RL',
  'Theory, Evaluation & Responsible ML',
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
}) => {
  const { state, grades } = useProgress();

  const navigate = (view: CourseView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const content = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <a
        href="../"
        className="px-4 py-2 text-[11px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50/80 dark:bg-amber-950/30 border-b border-slate-200 dark:border-slate-800 hover:bg-amber-100/70 dark:hover:bg-amber-950/50 transition flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        All Courses Portal
      </a>

      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white truncate">
              ML Algorithms Lab
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              MSc Computer Science · Python 3
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Course Progress</span>
          <span className="font-bold text-amber-600 dark:text-amber-400">
            {grades.overallCompletionPct}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-amber-600 dark:bg-amber-500 transition-all duration-300"
            style={{ width: `${grades.overallCompletionPct}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
          Weighted Score:{' '}
          <strong className="text-slate-800 dark:text-slate-200">{grades.totalScore} / 100</strong>
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        <button
          type="button"
          onClick={() => navigate({ type: 'dashboard' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            currentView.type === 'dashboard'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          Course Dashboard &amp; Gradebook
        </button>

        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Assessments
          </p>
          <button
            type="button"
            onClick={() => navigate({ type: 'mid-course' })}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
              currentView.type === 'mid-course'
                ? 'bg-amber-600 text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span className="flex items-center gap-2">
              <ClipboardCheck className="w-3.5 h-3.5" />
              Mid-Course Exam (6%)
            </span>
            {state.midCourseBestScore !== null && (
              <span className="text-[10px] font-bold opacity-85">{state.midCourseBestScore}%</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate({ type: 'project' })}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
              currentView.type === 'project'
                ? 'bg-amber-600 text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span className="flex items-center gap-2">
              <BookMarked className="w-3.5 h-3.5" />
              Capstone Project (12%)
            </span>
            <span className="text-[10px] font-bold opacity-85">
              {state.project.completedCriteria.length}/5
            </span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ type: 'final-exam' })}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
              currentView.type === 'final-exam'
                ? 'bg-amber-600 text-white'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span className="flex items-center gap-2">
              <Award className="w-3.5 h-3.5" />
              Final Mock Exam (70%)
            </span>
            {state.finalExamBestScore !== null && (
              <span className="text-[10px] font-bold opacity-85">{state.finalExamBestScore}%</span>
            )}
          </button>
        </div>

        {GROUPS.map((group) => (
          <div key={group} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {group}
            </p>
            <div className="space-y-0.5">
              {SYLLABUS_WEEKS.filter((w) => w.phase === group).map((w) => {
                const isActive = currentView.type === 'week' && currentView.week === w.week;
                const wp = state.weeks[w.week];
                const weekComplete =
                  wp &&
                  wp.conceptsRead &&
                  wp.visualizerExplored &&
                  (w.week === 14
                    ? state.project.completedCriteria.length > 0 && state.finalExamBestScore !== null
                    : wp.labChecksPassed.length >= 2 && wp.quizBestScore >= 60);

                return (
                  <button
                    key={w.week}
                    type="button"
                    onClick={() => navigate({ type: 'week', week: w.week })}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-left transition cursor-pointer ${
                      isActive
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                          isActive
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        W{String(w.week).padStart(2, '0')}
                      </span>
                      <span className="truncate">{w.shortTitle}</span>
                    </span>
                    {weekComplete && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-amber-100' : 'text-emerald-500'}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-[11px] text-slate-500 dark:text-slate-400">
        <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">
          {COURSE_INFO.creator}
        </p>
        <p className="truncate">Computer Science Educator &amp; Researcher</p>
        <a
          href={COURSE_INFO.creatorUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-amber-700 dark:text-amber-400 hover:underline font-medium"
        >
          iniakpothompson.com ↗
        </a>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={onCloseMobile} />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">{content}</aside>
        </div>
      )}
    </>
  );
};
