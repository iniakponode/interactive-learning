import { recordPublicPage } from '../../../portal/assessment-client';
import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { ProgressProvider, useProgress } from './store/progressStore';
import { CourseView } from './types/course';
import { COURSE_INFO } from './data/syllabus';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { Week01FoundationsPython } from './components/weeks/Week01FoundationsPython';
import { Week02AdtsOop } from './components/weeks/Week02AdtsOop';
import { Week03ComplexityAnalysis } from './components/weeks/Week03ComplexityAnalysis';
import { Week04ArraysListsTuples } from './components/weeks/Week04ArraysListsTuples';
import { Week05LinkedLists } from './components/weeks/Week05LinkedLists';
import { Week06Stacks } from './components/weeks/Week06Stacks';
import { Week07QueuesDeques } from './components/weeks/Week07QueuesDeques';
import { Week08Recursion } from './components/weeks/Week08Recursion';
import { Week09Searching } from './components/weeks/Week09Searching';
import { Week10Sorting } from './components/weeks/Week10Sorting';
import { Week11HashTables } from './components/weeks/Week11HashTables';
import { Week12TreesBst } from './components/weeks/Week12TreesBst';
import { Week13HeapsGraphs } from './components/weeks/Week13HeapsGraphs';
import { Week14Integration } from './components/weeks/Week14Integration';
import { MidSemesterExam } from './components/assessments/MidSemesterExam';
import { ProjectStudio } from './components/assessments/ProjectStudio';
import { FinalMockExam } from './components/assessments/FinalMockExam';

const WEEK_COMPONENTS: Record<
  number,
  React.ComponentType<{ onNavigateWeek: (week: number) => void }>
> = {
  1: Week01FoundationsPython,
  2: Week02AdtsOop,
  3: Week03ComplexityAnalysis,
  4: Week04ArraysListsTuples,
  5: Week05LinkedLists,
  6: Week06Stacks,
  7: Week07QueuesDeques,
  8: Week08Recursion,
  9: Week09Searching,
  10: Week10Sorting,
  11: Week11HashTables,
  12: Week12TreesBst,
  13: Week13HeapsGraphs,
  14: Week14Integration,
};

const AppShell: React.FC = () => {
  const [view, setView] = useState<CourseView>({ type: 'dashboard' });
  const viewedPage = view.type === 'week' ? 'week-' + view.weekNumber : 'course-home';
  useEffect(() => { recordPublicPage(viewedPage); }, [viewedPage]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state, grades, toggleTheme } = useProgress();

  const handleNavigateWeek = (weekNumber: number) => {
    setView({ type: 'week', weekNumber });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderMain = () => {
    if (view.type === 'dashboard') return <Dashboard onSelectView={setView} />;
    if (view.type === 'week') {
      const Comp = WEEK_COMPONENTS[view.weekNumber];
      return Comp ? <Comp onNavigateWeek={handleNavigateWeek} /> : <Dashboard onSelectView={setView} />;
    }
    if (view.type === 'midsemester') return <MidSemesterExam />;
    if (view.type === 'project') return <ProjectStudio />;
    if (view.type === 'final-exam') return <FinalMockExam />;
    return <Dashboard onSelectView={setView} />;
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-emerald-600 focus:text-white focus:font-semibold focus:text-sm"
      >
        Skip to main content
      </a>

      <Sidebar
        currentView={view}
        onSelectView={(v) => {
          setView(v);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open course navigation"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
              {COURSE_INFO.code}: {COURSE_INFO.title}
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 font-normal">
                {' '}— {COURSE_INFO.institution} (PGD Computer Science)
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
              Score: {grades.totalScore}/100
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {state.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 outline-none">
          {renderMain()}
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <ProgressProvider>
      <AppShell />
    </ProgressProvider>
  );
}

export default App;
