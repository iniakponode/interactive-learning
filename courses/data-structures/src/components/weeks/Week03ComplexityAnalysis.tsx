import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, TrendingUp } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Operation Counting & Asymptotic Notation (O, Ω, Θ)',
    plainEnglish:
      'Stopwatch timings change depending on your laptop CPU or background apps. Instead, computer scientists count basic operations as a function of input size n and drop constants/lower terms: Big-O (O) gives the upper bound (worst-case ceiling), Big-Omega (Ω) the lower bound, and Big-Theta (Θ) a tight bound.',
    keyPoints: [
      'Growth hierarchy (fastest to slowest): O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).',
      'Worked Example: Two nested loops each running n times perform n × n = n² steps → Θ(n²). A loop halving n each step runs log₂(n) times → O(log n).',
      'Always evaluate BOTH Time Complexity and Auxiliary Space Complexity (extra memory beyond the input).',
    ],
    academicNote:
      'CLRS Ch. 3 formally defines O(g(n)), Ω(g(n)), and Θ(g(n)) for sufficiently large n ≥ n₀.',
  },
  {
    title: 'Best, Average, Worst Cases & Amortised Analysis',
    plainEnglish:
      'Searching an unsorted list takes 1 step if the target is first (Best Case Ω(1)), n steps if it is missing (Worst Case O(n)). Meanwhile, Python’s list.append() occasionally resizes and copies the whole array (O(n)), yet because capacity doubles each time, the AVERAGE cost over many appends is O(1) amortised!',
    keyPoints: [
      'Amortised Worked Example: Appending 8 items starting from capacity 1 triggers resizes at 1, 2, 4 → total copies = 1 + 2 + 4 = 7 < 8 → less than 2 operations per append = O(1) amortised!',
      'Empirical timing (timeit) confirms real-world constants, but cache effects and OS noise mean you should always pair timing with Big-O theory.',
    ],
    academicNote:
      'Aggregate and accounting methods prove geometric dynamic-array growth achieves O(1) amortised append cost.',
  },
];

const STARTER_PY = `# Week 3 Lab: Operation Counting & Empirical Timing (time.perf_counter)
import time

def constant_first(arr):
    ops = 1
    return (arr[0] if arr else None), ops

def linear_sum(arr):
    total, ops = 0, 0
    for x in arr:
        total += x
        ops += 1
    return total, ops

def quadratic_pairs(arr):
    pairs, ops = 0, 0
    for i in range(len(arr)):
        for j in range(i + 1, len(arr)):
            pairs += 1
            ops += 1
    return pairs, ops

for n in [10, 50, 150]:
    data = list(range(n))
    _, op1 = constant_first(data)
    _, op2 = linear_sum(data)
    t0 = time.perf_counter()
    _, op3 = quadratic_pairs(data)
    dt_ms = (time.perf_counter() - t0) * 1000
    print(f"n={n:3d} | O(1) ops={op1} | O(n) ops={op2:3d} | O(n^2) ops={op3:5d} ({dt_ms:.2f} ms)")

assert constant_first([1,2,3])[1] == 1
assert linear_sum(list(range(100)))[1] == 100
assert quadratic_pairs(list(range(10)))[1] == 45  # 10*9/2
print("WEEK3_COMPLEXITY_PASSED")
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w3-q1',
    question: 'What is the tight time complexity of two nested loops where both i and j run from 0 to n-1?',
    options: ['Θ(1)', 'Θ(log n)', 'Θ(n)', 'Θ(n²)'],
    correctIndex: 3,
    explanation: 'The inner body executes n × n = n² times, giving quadratic complexity Θ(n²).',
  },
  {
    id: 'w3-q2',
    question: 'Why is Python list.append() classified as O(1) amortised even though resizing an array takes O(n)?',
    options: [
      'Because Python lists never resize.',
      'Because capacity grows geometrically (roughly doubling), so expensive O(n) copies happen so rarely that average cost per append stays constant.',
      'Because Python deletes old items.',
      'Because append uses a linked list.',
    ],
    correctIndex: 1,
    explanation: 'Geometric over-allocation spreads the O(n) copy cost across Θ(n) cheap O(1) appends.',
  },
  {
    id: 'w3-q3',
    question: 'Which growth rate scales BEST (slowest growth) as n approaches 1,000,000?',
    options: ['O(n²)', 'O(n log n)', 'O(log n)', 'O(2ⁿ)'],
    correctIndex: 2,
    explanation: 'log₂(1,000,000) ≈ 20 steps, making O(log n) vastly faster than linear, linearithmic, quadratic, or exponential.',
  },
];

export const Week03ComplexityAnalysis: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[2];
  const { state, recordQuizResult } = useProgress();

  const [maxN, setMaxN] = useState(20);
  const [appends, setAppends] = useState(5);
  const [labPassed, setLabPassed] = useState(false);

  const chartData = useMemo(() => {
    const pts = [];
    for (let n = 1; n <= maxN; n += Math.max(1, Math.floor(maxN / 10))) {
      pts.push({
        n,
        'O(log n)': Number(Math.log2(n).toFixed(1)),
        'O(n)': n,
        'O(n log n)': Number((n * Math.log2(n)).toFixed(1)),
        'O(n²)': n * n,
      });
    }
    return pts;
  }, [maxN]);

  // Calculate dynamic array capacity doubling
  let cap = 1;
  while (cap < appends) cap *= 2;

  const labChecks: LabCheckItem[] = [
    {
      id: 'w3-count-time',
      label: 'Run operation counter & timer for O(1), O(n), and O(n²)',
      description: 'Execute the Python benchmark across n = 10, 50, 150 and pass assertions.',
      passed: labPassed,
      hint: 'Click "Run Python & Verify" in the Live Python Lab.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      {/* Recharts Big-O Growth Curves */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Interactive Big-O Growth Rate Explorer
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Drag input size <code className="font-mono">n</code> to see how O(n²) explodes while O(log n) stays nearly flat.
            </p>
          </div>
          <label className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300">
            Max n = {maxN}
            <input
              type="range"
              min={8}
              max={40}
              value={maxN}
              onChange={(e) => setMaxN(Number(e.target.value))}
              className="ml-2 accent-emerald-600 align-middle"
            />
          </label>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="n" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="O(log n)" stroke="#10b981" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="O(n)" stroke="#0284c7" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="O(n log n)" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="O(n²)" stroke="#e11d48" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Amortised Dynamic Array Doubling Visualizer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Amortised <code className="font-mono">list.append()</code> Capacity Doubling
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Click Append to watch Python allocate extra spare slots whenever capacity fills up!
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAppends((a) => Math.min(16, a + 1))}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              + list.append()
            </button>
            <button
              type="button"
              onClick={() => setAppends(1)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {Array.from({ length: cap }).map((_, idx) => (
            <div
              key={idx}
              className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold border transition-all ${
                idx < appends
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-dashed border-slate-300 dark:border-slate-700'
              }`}
            >
              {idx < appends ? idx : '—'}
            </div>
          ))}
        </div>
        <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
          Size: <strong>{appends}</strong> | Allocated Capacity: <strong>{cap}</strong> (Doubles at 1 → 2 → 4 → 8 → 16 → O(1) amortised!)
        </p>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 3: Operation Counting & Empirical Timing"
        subtitle="Count operations across O(1), O(n), and O(n²) functions and compare with real wall-clock time."
        filename="complexity_lab.py"
        starterCode={STARTER_PY}
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK3_COMPLEXITY_PASSED'))}
      />
      <LabVerifier week={3} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 3 Knowledge Check"
      subtitle="Verify Big-O/Ω/Θ, nested loop bounds, and amortised analysis."
      questions={QUIZ}
      bestScore={state.weeks[3]?.quizBestScore}
      onComplete={(s) => recordQuizResult(3, s)}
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
