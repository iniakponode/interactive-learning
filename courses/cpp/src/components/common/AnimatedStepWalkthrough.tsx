import { useEffect, useRef } from 'react';
import { CONCEPT_DIAGRAMS } from '../../data/conceptDiagrams';
import {
  fromFigure,
  fromWalkthrough,
  mountLessonAnimation,
  type WalkthroughStep,
} from '../../../../../docs/lesson-animation.js';

export type AnimStep = WalkthroughStep;

// One starting example per week. Students can also select the other concept traces.
const startingExamples = [1, 2, 2, 1, 0, 2, 2, 2, 1, 0, 1, 1, 1, 0];

interface Props {
  week: number;
  title: string;
  subtitle?: string;
  steps: AnimStep[];
}

export function AnimatedStepWalkthrough({ week, title, subtitle, steps }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const diagrams = CONCEPT_DIAGRAMS[week] ?? [];
    const first = startingExamples[week - 1] ?? 0;
    const worked = diagrams.map(fromFigure);
    const examples = [worked[first], ...worked.filter((_, index) => index !== first),
      fromWalkthrough(title, steps, subtitle)].filter(Boolean);
    return mountLessonAnimation(host.current, examples);
  }, [week, title, subtitle, steps]);

  return <div ref={host} />;
}
