import React, { useEffect, useState } from 'react';
import { Network, Play } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Binary Heaps, Priority Queues, Heap Sort & heapq',
    plainEnglish:
      'A Min-Heap is a Complete Binary Tree stored neatly inside a flat Python list where every parent is smaller than or equal to its children—so the minimum element is ALWAYS at index 0 in O(1)! Inserting (sift-up) and extracting the minimum (sift-down) both take O(log n).',
    keyPoints: [
      'Array index formulas (0-based): left child = 2i + 1, right child = 2i + 2, parent = (i - 1) // 2.',
      'Bottom-up heapify builds a heap in O(n) time; Heap Sort extracts n elements in O(n log n) in-place time.',
      'Python’s heapq module provides a fast built-in Min-Heap (negate keys for a Max-Heap).',
    ],
    academicNote:
      'Heaps power OS task schedulers, event simulators, and Dijkstra’s priority-queue shortest path (CLRS Ch. 6).',
  },
  {
    title: 'Graphs: Representations, BFS, DFS & Dijkstra Shortest Path',
    plainEnglish:
      'A Graph models networks of vertices (nodes, like campus buildings) connected by edges (roads/links, directed or undirected, weighted or unweighted). Adjacency Lists use O(V + E) memory (best for sparse graphs), whereas Adjacency Matrices use O(V²) memory.',
    keyPoints: [
      'BFS (uses a Queue) explores layer-by-layer and finds the shortest path in unweighted graphs in O(V + E).',
      'DFS (uses a Stack / Recursion) explores deeply first—ideal for cycle detection and topological sorting in O(V + E).',
      'Dijkstra’s Algorithm (uses a Min-Heap / heapq) finds shortest weighted paths when ALL edge weights are NON-NEGATIVE in O((V + E) log V)!',
    ],
    academicNote:
      'Dijkstra’s greedy relaxation invariant fails if negative edge weights exist (use Bellman-Ford for negative weights).',
  },
];

const GRAPH_NODES = [
  { id: 'Gate', x: 90, y: 100 },
  { id: 'Library', x: 270, y: 40 },
  { id: 'ICT', x: 270, y: 160 },
  { id: 'Senate', x: 460, y: 40 },
  { id: 'Hostel', x: 590, y: 100 },
];

const GRAPH_EDGES = [
  { u: 'Gate', v: 'Library', w: 4 },
  { u: 'Gate', v: 'ICT', w: 2 },
  { u: 'ICT', v: 'Library', w: 1 },
  { u: 'Library', v: 'Senate', w: 3 },
  { u: 'ICT', v: 'Hostel', w: 8 },
  { u: 'Senate', v: 'Hostel', w: 2 },
];

const GRAPH_TOURS: Record<'bfs' | 'dfs' | 'dijkstra', { order: string[]; note: string }> = {
  bfs: {
    order: ['Gate', 'Library', 'ICT', 'Senate', 'Hostel'],
    note: 'BFS (Queue): visits all 1-hop neighbours (Library, ICT) before 2-hop nodes (Senate, Hostel).',
  },
  dfs: {
    order: ['Gate', 'Library', 'Senate', 'Hostel', 'ICT'],
    note: 'DFS (Stack): dives deep along Gate → Library → Senate → Hostel before backtracking.',
  },
  dijkstra: {
    order: ['Gate', 'ICT', 'Library', 'Senate', 'Hostel'],
    note: 'Dijkstra (Min-Heap): Gate(0) → ICT(2) → Library(3) → Senate(6) → Hostel(8)! Shorter than Gate→ICT→Hostel(10)!',
  },
};

const STARTER_PY = `# Week 13 Lab: Min-Heap Scheduler, Campus Graph BFS, DFS & Dijkstra
import heapq
from collections import deque

campus = {
    "Gate": [("Library", 4), ("ICT", 2)],
    "Library": [("Gate", 4), ("ICT", 1), ("Senate", 3)],
    "ICT": [("Gate", 2), ("Library", 1), ("Hostel", 8)],
    "Senate": [("Library", 3), ("Hostel", 2)],
    "Hostel": [("ICT", 8), ("Senate", 2)],
}

def bfs(graph, start):
    visited, q, order = {start}, deque([start]), []
    while q:
        u = q.popleft()
        order.append(u)
        for v, _ in graph[u]:
            if v not in visited:
                visited.add(v); q.append(v)
    return order

def dijkstra(graph, start):
    dist = {node: float("inf") for node in graph}
    dist[start] = 0
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue
        for v, w in graph[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist

bfs_order = bfs(campus, "Gate")
dists = dijkstra(campus, "Gate")
assert bfs_order[0] == "Gate" and len(bfs_order) == 5
assert dists["Library"] == 3  # Gate(0)->ICT(2)->Library(3) beats direct Gate->Library(4)!
assert dists["Hostel"] == 8   # Gate->ICT->Library->Senate->Hostel = 2+1+3+2 = 8

print("WEEK13_GRAPHS_PASSED")
print("BFS from Gate:", bfs_order)
print("Shortest distances from Gate:", dists)
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w13-q1',
    question: 'In a 0-based array representation of a Binary Heap, where are the left and right children of index i located?',
    options: ['i + 1 and i + 2', '2i + 1 and 2i + 2', 'i / 2 and i * 2', 'i - 1 and i + 1'],
    correctIndex: 1,
    explanation: 'A complete binary tree maps cleanly to a flat array with left = 2i + 1 and right = 2i + 2.',
  },
  {
    id: 'w13-q2',
    question: 'Which data structure is used internally by Breadth-First Search (BFS) vs. Dijkstra’s algorithm?',
    options: [
      'BFS uses a FIFO Queue; Dijkstra uses a Min-Heap Priority Queue.',
      'Both use a LIFO Stack.',
      'BFS uses a BST; Dijkstra uses an unsorted list.',
      'Neither uses any auxiliary structure.',
    ],
    correctIndex: 0,
    explanation: 'BFS expands nodes in FIFO hop order; Dijkstra always expands the closest unvisited vertex via a Min-Heap.',
  },
  {
    id: 'w13-q3',
    question: 'What precondition is required for Dijkstra’s algorithm to guarantee correct shortest paths?',
    options: [
      'The graph must be a tree.',
      'All edge weights must be non-negative (>= 0).',
      'All vertices must have degree 2.',
      'The graph must be disconnected.',
    ],
    correctIndex: 1,
    explanation: 'Negative edge weights break Dijkstra’s greedy assumption that settled vertices cannot be improved later.',
  },
];

export const Week13HeapsGraphs: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[12];
  const { state, recordQuizResult } = useProgress();

  const [algo, setAlgo] = useState<'bfs' | 'dfs' | 'dijkstra'>('dijkstra');
  const [stepIdx, setStepIdx] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [labPassed, setLabPassed] = useState(false);

  const tour = GRAPH_TOURS[algo];

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= tour.order.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((s) => s + 1), 650);
    return () => clearTimeout(t);
  }, [playing, stepIdx, tour.order.length]);

  const visited = tour.order.slice(0, stepIdx + 1);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w13-graph-dijkstra',
      label: 'Pass Campus Graph BFS & Dijkstra Shortest-Path tests with heapq',
      description: 'Verify BFS traversal and shortest weighted distances from Gate to Library (3) and Hostel (8).',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Animated Campus Network Graph: BFS vs. DFS vs. Dijkstra
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Click any algorithm to watch how it explores the weighted campus network starting at <code className="font-mono">Gate</code>!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['bfs', 'dfs', 'dijkstra'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setAlgo(m); setStepIdx(0); setPlaying(true); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase cursor-pointer ${
                algo === m ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              <Play className="w-3 h-3 inline mr-1" />
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
        <svg viewBox="0 0 680 205" className="w-full min-w-[520px] h-52">
          {GRAPH_EDGES.map((e) => {
            const a = GRAPH_NODES.find((n) => n.id === e.u)!;
            const b = GRAPH_NODES.find((n) => n.id === e.v)!;
            const bothVisited = visited.includes(e.u) && visited.includes(e.v);
            return (
              <g key={`${e.u}-${e.v}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={bothVisited ? '#34d399' : '#475569'}
                  strokeWidth={bothVisited ? 3 : 2}
                  className={bothVisited ? 'animate-pointer-flow' : ''}
                />
                <circle cx={(a.x + b.x) / 2} cy={(a.y + b.y) / 2} r="11" fill="#0f172a" stroke="#64748b" />
                <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 4} textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">
                  {e.w}
                </text>
              </g>
            );
          })}
          {GRAPH_NODES.map((n) => {
            const isCur = tour.order[stepIdx] === n.id;
            const isVis = visited.includes(n.id);
            return (
              <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                <circle
                  r="26"
                  fill={isCur ? '#10b981' : isVis ? '#065f46' : '#1e293b'}
                  stroke={isCur ? '#ffffff' : isVis ? '#34d399' : '#64748b'}
                  strokeWidth={isCur ? 3 : 2}
                />
                <text y="4" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                  {n.id}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-xs font-mono text-emerald-300 text-center mt-1">{tour.note}</p>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 13: Campus Network BFS & Dijkstra with heapq"
        subtitle="Implement BFS and Min-Heap Dijkstra shortest path in Python 3."
        filename="heaps_graphs_lab.py"
        starterCode={STARTER_PY}
        height="380px"
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK13_GRAPHS_PASSED'))}
      />
      <LabVerifier week={13} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 13 Knowledge Check"
      subtitle="Verify binary heap indices, Heap Sort, BFS, DFS, and Dijkstra’s algorithm."
      questions={QUIZ}
      bestScore={state.weeks[13]?.quizBestScore}
      onComplete={(s) => recordQuizResult(13, s)}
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
