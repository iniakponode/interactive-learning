import React from 'react';
import { Award } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'cpp-fin-1',
    question: 'Which build stage reports a name that has not been declared or a missing semicolon?',
    options: ['Compiler', 'OS Loader', 'Runtime Heap', 'Debugger'],
    correctIndex: 0,
    explanation: 'The compiler checks your code before the linker prepares it to run.',
  },
  {
    id: 'cpp-fin-2',
    question: 'Why does `long long` handle `20!` safely while a 32-bit `int` overflows at `13!`?',
    options: [
      '`long long` uses floating-point exponents',
      '`long long` provides at least 64 bits (max ~9.22×10¹⁸) vs 32-bit `int` (~2.14×10⁹)',
      '`int` cannot be multiplied in loops',
      '`long long` disables overflow completely for all n',
    ],
    correctIndex: 1,
    explanation: '20! ≈ 2.43×10¹⁸ fits in 64-bit signed `long long` but far exceeds 32-bit `int`.',
  },
  {
    id: 'cpp-fin-3',
    question: 'If a prime test checks possible divisors from 2 through the square root of n, how does its maximum work grow?',
    options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n²)'],
    correctIndex: 2,
    explanation: 'The loop checks at most √n candidate divisors.',
  },
  {
    id: 'cpp-fin-4',
    question: 'When should you pass a parameter by non-const reference (`int& x`)?',
    options: [
      'Always, for every primitive parameter',
      'When the function is intentionally designed to modify the caller\'s variable (e.g., swap)',
      'Only when the argument is a literal like 42',
      'Never in C++17',
    ],
    correctIndex: 1,
    explanation: 'Non-const references signal intentional mutation of the caller\'s variable.',
  },
  {
    id: 'cpp-fin-5',
    question: 'What is the key advantage of `std::vector<int>` over a raw C-style array `int arr[100]`?',
    options: [
      'Vectors grow dynamically, know their `.size()`, and manage memory automatically via RAII',
      'Raw arrays cannot store integers',
      'Vectors skip bounds checking even with `.at()`',
      'Vectors require manual `delete[]`',
    ],
    correctIndex: 0,
    explanation: '`std::vector` provides dynamic sizing, `.size()`, `.at()` bounds checking, and automatic cleanup.',
  },
  {
    id: 'cpp-fin-6',
    question: 'On an already-sorted vector of n elements, how fast does Insertion Sort run?',
    options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(2^n)'],
    correctIndex: 2,
    explanation: 'The inner while-loop makes 1 comparison per element and zero shifts, giving linear O(n) best-case time.',
  },
  {
    id: 'cpp-fin-7',
    question: 'What does `std::string::find("xyz")` return when `"xyz"` is NOT present in the string?',
    options: ['0', 'std::string::npos', 'nullptr', 'Throws std::out_of_range'],
    correctIndex: 1,
    explanation: '`std::string::find` returns the sentinel constant `std::string::npos` when no match exists.',
  },
  {
    id: 'cpp-fin-8',
    question: 'Why is returning `&localVar` from a function a serious memory bug?',
    options: [
      'Local variables have no address',
      'The stack frame is destroyed on return, leaving the caller with a dangling pointer',
      'Pointers cannot hold stack addresses',
      'It causes a syntax error in C++17',
    ],
    correctIndex: 1,
    explanation: 'Dereferencing a pointer to a destroyed stack variable is Undefined Behavior.',
  },
  {
    id: 'cpp-fin-9',
    question: 'In a `Student` class, why should both the constructor and `set_score(int s)` validate `[0, 100]`?',
    options: [
      'To double the runtime',
      'To guarantee the class invariant holds from construction through every subsequent mutation',
      'Because constructors cannot call member functions',
      'To allow negative scores during initialization',
    ],
    correctIndex: 1,
    explanation: 'Enforcing invariants at both construction and mutation prevents invalid object states.',
  },
  {
    id: 'cpp-fin-10',
    question: 'Which pair of C++17 file stream classes writes to and reads from text files?',
    options: ['std::cin and std::cout', 'std::ofstream and std::ifstream', 'std::vector and std::array', 'std::string and std::stringstream'],
    correctIndex: 1,
    explanation: '`std::ofstream` handles output file streams and `std::ifstream` handles input file streams.',
  },
  {
    id: 'cpp-fin-11',
    question: 'What enables `shapeRef.area()` to call `Circle::area()` when `shapeRef` is a `const Shape&` bound to a `Circle`?',
    options: [
      'Function overloading',
      'Declaring `area()` as `virtual` in `Shape` and overriding it in `Circle` (runtime polymorphism)',
      'Global variables',
      'Static casting to int',
    ],
    correctIndex: 1,
    explanation: 'Virtual functions enable dynamic dispatch through base references or pointers.',
  },
  {
    id: 'cpp-fin-12',
    question: 'In the unified course grading rubric, what weight does the Final Examination carry?',
    options: ['50%', '60%', '70%', '80%'],
    correctIndex: 2,
    explanation: 'All courses share the unified 12% Labs, 6% Mid-Course Exam, 12% Capstone, and 70% Final Exam split.',
  },
];

export const FinalMockExam: React.FC = () => {
  const { state, recordFinalExamScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/70 dark:bg-purple-950/30 p-6">
        <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 text-xs font-bold uppercase tracking-wider mb-1">
          <Award className="w-4 h-4" />
          Comprehensive Final Examination Prep · 70% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          COS 201 — Computer Programming I (C++17) Final Mock Exam
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers all 14 weeks: paradigms, compilation, algorithms, types, operators, selection,
          loops, functions, vectors, strings, pointers, classes, file I/O, exceptions, and
          polymorphism. Best score:{' '}
          <strong>
            {state.finalExamBestScore !== null ? `${state.finalExamBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        title="Comprehensive Final Mock Exam — 12 Questions"
        questions={FINAL_EXAM_QUESTIONS}
        bestScore={state.finalExamBestScore ?? 0}
        onComplete={recordFinalExamScore}
      />
    </div>
  );
};
