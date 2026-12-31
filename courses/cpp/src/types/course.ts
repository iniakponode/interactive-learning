export type PhaseGroup =
  | 'Foundations, Syntax & Control Flow'
  | 'Functions, Collections & Strings'
  | 'Memory, Classes & File I/O'
  | 'Inheritance, Polymorphism & Capstone'
  | 'Desktop GUI Applications';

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
  milestone?: 'mid-semester' | 'project' | 'exam';
  implemented: boolean;
}

export type CourseView =
  | { type: 'dashboard' }
  | { type: 'week'; week: number }
  | { type: 'mid-semester' }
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
  domainChoice: string;
  problemStatement: string;
  completedCriteria: string[];
  notes: Record<string, string>;
}

export interface CourseProgressState {
  version: number;
  studentName: string;
  matricNumber: string;
  weeks: Record<number, WeekProgress>;
  midSemesterBestScore: number | null;
  midSemesterAttempts: number;
  project: ProjectDraft;
  finalExamBestScore: number | null;
  finalExamAttempts: number;
  lastVisitedWeek: number;
  theme: 'light' | 'dark';
}

export interface GradeSummary {
  labsScore: number; // out of 12
  midSemesterScore: number; // out of 6
  projectScore: number; // out of 12
  finalExamScore: number; // out of 70
  totalScore: number; // out of 100
  completedWeeks: number;
  overallCompletionPct: number;
}
