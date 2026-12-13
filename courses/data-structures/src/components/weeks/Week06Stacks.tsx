import React, { useState } from 'react';
import { Layers, Plus, Trash2 } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Stacks: Last-In, First-Out (LIFO)',
    plainEnglish:
      'Think of a stack of cafeteria plates: you always place a fresh plate on TOP (push) and pick the TOP plate off first (pop). All core operations—push, pop, peek, and is_empty—run in O(1) time whether backed by a Python list (using the end of the list) or a singly linked list (using the head).',
    keyPoints: [
      'Calling pop() or peek() on an empty stack causes Stack Underflow—always raise IndexError cleanly.',
      'Real-world uses: Python’s function Call Stack, browser Back button, text editor Undo, and DFS backtracking.',
    ],
    academicNote:
      'Restricting access strictly to one end turns a general sequence into a disciplined O(1) LIFO ADT.',
  },
  {
    title: 'Balanced Brackets & Postfix (RPN) Evaluation',
    plainEnglish:
      'Compilers use a stack to check matching brackets like ([{}]): push every opening bracket, and whenever a closing bracket appears, pop the top and confirm it matches! Similarly, Postfix notation (like "3 4 + 2 *") removes parentheses completely—push numbers, and when an operator arrives, pop two operands and push the result.',
    keyPoints: [
      'Worked Postfix Trace for "3 4 + 2 *": push 3 → push 4 → see "+" pop 4,3 push 7 → push 2 → see "*" pop 2,7 push 14.',
      'Watch operand order on non-commutative operators ("10 3 -"): first popped is right operand (3), second popped is left operand (10) → 10 - 3 = 7!',
    ],
    academicNote:
      'Postfix evaluation runs in a single Θ(n) left-to-right scan without recursion or precedence backtracking.',
  },
];

const STARTER_PY = `# Week 6 Lab: Stack ADT, Balanced-Bracket Checker & Postfix Evaluator
class Stack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        if not self._items:
            raise IndexError("Stack underflow")
        return self._items.pop()

    def peek(self):
        if not self._items:
            raise IndexError("Stack is empty")
        return self._items[-1]

    def __len__(self):
        return len(self._items)

def is_balanced(expr):
    pairs = {")": "(", "]": "[", "}": "{"}
    st = Stack()
    for ch in expr:
        if ch in "([{":
            st.push(ch)
        elif ch in pairs:
            if len(st) == 0 or st.pop() != pairs[ch]:
                return False
    return len(st) == 0

def eval_postfix(expr):
    st = Stack()
    for tok in expr.split():
        if tok in {"+", "-", "*", "/"}:
            if len(st) < 2:
                raise ValueError("Malformed postfix expression")
            right, left = st.pop(), st.pop()
            if tok == "+": st.push(left + right)
            elif tok == "-": st.push(left - right)
            elif tok == "*": st.push(left * right)
            elif tok == "/": st.push(left / right)
        else:
            st.push(float(tok))
    if len(st) != 1:
        raise ValueError("Malformed postfix expression")
    return st.pop()

assert is_balanced("([{}])") is True
assert is_balanced("([)]") is False
assert eval_postfix("3 4 + 2 *") == 14.0
assert eval_postfix("10 3 -") == 7.0
print("WEEK6_STACKS_PASSED")
print("eval_postfix('3 4 + 2 *') =", eval_postfix("3 4 + 2 *"))
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w6-q1',
    question: 'What is the result of evaluating the postfix expression "8 2 - 3 *"?',
    options: ['2', '18', '21', '14'],
    correctIndex: 1,
    explanation: '8 - 2 = 6, then 6 * 3 = 18.',
  },
  {
    id: 'w6-q2',
    question: 'Which end of a Python list should be used as the TOP of an array-backed Stack for O(1) push and pop?',
    options: ['Index 0 (left end)', 'The right end (append / pop)', 'The middle index', 'Random index'],
    correctIndex: 1,
    explanation: 'list.append() and list.pop() at the right end run in O(1), whereas insert(0)/pop(0) cost O(n).',
  },
  {
    id: 'w6-q3',
    question: 'Why does the balanced-bracket checker return False for "((()" even though no mismatched closing bracket appeared?',
    options: [
      'Because the stack is NOT empty at the end of the string (unclosed opening brackets remain).',
      'Because parentheses are not allowed.',
      'Because stacks only check square brackets.',
      'Because the string has length 4.',
    ],
    correctIndex: 0,
    explanation: 'A balanced string must both match every closing bracket AND end with an empty stack.',
  },
];

export const Week06Stacks: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[5];
  const { state, recordQuizResult } = useProgress();

  const [stackItems, setStackItems] = useState<string[]>(['main()', 'parse()', 'push(7)']);
  const [labPassed, setLabPassed] = useState(false);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w6-stack-lab',
      label: 'Pass Stack ADT, balanced-bracket, and postfix evaluation tests',
      description: 'Verify LIFO order, bracket matching, and operand ordering on subtraction.',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Interactive LIFO Stack &amp; Call-Frame Visualizer
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Push new frames onto the TOP or Pop the TOP frame off in O(1) time.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              setStackItems((s) => (s.length < 6 ? [...s, `frame_${s.length + 1}()`] : s))
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Push O(1)
          </button>
          <button
            type="button"
            onClick={() => setStackItems((s) => s.slice(0, -1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Pop O(1)
          </button>
        </div>
      </div>

      <div className="max-w-sm mx-auto rounded-xl bg-slate-950 p-4 border-2 border-slate-800 space-y-2 min-h-[190px] flex flex-col justify-end font-mono text-xs">
        {stackItems.length === 0 ? (
          <p className="text-center text-slate-500 italic py-8">Stack is EMPTY (Pop → Underflow!)</p>
        ) : (
          [...stackItems].reverse().map((item, revIdx) => (
            <div
              key={`${item}-${revIdx}`}
              className={`px-4 py-2.5 rounded-lg flex items-center justify-between font-bold transition-all ${
                revIdx === 0
                  ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                  : 'bg-slate-800 text-slate-200'
              }`}
            >
              <span>{item}</span>
              {revIdx === 0 && <span className="text-[10px] uppercase bg-white/20 px-1.5 py-0.5 rounded">TOP</span>}
            </div>
          ))
        )}
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 6: Stack, Bracket Matcher & Postfix Evaluator"
        subtitle="Test LIFO stack operations, balanced delimiters, and postfix arithmetic in real Python 3."
        filename="stacks_lab.py"
        starterCode={STARTER_PY}
        height="380px"
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK6_STACKS_PASSED'))}
      />
      <LabVerifier week={6} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 6 Knowledge Check"
      subtitle="Verify LIFO stacks, underflow, bracket balancing, and postfix evaluation."
      questions={QUIZ}
      bestScore={state.weeks[6]?.quizBestScore}
      onComplete={(s) => recordQuizResult(6, s)}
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
