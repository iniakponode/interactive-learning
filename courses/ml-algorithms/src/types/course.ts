export type PhaseGroup =
  | 'Foundations, Math & Data'
  | 'Supervised Learning & Ensembles'
  | 'Unsupervised, Neural & RL'
  | 'Theory, Evaluation & Responsible ML';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  weekRef?: number;
}

export interface LabCheckItem {
  id: string;
  label: string;
  hint: string;
  verify: (code: string, stdout: string) => boolean;
}

export interface SyllabusWeek {
  week: number;
  title: string;
  shortTitle: string;
  phase: PhaseGroup;
  coreConcepts: string;
  learningOutcome: string;
  labTitle: string;
  milestone?: 'mid-course' | 'project' | 'exam';
  implemented: boolean;
}

export type CourseView =
  | { type: 'dashboard' }
  | { type: 'week'; week: number }
  | { type: 'mid-course' }
  | { type: 'project' }
  | { type: 'final-exam' };

export interface WeekProgress {
  conceptsRead: boolean;
  visualizerExplored: boolean;
  labChecksPassed: string[];
  labChecksTotal: number;
  labAssessmentBestScore?: number | null;
  labAssessmentMode?: 'independent' | 'guided' | null;
  labAssessmentAttempts?: number;
  quizBestScore: number;
  quizAttempts: number;
}

export interface ProjectDraft {
  projectTitle: string;
  datasetChoice: string;
  problemStatement: string;
  completedCriteria: string[];
  notes: Record<string, string>;
}

export interface CourseProgressState {
  version: number;
  studentName: string;
  matricNumber: string;
  weeks: Record<number, WeekProgress>;
  midCourseBestScore: number | null;
  midCourseAttempts: number;
  project: ProjectDraft;
  finalExamBestScore: number | null;
  finalExamAttempts: number;
  lastVisitedWeek: number;
  theme: 'light' | 'dark';
}

export interface GradeSummary {
  labsScore: number; // out of 20
  midCourseScore: number; // out of 10
  projectScore: number; // out of 20
  finalExamScore: number; // out of 50
  totalScore: number; // out of 100
  completedWeeks: number;
  overallCompletionPct: number;
}
