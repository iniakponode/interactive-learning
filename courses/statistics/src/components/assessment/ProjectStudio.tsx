import React from 'react';
import { BookOpen, CheckSquare, Download, Square } from 'lucide-react';
import { PROJECT_RUBRIC_CRITERIA } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';

const DOMAINS = [
  'Urban Transit Delay Analysis',
  'Hospital Queue & Waiting-Time Simulation',
  'Retail Demand & Pricing Regression Audit',
  'Sensor Reliability & Bayesian Fault Monitoring',
];

export const ProjectStudio: React.FC = () => {
  const { state, updateProject, toggleProjectCriterion } = useProgress();
  const totalPct = PROJECT_RUBRIC_CRITERIA.reduce(
    (acc, c) => acc + (state.project.completedCriteria.includes(c.id) ? c.weight : 0),
    0,
  );
  const weightedMarks = Number(((totalPct / 100) * 12).toFixed(1));

  const exportMarkdown = () => {
    const lines = [
      `# Statistical Computing (Python 3) — Integrated Capstone Report`,
      ``,
      `- **Student:** ${state.studentName} (${state.matricNumber})`,
      `- **Study Domain:** ${state.project.domainChoice}`,
      `- **Report Title:** ${state.project.projectTitle}`,
      `- **Rubric Readiness:** ${totalPct}% (${weightedMarks} / 12 marks)`,
      ``,
      `## Research Question, Data Provenance & Methodology`,
      state.project.problemStatement || '_Pending question statement, data audit notes, and uncertainty plan._',
      ``,
      `## Capstone Audit Checklist (20% / 25% / 25% / 15% / 15%)`,
      ...PROJECT_RUBRIC_CRITERIA.map((c) => {
        const done = state.project.completedCriteria.includes(c.id);
        const note = state.project.notes[c.id] || '';
        return `- [${done ? 'x' : ' '}] **${c.label}** — ${c.description}${note ? `\n  - Evidence / Notes: ${note}` : ''}`;
      }),
      ``,
      `## Required Deliverables`,
      `1. Reproducible Python 3 script/notebook with fixed PRNG seeds and zero global pre-split leakage`,
      `2. Visual diagnostics (distribution histogram, residual plot, bootstrap/posterior interval chart)`,
      `3. Plain-English executive summary reporting effect sizes, uncertainty intervals, and clear limits`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stat-computing-capstone-${state.matricNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Capstone Statistical Audit Studio (12%)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Unite data audit, stable estimation, permutation testing, bootstrap CIs, regression diagnostics, and plain-English reporting
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={exportMarkdown}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Capstone Report (.md)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Study Scope</h2>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Study Domain
            </label>
            <select
              value={state.project.domainChoice}
              onChange={(e) => updateProject({ domainChoice: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              {DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Report Title
            </label>
            <input
              type="text"
              value={state.project.projectTitle}
              onChange={(e) => updateProject({ projectTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Capstone Readiness</h2>
            <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">
              {weightedMarks} <span className="text-sm font-medium text-slate-400">/ 12 marks</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {totalPct}% of rubric milestones verified ({state.project.completedCriteria.length}/{PROJECT_RUBRIC_CRITERIA.length})
            </p>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-4">
            <div className="h-full bg-indigo-600 transition-all" style={{ width: `${totalPct}%` }} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
        <label className="block text-sm font-bold text-slate-900 dark:text-white">
          Decision Question, Statistical Methods &amp; Plain-English Limitations
        </label>
        <textarea
          rows={4}
          value={state.project.problemStatement}
          onChange={(e) => updateProject({ problemStatement: e.target.value })}
          placeholder="State your question, data audit findings, chosen estimators/tests, sensitivity checks, and limitations..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs leading-relaxed"
        />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Capstone Audit Rubric Checklist
        </h2>
        <div className="space-y-3">
          {PROJECT_RUBRIC_CRITERIA.map((c) => {
            const checked = state.project.completedCriteria.includes(c.id);
            return (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2"
              >
                <button
                  type="button"
                  onClick={() => toggleProjectCriterion(c.id)}
                  className="w-full flex items-start gap-2.5 text-left cursor-pointer"
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{c.label}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {c.description}
                    </p>
                  </div>
                </button>
                <input
                  type="text"
                  value={state.project.notes[c.id] || ''}
                  onChange={(e) =>
                    updateProject({ notes: { ...state.project.notes, [c.id]: e.target.value } })
                  }
                  placeholder="Record fixed seeds, p-values, bootstrap CIs, or residual checks..."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-[11px]"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
