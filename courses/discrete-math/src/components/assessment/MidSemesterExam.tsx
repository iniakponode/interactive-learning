import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { useProgress } from '../../store/progressStore';
import { QuizEngine } from '../common/QuizEngine';

const MID_SEMESTER_QUESTIONS: QuizQuestion[] = [
  {
    id: 'dm-mid-1',
    weekRef: 1,
    question: 'What is the decimal value of hexadecimal 1A₁₆?',
    options: ['16', '26', '30', '42'],
    correctIndex: 1,
    explanation: '1·16 + 10·1 = 26.',
  },
  {
    id: 'dm-mid-2',
    weekRef: 2,
    question: 'Which compound proposition is a TAUTOLOGY?',
    options: ['p ∨ ¬p', 'p ∧ ¬p', 'p → ¬p', 'p ↔ ¬p'],
    correctIndex: 0,
    explanation: 'The Law of Excluded Middle (p ∨ ¬p) is True under every truth assignment.',
  },
  {
    id: 'dm-mid-3',
    weekRef: 3,
    question: 'On the domain of integers ℤ, which quantified statement is TRUE?',
    options: ['∀x ∃y (y > x)', '∃y ∀x (y > x)', '∀x (x² > 0)', '∀x (x > 0 ∨ x < 0)'],
    correctIndex: 0,
    explanation: 'For every integer x, choosing y = x + 1 satisfies y > x. (0 fails both x² > 0 and x > 0 ∨ x < 0.)',
  },
  {
    id: 'dm-mid-4',
    weekRef: 4,
    question: 'For sets A = {1, 2, 3} and B = {3, 4}, what is |A × B|?',
    options: ['4', '5', '6', '8'],
    correctIndex: 2,
    explanation: '|A × B| = |A| · |B| = 3 × 2 = 6.',
  },
  {
    id: 'dm-mid-5',
    weekRef: 5,
    question: 'A relation that is reflexive, antisymmetric, and transitive is called a:',
    options: ['Partial order (poset)', 'Equivalence relation', 'Symmetric closure', 'Bijection'],
    correctIndex: 0,
    explanation: 'Partial orders (such as ≤ or ⊆) satisfy reflexivity, antisymmetry, and transitivity.',
  },
  {
    id: 'dm-mid-6',
    weekRef: 6,
    question: 'What is gcd(84, 30) computed via the Euclidean algorithm?',
    options: ['2', '3', '6', '12'],
    correctIndex: 2,
    explanation: 'gcd(84, 30) = gcd(30, 24) = gcd(24, 6) = gcd(6, 0) = 6.',
  },
  {
    id: 'dm-mid-7',
    weekRef: 6,
    question: 'What is the modular inverse of 3 modulo 11?',
    options: ['4', '5', '7', '9'],
    correctIndex: 0,
    explanation: '3 × 4 = 12 ≡ 1 (mod 11), so 3⁻¹ ≡ 4 (mod 11).',
  },
  {
    id: 'dm-mid-8',
    weekRef: 7,
    question: 'Which two parts are mandatory in every proof by mathematical induction?',
    options: [
      'Base case and inductive step',
      'Counterexample and truth table',
      'Prime sieve and modulus',
      'Unit test and benchmark',
    ],
    correctIndex: 0,
    explanation: 'Both the base case P(n₀) and the implication P(k) ⇒ P(k + 1) are required.',
  },
];

export const MidSemesterExam: React.FC = () => {
  const { state, recordMidSemesterScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-6">
        <div className="flex items-center gap-2 text-sky-700 dark:text-sky-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ClipboardCheck className="w-4 h-4" />
          Week 7 Mid-Course Exam · 6% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Mid-Semester Proof &amp; Foundations Exam (Weeks 1–7)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers number bases, propositional logic, quantifiers &amp; proofs, set theory, relations
          &amp; functions, number theory, and induction. Best score:{' '}
          <strong>
            {state.midSemesterBestScore !== null ? `${state.midSemesterBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        title="Mid-Semester Assessment — 8 Questions"
        questions={MID_SEMESTER_QUESTIONS}
        bestScore={state.midSemesterBestScore ?? 0}
        onComplete={recordMidSemesterScore}
      />
    </div>
  );
};
