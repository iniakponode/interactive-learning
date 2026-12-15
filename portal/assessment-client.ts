type AssessmentKind = 'quiz' | 'midterm';
type AssessmentFeedback = { correctIndex: number; explanation: string };

interface LabGrade {
  courseId: string;
  unitId: string;
  scorePct: number;
  attemptMode: 'independent' | 'guided';
  studentName: string;
  matricNumber: string;
  sha256: string;
}

interface PortalAssessmentClient {
  assessmentMaterial(kind: AssessmentKind | 'lab', unitId: string): Promise<unknown>;
  submitAssessment(kind: AssessmentKind, unitId: string, answers: number[]): Promise<{
    correctCount: number;
    scorePct: number;
    feedback: AssessmentFeedback[];
    saved?: boolean;
    preview?: boolean;
  }>;
  submitLabScore(input: LabGrade): Promise<{ synced?: boolean; queued?: boolean; preview?: boolean; reason?: string }>;
  recordPublicPage(page: string): void;
}

export async function submitLabGrade(input: LabGrade) {
  const result = await assessmentClient().submitLabScore(input);
  if (!result.synced && !result.queued && !result.preview) throw new Error(assessmentError({ code: result.reason }));
  return result;
}

export function assessmentClient() {
  const client = (window as Window & { CSPortalAuth?: PortalAssessmentClient }).CSPortalAuth;
  if (!client) throw new Error('Open this course from the learning portal to access graded activities.');
  return client;
}

export function recordPublicPage(page: string) {
  (window as Window & { CSPortalAuth?: PortalAssessmentClient }).CSPortalAuth?.recordPublicPage(page);
}

export function assessmentError(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === 'functions/failed-precondition') return 'Graded activities are locked while this course is public.';
  if (code === 'functions/permission-denied' || code === 'functions/unauthenticated') {
    return 'Sign in with an account authorised for this course.';
  }
  return 'The assessment could not be reached. Check your connection and try again.';
}
