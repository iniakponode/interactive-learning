export type CourseView =
  | { type: 'dashboard' }
  | { type: 'week'; weekNumber: number }
  | { type: 'midsemester' }
  | { type: 'project' }
  | { type: 'final-exam' };

export type PhaseGroup =
  | 'Foundations, ADTs & Complexity'
  | 'Linear Structures & Recursion'
  | 'Searching, Sorting & Hashing'
  | 'Trees, Heaps, Graphs & Synthesis';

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
  pythonLabGoal: string;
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
  quizBestScore: number;
  quizAttempts: number;
}

export interface ProjectChecklistState {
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
  midSemesterBestScore: number | null; // Weight: 10%
  midSemesterAttempts: number;
  project: ProjectChecklistState;      // Weight: 10%
  finalExamBestScore: number | null;   // Weight: 70%
  finalExamAttempts: number;
  lastVisitedWeek: number;
  theme: 'light' | 'dark';
}

export interface GradeSummary {
  labsScore: number;         // out of 10
  midSemesterScore: number;  // out of 10
  projectScore: number;      // out of 10
  finalExamScore: number;    // out of 70
  totalScore: number;        // out of 100
  completedWeeks: number;
  overallCompletionPct: number;
  letterGrade: string;
}
