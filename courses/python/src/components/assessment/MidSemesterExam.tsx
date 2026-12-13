import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const MID_SEMESTER_QUESTIONS: QuizQuestion[] = [
  {
    id: 'mid-1',
    weekRef: 1,
    question: 'How does CPython prepare a Python file before the virtual machine runs it?',
    options: [
      'The script is compiled into native x86-64 machine code',
      'CPython parses the source into an AST and compiles it to platform-independent bytecode',
      'Line 1 executes before line 2 is checked for syntax errors',
      'Comments are converted into string literals in RAM',
    ],
    correctIndex: 1,
    explanation: 'CPython parses the source into an abstract syntax tree. It then turns the tree into bytecode, which the Python virtual machine runs.',
  },
  {
    id: 'mid-2',
    weekRef: 2,
    question: 'Which three control structures are guaranteed by the Böhm–Jacopini theorem to express any computable algorithm?',
    options: [
      'Variables, functions, and classes',
      'Sequence, selection, and repetition',
      'Input, output, and storage',
      'Recursion, inheritance, and polymorphism',
    ],
    correctIndex: 1,
    explanation: 'Structured programming rests on sequence, selection (branching), and repetition (iteration).',
  },
  {
    id: 'mid-3',
    weekRef: 3,
    question: 'What is the exact result of `-9 // 4` and `-9 % 4` in Python 3?',
    options: ['-2 and -1', '-3 and 3', '-2.25 and 1', '-3 and -1'],
    correctIndex: 1,
    explanation: 'Floor division rounds toward -∞ (`floor(-2.25) == -3`), and `a == (a // b)*b + (a % b)` gives `(-3)*4 + 3 == -9`.',
  },
  {
    id: 'mid-4',
    weekRef: 3,
    question: 'Why should currency calculations use `decimal.Decimal("0.10")` instead of binary `float` `0.10`?',
    options: [
      'Floats cannot represent numbers larger than 1000',
      'Base-10 fractions like 0.1 are repeating binary fractions in IEEE-754 binary64, causing rounding discrepancies',
      'Python floats do not support addition',
      'Decimal is faster in hardware than float',
    ],
    correctIndex: 1,
    explanation: 'A float stores an approximation for 0.1 and 0.2. Creating Decimal values from strings preserves those decimal inputs exactly. Its arithmetic follows the selected precision and rounding rules.',
  },
  {
    id: 'mid-5',
    weekRef: 4,
    question: 'What does `2 ** 3 ** 2` evaluate to in Python?',
    options: ['64', '512', '36', '18'],
    correctIndex: 1,
    explanation: 'Exponentiation `**` is right-associative, so `2 ** (3 ** 2) == 2 ** 9 == 512`.',
  },
  {
    id: 'mid-6',
    weekRef: 4,
    question: 'Why does `count != 0 and total / count > 50` NOT raise `ZeroDivisionError` when `count == 0`?',
    options: [
      'Python ignores division by zero inside `if` statements',
      'Logical `and` short-circuits on the falsy left operand and never evaluates `total / count`',
      '`total / 0` returns `0.0` in Python 3',
      '`and` evaluates right-to-left',
    ],
    correctIndex: 1,
    explanation: 'Short-circuit `and` stops immediately at the first falsy operand, skipping the right-hand division.',
  },
  {
    id: 'mid-7',
    weekRef: 5,
    question: 'Which expression is logically equivalent to `not (age < 18 or score < 50)` by De Morgan’s Law?',
    options: [
      '`age >= 18 or score >= 50`',
      '`age >= 18 and score >= 50`',
      '`age > 18 and score > 50`',
      '`age <= 18 and score <= 50`',
    ],
    correctIndex: 1,
    explanation: 'Negating `A or B` produces `(not A) and (not B)`, flipping `<` to `>=`.',
  },
  {
    id: 'mid-8',
    weekRef: 5,
    question: 'What is the primary defect of placing `if score >= 50: return "C"` BEFORE `elif score >= 70: return "A"`?',
    options: [
      'Python raises IndentationError',
      'Scores >= 70 match `>= 50` first, making the `"A"` branch unreachable dead code',
      'Both branches execute',
      'Scores below 50 return `"A"`',
    ],
    correctIndex: 1,
    explanation: 'An `if/elif` chain takes the first matching branch; thresholds must be ordered strictly descending (or ascending).',
  },
  {
    id: 'mid-9',
    weekRef: 6,
    question: 'How many iterations does `for i in range(2, 10, 2):` execute?',
    options: ['3', '4', '5', '8'],
    correctIndex: 1,
    explanation: '`range(2, 10, 2)` yields `2, 4, 6, 8` (4 iterations; stop value 10 is excluded).',
  },
  {
    id: 'mid-10',
    weekRef: 6,
    question: 'When testing primality of `n >= 2` via trial division, why can the loop stop at `math.isqrt(n)`?',
    options: [
      'All primes are smaller than `isqrt(n)`',
      'If `n = a * b` is composite, at least one factor satisfies `a <= sqrt(n)`',
      'Python loops cannot exceed `isqrt(n)`',
      'Divisors above `sqrt(n)` are always even',
    ],
    correctIndex: 1,
    explanation: 'If both factors exceeded `sqrt(n)`, their product would exceed `n`, so checking up to `isqrt(n)` is mathematically complete in O(√n) time.',
  },
  {
    id: 'mid-11',
    weekRef: 7,
    question: 'What is the output of calling `f(1)` then `f(2)` for `def f(x, bag=[]): bag.append(x); return bag`?',
    options: [
      '`[1]` then `[2]`',
      '`[1]` then `[1, 2]`',
      '`None` then `None`',
      'Raises UnboundLocalError',
    ],
    correctIndex: 1,
    explanation: 'Default argument lists are created once at `def` time and shared across every call that omits `bag`. Always default to `None`.',
  },
  {
    id: 'mid-12',
    weekRef: 7,
    question: 'In Python’s call-by-object-sharing model, if `def edit(xs): xs.append(9); xs = [0]`, what is `a` after `a = [1]; edit(a)`?',
    options: ['`[0]`', '`[1]`', '`[1, 9]`', '`[0, 9]`'],
    correctIndex: 2,
    explanation: '`xs.append(9)` mutates the shared list object visible to `a`, whereas `xs = [0]` only rebinds the local parameter name.',
  },
];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Mid-Course Examination (Weeks 1–7)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weight: 6% of Final Grade · 12 Conceptual &amp; Code-Tracing Questions · Best score saved automatically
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
        title="COS 202 Mid-Course Assessment (Weeks 1–7)"
        questions={MID_SEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore ?? 0}
        onComplete={(pct) => recordMidSemesterScore(pct)}
      />
    </div>
  );
};
