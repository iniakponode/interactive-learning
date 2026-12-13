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
    title: 'Trees, Binary Trees & Binary Search Tree (BST) Ordering',
    plainEnglish:
      'A Tree organises data hierarchically from a single Root down to Leaf nodes (which have no children). A Binary Search Tree (BST) adds one powerful rule: for EVERY node, all keys in its LEFT subtree are smaller and all keys in its RIGHT subtree are larger—turning search into O(h) where h is tree height!',
    keyPoints: [
      'Depth = edges from root to a node; Height = longest path from a node down to a leaf.',
      'Four classic traversals: Preorder (Root-L-R), Inorder (L-Root-R → always produces SORTED output on a BST!), Postorder (L-R-Root), and Level-order (BFS queue).',
    ],
    academicNote:
      'Inorder traversal of any valid BST visits keys in non-decreasing sorted order in Θ(n) time.',
  },
  {
    title: 'BST Deletion (0, 1, 2 Children), Skewed Trees, AVL & Tries',
    plainEnglish:
      'Deleting a leaf (0 children) simply unlinks it; deleting a 1-child node splices its child upward; deleting a 2-child node replaces its key with its Inorder Successor (smallest key in its right subtree). If you insert already-sorted keys into a plain BST, it degenerates into a Skewed Linked List (height O(n))—self-balancing AVL trees use rotations to keep height O(log n)!',
    keyPoints: [
      'AVL Balance Factor = height(left) - height(right) must stay in {-1, 0, +1}; single/double rotations restore balance in O(1) pointer updates.',
      'Tries (Prefix Trees) store strings character-by-character for O(L) prefix autocomplete.',
    ],
    academicNote:
      'CLRS Ch. 12–13 prove balanced search trees (AVL / Red-Black) guarantee O(log n) worst-case search, insert, and delete.',
  },
];

const BST_NODES = [
  { val: 50, x: 340, y: 38, parent: null },
  { val: 30, x: 190, y: 100, parent: 50 },
  { val: 70, x: 490, y: 100, parent: 50 },
  { val: 20, x: 115, y: 165, parent: 30 },
  { val: 40, x: 265, y: 165, parent: 30 },
  { val: 60, x: 415, y: 165, parent: 70 },
  { val: 80, x: 565, y: 165, parent: 70 },
];

const TRAVERSALS: Record<'preorder' | 'inorder' | 'postorder' | 'level', number[]> = {
  preorder: [50, 30, 20, 40, 70, 60, 80],
  inorder: [20, 30, 40, 50, 60, 70, 80],
  postorder: [20, 40, 30, 60, 80, 70, 50],
  level: [50, 30, 70, 20, 40, 60, 80],
};

const STARTER_PY = `# Week 12 Lab: Binary Search Tree with 0, 1, and 2-Child Deletion
class BSTNode:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

class BST:
    def __init__(self):
        self.root = None

    def insert(self, key):
        def _ins(node, k):
            if node is None: return BSTNode(k)
            if k < node.key: node.left = _ins(node.left, k)
            elif k > node.key: node.right = _ins(node.right, k)
            return node
        self.root = _ins(self.root, key)

    def inorder(self):
        out = []
        def _walk(n):
            if n:
                _walk(n.left); out.append(n.key); _walk(n.right)
        _walk(self.root)
        return out

    def delete(self, key):
        def _del(node, k):
            if node is None: return None
            if k < node.key: node.left = _del(node.left, k)
            elif k > node.key: node.right = _del(node.right, k)
            else:
                if node.left is None: return node.right    # 0 or 1 child
                if node.right is None: return node.left    # 1 child
                # 2 children: find inorder successor (min of right subtree)
                succ = node.right
                while succ.left: succ = succ.left
                node.key = succ.key
                node.right = _del(node.right, succ.key)
            return node
        self.root = _del(self.root, key)

tree = BST()
for k in [50, 30, 70, 20, 40, 60, 80]:
    tree.insert(k)
assert tree.inorder() == [20, 30, 40, 50, 60, 70, 80]

tree.delete(20)  # 0-child leaf deletion
tree.delete(30)  # 1-child deletion (40 moves up)
tree.delete(50)  # 2-child root deletion (replaced by successor 60)
assert tree.inorder() == [40, 60, 70, 80]

print("WEEK12_BST_PASSED")
print("BST Inorder after 0, 1, and 2-child deletions:", tree.inorder())
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w12-q1',
    question: 'Which traversal of a Binary Search Tree ALWAYS visits keys in sorted ascending order?',
    options: ['Preorder', 'Inorder (Left → Root → Right)', 'Postorder', 'Level-order'],
    correctIndex: 1,
    explanation: 'Because left < root < right at every node, Inorder yields sorted ascending keys.',
  },
  {
    id: 'w12-q2',
    question: 'What is the worst-case height of an unbalanced BST after inserting [10, 20, 30, 40, 50] in ascending order?',
    options: ['O(1)', 'O(log n)', 'O(n) — it degenerates into a right-skewed chain', 'Zero'],
    correctIndex: 2,
    explanation: 'Sorted insertion into an unbalanced BST makes every node a right child, yielding O(n) height.',
  },
  {
    id: 'w12-q3',
    question: 'When deleting a BST node that has TWO children, what key replaces it to preserve BST ordering?',
    options: [
      'Any random leaf',
      'Its Inorder Successor (minimum key in its right subtree) or Inorder Predecessor.',
      'The root of the entire tree',
      'Always 0',
    ],
    correctIndex: 1,
    explanation: 'The inorder successor is strictly greater than all left-subtree keys and smaller than all remaining right-subtree keys.',
  },
];

export const Week12TreesBst: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[11];
  const { state, recordQuizResult } = useProgress();

  const [mode, setMode] = useState<'preorder' | 'inorder' | 'postorder' | 'level'>('inorder');
  const [stepIdx, setStepIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [labPassed, setLabPassed] = useState(false);

  const order = TRAVERSALS[mode];

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= order.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((s) => s + 1), 520);
    return () => clearTimeout(t);
  }, [playing, stepIdx, order.length]);

  const visited = stepIdx >= 0 ? order.slice(0, stepIdx + 1) : [];

  const labChecks: LabCheckItem[] = [
    {
      id: 'w12-bst-delete',
      label: 'Pass BST insertion, inorder traversal, and 0/1/2-child deletion tests',
      description: 'Verify leaf, single-child, and two-child (inorder successor) deletion in Python 3.',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Animated Binary Search Tree (BST) Traversal Visualizer
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Choose any traversal order and watch nodes highlight step by step!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['preorder', 'inorder', 'postorder', 'level'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setStepIdx(0); setPlaying(true); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                mode === m ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              <Play className="w-3 h-3 inline mr-1" />
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
        <svg viewBox="0 0 680 205" className="w-full min-w-[500px] h-52">
          {BST_NODES.filter((n) => n.parent !== null).map((n) => {
            const p = BST_NODES.find((x) => x.val === n.parent)!;
            return <line key={n.val} x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke="#475569" strokeWidth="2.5" />;
          })}
          {BST_NODES.map((n) => {
            const isCurrent = stepIdx >= 0 && order[stepIdx] === n.val;
            const isVisited = visited.includes(n.val);
            return (
              <g key={n.val} transform={`translate(${n.x}, ${n.y})`}>
                <circle
                  r="22"
                  fill={isCurrent ? '#10b981' : isVisited ? '#065f46' : '#1e293b'}
                  stroke={isCurrent ? '#ffffff' : isVisited ? '#34d399' : '#64748b'}
                  strokeWidth={isCurrent ? 3 : 2}
                />
                <text y="5" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">
                  {n.val}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-xs font-mono text-emerald-300 text-center mt-1">
          {mode.toUpperCase()} Output: [{visited.join(' → ')}]
        </p>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 12: Binary Search Tree with 0, 1, and 2-Child Deletion"
        subtitle="Implement BST insert, inorder traversal, and all three deletion cases in Python 3."
        filename="bst_lab.py"
        starterCode={STARTER_PY}
        height="390px"
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK12_BST_PASSED'))}
      />
      <LabVerifier week={12} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 12 Knowledge Check"
      subtitle="Verify BST invariants, traversals, 2-child deletion, and AVL balance."
      questions={QUIZ}
      bestScore={state.weeks[12]?.quizBestScore}
      onComplete={(s) => recordQuizResult(12, s)}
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
