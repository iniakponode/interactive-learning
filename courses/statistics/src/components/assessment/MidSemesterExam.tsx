import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const MID_SEMESTER_QUESTIONS: QuizQuestion[] = [
  {
    id: 'mid-1',
    weekRef: 1,
    question: 'When bus trip delays are strongly right-skewed with a few huge traffic jams, which pair best summarizes typical delay and spread?',
    options: ['Mean and Range', 'Median and IQR', 'Sum and Variance', 'Mode and Maximum'],
    correctIndex: 1,
    explanation: 'Median and IQR resist extreme outliers, whereas Mean and Standard Deviation get pulled sharply upward.',
  },
  {
    id: 'mid-2',
    weekRef: 2,
    question: 'Why does checking `if x == float("nan"):` fail to detect missing `NaN` values in Python?',
    options: [
      'Python does not support `NaN`',
      'Under IEEE-754, `NaN` is never equal to anything—even itself; always use `math.isnan(x)`',
      '`NaN` is stored as a string',
      '`==` only works on integers',
    ],
    correctIndex: 1,
    explanation: '`float("nan") == float("nan")` is always `False`; use `math.isnan(x)` to filter missing floats reliably.',
  },
  {
    id: 'mid-3',
    weekRef: 2,
    question: 'Why does a vectorized NumPy calculation run 20×–50× faster than a plain Python `for`-loop?',
    options: [
      'It skips every second number',
      'It runs tight compiled C loops over contiguous typed numbers without per-element Python overhead',
      'It rounds floats to integers',
      'It ignores missing values automatically',
    ],
    correctIndex: 1,
    explanation: 'Vectorized arrays store raw 64-bit numbers contiguously and loop in compiled C/SIMD code.',
  },
  {
    id: 'mid-4',
    weekRef: 3,
    question: 'For a continuous distribution with CDF `F(x)`, what is `P(a <= X <= b)`?',
    options: ['`F(a) + F(b)`', '`F(b) - F(a)`', '`F(a) * F(b)`', '`1 - F(b)`'],
    correctIndex: 1,
    explanation: 'Since `F(b)` is area up to `b` and `F(a)` is area up to `a`, their difference equals the area on `[a, b]`.',
  },
  {
    id: 'mid-5',
    weekRef: 3,
    question: 'A fault affects only 2% of buses. A sensor catches 95% of real faults and has a 5% false-alarm rate on healthy buses. Roughly what is `P(Fault | Alarm)`?',
    options: ['95%', '50%', 'About 28% because false alarms on the 98% healthy fleet outnumber true alarms', '2%'],
    correctIndex: 2,
    explanation: 'Bayes’ rule gives `(0.95*0.02) / (0.95*0.02 + 0.05*0.98) ≈ 27.9%`—a classic base-rate lesson.',
  },
  {
    id: 'mid-6',
    weekRef: 4,
    question: 'Which inverse-transform formula turns `u ~ Uniform(0, 1)` into an `Exponential(λ)` waiting time?',
    options: ['`x = λ * u`', '`x = -math.log(1 - u) / λ`', '`x = math.exp(-λ * u)`', '`x = 1 / (λ * u)`'],
    correctIndex: 1,
    explanation: 'Solving `1 - exp(-λx) = u` yields `x = -ln(1 - u) / λ`.',
  },
  {
    id: 'mid-7',
    weekRef: 4,
    question: 'Why must every statistical simulation fix a PRNG seed (e.g. `random.Random(42)`)?',
    options: [
      'To eliminate all sampling variance',
      'To make simulated results 100% reproducible for auditing and verification',
      'To make the numbers cryptographically secure',
      'To speed up floating-point math',
    ],
    correctIndex: 1,
    explanation: 'Fixing the seed initializes the deterministic PRNG state identically every run.',
  },
  {
    id: 'mid-8',
    weekRef: 5,
    question: 'Why does Welford’s one-pass variance beat the textbook formula `Σx² - n·x̄²` on `[1e9 + 1, 1e9 + 2, 1e9 + 3]`?',
    options: [
      'Welford uses more RAM',
      'Welford updates small differences around the running mean, avoiding catastrophic floating-point cancellation',
      'Welford rounds numbers to integers',
      'Welford divides by `n` instead of `n - 1`',
    ],
    correctIndex: 1,
    explanation: 'Subtracting two huge nearly equal squared sums destroys float precision; Welford keeps deltas small and always non-negative.',
  },
  {
    id: 'mid-9',
    weekRef: 5,
    question: 'How does the log-sum-exp trick prevent overflow in `log(exp(1000) + exp(1000))`?',
    options: [
      'It divides every value by 1,000',
      'It shifts every value by subtracting `m = max(vals)` before `exp()`, then adds `m` back after `log()`',
      'It drops the largest term',
      'It replaces `exp` with `x^2`',
    ],
    correctIndex: 1,
    explanation: 'Shifting by `m = max(vals)` ensures all exponents are `<= 0`, preventing overflow while staying exact.',
  },
  {
    id: 'mid-10',
    weekRef: 6,
    question: 'To cut the width of a 95% confidence interval (`x̄ ± 1.96 · s / √n`) in HALF, how much larger must your sample size `n` be?',
    options: ['2× larger', '4× larger', '8× larger', '10× larger'],
    correctIndex: 1,
    explanation: 'Because standard error scales as `1 / √n`, halving the interval requires `2² = 4` times as many observations.',
  },
  {
    id: 'mid-11',
    weekRef: 7,
    question: 'Why should a small p-value (`p = 0.002`) ALWAYS be reported alongside a practical effect size?',
    options: [
      'Because p-values are always wrong',
      'Because a tiny, practically unimportant difference can produce a very small p-value when `n` is huge',
      'Because effect size replaces the sample mean',
      'Because p-values only work for Normal data',
    ],
    correctIndex: 1,
    explanation: 'A p-value measures compatibility with `H₀`, NOT how large or useful the difference is in real life.',
  },
  {
    id: 'mid-12',
    weekRef: 7,
    question: 'If you test 10 independent routes at overall family-wise `α = 0.05` using Bonferroni correction, what per-test cutoff should you use?',
    options: ['`0.05`', '`0.005` (`0.05 / 10`)', '`0.50`', '`0.0005`'],
    correctIndex: 1,
    explanation: 'Bonferroni divides the family-wise error budget `α` equally across `m` tests: `0.05 / 10 = 0.005`.',
  },
];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Mid-Course Examination (Weeks 1–7)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weight: 6% of Final Grade · 12 Statistical Computing Questions · Best score saved automatically
            </p>
          </div>
        </div>
        {state.midSemesterBestScore !== null && (
          <p className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Recorded Best Score: {state.midSemesterBestScore}% ({((state.midSemesterBestScore / 100) * 6).toFixed(1)} / 6 marks) · Attempts: {state.midSemesterAttempts}
          </p>
        )}
      </div>

      <QuizEngine
        title="Statistical Computing Mid-Course Assessment (Weeks 1–7)"
        questions={MID_SEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore ?? 0}
        onComplete={(pct) => recordMidSemesterScore(pct)}
      />
    </div>
  );
};
