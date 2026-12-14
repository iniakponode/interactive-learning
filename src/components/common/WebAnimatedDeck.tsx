import { useEffect, useRef } from 'react';
import { WEB_WEEK_ANIMATIONS } from '../../data/webAnimations';
import { CONCEPT_DIAGRAMS } from '../../data/conceptDiagrams';
import { fromFigure, fromWalkthrough, mountLessonAnimation } from '../../../docs/lesson-animation.js';

// One starting example per week, chosen to match the lesson's core task.
const startingExamples = [2, 0, 1, 1, 1, 1, 1, 0, 1, 2, 0, 3, 2, 0];

export function WebAnimatedDeck({ week }: { week: number }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const worked = (CONCEPT_DIAGRAMS[week] ?? []).map(fromFigure);
    const first = startingExamples[week - 1] ?? 0;
    const walkthroughs = WEB_WEEK_ANIMATIONS[week] ? [fromWalkthrough(WEB_WEEK_ANIMATIONS[week].title, WEB_WEEK_ANIMATIONS[week].steps)] : [];
    const examples = [worked[first], ...worked.filter((_, index) => index !== first), ...walkthroughs].filter(Boolean);
    return mountLessonAnimation(host.current, examples);
  }, [week]);

  return <div ref={host} />;
}
