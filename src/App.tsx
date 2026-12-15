import { recordPublicPage } from '../portal/assessment-client';
import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { ProgressProvider, useProgress } from './store/progressStore';
import { CourseView } from './types/course';
import { COURSE_INFO, SYLLABUS_WEEKS } from './data/syllabus';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { WeekPlaceholder } from './components/weeks/WeekPlaceholder';
import { Week01InternetWeb } from './components/weeks/Week01InternetWeb';
import { Week02ArchitectureProtocols } from './components/weeks/Week02ArchitectureProtocols';
import { Week03StandardsDnsDiagnostics } from './components/weeks/Week03StandardsDnsDiagnostics';
import { Week04HttpHttps } from './components/weeks/Week04HttpHttps';
import { Week05MarkupAccessibility } from './components/weeks/Week05MarkupAccessibility';
import { Week06ResponsiveMultimedia } from './components/weeks/Week06ResponsiveMultimedia';
import { Week07JavaScriptAsync } from './components/weeks/Week07JavaScriptAsync';
import { Week08ServerSidePython } from './components/weeks/Week08ServerSidePython';
import { Week09DatabaseSql } from './components/weeks/Week09DatabaseSql';
import { Week10ApisRealTime } from './components/weeks/Week10ApisRealTime';
import { Week11DeploymentNginx } from './components/weeks/Week11DeploymentNginx';
import { Week12SecurityPrivacy } from './components/weeks/Week12SecurityPrivacy';
import { Week13EmergingPerf } from './components/weeks/Week13EmergingPerf';
import { Week14CapstoneRevision } from './components/weeks/Week14CapstoneRevision';
import { MidCourseExam } from './components/assessments/MidCourseExam';
import { CapstoneStudio } from './components/assessments/CapstoneStudio';
import { FinalMockExam } from './components/assessments/FinalMockExam';

const WEEK_COMPONENTS: Record<
  number,
  React.ComponentType<{ onNavigateWeek: (week: number) => void }>
> = {
  1: Week01InternetWeb,
  2: Week02ArchitectureProtocols,
  3: Week03StandardsDnsDiagnostics,
  4: Week04HttpHttps,
  5: Week05MarkupAccessibility,
  6: Week06ResponsiveMultimedia,
  7: Week07JavaScriptAsync,
  8: Week08ServerSidePython,
  9: Week09DatabaseSql,
  10: Week10ApisRealTime,
  11: Week11DeploymentNginx,
  12: Week12SecurityPrivacy,
  13: Week13EmergingPerf,
  14: Week14CapstoneRevision,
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
    if (view.type === 'dashboard') {
      return <Dashboard onSelectView={setView} />;
    }

    if (view.type === 'week') {
      const meta = SYLLABUS_WEEKS.find((w) => w.week === view.weekNumber);
      if (!meta) return <Dashboard onSelectView={setView} />;
      const WeekComponent = WEEK_COMPONENTS[view.weekNumber];
      if (WeekComponent) {
        return <WeekComponent onNavigateWeek={handleNavigateWeek} />;
      }
      return (
        <WeekPlaceholder meta={meta} onNavigateWeek={handleNavigateWeek} />
      );
    }

    if (view.type === 'midcourse') {
      return <MidCourseExam />;
    }
    if (view.type === 'capstone') {
      return <CapstoneStudio />;
    }
    if (view.type === 'final-exam') {
      return <FinalMockExam />;
    }

    return <Dashboard onSelectView={setView} />;
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:font-semibold focus:text-sm"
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
        {/* Top Utility Bar */}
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
                {' '}
                — MSc Computer Science (Offline-Capable Interactive Lab)
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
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
