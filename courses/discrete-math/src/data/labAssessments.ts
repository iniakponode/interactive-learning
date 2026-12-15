export interface LabTestCase {
  id: string;
  label: string;
  hidden?: boolean;
  weight: number;
  assertionCode: string; // Python snippet executed after user code; raises AssertionError on failure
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
