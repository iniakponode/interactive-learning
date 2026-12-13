import React from 'react';
import { BookMarked, CheckCircle2, Circle, Download } from 'lucide-react';
import { PROJECT_RUBRIC_CRITERIA } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';

export const ProjectStudio: React.FC = () => {
  const { state, updateProject, toggleProjectCriterion } = useProgress();
  const { project } = state;

  const totalPct = PROJECT_RUBRIC_CRITERIA.reduce(
    (sum, c) => (project.completedCriteria.includes(c.id) ? sum + c.weight : sum),
    0,
  );

  const exportMarkdown = () => {
    const lines = [
      `# Discrete Mathematics — Integrated Modelling Project Report`,
      ``,
      `- **Student:** ${state.studentName} (${state.matricNumber})`,
      `- **Project Title:** ${project.projectTitle}`,
      `- **Modelling Domain:** ${project.domainChoice}`,
      `- **Rubric Readiness:** ${totalPct}%`,
      ``,
      `## Mathematical Objects, Assumptions & Manual Derivations`,
      project.problemStatement || '_Not filled in yet._',
      ``,
      `## Rubric Checklist (30% / 30% / 25% / 15%)`,
      ...PROJECT_RUBRIC_CRITERIA.map((c) => {
        const done = project.completedCriteria.includes(c.id) ? 'x' : ' ';
        const note = project.notes[c.id] || '';
        return `- [${done}] **${c.label} (${c.weight}%)**${note ? ` — ${note}` : ''}`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'discrete_math_integrated_project_report.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
            <BookMarked className="w-4 h-4" />
            Week 14 Integrated Project · 10% Syllabus Weight
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Integrated Discrete Modelling Project Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Model a timetable conflict graph, network reliability system, or logic-based
            access-control system. Define mathematical objects and assumptions, derive at least two
            results manually, implement &amp; test Python 3 computations, and export your report.
          </p>
        </div>
        <button
          type="button"
          onClick={exportMarkdown}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Report (.md)
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Project Title
            <input
              type="text"
              value={project.projectTitle}
              onChange={(e) => updateProject({ projectTitle: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Suggested Modelling Domain
            <select
              value={project.domainChoice}
              onChange={(e) => updateProject({ domainChoice: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-normal"
            >
              <option>Timetable Conflict Graph</option>
              <option>Network Reliability &amp; Spanning Tree Model</option>
              <option>Logic &amp; DFA Access-Control System</option>
            </select>
          </label>
        </div>

        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          Mathematical Formulation, Assumptions &amp; Manual Derivations (≥2 Results)
          <textarea
            rows={4}
            value={project.problemStatement}
            onChange={(e) => updateProject({ problemStatement: e.target.value })}
            placeholder="Define your sets, relations, graphs, or probability space; state assumptions; and outline your two manual derivations..."
            className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-normal"
          />
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Project Rubric (30% / 30% / 25% / 15%)
          </h2>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
            Readiness: {totalPct}%
          </span>
        </div>

        <div className="space-y-3">
          {PROJECT_RUBRIC_CRITERIA.map((crit) => {
            const done = project.completedCriteria.includes(crit.id);
            return (
              <div
                key={crit.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-2"
              >
                <button
                  type="button"
                  onClick={() => toggleProjectCriterion(crit.id)}
                  className="w-full flex items-start justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="flex items-start gap-2.5">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span>
                      <strong className="text-sm text-slate-900 dark:text-white block">
                        {crit.label} ({crit.weight}%)
                      </strong>
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {crit.description}
                      </span>
                    </span>
                  </span>
                </button>
                <input
                  type="text"
                  value={project.notes[crit.id] ?? ''}
                  onChange={(e) =>
                    updateProject({ notes: { ...project.notes, [crit.id]: e.target.value } })
                  }
                  placeholder="Add proof summary, edge-case test notes, or limitations..."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
