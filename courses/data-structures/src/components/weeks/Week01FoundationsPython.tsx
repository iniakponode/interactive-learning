import React, { useEffect, useState } from 'react';
import { ArrowRight, GitFork, Layers, Pause, Play } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Data, Information & Classifying Data Structures',
    plainEnglish:
      'Raw numbers like 74 or "CSC723" are just data. When organised into a student record with meaning, they become information. A Data Structure is the organised blueprint we choose in memory so we can read, insert, search, or sort data efficiently.',
    keyPoints: [
      'Primitive types hold single values (int, float, bool); Composite types group many values (list, tuple, dict, class).',
      'Linear structures arrange items sequentially (arrays, linked lists, stacks, queues); Non-linear structures branch (trees, graphs).',
      'Static storage has fixed size; Dynamic storage grows or shrinks at runtime as data arrives.',
    ],
    academicNote:
      'Choosing the right data structure directly determines the best achievable time and space complexity of an algorithm.',
  },
  {
    title: 'Algorithms, Pseudocode & Flowcharts',
    plainEnglish:
      'An algorithm is a clear, finite, step-by-step recipe that turns valid input into the desired output. Before writing Python code, computer scientists sketch logic in plain-English pseudocode or flowcharts and trace it by hand on normal AND edge cases (like an empty list).',
    keyPoints: [
      'Worked Trace Example: Finding max in [65, 82, 71] → start best=65 → compare 82 (>65, best=82) → compare 71 (not >82) → return 82.',
      'Always define behaviour for boundary inputs: empty collections, invalid values, and duplicates.',
    ],
    academicNote:
      'Every valid algorithm satisfies finiteness, definiteness, well-specified input/output, and effectiveness (CLRS Ch. 1).',
  },
  {
    title: 'Python Refresher: References, Mutability & Aliasing',
    plainEnglish:
      'In Python, variables are sticky-note labels pointing to objects in memory—not boxes holding raw values. If two variables point to the same mutable list (b = a), changing b ALSO changes a! This is called aliasing, and it is one of the most common bugs in Python DSA.',
    keyPoints: [
      'Mutable types can change in place (list, dict, set); Immutable types cannot (int, str, tuple).',
      'Use b = a.copy() (or list(a)) when you want an independent list instead of an alias.',
      'Use try / except ValueError to guard functions against invalid inputs gracefully.',
    ],
    academicNote:
      'Understanding Python’s object-reference model is essential before implementing linked nodes and trees (Goodrich et al., Ch. 1).',
  },
];

const STARTER_PY = `# Week 1 Lab: Student-Score Analyser (CSC 723)
def analyse_scores(scores):
    """Return summary dict for valid scores (0..100). Raises ValueError on empty or invalid input."""
    if not scores:
        raise ValueError("Score list cannot be empty")
    for s in scores:
        if not isinstance(s, (int, float)) or s < 0 or s > 100:
            raise ValueError(f"Invalid score detected: {s}")
    return {
        "count": len(scores),
        "min": min(scores),
        "max": max(scores),
        "mean": round(sum(scores) / len(scores), 2),
        "unique_count": len(set(scores)),
    }

# --- Automated Edge-Case Tests ---
res = analyse_scores([72, 85, 85, 64, 90])
assert res["count"] == 5 and res["min"] == 64 and res["max"] == 90
assert res["unique_count"] == 4  # Repeated 85 handled properly

# Test empty input rejection
try:
    analyse_scores([])
    assert False, "Empty list should raise ValueError"
except ValueError:
    pass

# Test invalid score rejection
try:
    analyse_scores([75, 105])
    assert False, "Score > 100 should raise ValueError"
except ValueError:
    pass

print("WEEK1_LAB_PASSED")
print("Summary:", res)
`;

const TAXONOMY: {
  id: 'array' | 'linked' | 'tree' | 'graph';
  name: string;
  linear: boolean;
  kind: string;
  use: string;
  targetWeek: number;
  caption: string;
}[] = [
  {
    id: 'array',
    name: 'Array / Python list',
    linear: true,
    kind: 'Composite • Linear • Dynamic',
    use: 'Indexed collections & tables',
    targetWeek: 4,
    caption: 'Contiguous memory slots allow O(1) direct random access by index: arr[i].',
  },
  {
    id: 'linked',
    name: 'Linked List / Stack / Queue',
    linear: true,
    kind: 'Composite • Linear • Dynamic',
    use: 'Undo, scheduling, pointer chains',
    targetWeek: 5,
    caption: 'Nodes link via pointers; O(1) head/end updates without shifting contiguous blocks.',
  },
  {
    id: 'tree',
    name: 'Tree / Binary Search Tree',
    linear: false,
    kind: 'Composite • Non-Linear • Dynamic',
    use: 'Hierarchies & fast sorted search',
    targetWeek: 12,
    caption: 'Left < Root < Right ordering halves the search space at every level: O(log n) balanced.',
  },
  {
    id: 'graph',
    name: 'Graph (Adjacency List)',
    linear: false,
    kind: 'Composite • Non-Linear • Dynamic',
    use: 'Campus road & network routing',
    targetWeek: 13,
    caption: 'Vertices connected by arbitrary edges; BFS/DFS/Dijkstra traverse networks efficiently.',
  },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w1-q1',
    question: 'In Python, if a = [10, 20], b = a, and then b.append(30), what is the value of a?',
    options: ['[10, 20]', '[10, 20, 30]', '[30]', 'Raises a TypeError'],
    correctIndex: 1,
    explanation: 'b = a creates an alias pointing to the exact same mutable list object in memory, so mutating b also changes a.',
  },
  {
    id: 'w1-q2',
    question: 'Which pair contains ONLY non-linear data structures?',
    options: ['Stack and Queue', 'Array and Linked List', 'Binary Tree and Graph', 'Tuple and String'],
    correctIndex: 2,
    explanation: 'Trees and graphs organise elements hierarchically or in networks rather than a single linear sequence.',
  },
  {
    id: 'w1-q3',
    question: 'Which Python built-in type is IMMUTABLE (cannot be modified in place after creation)?',
    options: ['list', 'dict', 'tuple', 'set'],
    correctIndex: 2,
    explanation: 'Tuples (like strings and ints) are immutable, which prevents accidental aliasing mutations and allows them to be used as dictionary keys.',
  },
];

export const Week01FoundationsPython: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[0];
  const { state, recordQuizResult } = useProgress();

  const [aliasMode, setAliasMode] = useState<'alias' | 'copy'>('alias');
  const [mutated, setMutated] = useState(false);
  const [labPassed, setLabPassed] = useState(false);
  const [selectedFamily, setSelectedFamily] = useState<'array' | 'linked' | 'tree' | 'graph'>('array');
  const [familyStep, setFamilyStep] = useState(0);
  const [familyPlaying, setFamilyPlaying] = useState(true);

  useEffect(() => {
    if (!familyPlaying) return;
    const id = window.setInterval(() => {
      setFamilyStep((s) => (s + 1) % 4);
    }, 1200);
    return () => window.clearInterval(id);
  }, [familyPlaying, selectedFamily]);

  const activeFamily = TAXONOMY.find((t) => t.id === selectedFamily) ?? TAXONOMY[0];

  const labChecks: LabCheckItem[] = [
    {
      id: 'w1-run-analyser',
      label: 'Run the Student-Score Analyser in Python 3 (Pyodide)',
      description: 'Compute count, min, max, mean, and unique_count on synthetic scores.',
      passed: labPassed,
      hint: 'Click "Run Python & Verify" in the Live Python Lab.',
    },
    {
      id: 'w1-edge-cases',
      label: 'Pass empty-list, invalid-score (>100), and duplicate tests',
      description: 'Verify ValueError is raised on bad inputs and duplicates are counted accurately.',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      {/* Animated Python Aliasing vs Copy SVG */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GitFork className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Animated Python Memory Model: Aliasing (<code className="font-mono">b = a</code>) vs. Copy (<code className="font-mono">b = a.copy()</code>)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Toggle Alias vs. Copy, then click &quot;b.append(99)&quot; to see whether variable <code className="font-mono">a</code> changes unexpectedly!
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => { setAliasMode('alias'); setMutated(false); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                aliasMode === 'alias' ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              b = a (Alias)
            </button>
            <button
              type="button"
              onClick={() => { setAliasMode('copy'); setMutated(false); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                aliasMode === 'copy' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              b = a.copy() (Safe)
            </button>
            <button
              type="button"
              onClick={() => setMutated((m) => !m)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-mono font-bold cursor-pointer"
            >
              {mutated ? 'Reset List' : 'Run: b.append(99)'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 680 150" className="w-full min-w-[500px] h-36">
            <rect x="30" y="22" width="110" height="36" rx="8" fill="#059669" />
            <text x="85" y="45" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Variable a</text>
            <rect x="30" y="88" width="110" height="36" rx="8" fill="#0284c7" />
            <text x="85" y="111" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Variable b</text>

            {aliasMode === 'alias' ? (
              <>
                <line x1="140" y1="40" x2="360" y2="68" stroke="#34d399" strokeWidth="3" className="animate-pointer-flow" />
                <line x1="140" y1="106" x2="360" y2="76" stroke="#38bdf8" strokeWidth="3" className="animate-pointer-flow" />
                <rect x="360" y="42" width="280" height="60" rx="12" fill={mutated ? '#881337' : '#1e293b'} stroke={mutated ? '#fb7185' : '#34d399'} strokeWidth="2.5" />
                <text x="500" y="67" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">
                  {mutated ? '[70, 85, 99]  ← BOTH a & b!' : '[70, 85] (1 Shared Object)'}
                </text>
                <text x="500" y="88" textAnchor="middle" fill="#fda4af" fontSize="10">
                  {mutated ? 'Aliasing side-effect mutated a too!' : 'id(a) == id(b) is True'}
                </text>
              </>
            ) : (
              <>
                <line x1="140" y1="40" x2="360" y2="40" stroke="#34d399" strokeWidth="3" className="animate-pointer-flow" />
                <line x1="140" y1="106" x2="360" y2="106" stroke="#38bdf8" strokeWidth="3" className="animate-pointer-flow" />
                <rect x="360" y="18" width="260" height="44" rx="10" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
                <text x="490" y="45" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700">a → [70, 85] (Unchanged ✓)</text>
                <rect x="360" y="84" width="260" height="44" rx="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                <text x="490" y="111" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700">
                  {mutated ? 'b → [70, 85, 99] (Independent ✓)' : 'b → [70, 85] (Separate Copy)'}
                </text>
              </>
            )}
          </svg>
        </div>
      </div>

      {/* Interactive Data Structure Classification Map */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Interactive Data Structure Classification Map
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Click any data structure card below to preview its live memory layout and traversal animation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFamilyPlaying((p) => !p)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              {familyPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {familyPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => onNavigateWeek(activeFamily.targetWeek)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Open Week {activeFamily.targetWeek}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {TAXONOMY.map((t) => {
            const isSelected = t.id === selectedFamily;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedFamily(t.id);
                  setFamilyStep(0);
                  setFamilyPlaying(true);
                }}
                aria-pressed={isSelected}
                className={`text-left p-3.5 rounded-xl border transition space-y-1 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 ring-1 ring-emerald-500/40'
                    : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
                }`}
              >
                <p className="font-bold text-sm text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                  {t.name}
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                    {isSelected ? 'Animating' : 'Preview'}
                  </span>
                </p>
                <p className="font-mono text-[11px] text-slate-500">{t.kind}</p>
                <p className="text-slate-700 dark:text-slate-300">Typical use: {t.use}</p>
              </button>
            );
          })}
        </div>

        {/* Live Animated Preview Canvas for Selected Family */}
        <div className="rounded-xl bg-slate-950 p-4 space-y-2">
          <svg
            viewBox="0 0 680 140"
            className="w-full min-w-[500px] h-auto block"
            role="img"
            aria-label={`${activeFamily.name} live preview animation`}
          >
            {selectedFamily === 'array' && (
              <>
                {[12, 45, 78, 91].map((val, i) => {
                  const x = 110 + i * 115;
                  const active = familyStep === i;
                  return (
                    <g key={val}>
                      <rect
                        x={x}
                        y="46"
                        width="105"
                        height="52"
                        rx="8"
                        fill={active ? '#059669' : '#1e293b'}
                        stroke={active ? '#6ee7b7' : '#475569'}
                        strokeWidth={active ? 2.5 : 1.5}
                      />
                      <text x={x + 52} y="77" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="700">
                        {val}
                      </text>
                      <text x={x + 52} y="116" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                        idx [{i}]
                      </text>
                      {active && (
                        <text x={x + 52} y="32" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="700">
                          ▼ O(1) arr[{i}]
                        </text>
                      )}
                    </g>
                  );
                })}
              </>
            )}

            {selectedFamily === 'linked' && (
              <>
                {['10', '20', '30', 'None'].map((val, i) => {
                  const x = 45 + i * 160;
                  const active = familyStep === i;
                  return (
                    <g key={val}>
                      {i < 3 && (
                        <>
                          <line
                            x1={x + 108}
                            y1="70"
                            x2={x + 154}
                            y2="70"
                            stroke={familyStep >= i ? '#34d399' : '#64748b'}
                            strokeWidth="3"
                            className={familyStep === i ? 'animate-pointer-flow' : undefined}
                          />
                          <polygon points={`${x + 158},70 ${x + 150},65 ${x + 150},75`} fill={familyStep >= i ? '#34d399' : '#64748b'} />
                        </>
                      )}
                      <rect
                        x={x}
                        y="46"
                        width="108"
                        height="48"
                        rx="10"
                        fill={active ? '#059669' : '#1e293b'}
                        stroke={active ? '#6ee7b7' : '#475569'}
                        strokeWidth={active ? 2.5 : 1.5}
                      />
                      <text x={x + 54} y="75" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">
                        {val}
                      </text>
                      {i === 0 && (
                        <text x={x + 54} y="34" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="700">
                          HEAD
                        </text>
                      )}
                    </g>
                  );
                })}
              </>
            )}

            {selectedFamily === 'tree' && (
              <>
                <line x1="340" y1="36" x2="210" y2="82" stroke={familyStep >= 1 ? '#34d399' : '#475569'} strokeWidth="2.5" className={familyStep === 1 ? 'animate-pointer-flow' : undefined} />
                <line x1="340" y1="36" x2="470" y2="82" stroke="#475569" strokeWidth="2" />
                <line x1="210" y1="82" x2="145" y2="118" stroke="#475569" strokeWidth="2" />
                <line x1="210" y1="82" x2="275" y2="118" stroke={familyStep >= 2 ? '#34d399' : '#475569'} strokeWidth="2.5" className={familyStep === 2 ? 'animate-pointer-flow' : undefined} />
                {[
                  { x: 340, y: 34, v: '50', step: 0 },
                  { x: 210, y: 82, v: '25', step: 1 },
                  { x: 470, y: 82, v: '75', step: -1 },
                  { x: 145, y: 118, v: '12', step: -1 },
                  { x: 275, y: 118, v: '35', step: 2 },
                ].map((n) => {
                  const active = n.step === familyStep || (familyStep === 3 && n.v === '35');
                  return (
                    <g key={n.v}>
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r="19"
                        fill={active ? '#059669' : '#1e293b'}
                        stroke={active ? '#6ee7b7' : '#64748b'}
                        strokeWidth={active ? 2.5 : 1.5}
                      />
                      <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">
                        {n.v}
                      </text>
                    </g>
                  );
                })}
                <text x="560" y="34" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
                  {familyStep === 0 ? 'Search 35: Start 50' : familyStep === 1 ? '35 < 50 → Go Left (25)' : '35 > 25 → Found 35 ✓'}
                </text>
              </>
            )}

            {selectedFamily === 'graph' && (
              <>
                <line x1="140" y1="70" x2="310" y2="34" stroke={familyStep >= 1 ? '#34d399' : '#475569'} strokeWidth="2.5" className={familyStep === 1 ? 'animate-pointer-flow' : undefined} />
                <line x1="140" y1="70" x2="310" y2="108" stroke={familyStep >= 2 ? '#34d399' : '#475569'} strokeWidth="2.5" className={familyStep === 2 ? 'animate-pointer-flow' : undefined} />
                <line x1="310" y1="34" x2="500" y2="70" stroke={familyStep >= 3 ? '#34d399' : '#475569'} strokeWidth="2.5" className={familyStep === 3 ? 'animate-pointer-flow' : undefined} />
                <line x1="310" y1="108" x2="500" y2="70" stroke="#475569" strokeWidth="2" />
                {[
                  { x: 140, y: 70, v: 'Gate', s: 0 },
                  { x: 310, y: 34, v: 'Lab', s: 1 },
                  { x: 310, y: 108, v: 'Lib', s: 2 },
                  { x: 500, y: 70, v: 'Hall', s: 3 },
                ].map((n) => {
                  const visited = familyStep >= n.s;
                  const curr = familyStep === n.s;
                  return (
                    <g key={n.v}>
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r="24"
                        fill={curr ? '#059669' : visited ? '#0f766e' : '#1e293b'}
                        stroke={curr ? '#6ee7b7' : '#64748b'}
                        strokeWidth={curr ? 2.5 : 1.5}
                      />
                      <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                        {n.v}
                      </text>
                    </g>
                  );
                })}
                <text x="610" y="74" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
                  BFS Step {familyStep + 1}/4
                </text>
              </>
            )}
          </svg>
          <p className="text-xs text-emerald-300 font-medium">{activeFamily.caption}</p>
        </div>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 1: Student-Score Analyser"
        subtitle="Runs real Python 3 in your browser. Verify normal scores, repeated scores, empty lists, and invalid scores."
        filename="score_analyser.py"
        starterCode={STARTER_PY}
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK1_LAB_PASSED'))}
      />
      <LabVerifier week={1} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 1 Knowledge Check"
      subtitle="Verify data structure classification, mutability, and Python aliasing."
      questions={QUIZ}
      bestScore={state.weeks[1]?.quizBestScore}
      onComplete={(s) => recordQuizResult(1, s)}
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
