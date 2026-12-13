import React from 'react';
import { BookOpen, CheckSquare, Download, Square } from 'lucide-react';
import { PROJECT_RUBRIC_CRITERIA } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';

const DOMAINS = [
  'Student Results Manager',
  'Library Inventory & Loan Tracker',
  'Personal & Departmental Expense Tracker',
  'Course Attendance & Lab Audit Utility',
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
      `# COS 202 Computer Programming II (Python 3) — Capstone Technical Report`,
      ``,
      `- **Student:** ${state.studentName} (${state.matricNumber})`,
      `- **Application Domain:** ${state.project.domainChoice}`,
      `- **Project Title:** ${state.project.projectTitle}`,
      `- **Rubric Readiness:** ${totalPct}% (${weightedMarks} / 12 marks)`,
      ``,
      `## Requirements, Architecture & Test Plan`,
      state.project.problemStatement || '_Pending functional specification, layered design, and test plan._',
      ``,
      `## Capstone Rubric Checklist (25% / 25% / 20% / 15% / 15%)`,
      ...PROJECT_RUBRIC_CRITERIA.map((c) => {
        const done = state.project.completedCriteria.includes(c.id);
        const note = state.project.notes[c.id] || '';
        return `- [${done ? 'x' : ' '}] **${c.label}** — ${c.description}${note ? `\n  - Evidence / Notes: ${note}` : ''}`;
      }),
      ``,
      `## Required Deliverables`,
      `1. Layered Python 3 source modules (\`models.py\`, \`service.py\`, \`storage.py\`, \`main.py\`)`,
      `2. Automated \`unittest\` suite covering normal, boundary, empty, and invalid-input cases`,
      `3. UTF-8 CSV sample data + run instructions + individual oral / live-coding defence`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cos202-python-capstone-${state.matricNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Capstone Project &amp; Architecture Studio (12%)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Build a Python program with a menu. Use separate functions to read input,
              apply the program rules and save records to a CSV file. Use <code>unittest</code>
              {' '}to show that the main tasks work.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={exportMarkdown}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Capstone Report (.md)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Project Scope</h2>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Project Domain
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
              Project Title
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
            <p className="text-3xl font-extrabold text-sky-600 dark:text-sky-400 mt-2">
              {weightedMarks} <span className="text-sm font-medium text-slate-400">/ 12 marks</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {totalPct}% of rubric milestones verified ({state.project.completedCriteria.length}/{PROJECT_RUBRIC_CRITERIA.length})
            </p>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-4">
            <div className="h-full bg-sky-600 transition-all" style={{ width: `${totalPct}%` }} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
        <label className="block text-sm font-bold text-slate-900 dark:text-white">
          Requirements, Layered Architecture &amp; Test Plan
        </label>
        <textarea
          rows={4}
          value={state.project.problemStatement}
          onChange={(e) => updateProject({ problemStatement: e.target.value })}
          placeholder="Outline your classes/dataclasses, CSV schema, exception-handling strategy, and unittest edge cases..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs leading-relaxed"
        />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Capstone Rubric Self-Audit Checklist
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
                  placeholder="Record module filenames, unittest count, or defence notes..."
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
