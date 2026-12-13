import React from 'react';
import { CheckCircle2, Circle, HelpCircle, ShieldCheck } from 'lucide-react';
import { LabCheckItem } from '../../types/course';

interface LabVerifierProps {
  checks: LabCheckItem[];
  passedIds: string[];
  lastCode: string;
  lastOutput: string;
  title?: string;
}

export const LabVerifier: React.FC<LabVerifierProps> = ({
  checks,
  passedIds,
  lastCode,
  lastOutput,
  title = 'Automated Python Lab Verification',
}) => {
  const effectiveChecks = checks.map((c) => {
    const livePass = Boolean(lastOutput) && c.verify(lastCode, lastOutput);
    return {
      ...c,
      effectivePassed: livePass || passedIds.includes(c.id),
    };
  });

  const passedCount = effectiveChecks.filter((c) => c.effectivePassed).length;
  const allDone = checks.length > 0 && passedCount === checks.length;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className={`w-5 h-5 ${allDone ? 'text-emerald-500' : 'text-amber-600 dark:text-amber-400'}`}
          />
          <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{title}</h3>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            allDone
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {passedCount} / {checks.length} checks passed
        </span>
      </div>

      <div className="space-y-2">
        {effectiveChecks.map((c) => (
          <div
            key={c.id}
            className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs ${
              c.effectivePassed
                ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-slate-700 dark:text-slate-300'
            }`}
          >
            {c.effectivePassed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <p className="font-semibold">{c.label}</p>
              {!c.effectivePassed && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <HelpCircle className="w-3 h-3 shrink-0" />
                  Hint: {c.hint}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
