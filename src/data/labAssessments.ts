export interface LabTestCase {
  id: string;
  label: string;
  hidden?: boolean;
  weight: number;
  assertionCode: string; // JavaScript snippet executed with assert(cond, msg) in isolated scope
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

export const CSC817_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {};
