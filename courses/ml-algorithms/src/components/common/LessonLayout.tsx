import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  FlaskConical,
  GraduationCap,
} from 'lucide-react';
import { SyllabusWeek } from '../../types/course';
import { useProgress } from '../../store/progressStore';
import { LabAssessmentCard } from './LabAssessmentCard';

type LessonTab = 'understand' | 'visualize' | 'lab' | 'graded-lab' | 'quiz';

interface LessonLayoutProps {
  week: SyllabusWeek;
  concepts: React.ReactNode;
  visualizer: React.ReactNode;
  lab: React.ReactNode;
  quiz: React.ReactNode;
  onNavigateWeek: (week: number) => void;
}

export const LessonLayout: React.FC<LessonLayoutProps> = ({
  week,
  concepts,
  visualizer,
  lab,
  quiz,
  onNavigateWeek,
}) => {
  const [activeTab, setActiveTab] = useState<LessonTab>('understand');
  const { state, markConceptsRead, markVisualizerExplored } = useProgress();

  const wp = state.weeks[week.week];

  useEffect(() => {
    setActiveTab('understand');
  }, [week.week]);

  useEffect(() => {
    if (activeTab === 'understand' && !wp?.conceptsRead) {
      markConceptsRead(week.week);
    }
    if (activeTab === 'visualize' && !wp?.visualizerExplored) {
      markVisualizerExplored(week.week);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, week.week]);

  const tabs: { id: LessonTab; label: string; icon: React.ReactNode; done?: boolean }[] = [
    {
      id: 'understand',
      label: '1. Concepts & Theory',
      icon: <BookOpen className="w-4 h-4" />,
      done: wp?.conceptsRead,
    },
    {
      id: 'visualize',
      label: '2. Interactive Animation',
      icon: <FlaskConical className="w-4 h-4" />,
      done: wp?.visualizerExplored,
    },
    {
      id: 'lab',
      label: '3. Practice Lab',
      icon: <Code2 className="w-4 h-4" />,
      done: (wp?.labChecksPassed.length ?? 0) >= 2,
    },
    {
      id: 'graded-lab',
      label:
        wp?.labAssessmentBestScore !== undefined && wp?.labAssessmentBestScore !== null
          ? `4. Graded Lab (${wp.labAssessmentBestScore}%)`
          : '4. Graded Lab',
      icon: <Award className="w-4 h-4" />,
      done: (wp?.labAssessmentBestScore ?? 0) >= 70,
    },
    {
      id: 'quiz',
      label: '5. Mastery Quiz',
      icon: <GraduationCap className="w-4 h-4" />,
      done: (wp?.quizBestScore ?? 0) >= 60,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Week Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
            Week {String(week.week).padStart(2, '0')} · {week.phase}
          </span>
          <div className="flex items-center gap-2">
            {week.week > 1 && (
              <button
                type="button"
                onClick={() => onNavigateWeek(week.week - 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                W{week.week - 1}
              </button>
            )}
            {week.week < 14 && (
              <button
                type="button"
                onClick={() => onNavigateWeek(week.week + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                W{week.week + 1}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          {week.title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          <strong>Learning Outcome:</strong> {week.learningOutcome}
        </p>

        {/* WAI-ARIA Tablist */}
        <div
          role="tablist"
          aria-label="Lesson stages"
          className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 dark:border-slate-800 pt-4"
        >
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t.icon}
                {t.label}
                {t.done && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${active ? 'text-amber-100' : 'text-emerald-500'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div role="tabpanel">
        {activeTab === 'understand' && concepts}
        {activeTab === 'visualize' && visualizer}
        {activeTab === 'lab' && lab}
        {activeTab === 'graded-lab' && <LabAssessmentCard week={week.week} />}
        {activeTab === 'quiz' && quiz}
      </div>

      {/* Brilliant-style Next-Stage Progression Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Stage {tabs.findIndex((t) => t.id === activeTab) + 1} of {tabs.length}
        </span>
        {activeTab !== 'quiz' ? (
          <button
            type="button"
            onClick={() => {
              const idx = tabs.findIndex((t) => t.id === activeTab);
              const next = tabs[idx + 1];
              if (next) {
                setActiveTab(next.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            Next Stage: {tabs[tabs.findIndex((t) => t.id === activeTab) + 1]?.label}
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : week.week < 14 ? (
          <button
            type="button"
            onClick={() => onNavigateWeek(week.week + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            Continue to Week {week.week + 1}
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
