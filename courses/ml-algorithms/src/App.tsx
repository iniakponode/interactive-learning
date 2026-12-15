import { recordPublicPage } from '../../../portal/assessment-client';
import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { CourseView } from './types/course';
import { useProgress } from './store/progressStore';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/layout/Dashboard';
import { MidCourseExam } from './components/assessment/MidCourseExam';
import { ProjectStudio } from './components/assessment/ProjectStudio';
import { FinalMockExam } from './components/assessment/FinalMockExam';
import { WeekLessonView } from './components/weeks/WeekLessonView';

export function App() {
  const { state, toggleTheme, setLastVisitedWeek } = useProgress();
  const [view, setView] = useState<CourseView>({ type: 'dashboard' });
  const viewedPage = view.type === 'week' ? 'week-' + view.week : 'course-home';
  useEffect(() => { recordPublicPage(viewedPage); }, [viewedPage]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelectView = (next: CourseView) => {
    setView(next);
    if (next.type === 'week') {
      setLastVisitedWeek(next.week);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-amber-600 focus:text-white focus:font-bold"
      >
        Skip to main content
      </a>

      <Sidebar
        currentView={view}
        onSelectView={handleSelectView}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open course menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
              Introduction to Machine Learning Algorithms · MSc Interactive Lab
            </p>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark or light theme"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            {state.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{state.theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          {view.type === 'dashboard' && <Dashboard onSelectView={handleSelectView} />}
          {view.type === 'mid-course' && <MidCourseExam />}
          {view.type === 'project' && <ProjectStudio />}
          {view.type === 'final-exam' && <FinalMockExam />}
          {view.type === 'week' && (
            <WeekLessonView
              week={view.week}
              onSelectView={handleSelectView}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
