import React, { useState } from 'react';
import { Link2, Plus, Trash2 } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Nodes, References, Head & Tail',
    plainEnglish:
      'Unlike an array where items sit side-by-side in one rigid block, a Linked List stores each element inside a Node object that holds its value PLUS a reference (pointer) to the next Node. Inserting at the head simply rewires two pointers in O(1) time—zero shifting!',
    keyPoints: [
      'Singly Linked List: Each node stores (data, next). Head insert/delete is O(1); searching by index is O(n).',
      'Doubly Linked List: Each node stores (prev, data, next), allowing O(1) deletion at BOTH head and tail (when tail pointer is maintained).',
      'Circular Linked List: The tail’s next pointer wraps back to head—always use a bounded counter or stop-at-head check to avoid infinite loops!',
    ],
    academicNote:
      'Linked lists trade O(1) random access and cache locality for O(1) pointer-based insertion/removal at known node positions.',
  },
  {
    title: 'Pointer Updates & Boundary Invariants',
    plainEnglish:
      'Most linked-list bugs happen on empty lists (head is None) or single-node lists (head == tail). Always trace pointer rewrites on paper first so you never accidentally drop the rest of the chain before linking it!',
    keyPoints: [
      'When inserting new_node at head: FIRST set new_node.next = self.head, THEN set self.head = new_node.',
      'Memory trade-off: Every node carries extra pointer overhead compared to a compact contiguous array.',
    ],
    academicNote:
      'Sentinel (dummy) head/tail nodes simplify doubly linked list insertion and deletion by eliminating None edge branches.',
  },
];

const STARTER_PY = `# Week 5 Lab: Singly, Doubly & Bounded Circular Linked Lists
class SNode:
    def __init__(self, data, nxt=None):
        self.data = data
        self.next = nxt

class SinglyLinkedList:
    def __init__(self):
        self.head = None
        self.size = 0

    def prepend(self, data):
        self.head = SNode(data, self.head)
        self.size += 1

    def delete_head(self):
        if self.head is None:
            raise IndexError("Cannot delete from empty list")
        val = self.head.data
        self.head = self.head.next
        self.size -= 1
        return val

    def to_list(self):
        out, cur = [], self.head
        while cur:
            out.append(cur.data)
            cur = cur.next
        return out

# Test normal, singleton, and empty edge cases
sll = SinglyLinkedList()
sll.prepend(30)
sll.prepend(20)
sll.prepend(10)
assert sll.to_list() == [10, 20, 30]
assert sll.delete_head() == 10
assert sll.delete_head() == 20
assert sll.delete_head() == 30
assert sll.size == 0

try:
    sll.delete_head()
    assert False, "Deleting empty list must raise IndexError"
except IndexError:
    pass

# Bounded circular linked list traversal (prevents infinite loop!)
a, b, c = SNode("NODE-A"), SNode("NODE-B"), SNode("NODE-C")
a.next, b.next, c.next = b, c, a
visited, cur = [], a
for _ in range(5):  # Bounded loop across circular links
    visited.append(cur.data)
    cur = cur.next
assert visited == ["NODE-A", "NODE-B", "NODE-C", "NODE-A", "NODE-B"]

print("WEEK5_LINKEDLIST_PASSED")
print("Circular bounded trace:", visited)
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w5-q1',
    question: 'What is the time complexity of inserting a new node at the HEAD of a singly linked list?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 0,
    explanation: 'Prepending only creates one node and updates two references (new_node.next and head), taking constant O(1) time.',
  },
  {
    id: 'w5-q2',
    question: 'Why does accessing the k-th element in a linked list take O(n) time instead of O(1)?',
    options: [
      'Because nodes are scattered in memory, so you must follow next pointers one by one from the head.',
      'Because linked lists cannot store numbers.',
      'Because Python forbids indexing.',
      'Because linked lists are sorted.',
    ],
    correctIndex: 0,
    explanation: 'Without contiguous memory offsets, there is no base + k*size formula; traversal is required.',
  },
  {
    id: 'w5-q3',
    question: 'What extra advantage does a Doubly Linked List with a tail pointer have over a Singly Linked List?',
    options: [
      'It uses zero memory.',
      'It can traverse backwards and delete the tail node in O(1) time because each node knows its prev neighbour.',
      'It gives O(1) binary search.',
      'It eliminates all pointers.',
    ],
    correctIndex: 1,
    explanation: 'Having prev references allows updating tail = tail.prev directly in O(1) without scanning from head.',
  },
];

export const Week05LinkedLists: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[4];
  const { state, recordQuizResult } = useProgress();

  const [listMode, setListMode] = useState<'singly' | 'doubly' | 'circular'>('singly');
  const [nodes, setNodes] = useState<number[]>([10, 20, 30]);
  const [labPassed, setLabPassed] = useState(false);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w5-ll-tests',
      label: 'Pass Singly Linked List, empty-list error, and bounded circular traversal tests',
      description: 'Execute the Python 3 lab and verify all pointer invariants.',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Link2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Interactive Linked List Pointer Animator (Singly / Doubly / Circular)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Insert or delete at the head in O(1) and switch list types to see how <code className="font-mono">next</code> / <code className="font-mono">prev</code> pointers connect.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['singly', 'doubly', 'circular'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setListMode(m)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                listMode === m ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              {m}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setNodes((prev) => (prev.length < 5 ? [Math.floor(Math.random() * 90 + 10), ...prev] : prev))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Prepend O(1)
          </button>
          <button
            type="button"
            onClick={() => setNodes((prev) => prev.slice(1))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Del Head
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
        <svg viewBox="0 0 700 140" className="w-full min-w-[520px] h-36">
          {nodes.length === 0 ? (
            <text x="350" y="72" textAnchor="middle" fill="#94a3b8" fontSize="13" fontWeight="600">
              head → None (Empty List — Click &quot;Prepend O(1)&quot; to add a Node)
            </text>
          ) : (
            <>
              {nodes.map((val, idx) => {
                const x = 60 + idx * 125;
                return (
                  <g key={`${idx}-${val}`}>
                    {idx === 0 && (
                      <text x={x + 40} y="24" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">
                        HEAD
                      </text>
                    )}
                    {idx === nodes.length - 1 && (
                      <text x={x + 40} y="106" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">
                        TAIL
                      </text>
                    )}
                    <rect x={x} y="36" width="82" height="48" rx="10" fill="#065f46" stroke="#34d399" strokeWidth="2" />
                    <text x={x + 41} y="65" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">
                      {val}
                    </text>
                    {idx < nodes.length - 1 && (
                      <>
                        <line x1={x + 82} y1="54" x2={x + 125} y2="54" stroke="#34d399" strokeWidth="3" className="animate-pointer-flow" />
                        {listMode === 'doubly' && (
                          <line x1={x + 125} y1="70" x2={x + 82} y2="70" stroke="#38bdf8" strokeWidth="2.5" className="animate-pointer-flow-reverse" />
                        )}
                      </>
                    )}
                  </g>
                );
              })}
              {listMode === 'circular' && nodes.length > 0 ? (
                <path
                  d={`M ${60 + (nodes.length - 1) * 125 + 41} 84 L ${60 + (nodes.length - 1) * 125 + 41} 124 L 101 124 L 101 84`}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                  className="animate-pointer-flow"
                />
              ) : (
                <text x={60 + nodes.length * 125 - 15} y="64" fill="#94a3b8" fontSize="11" fontWeight="700">
                  → None
                </text>
              )}
            </>
          )}
        </svg>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 5: Singly & Circular Linked Lists"
        subtitle="Implement pointer updates, head deletion, empty-list error handling, and bounded circular traversal."
        filename="linked_list.py"
        starterCode={STARTER_PY}
        height="360px"
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK5_LINKEDLIST_PASSED'))}
      />
      <LabVerifier week={5} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 5 Knowledge Check"
      subtitle="Verify singly, doubly, and circular linked list pointer updates and complexities."
      questions={QUIZ}
      bestScore={state.weeks[5]?.quizBestScore}
      onComplete={(s) => recordQuizResult(5, s)}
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
