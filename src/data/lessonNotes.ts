import { LESSON_NOTES_WEEKS_1_TO_7 } from './lessonNotesWeeks1to7';
import { LESSON_NOTES_WEEKS_8_TO_14 } from './lessonNotesWeeks8to14';

export const CSC817_LESSON_NOTES: Record<number, string[][]> = {
  ...LESSON_NOTES_WEEKS_1_TO_7,
  ...LESSON_NOTES_WEEKS_8_TO_14,
};

export function getLessonNoteParagraphs(week: number, cardIndex: number): string[] {
  const weekNotes = CSC817_LESSON_NOTES[week];
  if (!weekNotes) return [];
  return weekNotes[cardIndex] ?? [];
}
