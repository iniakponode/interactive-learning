import React from 'react';
import { BookOpen, CheckSquare, Download, Square } from 'lucide-react';
import { PROJECT_RUBRIC_CRITERIA } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';

const DOMAINS = [
  'Flood-Risk Screening',
  'Pollution & Water Anomaly Detection',
  'Mangrove & Vegetation NDVI Change',
  'Waste Classification & Resource Management',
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
      `# Environmental Artificial Intelligence — Capstone Report & Model Card`,
      ``,
      `- **Student:** ${state.studentName} (${state.matricNumber})`,
      `- **Application Domain:** ${state.project.domainChoice}`,
      `- **Project Title:** ${state.project.projectTitle}`,
      `- **Rubric Readiness:** ${totalPct}% (${weightedMarks} / 12 marks)`,
      `- **Operational Disclaimer:** Teaching prototype only — NOT an operational warning system.`,
      ``,
      `## Problem Definition, Provenance & Limitations`,
      state.project.problemStatement || '_Pending specification, data provenance, and limitations._',
      ``,
      `## Capstone Rubric Checklist (20% / 25% / 25% / 15% / 15%)`,
      ...PROJECT_RUBRIC_CRITERIA.map((c) => {
        const done = state.project.completedCriteria.includes(c.id);
        const note = state.project.notes[c.id] || 'No notes recorded yet.';
        return `- [${done ? 'x' : ' '}] **${c.label}** — ${note}`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `env-ai-capstone-model-card-${state.matricNumber || 'student'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
            <BookOpen className="w-4 h-4" />
            Week 14 Capstone Project · 12% Syllabus Weight
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Environmental AI Capstone &amp; Model Card Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Deliver a reproducible prototype (flood screening, pollution anomaly detection,
            mangrove NDVI change, or waste classification) with provenance notes, baseline
            comparison, spatial/temporal split, and an ethical Model Card.
          </p>
        </div>
        <button
          type="button"
          onClick={exportMarkdown}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Model Card (.md)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Select Environmental Domain
            <select
              value={state.project.domainChoice}
              onChange={(e) => updateProject({ domainChoice: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
            >
              {DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Project Title
            <input
              type="text"
              value={state.project.projectTitle}
              onChange={(e) => updateProject({ projectTitle: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
            />
          </label>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Problem Statement, Provenance &amp; Limitations
            <textarea
              rows={5}
              value={state.project.problemStatement}
              onChange={(e) => updateProject({ problemStatement: e.target.value })}
              placeholder="Document dataset source & license, baseline metric, spatial/temporal split, and key limitations..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Capstone Rubric (20% / 25% / 25% / 15% / 15%)
          </h2>
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
            Readiness: {totalPct}% ({weightedMarks} / 12 marks)
          </span>
        </div>

        <div className="space-y-3">
          {PROJECT_RUBRIC_CRITERIA.map((crit) => {
            const done = state.project.completedCriteria.includes(crit.id);
            return (
              <div
                key={crit.id}
                className={`rounded-xl border p-4 transition ${
                  done
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleProjectCriterion(crit.id)}
                  className="flex items-start gap-2.5 text-left w-full cursor-pointer"
                >
                  {done ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{crit.label}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {crit.description}
                    </p>
                  </div>
                </button>
                <input
                  type="text"
                  value={state.project.notes[crit.id] || ''}
                  onChange={(e) =>
                    updateProject({ notes: { ...state.project.notes, [crit.id]: e.target.value } })
                  }
                  placeholder="Add provenance, baseline metric, split evidence, or ethics notes..."
                  className="mt-2.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
