import React from 'react';
import { Award, CheckCircle2, Circle, Download } from 'lucide-react';
import { PROJECT_RUBRIC_CRITERIA } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';

export const ProjectStudio: React.FC = () => {
  const { state, grades, updateProject } = useProgress();
  const { project } = state;

  const toggleCriterion = (id: string) => {
    const exists = project.completedCriteria.includes(id);
    const next = exists
      ? project.completedCriteria.filter((c) => c !== id)
      : [...project.completedCriteria, id];
    updateProject({ completedCriteria: next });
  };

  const exportMarkdown = () => {
    const lines = [
      `# CSC 723 — Data Structures & Algorithms Integrated Project Report`,
      ``,
      `- **Student:** ${state.studentName}`,
      `- **Project Title:** ${project.projectTitle}`,
      `- **Domain:** ${project.domainChoice}`,
      `- **Rubric Readiness Score:** ${grades.projectScore} / 12`,
      `- **Date:** ${new Date().toISOString().slice(0, 10)}`,
      ``,
      `## Problem Statement`,
      project.problemStatement || '_Not yet filled in._',
      ``,
      `## Project Rubric Checklist (35% / 25% / 20% / 15% / 5%)`,
      ...PROJECT_RUBRIC_CRITERIA.map((c) => {
        const done = project.completedCriteria.includes(c.id);
        const note = project.notes[c.id] ? `\n  - Evidence: ${project.notes[c.id]}` : '';
        return `- [${done ? 'x' : ' '}] **${c.title}** — ${c.description}${note}`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'csc723-dsa-project-report.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <header className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-bold mb-2">
            <Award className="w-4 h-4" />
            Syllabus Weight: 12% • Week 14 Capstone Project
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Integrated Python DSA Project Studio
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 max-w-2xl">
            Build a student-record index, library catalogue, service queue, or campus route planner combining at least 3 data structures (including 1 manual Python ADT), automated tests, and timing analysis.
          </p>
        </div>
        <button
          type="button"
          onClick={exportMarkdown}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          Export Report (.md)
        </button>
      </header>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Project Title</label>
            <input
              type="text"
              value={project.projectTitle}
              onChange={(e) => updateProject({ projectTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Chosen Problem Domain</label>
            <select
              value={project.domainChoice}
              onChange={(e) => updateProject({ domainChoice: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              <option>Student-Record Index</option>
              <option>Library Catalogue</option>
              <option>Campus Registration Service Queue</option>
              <option>Campus Route Planner (Graph + Dijkstra)</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Problem Statement &amp; Structures Compared</label>
          <textarea
            rows={2}
            value={project.problemStatement}
            onChange={(e) => updateProject({ problemStatement: e.target.value })}
            placeholder="State the 3+ data structures used, your manual ADT, and the alternative structure you benchmarked against..."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
        </div>
      </section>

      <section className="space-y-3">
        {PROJECT_RUBRIC_CRITERIA.map((c) => {
          const checked = project.completedCriteria.includes(c.id);
          return (
            <div
              key={c.id}
              className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                checked
                  ? 'bg-emerald-50/50 border-emerald-300 dark:bg-emerald-950/20 dark:border-emerald-800'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleCriterion(c.id)}
                className="w-full text-left flex items-start gap-2.5 cursor-pointer"
              >
                {checked ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{c.description}</p>
                </div>
              </button>
              <input
                type="text"
                value={project.notes[c.id] || ''}
                onChange={(e) => updateProject({ notes: { ...project.notes, [c.id]: e.target.value } })}
                placeholder="Record file name, unittest summary, or timeit result..."
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
          );
        })}
      </section>
    </div>
  );
};
