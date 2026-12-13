import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const MIDSEMESTER_QUESTIONS: QuizQuestion[] = [
  {
    id: 'ms-1',
    weekRef: 1,
    question: 'In Python, if x = [1, 2] and y = x, what happens after y.append(3)?',
    options: ['x stays [1, 2]', 'Both x and y become [1, 2, 3] due to aliasing', 'Raises TypeError', 'y becomes empty'],
    correctIndex: 1,
    explanation: 'y = x copies the reference, not the list object.',
  },
  {
    id: 'ms-2',
    weekRef: 2,
    question: 'What is the main benefit of defining an Abstract Data Type (ADT) interface separately from its internal representation?',
    options: [
      'Callers stay unaffected when you upgrade the hidden internal data structure for better efficiency.',
      'It eliminates Python classes.',
      'It forces O(n²) runtime.',
      'It removes the need for unit tests.',
    ],
    correctIndex: 0,
    explanation: 'Encapsulation decouples public behaviour from private storage.',
  },
  {
    id: 'ms-3',
    weekRef: 3,
    question: 'What is the amortised time complexity of Python list.append()?',
    options: ['O(1) amortised', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 0,
    explanation: 'Geometric capacity growth spreads occasional O(n) resizes across many O(1) appends.',
  },
  {
    id: 'ms-4',
    weekRef: 4,
    question: 'Why does inserting at index 0 of a Python list take O(n) time?',
    options: [
      'All n existing references must shift right by one slot in contiguous memory.',
      'Python cannot index 0.',
      'Lists are immutable.',
      'It triggers sorting.',
    ],
    correctIndex: 0,
    explanation: 'Contiguous arrays require shifting trailing elements on front insertion.',
  },
  {
    id: 'ms-5',
    weekRef: 5,
    question: 'What is the time complexity of prepending a node at the HEAD of a Singly Linked List?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 0,
    explanation: 'Only two pointer updates are needed regardless of list length.',
  },
  {
    id: 'ms-6',
    weekRef: 6,
    question: 'Evaluate the postfix expression "5 1 2 + 4 * + 3 -":',
    options: ['14', '20', '9', '12'],
    correctIndex: 0,
    explanation: '1+2=3; 3*4=12; 5+12=17; 17-3=14.',
  },
  {
    id: 'ms-7',
    weekRef: 7,
    question: 'Which Python structure provides O(1) popleft() for a FIFO queue?',
    options: ['list.pop(0)', 'collections.deque.popleft()', 'tuple', 'str'],
    correctIndex: 1,
    explanation: 'collections.deque supports O(1) append/pop at both ends.',
  },
  {
    id: 'ms-8',
    weekRef: 8,
    question: 'What are the two mandatory ingredients of a terminating recursive function?',
    options: [
      'A reachable Base Case and a Recursive Case that strictly progresses toward it.',
      'A global variable and a while-True loop.',
      'Two nested for-loops.',
      'A dictionary and a tuple.',
    ],
    correctIndex: 0,
    explanation: 'Without a reachable base case and strict progress, recursion hits RecursionError.',
  },
];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterResult } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-slate-900 p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-xs font-bold mb-2">
          <ClipboardCheck className="w-4 h-4" />
          Syllabus Weight: 6% • Covers Weeks 1–8
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          CSC 723 Mid-Semester Assessment
        </h1>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5">
          Test your mastery of Python references, ADTs, Big-O &amp; amortised analysis, arrays, linked lists, stacks, circular queues, and recursion.
        </p>
      </header>

      <QuizEngine
        title="Mid-Semester Examination (8 Questions)"
        subtitle="Your best score is recorded automatically toward the 6% Mid-Course Exam weight."
        questions={MIDSEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore}
        onComplete={recordMidSemesterResult}
      />
    </div>
  );
};
