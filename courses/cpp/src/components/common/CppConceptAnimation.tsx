import { useEffect, useRef, useState } from 'react';
import { mountLessonAnimation, type LessonAnimation } from '../../../../../docs/lesson-animation.js';

function CppAnimation({ example }: { example: LessonAnimation }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    return mountLessonAnimation(host.current, [example]);
  }, [example]);
  return <div ref={host} />;
}

export function CppConceptAnimation({ example }: { example: LessonAnimation }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="rounded-xl border border-blue-200 bg-blue-50/70 dark:border-blue-900 dark:bg-blue-950/40"
      onToggle={event => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer px-3 py-2.5 text-sm font-semibold text-blue-900 dark:text-blue-200">
        Animate this concept
      </summary>
      {open && <div className="px-3 pb-3"><CppAnimation example={example} /></div>}
    </details>
  );
}

export function CppWeekAnimations({ examples, concepts }: {
  examples: LessonAnimation[];
  concepts: { heading: string }[];
}) {
  const [selected, setSelected] = useState(0);
  return (
    <section className="space-y-4" aria-label="C++ concept animations">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">C++ concept animations</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Choose a concept and step through its example. Compare the C++ statement with the state it produces.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {concepts.map((concept, index) => (
          <button
            type="button"
            key={concept.heading}
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className={index === selected
              ? 'rounded-lg border border-blue-700 bg-blue-700 px-3 py-2 text-sm font-semibold text-white'
              : 'rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800'}
          >
            {concept.heading}
          </button>
        ))}
      </div>
      <CppAnimation example={examples[selected]} />
    </section>
  );
}
