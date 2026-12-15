export interface LabTestCase {
  id: string;
  label: string;
  weight: number;
  hidden?: boolean;
  assertionCode: string;
}

export interface WeeklyLabAssessment {
  week: number;
  title: string;
  prompt: string;
  starterCode: string;
  referenceSolution: string;
  hints: [string, string];
  testCases: LabTestCase[];
}

export const DISCRETE_MATH_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {};
