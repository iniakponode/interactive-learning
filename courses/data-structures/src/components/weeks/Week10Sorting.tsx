import React, { useEffect, useState } from 'react';
import { BarChart3, Play, RotateCcw } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Quadratic Sorts: Bubble, Selection & Insertion Sort',
    plainEnglish:
      'Simple O(n²) sorts are easy to code and great for tiny or nearly-sorted arrays. Insertion Sort works like sorting playing cards in your hand—it runs in O(n) best-case time on already-sorted data and is Stable (preserves original order of equal keys).',
    keyPoints: [
      'Bubble Sort: swaps adjacent out-of-order pairs; O(n²) worst, O(n) with early-exit flag; Stable.',
      'Selection Sort: repeatedly selects the minimum; always O(n²); NOT stable in standard in-place form.',
      'Insertion Sort: O(n) on nearly-sorted input, in-place O(1) space, Stable—used inside Timsort for small runs!',
    ],
    academicNote:
      'Stability matters when sorting multi-column student records (e.g., sort by name, then stably sort by department).',
  },
  {
    title: 'Divide-and-Conquer Sorts: Merge Sort, Quicksort & Python Timsort',
    plainEnglish:
      'Merge Sort splits the array in half recursively and merges sorted halves in guaranteed O(n log n) worst-case time (Stable, O(n) extra space). Quicksort partitions around a pivot in-place—super fast O(n log n) on average, though poor pivots degrade to O(n²). Python’s built-in sorted() uses Timsort (hybrid Merge + Insertion Sort)!',
    keyPoints: [
      'Heap Sort (implemented in Week 13) guarantees O(n log n) worst-case in-place O(1) space, though it is not stable.',
      'Always use Python’s sorted(records, key=lambda r: r["score"], reverse=True) in production code.',
    ],
    academicNote:
      'Any comparison-based sorting algorithm requires Ω(n log n) comparisons in the worst case (decision-tree lower bound, CLRS Ch. 8).',
  },
];

const INITIAL_BARS = [42, 18, 65, 29, 80, 12, 53, 35];

function generateInsertionFrames(input: number[]): number[][] {
  const arr = [...input];
  const frames: number[][] = [[...arr]];
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
      frames.push([...arr]);
    }
    arr[j + 1] = key;
    frames.push([...arr]);
  }
  return frames;
}

const SORT_TABLE = [
  { name: 'Insertion Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes' },
  { name: 'Selection Sort', best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'No' },
  { name: 'Bubble Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes' },
  { name: 'Merge Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes' },
  { name: 'Quicksort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: 'No' },
  { name: 'Python Timsort', best: 'O(n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes' },
];

const STARTER_PY = `# Week 10 Lab: Five Core Comparison Sorts vs. Python sorted()
def bubble_sort(a):
    arr = a.copy()
    for i in range(len(arr)):
        swapped = False
        for j in range(len(arr) - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped: break
    return arr

def selection_sort(a):
    arr = a.copy()
    for i in range(len(arr)):
        min_i = i
        for j in range(i + 1, len(arr)):
            if arr[j] < arr[min_i]: min_i = j
        arr[i], arr[min_i] = arr[min_i], arr[i]
    return arr

def insertion_sort(a):
    arr = a.copy()
    for i in range(1, len(arr)):
        key, j = arr[i], i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

def merge_sort(arr):
    if len(arr) <= 1: return arr.copy()
    mid = len(arr) // 2
    L, R = merge_sort(arr[:mid]), merge_sort(arr[mid:])
    out, i, j = [], 0, 0
    while i < len(L) and j < len(R):
        if L[i] <= R[j]: out.append(L[i]); i += 1
        else: out.append(R[j]); j += 1
    return out + L[i:] + R[j:]

def quick_sort(arr):
    if len(arr) <= 1: return arr.copy()
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    mid  = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quick_sort(left) + mid + quick_sort(right)

datasets = [[], [1], [1, 2, 3, 4], [5, 4, 3, 2, 1], [3, 1, 2, 3, 1, 2]]
for ds in datasets:
    expected = sorted(ds)
    for fn in (bubble_sort, selection_sort, insertion_sort, merge_sort, quick_sort):
        assert fn(ds) == expected, f"{fn.__name__} failed on {ds}"

print("WEEK10_SORTING_PASSED")
print("All 5 sorts matched Python sorted() across empty, sorted, reverse, and duplicate datasets!")
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w10-q1',
    question: 'Which sorting algorithm guarantees O(n log n) worst-case time AND is Stable?',
    options: ['Quicksort', 'Selection Sort', 'Merge Sort', 'Bubble Sort'],
    correctIndex: 2,
    explanation: 'Merge Sort always divides evenly and merges stably in Θ(n log n) time (using O(n) extra space).',
  },
  {
    id: 'w10-q2',
    question: 'What does it mean for a sorting algorithm to be "Stable"?',
    options: [
      'It never crashes.',
      'Two items with equal sort keys keep their original relative order from the input.',
      'It uses O(1) memory.',
      'It only sorts integers.',
    ],
    correctIndex: 1,
    explanation: 'Stability preserves prior ordering when sorting by secondary then primary keys.',
  },
  {
    id: 'w10-q3',
    question: 'Which algorithm powers Python’s built-in sorted() and list.sort()?',
    options: ['Bubble Sort', 'Timsort (hybrid Merge Sort + Insertion Sort)', 'Selection Sort', 'Random Shuffle'],
    correctIndex: 1,
    explanation: 'Timsort exploits naturally sorted runs for O(n) best-case and O(n log n) worst-case stable sorting.',
  },
];

export const Week10Sorting: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[9];
  const { state, recordQuizResult } = useProgress();

  const frames = generateInsertionFrames(INITIAL_BARS);
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [labPassed, setLabPassed] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (frameIdx >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setFrameIdx((f) => f + 1), 240);
    return () => clearTimeout(t);
  }, [playing, frameIdx, frames.length]);

  const bars = frames[frameIdx];

  const labChecks: LabCheckItem[] = [
    {
      id: 'w10-5-sorts',
      label: 'Pass all 5 comparison sorts against empty, sorted, reverse & duplicate tests',
      description: 'Verify bubble, selection, insertion, merge, and quicksort match Python sorted().',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Live Animated Insertion Sort Visualizer (Step {frameIdx + 1}/{frames.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Watch unsorted bars slide into their sorted position step by step.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setFrameIdx(0); setPlaying(true); }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Animate Sort
            </button>
            <button
              type="button"
              onClick={() => { setPlaying(false); setFrameIdx(0); }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="h-48 rounded-xl bg-slate-950 p-4 flex items-end justify-center gap-3">
          {bars.map((val, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1 flex-1 max-w-[54px]">
              <span className="text-[10px] font-mono text-emerald-300 font-bold">{val}</span>
              <div
                className="w-full rounded-t-lg bg-emerald-500 transition-all duration-200"
                style={{ height: `${val * 1.5}px` }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Complexity & Stability Matrix */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
        <h3 className="font-bold text-sm mb-3 text-slate-900 dark:text-white">
          Sorting Algorithms Complexity &amp; Stability Comparison
        </h3>
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <tr>
              <th className="px-3 py-2 font-sans">Algorithm</th>
              <th className="px-3 py-2">Best</th>
              <th className="px-3 py-2">Average</th>
              <th className="px-3 py-2">Worst</th>
              <th className="px-3 py-2">Space</th>
              <th className="px-3 py-2 font-sans">Stable?</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {SORT_TABLE.map((r) => (
              <tr key={r.name}>
                <td className="px-3 py-2 font-sans font-semibold">{r.name}</td>
                <td className="px-3 py-2 text-emerald-600 dark:text-emerald-400">{r.best}</td>
                <td className="px-3 py-2">{r.avg}</td>
                <td className="px-3 py-2 text-amber-600 dark:text-amber-400">{r.worst}</td>
                <td className="px-3 py-2">{r.space}</td>
                <td className="px-3 py-2 font-sans">{r.stable}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 10: Five Core Comparison Sorts"
        subtitle="Test Bubble, Selection, Insertion, Merge, and Quicksort across edge-case datasets."
        filename="sorting_lab.py"
        starterCode={STARTER_PY}
        height="390px"
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK10_SORTING_PASSED'))}
      />
      <LabVerifier week={10} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 10 Knowledge Check"
      subtitle="Verify sorting complexities, stability, in-place space, and Python Timsort."
      questions={QUIZ}
      bestScore={state.weeks[10]?.quizBestScore}
      onComplete={(s) => recordQuizResult(10, s)}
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
