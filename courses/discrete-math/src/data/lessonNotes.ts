// Spoken-style Lecturer Lesson Notes for Discrete Mathematics for Computer Science (Weeks 1–14, 28 cards)

export const DISCRETE_MATH_LESSON_NOTES: Record<number, string[][]> = {
  1: [
    [
      'Computing is fundamentally discrete: digital hardware represents everything as separate, countable bits, packets, memory addresses, and graph nodes rather than smooth continuous curves.',
      'Working fluently with the standard number sets—natural numbers ℕ, integers ℤ, rationals ℚ, and reals ℝ—plus floor ⌊x⌋, ceiling ⌈x⌉, summation Σ, and product Π notation lets you express algorithm costs and bounds with total precision.',
      'Pay special attention to floor and ceiling on negative values: ⌊−2.3⌋ rounds down to −3, not −2, because −3 is the largest integer less than or equal to −2.3.',
    ],
    [
      'Positional base systems represent any integer as a weighted sum of powers of the base. Binary (base 2) is what transistors physically switch; octal (base 8) groups 3 bits cleanly; and hexadecimal (base 16) groups 4 bits—which is why memory addresses and SHA-256 hashes are written in hex.',
      'In Python, integer division // implements true mathematical floor division toward −∞, while % guarantees the remainder has the same sign as the divisor—meaning (-7 // 3) * 3 + (-7 % 3) always reconstructs -7 cleanly.',
    ],
  ],
  2: [
    [
      'Propositional logic is the bedrock of digital circuits, software conditionals, and formal verification. Every atomic proposition is either strictly True or strictly False, combined via negation, conjunction, disjunction, XOR, implication, and biconditional.',
      'Implication (p → q) trips up more students than any other connective: it is only false when the hypothesis p is true and the conclusion q is false. Whenever p is false, p → q is vacuously true—which is why p → q is logically equivalent to (¬p) ∨ q and to its contrapositive (¬q) → (¬p).',
    ],
    [
      'De Morgan’s laws—¬(p ∧ q) ≡ (¬p) ∨ (¬q) and ¬(p ∨ q) ≡ (¬p) ∧ (¬q)—are used every day when refactoring complex if-conditions and simplifying hardware gates.',
      'Rules of inference like Modus Ponens and Modus Tollens let you chain valid premises into guaranteed conclusions without enumerating giant truth tables—while warning you away from formal fallacies like affirming the consequent.',
    ],
  ],
  3: [
    [
      'Propositional logic cannot express statements about collections of objects like "every user has a unique ID" or "there exists a shortest path." Predicate logic adds variables, domains, and two quantifiers: universal (∀, "for all") and existential (∃, "there exists").',
      'Watch nested quantifier order carefully: ∀x ∃y (x < y) is true over integers (for every integer, pick x + 1), whereas ∃y ∀x (x < y) is false (there is no largest integer). And negating a quantifier flips it: ¬∀x P(x) ≡ ∃x ¬P(x)—a single counterexample disproves a universal claim.',
    ],
    [
      'Testing a Python function on ten thousand inputs builds confidence, but it can never prove a theorem over infinitely many integers. That is why computer scientists master direct proof, proof by contrapositive, proof by contradiction, and proof by cases.',
      'Choose your strategy to fit the claim: contrapositive shines when the conclusion is messy to negate, contradiction shines for impossibility results like the irrationality of √2, and a single explicit counterexample refutes a false universal conjecture immediately.',
    ],
  ],
  4: [
    [
      'Sets are unordered collections of distinct elements—the mathematical foundation behind SQL tables, Python sets, access-control lists, and type systems.',
      'From a set A of cardinality n, the power set P(A) contains all 2^n subsets (which is why a brute-force subset search scales exponentially!), and the Cartesian product A × B forms all ordered pairs—the exact mathematical model of a relational database join.',
    ],
    [
      'When counting the union of overlapping sets, simply adding |A| + |B| double-counts elements in the intersection. The Inclusion–Exclusion Principle corrects this cleanly: |A ∪ B| = |A| + |B| − |A ∩ B|, extending symmetrically to three or more sets.',
      'At the infinite end, countability separates sets that can be put in 1-to-1 correspondence with ℕ (like ℤ and ℚ) from uncountable sets like ℝ—a result Cantor proved by diagonalization, the exact technique Turing later used to prove the Halting Problem is undecidable.',
    ],
  ],
  5: [
    [
      'A binary relation R on a set A is simply a subset of A × A. Checking four properties—reflexivity, symmetry, antisymmetry, and transitivity—classifies relations into two powerhouse structures.',
      'Equivalence relations (reflexive, symmetric, transitive—like congruence mod m) partition a set into disjoint equivalence classes. Partial orders (reflexive, antisymmetric, transitive—like task dependencies or subset inclusion ⊆) organize elements into DAGs and Hasse diagrams.',
    ],
    [
      'Functions are relations where every domain element maps to exactly one codomain element. Injectivity (one-to-one) guarantees no collisions; surjectivity (onto) guarantees every output is reachable; and bijectivity (both) guarantees an exact inverse function exists—which is essential for lossless encoding and encryption.',
    ],
  ],
  6: [
    [
      'Number theory used to be called pure mathematics with no practical use—until public-key cryptography turned divisibility, primes, and modular arithmetic into the foundation of HTTPS and digital signatures.',
      'The Euclidean Algorithm finds gcd(a, b) in O(log min(a, b)) steps by repeatedly taking remainders, and the Extended Euclidean Algorithm runs backward to find Bézout coefficients—giving us the modular inverse x such that a·x ≡ 1 (mod m) whenever gcd(a, m) = 1.',
    ],
    [
      'Modular arithmetic wraps integers around a finite clock of size m. Fermat’s Little Theorem and Euler’s Theorem show that modular exponentiation cycles predictably, enabling toy RSA encryption where multiplying two large primes is instant while factoring their product is computationally hard. Always remember: toy textbook RSA teaches the math, whereas production systems rely on audited libraries with secure padding and large key sizes.',
    ],
  ],
  7: [
    [
      'Mathematical induction is the domino principle of formal proof: prove the base case P(0) holds, and prove that whenever P(k) holds, P(k + 1) must follow. Strong induction lets you assume P(0) through P(k) to prove P(k + 1)—ideal for proving the Fundamental Theorem of Arithmetic or bounding divide-and-conquer recurrences.',
      'Structural induction generalizes the exact same idea from integers to recursive data structures like linked lists, syntax trees, and binary trees.',
    ],
    [
      'To prove an iterative algorithm correct, we pair a loop invariant (a property that holds before the loop, after every iteration, and at termination—giving partial correctness) with a strictly decreasing natural-number variant proving termination—together establishing total correctness.',
    ],
  ],
  8: [
    [
      'Combinatorics answers "how many?" without brute-forcing every configuration. The Addition Rule sums mutually exclusive choices; the Multiplication Rule multiplies independent stages.',
      'Distinguish permutations P(n, k) where order matters (passwords, rankings) from combinations C(n, k) where order does not matter (committees, bit subsets). Pascal’s identity C(n, k) = C(n−1, k−1) + C(n−1, k) links combinatorics directly to dynamic programming.',
    ],
    [
      'The Pigeonhole Principle looks deceptively simple—if more than k items go into k boxes, at least one box holds at least ⌈items / k⌉ items—yet it proves profound computer science limits, from guaranteed hash-table collisions to the impossibility of lossless compression shrinking every file.',
    ],
  ],
  9: [
    [
      'Recursive algorithms naturally produce recurrence relations expressing runtime or sequence values in terms of smaller inputs. Linear homogeneous recurrences like Fibonacci (a_n = a_{n−1} + a_{n−2}) can be solved in closed form via characteristic equations.',
      'Comparing naive O(2^n) recursive evaluation against O(n) memoized or iterative computation shows why recognizing overlapping subproblems is critical in algorithm engineering.',
    ],
    [
      'Ordinary Generating Functions (OGFs) encode an entire infinite sequence a_0, a_1, a_2, ... as the coefficients of a formal power series Σ a_n x^n—turning tricky discrete counting and recurrence problems into clean algebraic manipulations.',
    ],
  ],
  10: [
    [
      'Boolean algebra governs every logic gate inside your CPU. Applying duality, absorption, and De Morgan’s laws—or grouping adjacent 1s on a Karnaugh Map—reduces a bulky Sum-of-Products (SOP) expression into minimal hardware gates with lower power and propagation delay.',
      'Always distinguish logical operators (and, or, not operating on truth values) from bitwise operators (&, |, ^, ~ operating across every bit of an integer in parallel).',
    ],
    [
      'Combining just XOR and AND gates builds a 1-bit Half-Adder (sum = a ⊕ b, carry = a · b). Adding a carry-in produces a Full-Adder, and chaining 64 Full-Adders in sequence gives the arithmetic core inside modern processors.',
    ],
  ],
  11: [
    [
      'Graphs model pairwise connections across networks, maps, social platforms, and compilers. The Handshaking Lemma—Σ deg(v) = 2|E|—immediately proves that every undirected graph has an even number of odd-degree vertices.',
      'Representing sparse graphs with adjacency lists lets Breadth-First Search (BFS) find shortest unweighted hop paths and Depth-First Search (DFS) detect cycles and connected components in linear O(|V| + |E|) time.',
    ],
    [
      'Notice the sharp complexity contrast between two famous path problems: checking for an Euler circuit (visiting every EDGE once) takes O(|V| + |E|) time just by verifying all degrees are even, whereas finding a Hamiltonian cycle (visiting every VERTEX once) is NP-complete! Meanwhile, 2-colouring tests bipartiteness cleanly via BFS.',
    ],
  ],
  12: [
    [
      'A tree is a connected, acyclic undirected graph—and any two of those properties imply the third along with the fundamental edge-count invariant |E| = |V| − 1.',
      'Rooted binary trees support three canonical traversals: preorder (Root-Left-Right, ideal for copying/prefix notation), inorder (Left-Root-Right, producing sorted order on BSTs), and postorder (Left-Right-Root, ideal for evaluating expression trees and freeing child nodes first).',
    ],
    [
      'Given a connected weighted network, a Minimum Spanning Tree (MST) connects all vertices at minimum total cable cost without forming cycles. Kruskal’s algorithm sorts edges ascending and greedily adds each cycle-free edge using Union-Find in O(|E| log |E|) time.',
    ],
  ],
  13: [
    [
      'Discrete probability formalizes uncertainty in randomized algorithms, spam filters, and reliability engineering. Never confuse independence (P(A ∩ B) = P(A)P(B)) with mutual exclusion (P(A ∩ B) = 0)—two non-empty mutually exclusive events are strongly dependent!',
      'Bayes’ Theorem updates prior belief given new evidence—and explains the classic base-rate fallacy where even a 99%-accurate test for a rare 1% condition yields mostly false positives.',
    ],
    [
      'A Deterministic Finite Automaton (DFA) is a minimal mathematical computer with a finite set of states, an input alphabet, a deterministic transition table, a start state, and accept states. DFAs power lexical scanners, regex engines, and network protocol state machines in strictly O(n) time and O(1) memory.',
    ],
  ],
  14: [
    [
      'Real-world computing problems rarely announce which textbook chapter they belong to. Timetable scheduling maps to graph colouring; access control maps to propositional logic and sets; routing maps to weighted graphs; and error detection maps to modular arithmetic and probability.',
      'Selecting the simplest discrete model that captures the essential constraints is the hallmark of mature mathematical modelling.',
    ],
    [
      'In your integrated project and exam defense, keep proofs and Python code in their proper roles: Python verifies concrete cases, uncovers counterexamples, and runs simulations, while formal derivations establish general truth and explicit assumptions explain where the model stops applying.',
    ],
  ],
};

export function getLessonNoteParagraphs(week: number, cardIndex: number): string[] {
  const weekNotes = DISCRETE_MATH_LESSON_NOTES[week];
  if (!weekNotes) return [];
  return weekNotes[cardIndex] ?? [];
}
