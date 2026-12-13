import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { ProjectStudio } from '../assessments/ProjectStudio';
import { FinalMockExam } from '../assessments/FinalMockExam';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Choosing the Right Data Structure by Access Pattern',
    plainEnglish:
      'There is no single "best" data structure! Strong engineers match the structure to the dominant operations: Hash Table (dict/set) for O(1) exact lookups, Balanced BST/Sorted Array for range queries & ordered iteration, Deque/Circular Buffer for FIFO queues, Heap for priority scheduling, and Adjacency List Graph for networks.',
    keyPoints: [
      'Real systems combine structures—e.g., an LRU Cache combines a Hash Map (O(1) lookup) + Doubly Linked List (O(1) recency move)!',
      'Optional advanced structures: Disjoint Sets (Union-Find) for fast connectivity queries, and B-Trees for disk/database indexing.',
    ],
    academicNote:
      'Defending structure selection with Big-O derivations and reproducible timeit benchmarks is the capstone PGD outcome.',
  },
  {
    title: 'Integrated Project & Final Examination Defense',
    plainEnglish:
      'Your Integrated Project (10% weight) should combine at least 3 data structures (including at least 1 manually implemented Python ADT), include automated edge-case unit tests, compare an alternative approach, and present reproducible timing benchmarks.',
    keyPoints: [
      'Rubric breakdown: Correctness 35%, Design 25%, Testing 20%, Analysis 15%, Presentation 5%.',
      'Final Examination (70% weight): Practice manual traces (linked lists, postfix stacks, BST deletions, Dijkstra) and complexity analysis below.',
    ],
    academicNote:
      'Use Tab 3 (Integrated Project Studio) to export your Markdown report checklist and Tab 4 for the 70% Final Mock Exam.',
  },
];

const DECISION_GUIDE = [
  { need: 'Fast Exact Lookup by Key', best: 'Hash Table (dict / set)', cost: 'O(1) expected', alt: 'Sorted list + bisect O(log n)' },
  { need: 'Ordered / Range Queries', best: 'Balanced BST (AVL) / bisect', cost: 'O(log n)', alt: 'Hash table (cannot do range efficiently)' },
  { need: 'FIFO Waiting Line / Buffer', best: 'Circular Queue / collections.deque', cost: 'O(1) ends', alt: 'list.pop(0) (avoid: O(n)!)' },
  { need: 'Highest-Priority Task First', best: 'Binary Heap (heapq)', cost: 'O(log n) push/pop', alt: 'Re-sorting list every step O(n log n)' },
  { need: 'Shortest Path on Road Network', best: 'Adjacency List Graph + Dijkstra', cost: 'O((V+E) log V)', alt: 'BFS (only if unweighted)' },
];

export const Week14Integration: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[13];
  const [selectedIdx, setSelectedIdx] = useState(0);

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        Interactive Data Structure Selection Decision Matrix
      </h2>
      <div className="grid sm:grid-cols-5 gap-2">
        {DECISION_GUIDE.map((d, idx) => (
          <button
            key={d.need}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
              selectedIdx === idx
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
            }`}
          >
            {d.need}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-slate-950 text-slate-100 text-sm space-y-1 font-mono">
        <p className="text-emerald-400 font-bold">Best Choice: {DECISION_GUIDE[selectedIdx].best} ({DECISION_GUIDE[selectedIdx].cost})</p>
        <p className="text-slate-300 text-xs font-sans">Trade-off vs. Alternative: {DECISION_GUIDE[selectedIdx].alt}</p>
      </div>
    </div>
  );

  return (
    <LessonLayout
      meta={meta}
      concepts={CONCEPTS}
      visualizer={visualizer}
      lab={<ProjectStudio />}
      quiz={<FinalMockExam />}
      onNavigateWeek={onNavigateWeek}
    />
  );
};
