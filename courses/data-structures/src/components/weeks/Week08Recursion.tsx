import React, { useEffect, useState } from 'react';
import { GitBranch, Play } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Base Cases, Recursive Cases & Call Stack Frames',
    plainEnglish:
      'Recursion solves a problem by calling the same function on a strictly smaller input until it hits a simple Base Case that stops immediately. Every active recursive call pushes a frame onto Python’s Call Stack—so forgetting a base case causes infinite recursion (RecursionError).',
    keyPoints: [
      'Three rules of valid recursion: (1) A Base Case that stops without recursing, (2) Progress toward the base case, (3) Trusting the recursive result.',
      'Space cost: factorial(n) uses O(n) stack space, whereas an iterative loop uses O(1) space!',
      'Python sets a default recursion limit (~1000 frames) to protect memory—use iteration for deep linear loops.',
    ],
    academicNote:
      'Recurrence relations model recursive runtime: T(n) = T(n-1) + O(1) → Θ(n) for factorial; T(n) = T(n/2) + O(1) → Θ(log n) for binary search.',
  },
  {
    title: 'Divide-and-Conquer & Classic Recursive Algorithms',
    plainEnglish:
      'Divide-and-Conquer splits a problem into smaller subproblems, solves them recursively, and combines the answers. Euclidean GCD (gcd(a, b) = gcd(b, a % b)) and Recursive Binary Search shrink inputs dramatically every step!',
    keyPoints: [
      'Worked GCD Trace: gcd(48, 18) → gcd(18, 12) → gcd(12, 6) → gcd(6, 0) → returns 6!',
      'Direct recursion calls itself; Indirect recursion bounces between two functions (A calls B, B calls A).',
    ],
    academicNote:
      'Divide-and-conquer forms the foundation for Merge Sort, Quicksort, and tree traversals (CLRS Ch. 4).',
  },
];

const FACT_FRAMES = [
  { label: 'Call fact(4)', stack: ['fact(4) → waiting 4 * fact(3)'], note: 'Pushes frame for n=4 onto Call Stack.' },
  { label: 'Call fact(3)', stack: ['fact(4)', 'fact(3) → waiting 3 * fact(2)'], note: 'Pushes frame for n=3.' },
  { label: 'Call fact(2)', stack: ['fact(4)', 'fact(3)', 'fact(2) → waiting 2 * fact(1)'], note: 'Pushes frame for n=2.' },
  { label: 'Base Case fact(1)', stack: ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1) == 1 ✓ (BASE CASE!)'], note: 'Stops recursing and returns 1!' },
  { label: 'Unwind → 24', stack: ['fact(4) = 4 * 6 = 24 ✓'], note: 'Frames pop in LIFO order: 1 → 2 → 6 → 24!' },
];

const STARTER_PY = `# Week 8 Lab: Factorial, Euclidean GCD & Recursive Binary Search
def fact_rec(n):
    if n < 0: raise ValueError("n must be >= 0")
    if n <= 1: return 1
    return n * fact_rec(n - 1)

def gcd_rec(a, b):
    if b == 0: return abs(a)
    return gcd_rec(b, a % b)

def bin_search_rec(arr, target, lo=0, hi=None):
    if hi is None: hi = len(arr) - 1
    if lo > hi: return -1
    mid = (lo + hi) // 2
    if arr[mid] == target: return mid
    if target < arr[mid]: return bin_search_rec(arr, target, lo, mid - 1)
    return bin_search_rec(arr, target, mid + 1, hi)

assert fact_rec(0) == 1 and fact_rec(5) == 120
assert gcd_rec(48, 18) == 6 and gcd_rec(17, 13) == 1
assert bin_search_rec([10, 20, 30, 40, 50], 40) == 3
assert bin_search_rec([10, 20, 30, 40, 50], 99) == -1

print("WEEK8_RECURSION_PASSED")
print("fact(5) =", fact_rec(5), "| gcd(48, 18) =", gcd_rec(48, 18))
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w8-q1',
    question: 'What happens in Python if a recursive function lacks a reachable base case?',
    options: [
      'It returns 0 automatically.',
      'It keeps pushing stack frames until Python raises RecursionError.',
      'It converts itself to a for-loop.',
      'It runs in O(1) space.',
    ],
    correctIndex: 1,
    explanation: 'Every recursive call consumes a call-stack frame; without a base case, the stack hits Python’s recursion limit.',
  },
  {
    id: 'w8-q2',
    question: 'What is the auxiliary space complexity of recursive factorial(n) compared to an iterative loop?',
    options: [
      'Recursive: O(n) stack space; Iterative: O(1) space.',
      'Both use O(1) space.',
      'Recursive uses O(1); Iterative uses O(n²).',
      'Both use O(2ⁿ) space.',
    ],
    correctIndex: 0,
    explanation: 'n nested call frames live on the call stack simultaneously during recursive factorial.',
  },
  {
    id: 'w8-q3',
    question: 'What is the time complexity of the recurrence T(n) = T(n/2) + O(1) (recursive binary search)?',
    options: ['Θ(1)', 'Θ(log n)', 'Θ(n)', 'Θ(n²)'],
    correctIndex: 1,
    explanation: 'Halving the search range each step yields at most ⌊log₂ n⌋ + 1 calls.',
  },
];

export const Week08Recursion: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[7];
  const { state, recordQuizResult } = useProgress();

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [labPassed, setLabPassed] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= FACT_FRAMES.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStep((s) => s + 1), 800);
    return () => clearTimeout(t);
  }, [playing, step]);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w8-rec-lab',
      label: 'Pass factorial, Euclidean GCD, and recursive binary search tests',
      description: 'Verify base cases (0, missing target) and normal recursive inputs.',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Animated Recursive Call Stack (<code className="font-mono">fact(4)</code>)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Watch frames stack up until the Base Case (<code className="font-mono">fact(1) == 1</code>), then unwind back to 24!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => { setStep(0); setPlaying(true); }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Auto-Play
          </button>
          {FACT_FRAMES.map((f, idx) => (
            <button
              key={f.label}
              type="button"
              onClick={() => { setPlaying(false); setStep(idx); }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                step === idx ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-md mx-auto rounded-xl bg-slate-950 p-4 font-mono text-xs space-y-2">
        {[...FACT_FRAMES[step].stack].reverse().map((frame, i) => (
          <div
            key={frame}
            className={`px-3.5 py-2.5 rounded-lg font-bold ${
              i === 0 ? 'bg-emerald-600 text-white ring-2 ring-emerald-300' : 'bg-slate-800 text-slate-200'
            }`}
          >
            {frame}
          </div>
        ))}
        <p className="text-emerald-300 pt-2 font-sans">{FACT_FRAMES[step].note}</p>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 8: Factorial, GCD & Recursive Binary Search"
        subtitle="Implement and verify base cases and recursive algorithms in Python 3."
        filename="recursion_lab.py"
        starterCode={STARTER_PY}
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK8_RECURSION_PASSED'))}
      />
      <LabVerifier week={8} checks={labChecks} />
    </div>
  );

  const quiz = (
    <div className="space-y-4">
      <QuizEngine
        title="Week 8 Knowledge Check"
        subtitle="Verify base cases, call-stack space, and divide-and-conquer recurrences."
        questions={QUIZ}
        bestScore={state.weeks[8]?.quizBestScore}
        onComplete={(s) => recordQuizResult(8, s)}
      />
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <strong>Mid-Semester Milestone:</strong> Open <strong>Mid-Semester (10%)</strong> in the left sidebar to complete your Weeks 1–8 assessment!
      </div>
    </div>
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
