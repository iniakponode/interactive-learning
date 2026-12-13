import React, { useState } from 'react';
import { ArrowRightLeft, Plus, Trash2 } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Queues (FIFO) & Circular Buffers',
    plainEnglish:
      'A Queue is a fair waiting line (First-In, First-Out): students join at the REAR (enqueue) and get served from the FRONT (dequeue). Using Python list.pop(0) shifts everyone left in O(n) time—terrible for busy servers! Instead, a Circular Buffer wraps front and rear indices around a fixed array with modulo arithmetic: (index + 1) % capacity for true O(1) enqueue and dequeue.',
    keyPoints: [
      'Overflow happens when enqueueing into a full fixed-capacity circular buffer; Underflow happens when dequeueing an empty queue.',
      'Real-world uses: campus registration queues, printer spoolers, OS CPU scheduling, and BFS graph traversal.',
    ],
    academicNote:
      'Modular wrap-around ((front + 1) % cap) eliminates O(n) shifting while keeping contiguous cache-friendly storage.',
  },
  {
    title: 'Double-Ended Queues (collections.deque) & Priority Queues',
    plainEnglish:
      'A Deque (pronounced "deck") lets you add or remove from BOTH ends in O(1) time using append(), appendleft(), pop(), and popleft(). Python’s built-in collections.deque is implemented in C as a doubly linked list of blocks—use it instead of list.pop(0) whenever you need a queue!',
    keyPoints: [
      'Priority Queues serve the most urgent item first instead of strict arrival order (built in full with Binary Heaps in Week 13).',
    ],
    academicNote:
      'collections.deque guarantees O(1) worst-case operations at both ends vs. O(n) for list.pop(0).',
  },
];

const STARTER_PY = `# Week 7 Lab: Circular Buffer Queue & deque.popleft() vs list.pop(0)
from collections import deque

class CircularQueue:
    def __init__(self, capacity):
        self._data = [None] * capacity
        self._cap = capacity
        self._front = 0
        self._size = 0

    def enqueue(self, item):
        if self._size == self._cap:
            raise OverflowError("CircularQueue is full")
        rear = (self._front + self._size) % self._cap
        self._data[rear] = item
        self._size += 1

    def dequeue(self):
        if self._size == 0:
            raise IndexError("CircularQueue underflow")
        val = self._data[self._front]
        self._data[self._front] = None
        self._front = (self._front + 1) % self._cap
        self._size -= 1
        return val

    def __len__(self):
        return self._size

# Test wrap-around behaviour
cq = CircularQueue(3)
cq.enqueue("Student-1")
cq.enqueue("Student-2")
assert cq.dequeue() == "Student-1"
cq.enqueue("Student-3")
cq.enqueue("Student-4")  # Wraps around to slot 0!
assert len(cq) == 3
assert cq.dequeue() == "Student-2"

# Campus service queue with collections.deque (O(1) popleft)
dq = deque(["Amina", "Boma", "Chidi"])
served = dq.popleft()
assert served == "Amina" and list(dq) == ["Boma", "Chidi"]

print("WEEK7_QUEUES_PASSED")
print("Served first:", served, "| Remaining:", list(dq))
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w7-q1',
    question: 'Why should you use collections.deque.popleft() instead of list.pop(0) for a large FIFO queue in Python?',
    options: [
      'deque.popleft() runs in O(1) time, whereas list.pop(0) shifts all remaining n-1 items in O(n) time.',
      'list.pop(0) deletes the last element.',
      'deque automatically sorts items.',
      'list cannot store strings.',
    ],
    correctIndex: 0,
    explanation: 'Shifting elements on every dequeue turns n queue operations into O(n²) total time.',
  },
  {
    id: 'w7-q2',
    question: 'In a Circular Buffer of capacity 5, if front = 3 and size = 3, which array slot holds the next enqueued item (rear)?',
    options: ['Index 6', 'Index 1 (because (3 + 3) % 5 = 1)', 'Index 0', 'Index 4'],
    correctIndex: 1,
    explanation: 'Modulo arithmetic (front + size) % capacity wraps index 6 smoothly back to index 1.',
  },
  {
    id: 'w7-q3',
    question: 'Which operations does a Double-Ended Queue (Deque) support in O(1) time?',
    options: [
      'Only append at the back.',
      'Insert and remove from BOTH the front and the back.',
      'Binary search by value.',
      'Sorting in O(1).',
    ],
    correctIndex: 1,
    explanation: 'A deque generalizes both Stack and Queue with O(1) operations at both ends.',
  },
];

export const Week07QueuesDeques: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[6];
  const { state, recordQuizResult } = useProgress();

  const CAP = 6;
  const [buf, setBuf] = useState<(string | null)[]>(['S1', 'S2', 'S3', null, null, null]);
  const [front, setFront] = useState(0);
  const [size, setSize] = useState(3);
  const [nextNum, setNextNum] = useState(4);
  const [labPassed, setLabPassed] = useState(false);

  const enqueue = () => {
    if (size >= CAP) return;
    const rear = (front + size) % CAP;
    const copy = [...buf];
    copy[rear] = `S${nextNum}`;
    setBuf(copy);
    setSize((s) => s + 1);
    setNextNum((n) => n + 1);
  };

  const dequeue = () => {
    if (size <= 0) return;
    const copy = [...buf];
    copy[front] = null;
    setBuf(copy);
    setFront((f) => (f + 1) % CAP);
    setSize((s) => s - 1);
  };

  const labChecks: LabCheckItem[] = [
    {
      id: 'w7-circular-queue',
      label: 'Pass CircularQueue wrap-around and collections.deque tests',
      description: 'Verify O(1) modulo wrap-around and FIFO service order in Python 3.',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Interactive Circular Buffer Queue (Capacity = {CAP})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Enqueue and Dequeue repeatedly to watch <code className="font-mono">FRONT</code> and <code className="font-mono">REAR</code> wrap around slot 5 → slot 0 in O(1)!
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={enqueue}
            disabled={size >= CAP}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Enqueue
          </button>
          <button
            type="button"
            onClick={dequeue}
            disabled={size <= 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Dequeue
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono text-center">
        {buf.map((val, idx) => {
          const isFront = size > 0 && idx === front;
          const isRear = size > 0 && idx === (front + size - 1) % CAP;
          return (
            <div
              key={idx}
              className={`p-3 rounded-xl border-2 transition-all ${
                val
                  ? 'bg-emerald-600 text-white border-emerald-400'
                  : 'bg-slate-100 dark:bg-slate-950 border-dashed border-slate-300 dark:border-slate-700 text-slate-400'
              }`}
            >
              <p className="text-[10px] opacity-80">slot [{idx}]</p>
              <p className="text-base font-extrabold mt-0.5">{val ?? '—'}</p>
              <p className="text-[9px] font-bold mt-1">
                {isFront && isRear ? 'FRONT & REAR' : isFront ? 'FRONT ▲' : isRear ? 'REAR ▲' : '\u00A0'}
              </p>
            </div>
          );
        })}
      </div>
      <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
        front = {front} | size = {size}/{CAP} | next rear = ({front} + {size}) % {CAP} = {(front + size) % CAP}
      </p>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 7: Circular Buffer & Campus Registration Queue"
        subtitle="Implement O(1) circular wrap-around and collections.deque in Python 3."
        filename="queues_lab.py"
        starterCode={STARTER_PY}
        height="360px"
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK7_QUEUES_PASSED'))}
      />
      <LabVerifier week={7} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 7 Knowledge Check"
      subtitle="Verify FIFO queues, circular buffer wrap-around, and collections.deque."
      questions={QUIZ}
      bestScore={state.weeks[7]?.quizBestScore}
      onComplete={(s) => recordQuizResult(7, s)}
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
