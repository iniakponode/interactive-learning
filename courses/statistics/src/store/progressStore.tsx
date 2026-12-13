import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CourseProgressState, GradeSummary, WeekProgress } from '../types/course';
import { PROJECT_RUBRIC_CRITERIA, SYLLABUS_WEEKS } from '../data/syllabus';

const STORAGE_KEY = 'stat_computing_interactive_lab_progress_v1';

const createDefaultWeekProgress = (): WeekProgress => ({
  conceptsRead: false,
  visualizerExplored: false,
  labChecksPassed: [],
  labChecksTotal: 3,
  labAssessmentBestScore: null,
  labAssessmentMode: null,
  labAssessmentAttempts: 0,
  quizBestScore: 0,
  quizAttempts: 0,
});

const createDefaultState = (): CourseProgressState => {
  const weeks: Record<number, WeekProgress> = {};
  for (const w of SYLLABUS_WEEKS) {
    weeks[w.week] = createDefaultWeekProgress();
  }
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return {
    version: 1,
    studentName: 'CS Student',
    matricNumber: 'CS-STAT-001',
    weeks,
    midSemesterBestScore: null,
    midSemesterAttempts: 0,
    project: {
      projectTitle: 'End-to-End Transit Delay Audit, Bootstrap Uncertainty & Regression Study',
      domainChoice: 'Urban Transit Delay Analysis',
      problemStatement: '',
      completedCriteria: [],
      notes: {},
    },
    finalExamBestScore: null,
    finalExamAttempts: 0,
    lastVisitedWeek: 1,
    theme: prefersDark ? 'dark' : 'light',
  };
};

export function calculateGrades(state: CourseProgressState): GradeSummary {
  // Syllabus weighting: Labs 12%, Mid-Course Exam 6%, Capstone 12%, Final Exam 70%
  let weeklyLabPctSum = 0;
  let completedWeeks = 0;
  let overallStepsDone = 0;
  const totalSteps = 14 * 4;

  for (let w = 1; w <= 14; w++) {
    const wp = state.weeks[w] ?? createDefaultWeekProgress();
    const demoLabRatio =
      wp.labChecksTotal > 0 ? Math.min(1, wp.labChecksPassed.length / wp.labChecksTotal) : 0;
    const assessmentRatio =
      wp.labAssessmentBestScore !== undefined && wp.labAssessmentBestScore !== null
        ? Math.min(1, wp.labAssessmentBestScore / 100)
        : 0;
    const labRatio = Math.max(demoLabRatio, assessmentRatio);
    const quizRatio = Math.min(1, (wp.quizBestScore || 0) / 100);

    if (w <= 13) {
      weeklyLabPctSum += labRatio * 0.6 + quizRatio * 0.4;
    }

    if (wp.conceptsRead) overallStepsDone += 1;
    if (wp.visualizerExplored) overallStepsDone += 1;

    if (w === 14) {
      const projectStarted = state.project.completedCriteria.length > 0;
      const finalTaken = state.finalExamBestScore !== null;
      if (projectStarted) overallStepsDone += 1;
      if (finalTaken) overallStepsDone += 1;
      if (wp.conceptsRead && wp.visualizerExplored && projectStarted && finalTaken) {
        completedWeeks += 1;
      }
    } else {
      if (labRatio >= 0.66) overallStepsDone += 1;
      if (wp.quizBestScore >= 60) overallStepsDone += 1;
      if (wp.conceptsRead && wp.visualizerExplored && labRatio >= 0.66 && wp.quizBestScore >= 60) {
        completedWeeks += 1;
      }
    }
  }

  const labsScore = Number(((weeklyLabPctSum / 13) * 12).toFixed(1));
  const midSemesterScore =
    state.midSemesterBestScore !== null
      ? Number(((state.midSemesterBestScore / 100) * 6).toFixed(1))
      : 0;

  let projectPct = 0;
  for (const crit of PROJECT_RUBRIC_CRITERIA) {
    if (state.project.completedCriteria.includes(crit.id)) {
      projectPct += crit.weight;
    }
  }
  const projectScore = Number(((projectPct / 100) * 12).toFixed(1));
  const finalExamScore =
    state.finalExamBestScore !== null
      ? Number(((state.finalExamBestScore / 100) * 70).toFixed(1))
      : 0;

  const totalScore = Number(
    (labsScore + midSemesterScore + projectScore + finalExamScore).toFixed(1),
  );
  const overallCompletionPct = Math.round((overallStepsDone / totalSteps) * 100);

  return {
    labsScore,
    midSemesterScore,
    projectScore,
    finalExamScore,
    totalScore,
    completedWeeks,
    overallCompletionPct,
  };
}

interface ProgressContextValue {
  state: CourseProgressState;
  grades: GradeSummary;
  markConceptsRead: (week: number) => void;
  markVisualizerExplored: (week: number) => void;
  updateLabChecks: (week: number, passedIds: string[], totalChecks: number) => void;
  recordLabAssessment: (week: number, scorePct: number, mode: 'independent' | 'guided') => void;
  recordWeekQuiz: (week: number, scorePct: number) => void;
  recordMidSemesterScore: (scorePct: number) => void;
  recordFinalExamScore: (scorePct: number) => void;
  updateProject: (partial: Partial<CourseProgressState['project']>) => void;
  toggleProjectCriterion: (criterionId: string) => void;
  setLastVisitedWeek: (week: number) => void;
  setStudentProfile: (name: string, matric: string) => void;
  toggleTheme: () => void;
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CourseProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw) as CourseProgressState;
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        weeks: { ...base.weeks, ...(parsed.weeks ?? {}) },
        project: { ...base.project, ...(parsed.project ?? {}) },
      };
    } catch {
      return createDefaultState();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const grades = useMemo(() => calculateGrades(state), [state]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      grades,
      markConceptsRead: (week) =>
        setState((prev) => ({
          ...prev,
          weeks: {
            ...prev.weeks,
            [week]: {
              ...(prev.weeks[week] ?? createDefaultWeekProgress()),
              conceptsRead: true,
            },
          },
        })),
      markVisualizerExplored: (week) =>
        setState((prev) => ({
          ...prev,
          weeks: {
            ...prev.weeks,
            [week]: {
              ...(prev.weeks[week] ?? createDefaultWeekProgress()),
              visualizerExplored: true,
            },
          },
        })),
      updateLabChecks: (week, passedIds, totalChecks) =>
        setState((prev) => {
          const existing = prev.weeks[week] ?? createDefaultWeekProgress();
          const merged = Array.from(new Set([...existing.labChecksPassed, ...passedIds]));
          return {
            ...prev,
            weeks: {
              ...prev.weeks,
              [week]: {
                ...existing,
                labChecksPassed: merged,
                labChecksTotal: totalChecks,
              },
            },
          };
        }),
      recordLabAssessment: (week, scorePct, mode) =>
        setState((prev) => {
          const existing = prev.weeks[week] ?? createDefaultWeekProgress();
          const rounded = Math.round(scorePct);
          const prevBest = existing.labAssessmentBestScore ?? -1;
          const nextBest = Math.max(prevBest, rounded);
          const nextMode =
            rounded > prevBest
              ? mode
              : rounded === prevBest && existing.labAssessmentMode === 'guided' && mode === 'independent'
              ? 'independent'
              : existing.labAssessmentMode ?? mode;
          return {
            ...prev,
            weeks: {
              ...prev.weeks,
              [week]: {
                ...existing,
                labAssessmentBestScore: nextBest,
                labAssessmentMode: nextMode,
                labAssessmentAttempts: (existing.labAssessmentAttempts ?? 0) + 1,
              },
            },
          };
        }),
      recordWeekQuiz: (week, scorePct) =>
        setState((prev) => {
          const existing = prev.weeks[week] ?? createDefaultWeekProgress();
          return {
            ...prev,
            weeks: {
              ...prev.weeks,
              [week]: {
                ...existing,
                quizBestScore: Math.max(existing.quizBestScore, scorePct),
                quizAttempts: existing.quizAttempts + 1,
              },
            },
          };
        }),
      recordMidSemesterScore: (scorePct) =>
        setState((prev) => ({
          ...prev,
          midSemesterBestScore:
            prev.midSemesterBestScore === null
              ? scorePct
              : Math.max(prev.midSemesterBestScore, scorePct),
          midSemesterAttempts: prev.midSemesterAttempts + 1,
        })),
      recordFinalExamScore: (scorePct) =>
        setState((prev) => ({
          ...prev,
          finalExamBestScore:
            prev.finalExamBestScore === null
              ? scorePct
              : Math.max(prev.finalExamBestScore, scorePct),
          finalExamAttempts: prev.finalExamAttempts + 1,
        })),
      updateProject: (partial) =>
        setState((prev) => ({
          ...prev,
          project: { ...prev.project, ...partial },
        })),
      toggleProjectCriterion: (criterionId) =>
        setState((prev) => {
          const exists = prev.project.completedCriteria.includes(criterionId);
          return {
            ...prev,
            project: {
              ...prev.project,
              completedCriteria: exists
                ? prev.project.completedCriteria.filter((id) => id !== criterionId)
                : [...prev.project.completedCriteria, criterionId],
            },
          };
        }),
      setLastVisitedWeek: (week) => setState((prev) => ({ ...prev, lastVisitedWeek: week })),
      setStudentProfile: (studentName, matricNumber) =>
        setState((prev) => ({ ...prev, studentName, matricNumber })),
      toggleTheme: () =>
        setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' })),
      resetAllProgress: () => setState(createDefaultState()),
    }),
    [state, grades],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
