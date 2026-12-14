import React, { useState } from 'react';
import { Award, BookOpen, ChevronDown, ClipboardCheck, Mic, ShieldAlert, Terminal } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { WEEKS_1_TO_7 } from '../../data/weeks1to7';
import { WEEKS_8_TO_14 } from '../../data/weeks8to14';
import { getLessonNoteParagraphs } from '../../data/lessonNotes';
import { useProgress } from '../../store/progressStore';
import { CourseView } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { CppConceptAnimation, CppWeekAnimations } from '../common/CppConceptAnimation';
import { CPP_ANIMATIONS_1_TO_7 } from '../../data/cppAnimations1to7';
import { CPP_ANIMATIONS_8_TO_14 } from '../../data/cppAnimations8to14';
import { ConceptDiagram } from '../common/ConceptDiagram';
import { CONCEPT_DIAGRAMS } from '../../data/conceptDiagrams';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';

interface WeekLessonViewProps {
  week: number;
  onSelectView: (view: CourseView) => void;
}

const ALL_WEEKS = { ...WEEKS_1_TO_7, ...WEEKS_8_TO_14 };
const ANIMATIONS = { ...CPP_ANIMATIONS_1_TO_7, ...CPP_ANIMATIONS_8_TO_14 };

export const WeekLessonView: React.FC<WeekLessonViewProps> = ({ week, onSelectView }) => {
  const syllabus = SYLLABUS_WEEKS.find((w) => w.week === week) ?? SYLLABUS_WEEKS[0];
  const content = ALL_WEEKS[week] ?? ALL_WEEKS[1];
  const animations = ANIMATIONS[content.week];
  const { state, updateLabChecks, recordWeekQuiz } = useProgress();
  const wp = state.weeks[week];

  const [lastRun, setLastRun] = useState<{ code: string; stdout: string }>({
    code: content.starterCode,
    stdout: '',
  });
  const [passedIds, setPassedIds] = useState<string[]>(wp?.labChecksPassed ?? []);

  const handleLabRun = (code: string, stdout: string) => {
    setLastRun({ code, stdout });
    const passed = content.labChecks
      .filter((chk) => {
        try {
          return chk.verify(code, stdout);
        } catch {
          return false;
        }
      })
      .map((chk) => chk.id);
    setPassedIds(passed);
    updateLabChecks(week, passed, content.labChecks.length);
  };

  return (
    <LessonLayout
      week={syllabus}
      onNavigateWeek={(nextWeek) => onSelectView({ type: 'week', week: nextWeek })}
      concepts={
        <div className="space-y-5">
          <div className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 p-4 text-sm text-slate-800 dark:text-slate-200">
            <strong className="text-blue-800 dark:text-blue-300">Week {week} Overview:</strong>{' '}
            {content.summary}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.concepts.map((card, idx) => {
              const noteParagraphs = getLessonNoteParagraphs(week, idx);
              return (
                <article
                  key={card.heading}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {card.heading}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {card.body}
                    </p>
                    <CppConceptAnimation key={animations[idx].title} example={animations[idx]} />
                    <ConceptDiagram diagram={CONCEPT_DIAGRAMS[content.week][idx]} />
                    {card.bullets && (
                      <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                        {card.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {noteParagraphs.length > 0 && (
                      <details className="group rounded-xl border border-blue-200/80 dark:border-blue-900/70 bg-blue-50/40 dark:bg-blue-950/20 overflow-hidden">
                        <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer select-none hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors">
                          <span className="inline-flex items-center gap-2 text-xs font-bold text-blue-800 dark:text-blue-300">
                            <Mic className="w-3.5 h-3.5 shrink-0" />
                            <span>Lecturer Lesson Notes</span>
                            <span className="font-normal text-[11px] text-blue-700/80 dark:text-blue-400/80">
                              (Spoken Lecture Explanation)
                            </span>
                          </span>
                          <ChevronDown className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-blue-100 dark:border-blue-900/50 space-y-2.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                          {noteParagraphs.map((para, pIdx) => (
                            <p key={pIdx}>{para}</p>
                          ))}
                        </div>
                      </details>
                    )}
                    {card.callout && (
                      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 p-3 text-xs text-blue-900 dark:text-blue-200">
                        <strong>Key Insight:</strong> {card.callout}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {week === 7 && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                <strong>Week 7 Milestone:</strong> Test Weeks 1–7 in the Mid-Course Examination (6%
                weight).
              </div>
              <button
                type="button"
                onClick={() => onSelectView({ type: 'mid-semester' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Open Mid-Course Exam
              </button>
            </div>
          )}

          {week === 14 && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                <strong>Week 14 Capstone Milestones:</strong> Complete your C++17 Capstone Project
                Studio (12%) and 70% Final Mock Exam.
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSelectView({ type: 'project' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  Capstone Studio
                </button>
                <button
                  type="button"
                  onClick={() => onSelectView({ type: 'final-exam' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  Final Mock Exam
                </button>
              </div>
            </div>
          )}
        </div>
      }
      visualizer={
        <div className="space-y-5">
          <CppWeekAnimations key={content.week} examples={animations} concepts={content.concepts} />
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Offline Desktop Compiler Command:</strong>{' '}
              <code className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">
                g++ -std=c++17 -Wall -Wextra week{String(week).padStart(2, '0')}_cos201.cpp -o main &amp;&amp; ./main
              </code>
            </span>
          </div>
        </div>
      }
      lab={
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-600" />
              {syllabus.labTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">{content.labPrompt}</p>
            <p className="text-[11px] text-blue-800 dark:text-blue-300 flex items-center gap-1.5 pt-1">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <strong>Engineering Note:</strong> {content.proofNote}
            </p>
          </div>

          <PythonLabRunner
            key={`cpp-lab-w${week}`}
            title={syllabus.labTitle}
            subtitle="Portable C++17 · Executes instantaneously offline right in your phone or laptop browser"
            filename={`week${String(week).padStart(2, '0')}_cos201.cpp`}
            starterCode={content.starterCode}
            onRunResult={(res) => handleLabRun(res.code, res.stdout)}
          />

          <LabVerifier
            checks={content.labChecks}
            passedIds={passedIds}
            lastCode={lastRun.code}
            lastOutput={lastRun.stdout}
          />
        </div>
      }
      quiz={
        <QuizEngine
          key={`cpp-quiz-w${week}`}
          title={`Week ${week} Knowledge Check`}
          questions={content.quizzes}
          bestScore={wp?.quizBestScore ?? 0}
          onComplete={(pct) => recordWeekQuiz(week, pct)}
        />
      }
    />
  );
};
