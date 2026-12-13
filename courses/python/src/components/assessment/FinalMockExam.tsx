import React from 'react';
import { Award } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'fin-1',
    weekRef: 1,
    question: 'A program finishes normally but prints the wrong invoice total. What kind of error is this?',
    options: ['SyntaxError', 'IndentationError', 'Runtime Exception', 'Logic Error'],
    correctIndex: 3,
    explanation: 'The instructions ran, but they produced the wrong answer. Compare the invoice with a total you calculated by hand to find the logic error.',
  },
  {
    id: 'fin-2',
    weekRef: 2,
    question: 'Why is a manual trace table written row-by-row more reliable than tracing code mentally?',
    options: [
      'Trace tables run inside CPython',
      'Recording every state transition prevents human memory from silently substituting intended behavior for actual code',
      'Trace tables eliminate the need for unit tests',
      'Trace tables only apply to recursion',
    ],
    correctIndex: 1,
    explanation: 'A row shows how the values change at each step. This helps you spot a missing update or a loop that runs one time too many.',
  },
  {
    id: 'fin-3',
    weekRef: 3,
    question: 'What is the output of `isinstance(False, int)` and `type(False) is int` in Python 3?',
    options: ['`True` and `True`', '`False` and `False`', '`True` and `False`', '`False` and `True`'],
    correctIndex: 2,
    explanation: '`bool` inherits from `int`, so `isinstance(False, int)` is `True`, whereas exact type identity `type(False) is int` is `False`.',
  },
  {
    id: 'fin-4',
    weekRef: 4,
    question: 'What does `-3 ** 2` evaluate to in Python?',
    options: ['`9`', '`-9`', '`-6`', '`SyntaxError`'],
    correctIndex: 1,
    explanation: 'Exponentiation `**` has higher precedence than unary `-`, so `-3 ** 2 == -(3 ** 2) == -9`.',
  },
  {
    id: 'fin-5',
    weekRef: 5,
    question: 'In a Python `match / case` statement, what does `case "/" if b == 0:` accomplish?',
    options: [
      'Matches only when `op == "/"` AND the runtime guard `b == 0` is true',
      'Always matches any string',
      'Modifies `b` to `0`',
      'Raises ZeroDivisionError automatically',
    ],
    correctIndex: 0,
    explanation: 'Pattern guards attach a Boolean condition to a `case` pattern; if the guard fails, matching continues to subsequent cases.',
  },
  {
    id: 'fin-6',
    weekRef: 6,
    question: 'When does the `else:` block attached to a `for` loop execute?',
    options: [
      'Only when `break` is executed',
      'Only when the loop finishes normally without hitting `break`',
      'Only when the loop iterable is non-empty',
      'On every iteration',
    ],
    correctIndex: 1,
    explanation: '`for ... else:` means "no-break"—ideal for search and primality checks.',
  },
  {
    id: 'fin-7',
    weekRef: 7,
    question: 'Why is `def add(item, store=[]):` a notorious bug in Python?',
    options: [
      'Lists cannot be passed to functions',
      'The default list is allocated once at `def` time and mutated across every subsequent call omitting `store`',
      'It raises SyntaxError in Python 3.12',
      'It makes `store` immutable',
    ],
    correctIndex: 1,
    explanation: 'Default values are evaluated once when the function is defined. Use `store=None` and initialize `if store is None: store = []`.',
  },
  {
    id: 'fin-8',
    weekRef: 8,
    question: 'What is the worst-case time complexity of binary search on a sorted list of `n` elements?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation: 'Each comparison halves the remaining search interval `[lo, hi]`, requiring at most `⌊log₂ n⌋ + 1` steps.',
  },
  {
    id: 'fin-9',
    weekRef: 8,
    question: 'Why does `grid = [[0] * 4] * 4; grid[0][0] = 1` change `grid[3][0]` to `1` as well?',
    options: [
      'List indexing wraps around',
      'All four rows are aliases pointing to the exact same inner list object',
      'Integers are mutable in Python',
      'CPython caches row 0 and row 3 together',
    ],
    correctIndex: 1,
    explanation: 'Multiplying a list of mutable objects duplicates references rather than cloning. Use `[[0] * 4 for _ in range(4)]`.',
  },
  {
    id: 'fin-10',
    weekRef: 9,
    question: 'Why does `len("₦500")` equal `4` while `len("₦500".encode("utf-8"))` equals `6`?',
    options: [
      '`encode()` adds two newline bytes',
      'The Naira sign `₦` (U+20A6) is 1 Unicode code point in `str` but encodes to 3 bytes in UTF-8',
      'Digits take 2 bytes each in UTF-8',
      '`len()` counts words on `str` and chars on `bytes`',
    ],
    correctIndex: 1,
    explanation: 'UTF-8 uses 1 byte for ASCII (`5`, `0`, `0`) and 3 bytes for `₦`, totaling 6 bytes for 4 code points.',
  },
  {
    id: 'fin-11',
    weekRef: 9,
    question: 'Why is `"".join(chunks)` O(n) while repeated `s += chunk` in a loop is O(n²)?',
    options: [
      '`join()` mutates strings in place',
      '`join()` computes total output length once and allocates a single buffer, whereas immutable `+=` copies the growing prefix each step',
      '`+=` sorts characters before concatenating',
      '`join()` runs in parallel threads',
    ],
    correctIndex: 1,
    explanation: 'Because `str` is immutable, `+=` repeatedly reallocates and copies `1 + 2 + ... + n = Θ(n²)` characters.',
  },
  {
    id: 'fin-12',
    weekRef: 10,
    question: 'Which Python data structure provides O(1) average-time membership testing `x in container`?',
    options: ['`list`', '`tuple`', '`set`', '`str`'],
    correctIndex: 2,
    explanation: '`set` (and `dict` keys) use open-addressing hash tables for O(1) average lookup, whereas `list` and `tuple` scan linearly in O(n).',
  },
  {
    id: 'fin-13',
    weekRef: 10,
    question: 'After `a = [[1, 2], [3, 4]]; b = a.copy(); b[1].append(5)`, what is `a`?',
    options: ['`[[1, 2], [3, 4]]`', '`[[1, 2], [3, 4, 5]]`', '`[[1, 2, 5], [3, 4]]`', 'Raises TypeError'],
    correctIndex: 1,
    explanation: '`.copy()` creates a shallow copy; inner lists are shared, so `b[1].append(5)` mutates `a[1]`. Use `copy.deepcopy(a)` for full isolation.',
  },
  {
    id: 'fin-14',
    weekRef: 11,
    question: 'How does a `@property` setter enforce class invariants cleanly in Python?',
    options: [
      'By making the class read-only forever',
      'By intercepting attribute assignments (including `self.mark = mark` in `__init__`) and raising `ValueError` on invalid states',
      'By converting all fields to strings',
      'By disabling `__init__`',
    ],
    correctIndex: 1,
    explanation: 'Routing assignments through a `@property` setter guarantees invalid values are rejected before backing state `_mark` is modified.',
  },
  {
    id: 'fin-15',
    weekRef: 12,
    question: 'Why should `csv.DictReader` be preferred over `line.split(",")` when reading CSV files?',
    options: [
      '`split(",")` is slower in CPython',
      '`csv.DictReader` properly handles quoted fields containing commas, escapes, and column-name headers',
      '`split(",")` cannot read UTF-8 files',
      '`DictReader` automatically fixes missing numbers',
    ],
    correctIndex: 1,
    explanation: 'Quoted fields like `"Lovelace, Ada"` break naive comma splitting; the `csv` module implements RFC 4180 parsing reliably.',
  },
  {
    id: 'fin-16',
    weekRef: 12,
    question: 'In `try / except / else / finally`, which block ALWAYS executes whether an exception occurred or not?',
    options: ['`except`', '`else`', '`finally`', 'None of them'],
    correctIndex: 2,
    explanation: '`finally` runs unconditionally on every exit path, making it ideal for guaranteed cleanup alongside `with` context managers.',
  },
  {
    id: 'fin-17',
    weekRef: 13,
    question: 'What does `Shape.__mro__` (or `Circle.__mro__`) represent in Python OOP?',
    options: [
      'Maximum Recursion Order',
      'The C3 linearized Method Resolution Order searched left-to-right during attribute lookup and `super()` calls',
      'Memory Reference Offset',
      'Mutable Record Object',
    ],
    correctIndex: 1,
    explanation: 'Python resolves inherited methods and `super()` delegation strictly along the C3 MRO tuple.',
  },
  {
    id: 'fin-18',
    weekRef: 14,
    question: 'Why should a capstone application separate Domain/Service functions from CLI `input()`/`print()` and CSV storage?',
    options: [
      'Python forbids `input()` and `csv` in the same file',
      'Separation of concerns allows pure domain logic to be verified directly by `unittest` and makes storage or UI changes isolated',
      'It removes the need for exception handling',
      'It forces all functions to be recursive',
    ],
    correctIndex: 1,
    explanation: 'Layered architecture decouples pure logic from I/O, making automated unit testing fast, deterministic, and maintainable.',
  },
];

export const FinalMockExam: React.FC = () => {
  const { state, recordFinalExamScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Comprehensive Final Mock Examination (Weeks 1–14)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weight: 70% of Final Grade · 18 Comprehensive Tracing, OOP, Complexity &amp; Systems Questions
            </p>
          </div>
        </div>
        {state.finalExamBestScore !== null && (
          <p className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Recorded Best Score: {state.finalExamBestScore}% ({((state.finalExamBestScore / 100) * 70).toFixed(1)} / 70 marks) · Attempts: {state.finalExamAttempts}
          </p>
        )}
      </div>

      <QuizEngine
        title="COS 202 Comprehensive Final Mock Exam"
        questions={FINAL_EXAM_QUESTIONS}
        bestScore={state.finalExamBestScore ?? 0}
        onComplete={(pct) => recordFinalExamScore(pct)}
      />
    </div>
  );
};
