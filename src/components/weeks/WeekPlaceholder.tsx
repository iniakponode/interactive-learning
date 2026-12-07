import React from 'react';
import { Hammer } from 'lucide-react';
import { WeekMeta } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';

interface WeekPlaceholderProps {
  meta: WeekMeta;
  onNavigateWeek: (week: number) => void;
}

export const WeekPlaceholder: React.FC<WeekPlaceholderProps> = ({
  meta,
  onNavigateWeek,
}) => {
  const notice = (
    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
      <Hammer className="w-8 h-8 text-indigo-500 mx-auto" />
      <h3 className="font-bold text-slate-900 dark:text-white">
        Week {meta.week} Interactive Module — Scheduled in Next Build Phase
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
        This week&apos;s interactive animation, live {meta.sandboxEngine}, automated lab verification, and graded quiz are being built incrementally as part of our 6-phase roadmap.
      </p>
    </div>
  );

  return (
    <LessonLayout
      meta={meta}
      concepts={[
        {
          title: meta.title,
          plainEnglish: meta.summary,
          keyPoints: [
            `Learning Outcome: ${meta.learningOutcome}`,
            `Practical Focus: ${meta.suggestedPractical}`,
          ],
          academicNote:
            'Full plain-English concept cards, interactive visualizer, live sandbox, and quiz will populate here.',
        },
      ]}
      visualizer={notice}
      lab={notice}
      quiz={notice}
      onNavigateWeek={onNavigateWeek}
    />
  );
};
