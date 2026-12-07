import React from 'react';
import { Award, CheckCircle2, Circle, Download } from 'lucide-react';
import { CAPSTONE_RUBRIC_CRITERIA } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';

export const CapstoneStudio: React.FC = () => {
  const { state, grades, updateCapstone } = useProgress();
  const { capstone } = state;

  const toggleCriterion = (id: string) => {
    const exists = capstone.completedCriteria.includes(id);
    const next = exists
      ? capstone.completedCriteria.filter((c) => c !== id)
      : [...capstone.completedCriteria, id];
    updateCapstone({ completedCriteria: next });
  };

  const updateNote = (id: string, text: string) => {
    updateCapstone({ notes: { ...capstone.notes, [id]: text } });
  };

  const exportMarkdownReport = () => {
    const lines = [
      `# CSC 817 / CSC 815 — MSc Capstone Technical Report Summary`,
      ``,
      `- **Student:** ${state.studentName}`,
      `- **Project Title:** ${capstone.projectTitle || 'Untitled Project'}`,
      `- **Capstone Readiness Score:** ${grades.capstoneScore} / 20`,
      `- **Generated:** ${new Date().toISOString().slice(0, 10)}`,
      ``,
      `## Problem Statement`,
      capstone.problemStatement || '_Not yet filled in._',
      ``,
      `## Syllabus Deliverables & Verification Checklist`,
      ...CAPSTONE_RUBRIC_CRITERIA.map((c) => {
        const done = capstone.completedCriteria.includes(c.id);
        const note = capstone.notes[c.id] ? `\n  - Evidence / Notes: ${capstone.notes[c.id]}` : '';
        return `- [${done ? 'x' : ' '}] **${c.title}** — ${c.description}${note}`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'csc817-capstone-report-summary.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <header className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-bold mb-2">
            <Award className="w-4 h-4" />
            Syllabus Weight: 20% • Week 14 Project &amp; Technical Report
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Capstone Project Readiness Studio
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 max-w-2xl">
            Track your full-stack MSc project (e.g., Campus Resource Portal or Low-Bandwidth Service) against every CSC 817 syllabus requirement and export a clean Markdown report summary.
          </p>
        </div>
        <button
          type="button"
          onClick={exportMarkdownReport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          Export Report (.md)
        </button>
      </header>

      {/* Project Overview Inputs */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Capstone Project Title
            </label>
            <input
              type="text"
              value={capstone.projectTitle}
              onChange={(e) => updateCapstone({ projectTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium"
            />
          </div>
          <div className="flex flex-col justify-end">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Rubric Completion ({capstone.completedCriteria.length} / {CAPSTONE_RUBRIC_CRITERIA.length})
              </span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {grades.capstoneScore} / 20 pts
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${(grades.capstoneScore / 20) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Problem Statement &amp; Research Question
          </label>
          <textarea
            rows={2}
            value={capstone.problemStatement}
            onChange={(e) => updateCapstone({ problemStatement: e.target.value })}
            placeholder="Describe the real-world problem your secure web application solves and the performance/security hypothesis you will evaluate..."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
        </div>
      </section>

      {/* 8 Rubric Criteria */}
      <section className="grid md:grid-cols-2 gap-4">
        {CAPSTONE_RUBRIC_CRITERIA.map((c) => {
          const checked = capstone.completedCriteria.includes(c.id);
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
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {c.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {c.description}
                  </p>
                </div>
              </button>
              <input
                type="text"
                value={capstone.notes[c.id] || ''}
                onChange={(e) => updateNote(c.id, e.target.value)}
                placeholder="Add evidence link, test metric, or design note..."
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
          );
        })}
      </section>
    </div>
  );
};
