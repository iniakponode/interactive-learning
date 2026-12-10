import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CourseProgressState,
  GradeSummary,
  WeekProgress,
} from '../types/course';
import { CAPSTONE_RUBRIC_CRITERIA, SYLLABUS_WEEKS } from '../data/syllabus';

const STORAGE_KEY = 'csc817_interactive_lab_progress_v1';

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
    studentName: 'MSc Student',
    matricNumber: 'CS-MSC-817',
    weeks,
    midCourseBestScore: null,
    midCourseAttempts: 0,
    capstone: {
      projectTitle: 'Campus Low-Bandwidth Resource Portal',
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
  // Labs (20%): Average across Weeks 1-13 (each week = 60% lab checks + 40% quiz mastery)
  let weeklyLabPctSum = 0;
  let completedWeeks = 0;
  let overallStepsDone = 0;
  const totalSteps = 14 * 4; // 4 milestones per week

  for (let w = 1; w <= 14; w++) {
    const wp = state.weeks[w] ?? createDefaultWeekProgress();
    const demoLabRatio =
      wp.labChecksTotal > 0
        ? Math.min(1, wp.labChecksPassed.length / wp.labChecksTotal)
        : 0;
    const assessmentRatio =
      wp.labAssessmentBestScore !== undefined && wp.labAssessmentBestScore !== null
        ? Math.min(1, wp.labAssessmentBestScore / 100)
        : 0;
    const labRatio = Math.max(demoLabRatio, assessmentRatio);
    const quizRatio = wp.quizBestScore / 100;

    if (w <= 13) {
      weeklyLabPctSum += labRatio * 0.65 + quizRatio * 0.35;
      const weekDoneSteps =
        (wp.conceptsRead ? 1 : 0) +
        (wp.visualizerExplored ? 1 : 0) +
        (labRatio >= 0.7 ? 1 : 0) +
        (wp.quizBestScore >= 70 ? 1 : 0);
      overallStepsDone += weekDoneSteps;
      if (weekDoneSteps >= 3) {
        completedWeeks += 1;
      }
    } else {
      // Week 14 integrates Capstone Studio (20%) and Final Mock Exam (50%)
      const capstoneDone =
        state.capstone.completedCriteria.length >= CAPSTONE_RUBRIC_CRITERIA.length;
      const finalPassed = (state.finalExamBestScore ?? 0) >= 70;
      const week14Steps =
        (wp.conceptsRead ? 1 : 0) +
        (wp.visualizerExplored ? 1 : 0) +
        (capstoneDone ? 1 : 0) +
        (finalPassed ? 1 : 0);
      overallStepsDone += week14Steps;
      if (week14Steps >= 3) {
        completedWeeks += 1;
      }
    }
  }

  const labsScore = Number(((weeklyLabPctSum / 13) * 20).toFixed(1));
  const midCourseScore = Number(
    (((state.midCourseBestScore ?? 0) / 100) * 10).toFixed(1)
  );
  const capstoneRatio =
    CAPSTONE_RUBRIC_CRITERIA.length > 0
      ? state.capstone.completedCriteria.length / CAPSTONE_RUBRIC_CRITERIA.length
      : 0;
  const capstoneScore = Number((capstoneRatio * 20).toFixed(1));
  const finalExamScore = Number(
    (((state.finalExamBestScore ?? 0) / 100) * 50).toFixed(1)
  );

  const totalScore = Number(
    (labsScore + midCourseScore + capstoneScore + finalExamScore).toFixed(1)
  );

  const letterGrade =
    totalScore >= 70
      ? 'A (Distinction)'
      : totalScore >= 60
      ? 'B (Credit)'
      : totalScore >= 50
      ? 'C (Pass)'
      : 'In Progress';

  return {
    labsScore,
    midCourseScore,
    capstoneScore,
    finalExamScore,
    totalScore,
    completedWeeks,
    overallCompletionPct: Math.round((overallStepsDone / totalSteps) * 100),
    letterGrade,
  };
}

interface ProgressContextValue {
  state: CourseProgressState;
  grades: GradeSummary;
  setStudentName: (name: string) => void;
  setMatricNumber: (matric: string) => void;
  toggleTheme: () => void;
  markConceptsRead: (week: number) => void;
  markVisualizerExplored: (week: number) => void;
  updateLabChecks: (week: number, passedIds: string[], totalCount: number) => void;
  recordLabAssessment: (week: number, scorePct: number, mode: 'independent' | 'guided') => void;
  recordQuizResult: (week: number, scorePct: number) => void;
  recordMidCourseResult: (scorePct: number) => void;
  recordFinalExamResult: (scorePct: number) => void;
  updateCapstone: (patch: Partial<CourseProgressState['capstone']>) => void;
  setLastVisitedWeek: (week: number) => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; error?: string };
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<CourseProgressState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CourseProgressState;
        const base = createDefaultState();
        return {
          ...base,
          ...parsed,
          weeks: { ...base.weeks, ...(parsed.weeks || {}) },
          capstone: { ...base.capstone, ...(parsed.capstone || {}) },
        };
      }
    } catch {
      // Fallback to default state
    }
    return createDefaultState();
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
      setStudentName: (name) =>
        setState((prev) => ({ ...prev, studentName: name })),
      setMatricNumber: (matric) =>
        setState((prev) => ({ ...prev, matricNumber: matric })),
      toggleTheme: () =>
        setState((prev) => ({
          ...prev,
          theme: prev.theme === 'dark' ? 'light' : 'dark',
        })),
      markConceptsRead: (week) =>
        setState((prev) => {
          const cur = prev.weeks[week] ?? createDefaultWeekProgress();
          if (cur.conceptsRead) return prev;
          return {
            ...prev,
            weeks: { ...prev.weeks, [week]: { ...cur, conceptsRead: true } },
          };
        }),
      markVisualizerExplored: (week) =>
        setState((prev) => {
          const cur = prev.weeks[week] ?? createDefaultWeekProgress();
          if (cur.visualizerExplored) return prev;
          return {
            ...prev,
            weeks: {
              ...prev.weeks,
              [week]: { ...cur, visualizerExplored: true },
            },
          };
        }),
      updateLabChecks: (week, passedIds, totalCount) =>
        setState((prev) => {
          const cur = prev.weeks[week] ?? createDefaultWeekProgress();
          const mergedPassed = Array.from(
            new Set([...cur.labChecksPassed, ...passedIds])
          );
          if (
            mergedPassed.length === cur.labChecksPassed.length &&
            cur.labChecksTotal === totalCount
          ) {
            return prev;
          }
          return {
            ...prev,
            weeks: {
              ...prev.weeks,
              [week]: {
                ...cur,
                labChecksPassed: mergedPassed,
                labChecksTotal: totalCount,
              },
            },
          };
        }),
      recordLabAssessment: (week, scorePct, mode) =>
        setState((prev) => {
          const cur = prev.weeks[week] ?? createDefaultWeekProgress();
          const rounded = Math.round(scorePct);
          const prevBest = cur.labAssessmentBestScore ?? -1;
          const nextBest = Math.max(prevBest, rounded);
          const nextMode =
            rounded > prevBest
              ? mode
              : rounded === prevBest && cur.labAssessmentMode === 'guided' && mode === 'independent'
              ? 'independent'
              : cur.labAssessmentMode ?? mode;
          return {
            ...prev,
            weeks: {
              ...prev.weeks,
              [week]: {
                ...cur,
                labAssessmentBestScore: nextBest,
                labAssessmentMode: nextMode,
                labAssessmentAttempts: (cur.labAssessmentAttempts ?? 0) + 1,
              },
            },
          };
        }),
      recordQuizResult: (week, scorePct) =>
        setState((prev) => {
          const cur = prev.weeks[week] ?? createDefaultWeekProgress();
          return {
            ...prev,
            weeks: {
              ...prev.weeks,
              [week]: {
                ...cur,
                quizBestScore: Math.max(cur.quizBestScore, Math.round(scorePct)),
                quizAttempts: cur.quizAttempts + 1,
              },
            },
          };
        }),
      recordMidCourseResult: (scorePct) =>
        setState((prev) => ({
          ...prev,
          midCourseBestScore: Math.max(
            prev.midCourseBestScore ?? 0,
            Math.round(scorePct)
          ),
          midCourseAttempts: prev.midCourseAttempts + 1,
        })),
      recordFinalExamResult: (scorePct) =>
        setState((prev) => ({
          ...prev,
          finalExamBestScore: Math.max(
            prev.finalExamBestScore ?? 0,
            Math.round(scorePct)
          ),
          finalExamAttempts: prev.finalExamAttempts + 1,
        })),
      updateCapstone: (patch) =>
        setState((prev) => ({
          ...prev,
          capstone: { ...prev.capstone, ...patch },
        })),
      setLastVisitedWeek: (week) =>
        setState((prev) =>
          prev.lastVisitedWeek === week
            ? prev
            : { ...prev, lastVisitedWeek: week }
        ),
      exportProgressJson: () => JSON.stringify(state, null, 2),
      importProgressJson: (raw) => {
        try {
          const parsed = JSON.parse(raw) as CourseProgressState;
          if (!parsed || typeof parsed !== 'object' || !parsed.weeks) {
            return { ok: false, error: 'Invalid progress file format.' };
          }
          const base = createDefaultState();
          setState({
            ...base,
            ...parsed,
            weeks: { ...base.weeks, ...parsed.weeks },
            capstone: { ...base.capstone, ...(parsed.capstone || {}) },
          });
          return { ok: true };
        } catch {
          return { ok: false, error: 'Could not parse JSON file.' };
        }
      },
      resetProgress: () => {
        const fresh = createDefaultState();
        setState(fresh);
      },
    }),
    [state, grades]
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
