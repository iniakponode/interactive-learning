export type CourseView =
  | { type: 'dashboard' }
  | { type: 'week'; weekNumber: number }
  | { type: 'midcourse' }
  | { type: 'capstone' }
  | { type: 'final-exam' };

export type PhaseGroup =
  | 'Foundations & Protocols'
  | 'Web Standards & Client-Side'
  | 'Server, Data & APIs'
  | 'Ops, Security & Research';

export interface ConceptCard {
  title: string;
  plainEnglish: string;
  keyPoints: string[];
  academicNote: string;
}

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
  description: string;
  passed: boolean;
  hint?: string;
}

export interface AcademicReference {
  label: string;
  url?: string;
}

export interface WeekMeta {
  week: number;
  shortTitle: string;
  title: string;
  group: PhaseGroup;
  summary: string;
  learningOutcome: string;
  suggestedPractical: string;
  sandboxEngine: 'Protocol Simulator' | 'Live Web Sandbox' | 'Pyodide (Python WASM)' | 'sql.js (SQLite WASM)' | 'Security & Perf Lab' | 'Capstone Studio';
  estimatedMinutes: number;
  references: AcademicReference[];
  implemented: boolean;
}

export interface WeekProgress {
  conceptsRead: boolean;
  visualizerExplored: boolean;
  labChecksPassed: string[];
  labChecksTotal: number;
  labAssessmentBestScore?: number | null;
  labAssessmentMode?: 'independent' | 'guided' | null;
  labAssessmentAttempts?: number;
  quizBestScore: number; // 0 to 100
  quizAttempts: number;
}

export interface CapstoneChecklistState {
  projectTitle: string;
  problemStatement: string;
  completedCriteria: string[];
  notes: Record<string, string>;
}

export interface CourseProgressState {
  version: number;
  studentName: string;
  matricNumber?: string;
  weeks: Record<number, WeekProgress>;
  midCourseBestScore: number | null; // 0 to 100 (Weight: 10%)
  midCourseAttempts: number;
  capstone: CapstoneChecklistState; // Weight: 20%
  finalExamBestScore: number | null; // 0 to 100 (Weight: 50%)
  finalExamAttempts: number;
  lastVisitedWeek: number;
  theme: 'light' | 'dark';
}

export interface GradeSummary {
  labsScore: number;        // out of 20
  midCourseScore: number;   // out of 10
  capstoneScore: number;    // out of 20
  finalExamScore: number;   // out of 50
  totalScore: number;       // out of 100
  completedWeeks: number;
  overallCompletionPct: number;
  letterGrade: string;
}
