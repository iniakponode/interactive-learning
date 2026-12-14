import type { LessonAnimation } from '../../../../docs/lesson-animation.js';

type Stage = [action: string, statement: string, explanation: string, state: string, question?: string];

function readState(state: string) {
  return state.split('|').map((entry) => {
    const separator = entry.indexOf('=');
    return [entry.slice(0, separator), entry.slice(separator + 1)] as const;
  });
}

export function trace(title: string, takeaway: string, ...stages: Stage[]): LessonAnimation {
  return {
    title,
    takeaway,
    frames: stages.map(([action, statement, explanation, state, question], index) => {
      const previousState = stages[index - 1]?.[3];
      const before = new Map(previousState ? readState(previousState) : []);
      return {
        title: action,
        statement,
        explanation,
        question,
        items: readState(state).map(([label, value]) => ({
          label,
          value,
          previous: before.get(label),
          focus: index > 0 && before.get(label) !== value,
        })),
      };
    }),
  };
}
