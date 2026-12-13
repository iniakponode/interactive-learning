import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const MID_SEMESTER_QUESTIONS: QuizQuestion[] = [
  {
    id: 'cpp-mid-1',
    question: 'Which command compiles `main.cpp` as portable C++17 with recommended warning flags enabled?',
    options: [
      'g++ -std=c++17 -Wall -Wextra main.cpp -o main',
      'gcc -ansi main.cpp',
      'cpp --run main.cpp',
      'g++ -w -legacy main.cpp',
    ],
    correctIndex: 0,
    explanation: '`-std=c++17 -Wall -Wextra` targets standard C++17 and enables broad compiler warnings.',
  },
  {
    id: 'cpp-mid-2',
    question: 'In a flowchart, which shape is used for a conditional decision branch (Yes/No)?',
    options: ['Oval', 'Rectangle', 'Diamond', 'Parallelogram'],
    correctIndex: 2,
    explanation: 'Use a diamond for a question that has two paths, such as Yes and No.',
  },
  {
    id: 'cpp-mid-3',
    question: 'What is the value of `static_cast<double>(7 / 2)` in C++17?',
    options: ['3.5', '3.0', '4.0', 'Compile error'],
    correctIndex: 1,
    explanation: '`7 / 2` executes integer division FIRST (giving `3`), and then casts `3` to `3.0`. Use `static_cast<double>(7) / 2` to get `3.5`.',
  },
  {
    id: 'cpp-mid-4',
    question: 'Why is `count > 0 && (sum / count >= 50)` safe when `count` is `0`?',
    options: [
      'C++ treats division by zero as 0',
      'Short-circuit evaluation skips the right-hand side because `count > 0` is false',
      'The compiler removes `sum / count`',
      '`&&` evaluates right-to-left',
    ],
    correctIndex: 1,
    explanation: 'Logical `&&` stops immediately when its left operand is false, preventing division by zero.',
  },
  {
    id: 'cpp-mid-5',
    question: 'What happens in a C++ `switch` statement if a matching `case` has no `break;` or `return`?',
    options: [
      'The program exits cleanly',
      'Execution falls through into the next `case`',
      'A runtime exception is thrown',
      'Only `default:` executes',
    ],
    correctIndex: 1,
    explanation: 'Execution continues into the next case when control reaches the end of the current case. A break leaves the switch. A return leaves the function.',
  },
  {
    id: 'cpp-mid-6',
    question: 'Which loop always executes its body at least once before evaluating its continuation condition?',
    options: ['for', 'while', 'do-while', 'range-based for'],
    correctIndex: 2,
    explanation: 'A `do-while` loop tests its condition after executing the body once.',
  },
  {
    id: 'cpp-mid-7',
    question: 'What is the best parameter type for a function that only reads a large `std::string`?',
    options: ['std::string s', 'const std::string& s', 'std::string* s', 'char s'],
    correctIndex: 1,
    explanation: '`const std::string&` avoids copying the string while preventing accidental modification.',
  },
  {
    id: 'cpp-mid-8',
    question: 'Using Euclid\'s recursive algorithm `gcd(a, b) = (b == 0) ? a : gcd(b, a % b)`, what is `gcd(48, 18)`?',
    options: ['2', '3', '6', '12'],
    correctIndex: 2,
    explanation: 'gcd(48,18) -> gcd(18,12) -> gcd(12,6) -> gcd(6,0) = 6.',
  },
];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-6">
        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ClipboardCheck className="w-4 h-4" />
          Week 7 Mid-Course Exam · 6% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          COS 201 Mid-Course Examination (Weeks 1–7)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers C++17 compilation, algorithms &amp; trace tables, types &amp; casting, operators &amp; I/O,
          selection, loops, modular functions, and recursion. Best score:{' '}
          <strong>
            {state.midSemesterBestScore !== null ? `${state.midSemesterBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        title="Mid-Course Examination — 8 Questions"
        questions={MID_SEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore ?? 0}
        onComplete={recordMidSemesterScore}
      />
    </div>
  );
};
