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
  'Foundations & Protocols',
  'Web Standards & Client-Side',
  'Server, Data & APIs',
  'Ops, Security & Research',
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
      {/* Portal Back-Link */}
      <a
        href="../"
        className="px-4 py-2 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/30 border-b border-slate-200 dark:border-slate-800 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/50 transition flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        All Courses Portal
      </a>
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white truncate">
              {COURSE_INFO.code} Interactive Lab
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              MSc Internet Technologies ({COURSE_INFO.bridgeCode})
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

      {/* Mini Progress Card */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Course Progress
          </span>
          <span className="font-bold text-indigo-600 dark:text-indigo-400">
            {grades.overallCompletionPct}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
            style={{ width: `${grades.overallCompletionPct}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
          Weighted Score: <strong className="text-slate-800 dark:text-slate-200">{grades.totalScore} / 100</strong>
        </p>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate({ type: 'dashboard' })}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              currentView.type === 'dashboard'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span>Dashboard & Gradebook</span>
          </button>
        </div>

        {/* Assessments */}
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
            Course Assessments
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate({ type: 'midcourse' })}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currentView.type === 'midcourse'
                  ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <ClipboardCheck className="w-4 h-4 shrink-0 text-amber-500" />
                Mid-Course Exam (10%)
              </span>
              {state.midCourseBestScore !== null && (
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  {state.midCourseBestScore}%
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate({ type: 'capstone' })}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currentView.type === 'capstone'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Award className="w-4 h-4 shrink-0 text-emerald-500" />
                Capstone Studio (20%)
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {grades.capstoneScore}/20
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate({ type: 'final-exam' })}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currentView.type === 'final-exam'
                  ? 'bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <BookMarked className="w-4 h-4 shrink-0 text-violet-500" />
                Final Mock Exam (50%)
              </span>
              {state.finalExamBestScore !== null && (
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  {state.finalExamBestScore}%
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 14 Weeks Grouped */}
        {GROUPS.map((group) => (
          <div key={group}>
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              {group}
            </p>
            <div className="space-y-0.5">
              {SYLLABUS_WEEKS.filter((w) => w.group === group).map((w) => {
                const isActive =
                  currentView.type === 'week' &&
                  currentView.weekNumber === w.week;
                const wp = state.weeks[w.week];
                const labDone =
                  wp &&
                  wp.labChecksTotal > 0 &&
                  wp.labChecksPassed.length >= wp.labChecksTotal;
                const weekComplete = labDone && (wp?.quizBestScore ?? 0) >= 70;

                return (
                  <button
                    key={w.week}
                    type="button"
                    onClick={() => navigate({ type: 'week', weekNumber: w.week })}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                          isActive
                            ? 'bg-indigo-500 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        W{String(w.week).padStart(2, '0')}
                      </span>
                      <span className="truncate">{w.shortTitle}</span>
                    </span>
                    {weekComplete ? (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-emerald-200' : 'text-emerald-500'
                        }`}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-[11px] text-slate-500 dark:text-slate-400">
        <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">
          Dr. Iniakpokeikiye Peter Thompson
        </p>
        <p className="truncate">Lecturer, NDU · Hon. Research Fellow, Aberdeen</p>
        <a
          href="https://iniakpothompson.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
        >
          iniakpothompson.com ↗
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
