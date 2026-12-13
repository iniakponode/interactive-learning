import React from 'react';
import { Award } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { useProgress } from '../../store/progressStore';
import { QuizEngine } from '../common/QuizEngine';

const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'dm-fe-1',
    weekRef: 1,
    question: 'What is ⌈−4.2⌉ (ceiling of −4.2)?',
    options: ['−5', '−4', '4', '5'],
    correctIndex: 1,
    explanation: 'Ceiling returns the smallest integer ≥ x; since −4 ≥ −4.2, ⌈−4.2⌉ = −4.',
  },
  {
    id: 'dm-fe-2',
    weekRef: 2,
    question: 'Which expression is logically equivalent to ¬(p → q)?',
    options: ['p ∧ ¬q', '¬p ∧ q', '¬p → ¬q', 'q → p'],
    correctIndex: 0,
    explanation: 'Since p → q ≡ ¬p ∨ q, by De Morgan ¬(p → q) ≡ p ∧ ¬q.',
  },
  {
    id: 'dm-fe-3',
    weekRef: 3,
    question: 'How do you disprove the universal statement ∀n ∈ ℕ, P(n)?',
    options: [
      'Exhibit a single counterexample n₀ ∈ ℕ for which P(n₀) is False',
      'Show P(0) is True',
      'Show P(n) holds for n = 1..100',
      'Assume P(n) is True',
    ],
    correctIndex: 0,
    explanation: '¬(∀n P(n)) ≡ ∃n ¬P(n): one counterexample completely refutes a universal claim.',
  },
  {
    id: 'dm-fe-4',
    weekRef: 4,
    question: 'For finite set S with |S| = 4, what is |P(S)| (cardinality of the power set)?',
    options: ['8', '12', '16', '24'],
    correctIndex: 2,
    explanation: '|P(S)| = 2⁴ = 16.',
  },
  {
    id: 'dm-fe-5',
    weekRef: 5,
    question: 'Which relation property fails if (a, b) ∈ R and (b, c) ∈ R while (a, c) ∉ R?',
    options: ['Transitivity', 'Reflexivity', 'Symmetry', 'Antisymmetry'],
    correctIndex: 0,
    explanation: 'Transitivity requires every 2-step chain (a, b), (b, c) to have direct edge (a, c).',
  },
  {
    id: 'dm-fe-6',
    weekRef: 6,
    question: 'By Fermat’s Little Theorem, for prime p = 11 and a = 2, what is 2¹⁰ mod 11?',
    options: ['0', '1', '2', '10'],
    correctIndex: 1,
    explanation: 'Since 11 is prime and 11 ∤ 2, 2^(11−1) = 2¹⁰ ≡ 1 (mod 11).',
  },
  {
    id: 'dm-fe-7',
    weekRef: 7,
    question: 'A loop invariant verified for Initialization and Maintenance proves Partial Correctness. What additional ingredient proves Total Correctness?',
    options: [
      'A termination proof (e.g., a well-founded decreasing loop variant)',
      'A truth table',
      'A Venn diagram',
      'A random seed',
    ],
    correctIndex: 0,
    explanation: 'Total correctness = Partial correctness + Guaranteed termination.',
  },
  {
    id: 'dm-fe-8',
    weekRef: 8,
    question: 'How many 4-letter strings can be formed from the alphabet {A, B, C} if repetition IS allowed?',
    options: ['12', '24', '64', '81'],
    correctIndex: 3,
    explanation: 'By the Multiplication Rule, 3 × 3 × 3 × 3 = 3⁴ = 81.',
  },
  {
    id: 'dm-fe-9',
    weekRef: 9,
    question: 'What are the characteristic roots of the recurrence a_n = 4a_{n−1} − 3a_{n−2}?',
    options: ['r = 1 and r = 3', 'r = −1 and r = −3', 'r = 2 and r = 2', 'r = 0 and r = 4'],
    correctIndex: 0,
    explanation: 'r² − 4r + 3 = (r − 1)(r − 3) = 0, so r₁ = 1 and r₂ = 3.',
  },
  {
    id: 'dm-fe-10',
    weekRef: 10,
    question: 'In a Full-Adder with inputs A = 1, B = 0, C_in = 1, what are (Sum, C_out)?',
    options: ['(0, 1)', '(1, 0)', '(1, 1)', '(0, 0)'],
    correctIndex: 0,
    explanation: '1 + 0 + 1 = 2 = 10₂, so Sum = 0 and C_out = 1.',
  },
  {
    id: 'dm-fe-11',
    weekRef: 11,
    question: 'If an undirected graph has 14 edges, what is the exact sum of all its vertex degrees?',
    options: ['7', '14', '28', '196'],
    correctIndex: 2,
    explanation: 'By the Handshaking Lemma, Σ deg(v) = 2|E| = 2 × 14 = 28.',
  },
  {
    id: 'dm-fe-12',
    weekRef: 12,
    question: 'How many edges does a Minimum Spanning Tree of a connected weighted graph with 12 vertices have?',
    options: ['11', '12', '13', '66'],
    correctIndex: 0,
    explanation: 'Every spanning tree on |V| = 12 vertices has exactly |V| − 1 = 11 edges.',
  },
  {
    id: 'dm-fe-13',
    weekRef: 13,
    question: 'For X ~ Binomial(n = 10, p = 0.4), what is the variance Var(X)?',
    options: ['4.0', '2.4', '0.4', '6.0'],
    correctIndex: 1,
    explanation: 'Var(X) = n p (1 − p) = 10 × 0.4 × 0.6 = 2.4.',
  },
  {
    id: 'dm-fe-14',
    weekRef: 14,
    question: 'Which statement accurately describes a Deterministic Finite Automaton (DFA)?',
    options: [
      'It recognizes regular languages using finitely many states and exactly one transition per (state, symbol) pair',
      'It requires an unbounded stack to match arbitrary nested parentheses',
      'It outputs continuous probabilities',
      'It can solve the Halting Problem',
    ],
    correctIndex: 0,
    explanation: 'DFAs have finite memory (no stack) and deterministic single-valued transitions, recognizing exactly the regular languages.',
  },
];

const QUICK_REF = [
  { topic: 'De Morgan Laws', formula: '¬(p ∧ q) ≡ ¬p ∨ ¬q ; ¬(p ∨ q) ≡ ¬p ∧ ¬q' },
  { topic: 'Inclusion–Exclusion', formula: '|A ∪ B| = |A| + |B| − |A ∩ B|' },
  { topic: 'Bézout / Inverse', formula: 'a⁻¹ (mod m) exists ⇔ gcd(a, m) = 1' },
  { topic: 'Counting', formula: 'P(n,r) = n!/(n−r)! ; C(n,r) = n!/(r!(n−r)!)' },
  { topic: 'Handshaking Lemma', formula: 'Σ_{v ∈ V} deg(v) = 2|E|' },
  { topic: 'Trees & MST', formula: 'Connected + Acyclic ⇔ |E| = |V| − 1' },
  { topic: 'Binomial(n, p)', formula: 'E[X] = np ; Var(X) = np(1 − p)' },
];

export const FinalMockExam: React.FC = () => {
  const { state, recordFinalExamScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/70 dark:bg-purple-950/30 p-6">
        <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 text-xs font-bold uppercase tracking-wider mb-1">
          <Award className="w-4 h-4" />
          Comprehensive Examination · 70% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Final Mock Examination (Weeks 1–14)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          14 comprehensive questions covering every week of Discrete Mathematics. Best score:{' '}
          <strong>
            {state.finalExamBestScore !== null ? `${state.finalExamBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Quick Formula &amp; Theorem Revision Sheet
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {QUICK_REF.map((r) => (
            <div
              key={r.topic}
              className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
            >
              <strong className="text-sky-700 dark:text-sky-400 block">{r.topic}</strong>
              <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                {r.formula}
              </span>
            </div>
          ))}
        </div>
      </div>

      <QuizEngine
        title="Final Mock Examination — 14 Questions"
        questions={FINAL_EXAM_QUESTIONS}
        bestScore={state.finalExamBestScore ?? 0}
        onComplete={recordFinalExamScore}
      />
    </div>
  );
};
