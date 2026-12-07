import React, { useEffect } from 'react';
import { CheckCircle2, Circle, HelpCircle, ShieldCheck } from 'lucide-react';
import { LabCheckItem } from '../../types/course';
import { useProgress } from '../../store/progressStore';

interface LabVerifierProps {
  week: number;
  title?: string;
  checks: LabCheckItem[];
}

export const LabVerifier: React.FC<LabVerifierProps> = ({
  week,
  title = 'Automated Lab Verification',
  checks,
}) => {
  const { state, updateLabChecks } = useProgress();
  const savedPassed = state.weeks[week]?.labChecksPassed ?? [];

  // Persist newly passed checks automatically
  useEffect(() => {
    const currentlyPassed = checks.filter((c) => c.passed).map((c) => c.id);
    if (currentlyPassed.length > 0 || checks.length > 0) {
      updateLabChecks(week, currentlyPassed, checks.length);
    }
  }, [week, checks, updateLabChecks]);

  const effectiveChecks = checks.map((c) => ({
    ...c,
    effectivePassed: c.passed || savedPassed.includes(c.id),
  }));

  const passedCount = effectiveChecks.filter((c) => c.effectivePassed).length;
  const allDone = checks.length > 0 && passedCount === checks.length;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className={`w-5 h-5 ${
              allDone
                ? 'text-emerald-500'
                : 'text-indigo-600 dark:text-indigo-400'
            }`}
          />
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h3>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            allDone
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {passedCount} / {checks.length} Checks Passed
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-4">
        <div
          className={`h-full transition-all duration-300 ${
            allDone ? 'bg-emerald-500' : 'bg-indigo-600 dark:bg-indigo-500'
          }`}
          style={{
            width: `${checks.length ? (passedCount / checks.length) * 100 : 0}%`,
          }}
        />
      </div>

      <ul className="space-y-2.5">
        {effectiveChecks.map((item) => (
          <li
            key={item.id}
            className={`rounded-xl p-3 border transition-colors ${
              item.effectivePassed
                ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900'
                : 'bg-slate-50/70 border-slate-200 dark:bg-slate-800/40 dark:border-slate-800'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {item.effectivePassed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-medium ${
                    item.effectivePassed
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {item.label}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {item.description}
                </p>
                {!item.effectivePassed && item.hint && (
                  <p className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 mt-1.5">
                    <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Hint: {item.hint}</span>
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
