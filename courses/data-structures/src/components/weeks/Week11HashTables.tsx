import React, { useState } from 'react';
import { Hash, Plus } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Hash Functions, Buckets & Collisions',
    plainEnglish:
      'A Hash Table achieves expected O(1) lookup by turning a key (like "STU/2026/01") into an array bucket index using a hash function: index = hash(key) % capacity. Because infinitely many keys map into finite buckets, two keys can land in the same bucket—this is a Collision!',
    keyPoints: [
      'Separate Chaining: Each bucket holds a small list/chain of (key, value) pairs that collided there.',
      'Open Addressing (Linear Probing): Stores colliding items in the next free slot—deletions leave special Tombstone markers so lookups do not stop prematurely.',
      'Only IMMUTABLE objects (str, int, tuple) are hashable and allowed as Python dict keys or set elements.',
    ],
    academicNote:
      'Uniform hashing with load factor α = n / m kept below ~0.75 yields expected O(1 + α) = O(1) insert, lookup, and delete.',
  },
  {
    title: 'Load Factor Resizing, Worst Case & Python dict/set',
    plainEnglish:
      'If a hash table gets too crowded (high load factor α = items / buckets), chains grow long and performance degrades toward O(n) worst case. Resizing allocates a larger bucket array and rehashes all keys so Python dict and set stay blazing fast for frequency counting and duplicate detection.',
    keyPoints: [
      'Worked Index Example: For capacity = 7 and key sum = 23 → bucket = 23 % 7 = 2.',
      'Python dict (CPython 3.7+) uses compact open addressing and preserves insertion order.',
    ],
    academicNote:
      'CLRS Ch. 11 analyzes expected probe lengths for chaining vs. open addressing under simple uniform hashing.',
  },
];

const STARTER_PY = `# Week 11 Lab: Separate-Chaining Hash Table & Word-Frequency Detector
class HashTable:
    def __init__(self, capacity=5):
        self._buckets = [[] for _ in range(capacity)]
        self._size = 0

    def _index(self, key):
        return hash(key) % len(self._buckets)

    def put(self, key, value):
        bucket = self._buckets[self._index(key)]
        for i, (k, _) in enumerate(bucket):
            if k == key:
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
        self._size += 1

    def get(self, key):
        for k, v in self._buckets[self._index(key)]:
            if k == key:
                return v
        raise KeyError(key)

    def delete(self, key):
        bucket = self._buckets[self._index(key)]
        for i, (k, _) in enumerate(bucket):
            if k == key:
                bucket.pop(i)
                self._size -= 1
                return
        raise KeyError(key)

# Force collisions with tiny capacity=3 and 6 distinct keys!
ht = HashTable(capacity=3)
for i in range(6):
    ht.put(f"student_{i}", 70 + i)
assert ht.get("student_4") == 74
ht.delete("student_4")
try:
    ht.get("student_4")
    assert False
except KeyError:
    pass

# Word frequency & duplicate detection using Python dict & set
words = "python data structures python algorithms hash structures".split()
freq = {}
for w in words:
    freq[w] = freq.get(w, 0) + 1
assert freq["python"] == 2 and len(set(words)) == 5

print("WEEK11_HASHING_PASSED")
print("Word frequencies:", freq)
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w11-q1',
    question: 'Why are Python lists NOT allowed as dictionary keys?',
    options: [
      'Because lists are mutable—if a list changed after insertion, its hash would change and the dictionary could never find it again.',
      'Because lists cannot hold strings.',
      'Because dicts only accept integers.',
      'Because lists are too fast.',
    ],
    correctIndex: 0,
    explanation: 'Hash table invariants require hashable keys to keep a constant hash value throughout their lifetime.',
  },
  {
    id: 'w11-q2',
    question: 'What is the Load Factor (α) of a hash table holding 15 items in 20 buckets?',
    options: ['0.75 (15 / 20)', '1.33 (20 / 15)', '35', '5'],
    correctIndex: 0,
    explanation: 'Load factor α = n / m = 15 / 20 = 0.75.',
  },
  {
    id: 'w11-q3',
    question: 'In Open Addressing (Linear Probing), why do deletions place a "tombstone" instead of immediately emptying the slot to None?',
    options: [
      'So future lookups for keys that collided and probed further down the table do not stop early and falsely report "not found".',
      'To double the array size.',
      'To encrypt the deleted key.',
      'Tombstones are only used in linked lists.',
    ],
    correctIndex: 0,
    explanation: 'A probe sequence stops at an empty slot; tombstones keep the probe chain intact.',
  },
];

export const Week11HashTables: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[10];
  const { state, recordQuizResult } = useProgress();

  const CAP = 7;
  const [buckets, setBuckets] = useState<string[][]>([['Amina'], [], ['CSC723', 'DSA'], [], ['Python'], [], []]);
  const [newKey, setNewKey] = useState('Algorithm');
  const [labPassed, setLabPassed] = useState(false);

  const simpleHash = (s: string) =>
    s.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % CAP;

  const insertKey = () => {
    const k = newKey.trim();
    if (!k) return;
    const idx = simpleHash(k);
    setBuckets((prev) =>
      prev.map((b, i) => (i === idx && !b.includes(k) ? [...b, k] : b))
    );
    setNewKey('');
  };

  const totalItems = buckets.reduce((s, b) => s + b.length, 0);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w11-hash-lab',
      label: 'Pass Separate-Chaining HashTable collision tests & Word Frequency Counter',
      description: 'Verify insert, lookup, delete, forced collisions, and dict/set usage in Python 3.',
      passed: labPassed,
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Hash className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Interactive Separate-Chaining Hash Table (m = {CAP} Buckets)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Type any key and click Insert to see <code className="font-mono">sum(ord(c)) % 7</code> map it into a bucket chain!
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            placeholder="Enter key..."
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs w-32"
          />
          <button
            type="button"
            onClick={insertKey}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Insert
          </button>
        </div>
      </div>

      <div className="space-y-1.5 font-mono text-xs">
        {buckets.map((chain, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <span className="w-20 px-2.5 py-2 rounded-lg bg-slate-900 text-emerald-300 font-bold text-center shrink-0">
              Bucket [{idx}]
            </span>
            <span className="text-slate-400">→</span>
            <div className="flex flex-wrap gap-1.5">
              {chain.length === 0 ? (
                <span className="text-slate-400 italic">(empty)</span>
              ) : (
                chain.map((item) => (
                  <span
                    key={item}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                      chain.length > 1
                        ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200 border border-amber-400'
                        : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200'
                    }`}
                  >
                    {item}
                  </span>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
        Items (n) = {totalItems} | Buckets (m) = {CAP} | Load Factor α = {(totalItems / CAP).toFixed(2)} (Amber chains indicate handled collisions!)
      </p>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 11: Separate-Chaining Hash Table & Frequency Counter"
        subtitle="Build a collision-safe HashTable class and frequency/duplicate analyser in Python 3."
        filename="hashtable_lab.py"
        starterCode={STARTER_PY}
        height="390px"
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK11_HASHING_PASSED'))}
      />
      <LabVerifier week={11} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 11 Knowledge Check"
      subtitle="Verify hash functions, hashability, separate chaining, open addressing, and load factor."
      questions={QUIZ}
      bestScore={state.weeks[11]?.quizBestScore}
      onComplete={(s) => recordQuizResult(11, s)}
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
