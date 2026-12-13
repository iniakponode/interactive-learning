import React, { useState } from 'react';
import { Grid, Play } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Contiguous Arrays & O(1) Random Access',
    plainEnglish:
      'An array stores items side-by-side in one continuous block of RAM. Because every slot has the exact same width, Python jumps straight to index i in ONE arithmetic calculation: address = base + i × slot_size (O(1) time!), whether the array holds 10 items or 10 million.',
    keyPoints: [
      'Python list is a dynamic referential array (each slot holds a pointer to an object); array.array stores compact raw C numbers.',
      'Trade-off: inserting or deleting at the front/middle forces shifting all following elements right or left → O(n) time!',
    ],
    academicNote:
      'Contiguous memory enjoys strong CPU cache locality, often outperforming pointer-chasing structures in practice.',
  },
  {
    title: 'Tuples, Strings, 2D Tables & Shallow vs. Deep Copy',
    plainEnglish:
      'Tuples and strings are immutable—changing a character builds a new string (so join() beats repeated += in a loop). For 2D score tables (lists of lists), watch out for shallow copies: copying the outer list still shares the inner rows unless you use copy.deepcopy()!',
    keyPoints: [
      'NEVER create a 2D table with [[0]*3]*4 — all 4 rows become aliases to the same inner list! Use [[0]*3 for _ in range(4)].',
      'Slicing (arr[1:4]) creates a new shallow list in O(k) time where k is slice length.',
    ],
    academicNote:
      'Avoiding nested-list aliasing prevents silent data corruption in matrices and adjacency-matrix graphs.',
  },
];

const STARTER_PY = `# Week 4 Lab: Fixed-Capacity Array ADT & 2D Score Table
import copy

class FixedArray:
    def __init__(self, capacity):
        self._capacity = capacity
        self._data = [None] * capacity
        self._size = 0

    def insert(self, index, value):
        if self._size >= self._capacity:
            raise OverflowError("FixedArray is full")
        if not (0 <= index <= self._size):
            raise IndexError("Index out of range")
        # Shift elements right: O(n) worst case
        for i in range(self._size, index, -1):
            self._data[i] = self._data[i - 1]
        self._data[index] = value
        self._size += 1

    def to_list(self):
        return self._data[:self._size]

# Test FixedArray insertion & shifting
fa = FixedArray(5)
fa.insert(0, 10)
fa.insert(1, 30)
fa.insert(1, 20)  # Shifts 30 right -> [10, 20, 30]
assert fa.to_list() == [10, 20, 30]

# 2D Student Score Table (3 students x 2 courses) — safe list comprehension!
table = [[70, 80], [65, 75], [88, 92]]
deep = copy.deepcopy(table)
deep[0][0] = 99
assert table[0][0] == 70, "Deep copy must not mutate original 2D table"

print("WEEK4_ARRAYS_PASSED")
print("FixedArray:", fa.to_list())
print("Original 2D Table:", table)
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w4-q1',
    question: 'Why does inserting an item at index 0 of a Python list take O(n) time?',
    options: [
      'Because Python has to search for index 0.',
      'Because all n existing elements must be shifted one slot to the right in contiguous memory.',
      'Because Python lists are immutable.',
      'Because index 0 is reserved for strings.',
    ],
    correctIndex: 1,
    explanation: 'Contiguous array storage requires shifting subsequent references to open slot 0.',
  },
  {
    id: 'w4-q2',
    question: 'What happens if you create a 3x3 grid using grid = [[0] * 3] * 3 and set grid[0][0] = 5?',
    options: [
      'Only grid[0][0] becomes 5.',
      'All three rows show [5, 0, 0] because * 3 created 3 aliases to the same inner row list!',
      'Python raises an IndexError.',
      'The grid becomes a tuple.',
    ],
    correctIndex: 1,
    explanation: 'Always use [[0] * 3 for _ in range(3)] so each row is a distinct list object.',
  },
  {
    id: 'w4-q3',
    question: 'When should you use copy.deepcopy(matrix) instead of matrix.copy()?',
    options: [
      'Whenever the outer list contains mutable nested objects (like inner lists or dicts) that must not be shared.',
      'Never—shallow copy always copies nested lists.',
      'Only for integers.',
      'To sort the matrix.',
    ],
    correctIndex: 0,
    explanation: 'Shallow copy duplicates only the outer reference container; deepcopy recursively clones nested structures.',
  },
];

export const Week04ArraysListsTuples: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[3];
  const { state, recordQuizResult } = useProgress();

  const [arr, setArr] = useState<(number | null)[]>([10, 30, 40, 50, null]);
  const [shiftedIdx, setShiftedIdx] = useState<number | null>(null);
  const [labPassed, setLabPassed] = useState(false);

  const animateInsertAt1 = () => {
    if (arr[4] !== null) {
      setArr([10, 30, 40, 50, null]);
      setShiftedIdx(null);
      return;
    }
    setArr([10, 20, 30, 40, 50]);
    setShiftedIdx(1);
  };

  const labChecks: LabCheckItem[] = [
    {
      id: 'w4-fixed-array',
      label: 'Implement FixedArray insertion shifting & safe 2D deep copy',
      description: 'Run the Python lab and pass both FixedArray and 2D deepcopy assertions.',
      passed: labPassed,
      hint: 'Click "Run Python & Verify" in the Live Python Lab.',
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Contiguous Array Memory: O(1) Indexing vs. O(n) Middle Insertion Shift
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Click &quot;Insert 20 at Index 1&quot; to see why elements 30, 40, 50 must all shift right in contiguous RAM.
          </p>
        </div>
        <button
          type="button"
          onClick={animateInsertAt1}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          {shiftedIdx !== null ? 'Reset Array' : 'Insert 20 at Index 1'}
        </button>
      </div>

      <div className="grid grid-cols-5 gap-2 font-mono text-center">
        {arr.map((val, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl border-2 transition-all duration-300 ${
              shiftedIdx === idx
                ? 'bg-emerald-600 text-white border-emerald-400 scale-105'
                : shiftedIdx !== null && idx > shiftedIdx
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-900 dark:text-amber-200'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
            }`}
          >
            <p className="text-[10px] opacity-70">idx [{idx}] • 0x{(1000 + idx * 8).toString(16)}</p>
            <p className="text-lg font-extrabold mt-1">{val === null ? 'None' : val}</p>
            {shiftedIdx !== null && idx > shiftedIdx && (
              <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400">Shifted →</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 4: FixedArray ADT & 2D Score Table"
        subtitle="Implement preallocated array shifting and verify deepcopy on a 2D score matrix."
        filename="fixed_array.py"
        starterCode={STARTER_PY}
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK4_ARRAYS_PASSED'))}
      />
      <LabVerifier week={4} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 4 Knowledge Check"
      subtitle="Verify contiguous indexing, O(n) shifts, immutability, and deep copying."
      questions={QUIZ}
      bestScore={state.weeks[4]?.quizBestScore}
      onComplete={(s) => recordQuizResult(4, s)}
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
