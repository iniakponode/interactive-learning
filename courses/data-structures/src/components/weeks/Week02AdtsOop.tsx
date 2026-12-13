import React, { useState } from 'react';
import { Box, ShieldCheck } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { PythonLabRunner } from '../common/PythonLabRunner';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Abstract Data Types (ADTs): Interface vs. Implementation',
    plainEnglish:
      'Think of a car’s steering wheel and pedals: you know WHAT they do (steer, accelerate, brake) without needing to know HOW the engine works under the hood. An ADT defines WHAT operations a structure supports and what rules (invariants) always hold—hiding the internal storage details.',
    keyPoints: [
      'A Bag (Multiset) ADT supports add(item), remove(item), count(item), and size()—regardless of whether it uses a Python list or dict internally!',
      'Invariants are rules that must remain true after every operation (e.g., bag size can never be negative).',
    ],
    academicNote:
      'Separating ADT specification from concrete data representation enables swapping O(n) internals for O(1) internals without breaking callers.',
  },
  {
    title: 'Python OOP: Classes, Encapsulation & Special Methods',
    plainEnglish:
      'Python classes bundle data (instance attributes like self._items) and behaviour (methods) together. Prefixing internal attributes with an underscore (_items) signals encapsulation—callers should use public methods rather than tampering with internals directly.',
    keyPoints: [
      '__init__ initialises a new object; __len__ powers len(bag); __contains__ powers (x in bag); __repr__ gives clean debugging output.',
      'Composition ("has-a", e.g., a Bag has a dict) is usually cleaner and safer than deep inheritance.',
    ],
    academicNote:
      'Python’s Data Model (dunder methods) makes custom ADTs feel completely native alongside built-in collections.',
  },
  {
    title: 'Assertions & Automated Unit Testing (unittest)',
    plainEnglish:
      'Testing a class by clicking around manually misses subtle edge cases. Python’s built-in unittest framework runs repeatable automated tests for normal cases AND boundary cases (removing from an empty bag, counting missing items) in milliseconds.',
    keyPoints: [
      'Use assertEqual, assertTrue, and assertRaises(ValueError) to prove both success paths and error paths work.',
      'Every manual ADT you build in CSC 723 should ship with automated tests.',
    ],
    academicNote:
      'Contract-driven testing verifies ADT preconditions, postconditions, and structural invariants reproducibly.',
  },
];

const STARTER_PY = `# Week 2 Lab: Bag (Multiset) ADT + Automated unittest Suite
import unittest

class Bag:
    """An unordered collection that allows duplicate items."""
    def __init__(self):
        self._counts = {}   # Encapsulated internal representation
        self._size = 0      # Invariant: always equals sum(self._counts.values())

    def add(self, item):
        self._counts[item] = self._counts.get(item, 0) + 1
        self._size += 1

    def remove(self, item):
        if item not in self._counts:
            raise ValueError(f"{item!r} not in Bag")
        self._counts[item] -= 1
        if self._counts[item] == 0:
            del self._counts[item]
        self._size -= 1

    def count(self, item):
        return self._counts.get(item, 0)

    def __len__(self):
        return self._size

    def __contains__(self, item):
        return item in self._counts

class TestBagADT(unittest.TestCase):
    def test_add_count_and_size(self):
        b = Bag()
        b.add("CSC723")
        b.add("CSC723")
        b.add("Python")
        self.assertEqual(len(b), 3)
        self.assertEqual(b.count("CSC723"), 2)
        self.assertTrue("Python" in b)

    def test_remove_and_boundary_error(self):
        b = Bag()
        b.add("A")
        b.remove("A")
        self.assertEqual(len(b), 0)
        with self.assertRaises(ValueError):
            b.remove("A")  # Removing from empty bag must raise ValueError

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestBagADT)
result = unittest.TextTestRunner(verbosity=2).run(suite)
assert result.wasSuccessful()
print("WEEK2_BAG_UNITTEST_PASSED")
`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w2-q1',
    question: 'What is the main difference between an Abstract Data Type (ADT) and a concrete implementation?',
    options: [
      'An ADT specifies WHAT operations and invariants exist; an implementation defines HOW data is stored in memory.',
      'An ADT only works in C++, while implementations only work in Python.',
      'ADTs cannot have methods.',
      'There is no difference.',
    ],
    correctIndex: 0,
    explanation: 'ADTs decouple public behaviour from internal representation (e.g., list vs. dict).',
  },
  {
    id: 'w2-q2',
    question: 'Which Python special (dunder) method allows callers to write len(my_bag)?',
    options: ['__size__', '__len__', '__count__', '__init__'],
    correctIndex: 1,
    explanation: 'Python’s built-in len(obj) delegates directly to obj.__len__().',
  },
  {
    id: 'w2-q3',
    question: 'Why do we test removing an item from an empty Bag using assertRaises(ValueError)?',
    options: [
      'To make the program crash unexpectedly in production.',
      'To verify that the ADT enforces its boundary contract and protects its size invariant (>= 0).',
      'Because Python lists cannot be empty.',
      'To slow down the unit test.',
    ],
    correctIndex: 1,
    explanation: 'Boundary tests confirm error paths behave predictably without corrupting internal invariants.',
  },
];

export const Week02AdtsOop: React.FC<{ onNavigateWeek: (w: number) => void }> = ({
  onNavigateWeek,
}) => {
  const meta = SYLLABUS_WEEKS[1];
  const { state, recordQuizResult } = useProgress();

  const [implChoice, setImplChoice] = useState<'dict' | 'list'>('dict');
  const [labPassed, setLabPassed] = useState(false);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w2-bag-unittest',
      label: 'Implement Bag ADT and pass all unittest cases',
      description: 'Verify add, remove, count, __len__, __contains__, and empty-bag ValueError.',
      passed: labPassed,
      hint: 'Click "Run Python & Verify" in the Live Python Lab.',
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Box className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Interactive ADT Encapsulation Boundary (Same Interface, Swappable Internals)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Toggle the hidden internal storage between <code className="font-mono">dict</code> and <code className="font-mono">list</code>—notice the public caller code NEVER changes!
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setImplChoice('dict')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              implChoice === 'dict' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            Internal: dict (O(1) count)
          </button>
          <button
            type="button"
            onClick={() => setImplChoice('list')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              implChoice === 'list' ? 'bg-amber-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            Internal: list (O(n) count)
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
        <svg viewBox="0 0 700 140" className="w-full min-w-[520px] h-36">
          <rect x="20" y="38" width="145" height="60" rx="10" fill="#0284c7" />
          <text x="92" y="64" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Caller Code</text>
          <text x="92" y="81" textAnchor="middle" fill="#bae6fd" fontSize="9">bag.add("CSC723")</text>

          <line x1="165" y1="68" x2="255" y2="68" stroke="#34d399" strokeWidth="3.5" className="animate-pointer-flow" />

          <rect x="255" y="18" width="165" height="100" rx="12" fill="#065f46" stroke="#10b981" strokeWidth="2.5" />
          <text x="337" y="42" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">Public ADT Interface</text>
          <text x="337" y="62" textAnchor="middle" fill="#a7f3d0" fontSize="10">add(x) • remove(x)</text>
          <text x="337" y="80" textAnchor="middle" fill="#a7f3d0" fontSize="10">count(x) • len(bag)</text>
          <text x="337" y="100" textAnchor="middle" fill="#6ee7b7" fontSize="9">Invariant: size &gt;= 0</text>

          <line x1="420" y1="68" x2="480" y2="68" stroke="#fbbf24" strokeWidth="3" className="animate-pointer-flow" />

          <rect x="480" y="26" width="200" height="84" rx="12" fill="#1e293b" stroke={implChoice === 'dict' ? '#10b981' : '#f59e0b'} strokeWidth="2" />
          <text x="580" y="52" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
            {implChoice === 'dict' ? 'Hidden: self._counts' : 'Hidden: self._items'}
          </text>
          <text x="580" y="72" textAnchor="middle" fill={implChoice === 'dict' ? '#6ee7b7' : '#fcd34d'} fontSize="10">
            {implChoice === 'dict' ? '{"CSC723": 2, "Py": 1}' : '["CSC723", "CSC723", "Py"]'}
          </text>
          <text x="580" y="92" textAnchor="middle" fill="#94a3b8" fontSize="9">
            {implChoice === 'dict' ? 'count() is O(1) fast!' : 'count() scans O(n)'}
          </text>
        </svg>
      </div>

      <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>Encapsulation ensures callers depend ONLY on the public ADT contract—never on hidden attributes.</span>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <PythonLabRunner
        title="Python Lab 2: Bag ADT with unittest Verification"
        subtitle="Implement and run automated unit tests for a Bag ADT in real Python 3."
        filename="bag_adt.py"
        starterCode={STARTER_PY}
        height="380px"
        onRunResult={(res) => setLabPassed(res.ok && res.stdout.includes('WEEK2_BAG_UNITTEST_PASSED'))}
      />
      <LabVerifier week={2} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 2 Knowledge Check"
      subtitle="Verify ADTs, encapsulation, Python dunder methods, and unittest."
      questions={QUIZ}
      bestScore={state.weeks[2]?.quizBestScore}
      onComplete={(s) => recordQuizResult(2, s)}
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
