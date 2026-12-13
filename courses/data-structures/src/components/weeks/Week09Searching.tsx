import React, { useEffect, useState } from 'react';
import { Play, Search } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Linear (Sequential) Search vs. Binary Search',
    plainEnglish:
      'Linear search checks items one by one from left to right—it works on ANY unsorted list, taking O(n) worst-case steps. Binary search requires a SORTED list: it inspects the middle element and throws away half the remaining list every single step, finding any item in 1,000,000 records in at most 20 comparisons (O(log n))!',
    keyPoints: [
      'Sorted Precondition: Running binary search on an unsorted list produces silent wrong answers!',
      'Iterative binary search uses O(1) auxiliary space (better than recursive binary search’s O(log n) call stack).',
    ],
    academicNote:
      'If you search once on unsorted data, Linear Search O(n) beats sorting first (O(n log n)); if you search many times, sort once and binary search repeatedly.',
  },
  {
    title: 'Handling Duplicates (First Occurrence) & Python bisect',
    plainEnglish:
      'Standard binary search stops as soon as it sees ANY copy of the target. When duplicate keys exist (e.g., [10, 20, 20, 20, 30]), finding the FIRST occurrence keeps shrinking hi = mid - 1 while recording best = mid—exactly what Python’s standard library bisect.bisect_left() does!',
    keyPoints: [
      'Sentinel linear search places a copy of the target at the end of an array to remove the per-iteration bounds check.',
      'Python’s `x in my_list` runs O(n) linear search; `x in my_set` runs expected O(1) hashing.',
    ],
    academicNote:
      'Python’s bisect module implements tested O(log n) lower-bound and upper-bound binary search in C.',
  },
];

const SORTED_SAMPLE = [12, 19, 25, 31, 44, 52, 68, 74, 89, 95];
const BIN_STEPS = [
  { lo: 0, mid: 4, hi: 9, note: 'Check mid=4 (44). Target 74 > 44 → discard left half [0..4]!' },
  { lo: 5, mid: 7, hi: 9, note: 'Check mid=7 (74). MATCH FOUND in just 2 comparisons! (Linear needed 8)' },
];

const STARTER_PY = `# Week 9 Lab: Linear Search, First-Occurrence Binary Search & bisect
import bisect

def linear_search(arr, target):
    ops = 0
    for i, val in enumerate(arr):
        ops += 1
        if val == target:
            return i, ops
    return -1, ops

def binary_search_first(arr, target):
    """Return index of FIRST occurrence of target in sorted arr, plus comparisons."""
    lo, hi, ans, ops = 0, len(arr) - 1, -1, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        ops += 1
        if arr[mid] == target:
            ans = mid
            hi = mid - 1  # Keep searching left for earlier duplicate!
        elif target < arr[mid]:
            hi = mid - 1
        else:
            lo = mid + 1
    return ans, ops

matrics = [101, 104, 108, 108, 108, 115, 122, 130, 145, 160]
idx_lin, ops_lin = linear_search(matrics, 145)
idx_bin, ops_bin = binary_search_first(matrics, 145)
assert idx_lin == idx_bin == 8 and ops_bin < ops_lin

first_108, _ = binary_search_first(matrics, 108)
assert first_108 == 2 == bisect.bisect_left(matrics, 108)
assert binary_search_first(matrics, 999)[0] == -1

print("WEEK9_SEARCH_PASSED")
print(f"Target 145 -> Linear ops: {ops_lin}, Binary ops: {ops_bin} | First 108 at index {first_108}")
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w9-q1',
    question: 'What precondition MUST hold before running Binary Search on a list?',
    options: ['The list length must be even.', 'The list must be sorted in monotonic order.', 'All elements must be strings.', 'The list must have no duplicates.'],
    correctIndex: 1,
    explanation: 'Binary search relies on ordering to safely eliminate half the remaining elements at each comparison.',
  },
  {
    id: 'w9-q2',
    question: 'What is the worst-case number of comparisons Binary Search needs on 1,024 sorted records?',
    options: ['11 comparisons (⌊log₂ 1024⌋ + 1)', '512 comparisons', '1,024 comparisons', '2 comparisons'],
    correctIndex: 0,
    explanation: '2¹⁰ = 1024, so halving 10 times leaves 1 element (at most 11 checks).',
  },
  {
    id: 'w9-q3',
    question: 'Which Python standard-library function locates the leftmost insertion/occurrence index in a sorted list in O(log n)?',
    options: ['list.index()', 'bisect.bisect_left()', 'sorted()', 'min()'],
    correctIndex: 1,
    explanation: 'bisect_left performs O(log n) lower-bound binary search.',
  },
];

export const Week09Searching: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[8];
  const { state, recordQuizResult } = useProgress();

  const [bStep, setBStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [labPassed, setLabPassed] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (bStep >= BIN_STEPS.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setBStep((s) => s + 1), 950);
    return () => clearTimeout(t);
  }, [playing, bStep]);

  const cur = BIN_STEPS[bStep];

  const labChecks: LabCheckItem[] = [
    {
      id: 'w9-search-lab',
      label: 'Pass Linear, First-Occurrence Binary Search & bisect tests',
      description: 'Verify duplicate handling, unsuccessful search (-1), and operation count reduction.',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Animated Binary Search Range Halving (Target = 74)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Watch <code className="font-mono">lo</code>, <code className="font-mono">mid</code>, and <code className="font-mono">hi</code> discard half the array every step!
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setBStep(0); setPlaying(true); }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          Animate Binary Search
        </button>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 font-mono text-center text-xs">
        {SORTED_SAMPLE.map((val, idx) => {
          const inRange = idx >= cur.lo && idx <= cur.hi;
          const isMid = idx === cur.mid;
          return (
            <div
              key={idx}
              className={`p-2.5 rounded-xl border-2 transition-all ${
                isMid
                  ? val === 74
                    ? 'bg-emerald-600 text-white border-emerald-300 scale-105'
                    : 'bg-amber-500 text-white border-amber-300'
                  : inRange
                  ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-900 opacity-30'
              }`}
            >
              <p className="text-[9px] opacity-75">[{idx}]</p>
              <p className="font-extrabold text-sm">{val}</p>
              <p className="text-[9px] font-bold">
                {isMid ? 'MID' : idx === cur.lo ? 'LO' : idx === cur.hi ? 'HI' : '\u00A0'}
              </p>
            </div>
          );
        })}
      </div>
      <p className="text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl">
        Step {bStep + 1}: {cur.note}
      </p>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 9: Linear vs. First-Occurrence Binary Search"
        subtitle="Compare operation counts and handle duplicate matriculation IDs accurately."
        filename="searching_lab.py"
        starterCode={STARTER_PY}
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK9_SEARCH_PASSED'))}
      />
      <LabVerifier week={9} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 9 Knowledge Check"
      subtitle="Verify linear search, binary search preconditions, duplicates, and bisect."
      questions={QUIZ}
      bestScore={state.weeks[9]?.quizBestScore}
      onComplete={(s) => recordQuizResult(9, s)}
    />
  );

  return (
    <LessonLayout
      meta={meta}
      concepts={CONCEPTS}
      visualizer={visualizer}
      lab={lab}
      quiz={quiz}
      onNavigateWeek={onNavigateWeek}
    />
  );
};
