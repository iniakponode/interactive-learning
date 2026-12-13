import React, { useState } from 'react';
import { BookMarked, RotateCw } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const FLASHCARDS = [
  { front: 'Dynamic Array (Python list)', back: 'Index: O(1) | Append: O(1) amortised | Insert/Pop at front: O(n) | Search: O(n).' },
  { front: 'Singly / Doubly Linked List', back: 'Prepend: O(1) | Search by index: O(n) | Doubly with tail: O(1) tail delete | Extra pointer memory per node.' },
  { front: 'Stack (LIFO) & Queue (FIFO)', back: 'Stack: push/pop/peek O(1) (call stack, postfix). Queue: circular buffer or collections.deque popleft() O(1) (BFS, scheduling).' },
  { front: 'Hash Table (Python dict / set)', back: 'Expected O(1) insert/lookup/delete when load factor α is bounded; O(n) worst case on severe collisions; keys must be immutable.' },
  { front: 'Binary Search Tree (BST) & AVL', back: 'Inorder traversal yields sorted order! Search/Insert/Delete: O(h) → O(log n) balanced (AVL), O(n) skewed.' },
  { front: 'Binary Heap & Dijkstra', back: 'Min-Heap: peek min O(1), push/pop O(log n), heapify O(n). Dijkstra uses a Min-Heap for O((V+E) log V) non-negative shortest paths.' },
];

const FINAL_QUESTIONS: QuizQuestion[] = [
  { id: 'fe-1', weekRef: 1, question: 'How do you safely duplicate a flat Python list without creating an alias?', options: ['b = a', 'b = a.copy()', 'b = a + 0', 'b == a'], correctIndex: 1, explanation: 'a.copy() allocates a new independent list object.' },
  { id: 'fe-2', weekRef: 2, question: 'Which Python special method powers the membership operator (x in my_adt)?', options: ['__contains__', '__len__', '__init__', '__str__'], correctIndex: 0, explanation: 'Implementing __contains__(self, item) enables Python’s `in` operator.' },
  { id: 'fe-3', weekRef: 3, question: 'Order these growth rates from FASTEST to SLOWEST as n → ∞:', options: ['O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)', 'O(n²) < O(n) < O(log n) < O(1)', 'O(2ⁿ) < O(n²) < O(n)', 'O(n log n) < O(n) < O(1)'], correctIndex: 0, explanation: 'Standard asymptotic hierarchy from constant to exponential.' },
  { id: 'fe-4', weekRef: 4, question: 'Why should a 2D matrix in Python be created with [[0]*c for _ in range(r)] instead of [[0]*c]*r?', options: ['Because * r aliases every row to the exact same inner list object.', 'Because list comprehensions are immutable.', 'Because * r causes a SyntaxError.', 'Because matrices must be tuples.'], correctIndex: 0, explanation: 'List comprehension builds r distinct inner row lists.' },
  { id: 'fe-5', weekRef: 5, question: 'Which edge cases must always be tested when implementing Linked List deletion?', options: ['Empty list, single-node list, deleting head, and deleting tail.', 'Only lists with 100 nodes.', 'Only odd integers.', 'Only strings.'], correctIndex: 0, explanation: 'Pointer bugs concentrate at empty, singleton, head, and tail boundaries.' },
  { id: 'fe-6', weekRef: 6, question: 'Which data structure naturally evaluates postfix (Reverse Polish Notation) expressions in a single O(n) pass?', options: ['Stack (LIFO)', 'Circular Queue', 'Undirected Graph', 'Hash Set'], correctIndex: 0, explanation: 'Operands push onto the stack and operators pop their two most recent operands.' },
  { id: 'fe-7', weekRef: 7, question: 'In a Circular Queue of capacity 8 with front=6 and size=4, what is the index of the next rear insertion?', options: ['Index 2 ((6 + 4) % 8)', 'Index 10', 'Index 0', 'Index 7'], correctIndex: 0, explanation: '(6 + 4) % 8 = 10 % 8 = 2.' },
  { id: 'fe-8', weekRef: 8, question: 'What is gcd(56, 21) using Euclid’s recursive algorithm?', options: ['7', '3', '14', '1'], correctIndex: 0, explanation: 'gcd(56,21) → gcd(21,14) → gcd(14,7) → gcd(7,0) = 7.' },
  { id: 'fe-9', weekRef: 9, question: 'If a sorted array contains duplicate keys, how does first-occurrence Binary Search behave when arr[mid] == target?', options: ['Records ans = mid and continues searching LEFT (hi = mid - 1).', 'Stops immediately.', 'Searches right (lo = mid + 1).', 'Sorts the array again.'], correctIndex: 0, explanation: 'Continuing left ensures any earlier identical key is found.' },
  { id: 'fe-10', weekRef: 10, question: 'Which sorting algorithm is O(n log n) worst-case, Stable, and uses O(n) auxiliary space?', options: ['Merge Sort', 'Quicksort', 'Selection Sort', 'Bubble Sort'], correctIndex: 0, explanation: 'Merge Sort guarantees Θ(n log n) time and stability using O(n) merge buffer.' },
  { id: 'fe-11', weekRef: 11, question: 'What happens to a Hash Table’s average lookup speed if the Load Factor α grows very large without resizing?', options: ['Performance degrades from expected O(1) toward O(n) due to long collision chains/probes.', 'Lookup becomes O(0).', 'The table automatically becomes a BST.', 'Nothing changes.'], correctIndex: 0, explanation: 'Keeping load factor bounded via resizing preserves O(1) expected performance.' },
  { id: 'fe-12', weekRef: 12, question: 'Why do AVL trees perform rotations after insertions or deletions?', options: ['To keep height O(log n) so search/insert/delete never degrade to O(n) skewed chains.', 'To convert the tree into a queue.', 'To delete all leaf nodes.', 'To remove the root.'], correctIndex: 0, explanation: 'Maintaining balance factor ∈ {-1, 0, +1} guarantees logarithmic height.' },
  { id: 'fe-13', weekRef: 13, question: 'Which algorithm finds shortest paths in a weighted graph with non-negative weights using Python heapq?', options: ['Dijkstra’s Algorithm', 'Bubble Sort', 'Inorder Traversal', 'Linear Search'], correctIndex: 0, explanation: 'Dijkstra greedily relaxes edges from the minimum-distance vertex popped from a Min-Heap.' },
  { id: 'fe-14', weekRef: 14, question: 'Which combination of structures gives an LRU Cache both O(1) key lookup AND O(1) recency updates?', options: ['Hash Map (dict) + Doubly Linked List', 'Unsorted Array + Bubble Sort', 'Singly Linked List only', 'Stack only'], correctIndex: 0, explanation: 'The Hash Map locates nodes in O(1) while the Doubly Linked List moves/evicts nodes in O(1).' },
];

export const FinalMockExam: React.FC = () => {
  const { state, recordFinalExamResult } = useProgress();
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = FLASHCARDS[cardIdx];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-gradient-to-r from-violet-50 to-emerald-50 dark:from-violet-950/40 dark:to-slate-900 p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-900/60 text-violet-800 dark:text-violet-200 text-xs font-bold mb-2">
          <BookMarked className="w-4 h-4" />
          Syllabus Weight: 70% • Comprehensive 14-Week Final Exam Prep
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          CSC 723 Final Mock Examination &amp; Big-O Flashcards
        </h1>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5">
          Drill core complexity bounds with interactive flip cards, then complete the 14-question full-course examination covering every single week of Data Structures &amp; Algorithms in Python.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
            Big-O &amp; Data Structure Quick Flashcards ({cardIdx + 1} / {FLASHCARDS.length})
          </h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => { setFlipped(false); setCardIdx((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length); }}
              className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => { setFlipped(false); setCardIdx((i) => (i + 1) % FLASHCARDS.length); }}
              className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="w-full text-center p-6 rounded-xl bg-slate-950 text-white hover:bg-slate-900 transition-colors cursor-pointer space-y-2"
        >
          <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold flex items-center justify-center gap-1">
            <RotateCw className="w-3.5 h-3.5" />
            {flipped ? 'Complexity & Key Properties (Click to flip back)' : 'Click card to reveal complexity summary'}
          </p>
          <p className={flipped ? 'text-sm sm:text-base text-emerald-300' : 'text-xl sm:text-2xl font-extrabold'}>
            {flipped ? card.back : card.front}
          </p>
        </button>
      </section>

      <QuizEngine
        title="CSC 723 Comprehensive Final Mock Exam (14 Questions)"
        subtitle="Covers Weeks 1 through 14. Your best score updates your 70% Final Examination readiness."
        questions={FINAL_QUESTIONS}
        bestScore={state.finalExamBestScore}
        onComplete={recordFinalExamResult}
      />
    </div>
  );
};
