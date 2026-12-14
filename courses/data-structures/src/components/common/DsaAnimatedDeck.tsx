import { useEffect, useRef } from 'react';
import { DSA_WEEK_ANIMATIONS } from '../../data/dsaAnimations';
import { CONCEPT_DIAGRAMS } from '../../data/conceptDiagrams';
import { fromFigure, fromWalkthrough, mountLessonAnimation } from '../../../../../docs/lesson-animation.js';

// One starting example per week, chosen to match the lesson's core task.
const startingExamples = [2, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0];

export function DsaAnimatedDeck({ week }: { week: number }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const worked = (CONCEPT_DIAGRAMS[week] ?? []).map(fromFigure);
    const first = startingExamples[week - 1] ?? 0;
    const walkthroughs = (DSA_WEEK_ANIMATIONS[week] ?? []).map(entry => fromWalkthrough(entry.title, entry.steps));
    const examples = [worked[first], ...worked.filter((_, index) => index !== first), ...walkthroughs].filter(Boolean);
    return mountLessonAnimation(host.current, examples);
  }, [week]);

  return <div ref={host} />;
}
