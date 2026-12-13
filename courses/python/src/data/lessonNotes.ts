// Combined Deep Spoken-Style Lecturer Lesson Notes for COS 202 Computer Programming II (Python 3)
// Weeks 1–14: 42 concept cards × 4 rich spoken-lecture paragraphs each (168 paragraphs total)

import { LESSON_NOTES_WEEKS_1_TO_7 } from './lessonNotesWeeks1to7';
import { LESSON_NOTES_WEEKS_8_TO_14 } from './lessonNotesWeeks8to14';

export const DISCRETE_MATH_LESSON_NOTES: Record<number, string[][]> = {
  ...LESSON_NOTES_WEEKS_1_TO_7,
  ...LESSON_NOTES_WEEKS_8_TO_14,
};

export function getLessonNoteParagraphs(week: number, cardIdx: number): string[] {
  return DISCRETE_MATH_LESSON_NOTES[week]?.[cardIdx] ?? [];
}
