import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Mic,
  Sparkles,
} from 'lucide-react';
import { ConceptCard, WeekMeta } from '../../types/course';
import { useProgress } from '../../store/progressStore';
import { getLessonNoteParagraphs } from '../../data/lessonNotes';
import { WebAnimatedDeck } from './WebAnimatedDeck';
import { LabAssessmentCard } from './LabAssessmentCard';
import { ConceptDiagram } from './ConceptDiagram';
import { CONCEPT_DIAGRAMS } from '../../data/conceptDiagrams';

type LessonTab = 'understand' | 'visualize' | 'lab' | 'graded-lab' | 'quiz';

interface LessonLayoutProps {
  meta: WeekMeta;
  concepts: ConceptCard[];
  visualizer: React.ReactNode;
  lab: React.ReactNode;
  quiz: React.ReactNode;
  onNavigateWeek: (week: number) => void;
}

export const LessonLayout: React.FC<LessonLayoutProps> = ({
  meta,
  concepts,
  visualizer,
  lab,
  quiz,
  onNavigateWeek,
}) => {
  const [activeTab, setActiveTab] = useState<LessonTab>('understand');
  const { state, markConceptsRead, markVisualizerExplored, setLastVisitedWeek } =
    useProgress();

  const wp = state.weeks[meta.week];

  useEffect(() => {
    setLastVisitedWeek(meta.week);
    setActiveTab('understand');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.week]);

  useEffect(() => {
    if (activeTab === 'understand' && !wp?.conceptsRead) {
      markConceptsRead(meta.week);
    } else if (activeTab === 'visualize' && !wp?.visualizerExplored) {
      markVisualizerExplored(meta.week);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, meta.week]);

  const tabs: { id: LessonTab; label: string; icon: React.ReactNode; done?: boolean }[] = [
    {
      id: 'understand',
      label: '1. Understand',
      icon: <BookOpen className="w-4 h-4" />,
      done: wp?.conceptsRead,
    },
    {
      id: 'visualize',
      label: '2. Visualize',
      icon: <Sparkles className="w-4 h-4" />,
      done: wp?.visualizerExplored,
    },
    {
      id: 'lab',
      label: '3. Practice Lab',
      icon: <Code2 className="w-4 h-4" />,
      done: Boolean(wp) && wp.labChecksTotal > 0 && wp.labChecksPassed.length >= wp.labChecksTotal,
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
      label: '5. Quiz & Check',
      icon: <FlaskConical className="w-4 h-4" />,
      done: (wp?.quizBestScore ?? 0) >= 70,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Week Header */}
      <header className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
          <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            Week {String(meta.week).padStart(2, '0')} of 14
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {meta.group}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Engine: {meta.sandboxEngine}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {meta.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-3xl leading-relaxed">
          {meta.summary}
        </p>

        <div className="mt-4 grid sm:grid-cols-2 gap-3 text-xs sm:text-sm">
          <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 p-3">
            <span className="font-semibold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5 mb-1">
              <GraduationCap className="w-4 h-4" />
              MSc Learning Outcome
            </span>
            <p className="text-slate-700 dark:text-slate-300">
              {meta.learningOutcome}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/60 p-3">
            <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1">
              <Code2 className="w-4 h-4" />
              Syllabus Practical Goal
            </span>
            <p className="text-slate-700 dark:text-slate-300">
              {meta.suggestedPractical}
            </p>
          </div>
        </div>
      </header>

      {/* 4-Step Learning Loop Tabs */}
      <nav
        aria-label="Lesson sections"
        role="tablist"
        className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.done && (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Tab Body */}
      <section>
        {activeTab === 'understand' && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-4">
              {concepts.map((c, idx) => {
                const noteParagraphs = getLessonNoteParagraphs(meta.week, idx);
                const diagram = CONCEPT_DIAGRAMS[meta.week]?.[idx];
                return (
                <article
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex flex-col justify-between gap-3"
                >
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                      {c.title}
                    </h2>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
                      {c.plainEnglish}
                    </p>
                    <ul className="space-y-1.5 mb-4">
                      {c.keyPoints.map((pt, i) => (
                        <li
                          key={i}
                          className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    {diagram && <ConceptDiagram diagram={diagram} />}
                  </div>

                  <div className="space-y-2.5">
                    {noteParagraphs.length > 0 && (
                      <details className="group rounded-xl border border-indigo-200/80 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20 overflow-hidden">
                        <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer select-none hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors">
                          <span className="inline-flex items-center gap-2 text-xs font-bold text-indigo-800 dark:text-indigo-300">
                            <Mic className="w-3.5 h-3.5 shrink-0" />
                            <span>Lecturer Lesson Notes</span>
                            <span className="font-normal text-[11px] text-indigo-600/80 dark:text-indigo-400/80">
                              (MSc Spoken Explanation)
                            </span>
                          </span>
                          <ChevronDown className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-indigo-100 dark:border-indigo-900/50 space-y-2.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                          {noteParagraphs.map((para, pIdx) => (
                            <p key={pIdx}>{para}</p>
                          ))}
                        </div>
                      </details>
                    )}

                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 p-3 text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                        Academic Standard / Research Note:{' '}
                      </span>
                      {c.academicNote}
                    </div>
                  </div>
                </article>
                );
              })}
            </div>

            {/* Academic References */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Recommended Reading & Standards
              </h3>
              <div className="flex flex-wrap gap-2">
                {meta.references.map((ref, idx) =>
                  ref.url ? (
                    <a
                      key={idx}
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300 transition-colors"
                    >
                      <span>{ref.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span
                      key={idx}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {ref.label}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('visualize')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                Next: Interactive Animation
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'visualize' && (
          <div className="space-y-5">
            {visualizer}
            <WebAnimatedDeck week={meta.week} />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('lab')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                Next: Open Live Practical Lab
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'lab' && (
          <div className="space-y-5">
            {lab}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('graded-lab')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                Next: Open Week {meta.week} Graded Lab
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'graded-lab' && (
          <div className="space-y-5">
            <LabAssessmentCard week={meta.week} />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('quiz')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                Next: Take Week {meta.week} Quiz
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'quiz' && <div className="space-y-5">{quiz}</div>}
      </section>

      {/* Bottom Prev / Next Week Bar */}
      <footer className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
        {meta.week > 1 ? (
          <button
            type="button"
            onClick={() => onNavigateWeek(meta.week - 1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Week {meta.week - 1}
          </button>
        ) : (
          <div />
        )}
        {meta.week < 14 && (
          <button
            type="button"
            onClick={() => onNavigateWeek(meta.week + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 cursor-pointer"
          >
            Week {meta.week + 1}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </footer>
    </div>
  );
};
