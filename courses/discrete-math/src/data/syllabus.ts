import { SyllabusWeek } from '../types/course';

export const COURSE_INFO = {
  code: 'Discrete Math',
  title: 'Discrete Mathematics for Computer Science',
  level: 'PGD / University Computer Science (3 Credit Units)',
  institution: 'Open Computer Science Curriculum',
  creator: 'Dr. Iniakpokeikiye Peter Thompson',
  creatorAffiliations: 'Computer Science Educator & Researcher',
  creatorUrl: 'https://iniakpothompson.com',
  language: 'Python 3 (Live Pyodide WASM)',
  weights: {
    labs: 12,
    midSemester: 6,
    project: 12,
    finalExam: 70,
  },
  references: [
    {
      label: 'Lehman, E., Leighton, F. T., & Meyer, A. R. — Mathematics for Computer Science (MIT OCW Open Textbook)',
      url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/',
    },
    {
      label: 'Levin, O. — Discrete Mathematics: An Open Introduction (Open Textbook)',
      url: 'https://discrete.openmathbooks.org/',
    },
    {
      label: 'Rosen, K. H. — Discrete Mathematics and Its Applications (Supplementary Textbook)',
    },
    {
      label: 'Python 3 Official Standard Library Documentation',
      url: 'https://docs.python.org/3/',
    },
  ],
};

export const PROJECT_RUBRIC_CRITERIA = [
  {
    id: 'math-formulation',
    label: 'Mathematical Formulation & Explicit Assumptions',
    weight: 30,
    description:
      'Define the discrete mathematical objects (sets, relations, graphs, logic rules, or probability spaces) and state modelling assumptions clearly.',
  },
  {
    id: 'manual-reasoning',
    label: 'Manual Derivations & Formal Reasoning (≥2 Results)',
    weight: 30,
    description:
      'Derive at least two mathematical results manually (e.g., proof, chromatic bound, reliability formula, or logical equivalence) — remembering that code tests do not replace general proofs.',
  },
  {
    id: 'python-testing',
    label: 'Documented Python 3 Implementation & Edge-Case Testing',
    weight: 25,
    description:
      'Implement relevant Python 3 computations cleanly, test both normal and boundary/edge cases, and verify reproducible results.',
  },
  {
    id: 'communication-limits',
    label: 'Technical Report, Limitations & Model Defense',
    weight: 15,
    description:
      'Communicate findings clearly in a short structured report, interpret real-world limitations, and defend modelling trade-offs.',
  },
];

export const SYLLABUS_WEEKS: SyllabusWeek[] = [
  {
    week: 1,
    title: 'Introduction and Mathematical Foundations',
    shortTitle: 'Bases, Sums & Notation',
    phase: 'Logic, Proofs & Sets',
    coreConcepts:
      'Discrete vs. continuous quantities; number sets (ℕ, ℤ, ℚ, ℝ); summation & product notation; floor & ceiling; binary, octal, decimal & hexadecimal conversions.',
    learningOutcome:
      'Distinguish discrete models from continuous ones; interpret mathematical notation; perform base conversions and finite sums.',
    labTitle: 'Base Conversions, Floor/Mod Arithmetic & Finite Sums in Python',
    implemented: true,
  },
  {
    week: 2,
    title: 'Propositional Logic',
    shortTitle: 'Truth Tables & De Morgan',
    phase: 'Logic, Proofs & Sets',
    coreConcepts:
      'Propositions, negation, conjunction, disjunction, XOR, implication & biconditional; truth tables; tautologies & contradictions; De Morgan laws; converse, inverse, contrapositive & valid arguments.',
    learningOutcome:
      'Construct truth tables, simplify expressions and determine whether an argument is valid.',
    labTitle: 'Truth Table Generator, De Morgan Verifier & Access-Control Rule',
    implemented: true,
  },
  {
    week: 3,
    title: 'Predicate Logic and Proof Techniques',
    shortTitle: 'Quantifiers & Proofs',
    phase: 'Logic, Proofs & Sets',
    coreConcepts:
      'Predicates, domains, free/bound variables; universal (∀) & existential (∃) quantifiers; nested quantifier order; direct, contrapositive, contradiction & case proofs; counterexamples.',
    learningOutcome:
      'Translate statements into quantified notation; negate them correctly; construct valid proofs and identify invalid arguments.',
    labTitle: 'Finite-Domain Quantifiers (all/any) & Automated Counterexample Search',
    implemented: true,
  },
  {
    week: 4,
    title: 'Set Theory',
    shortTitle: 'Sets, Power Sets & Inc-Exc',
    phase: 'Logic, Proofs & Sets',
    coreConcepts:
      'Subsets, cardinality, power sets, union, intersection, difference, symmetric difference, Cartesian products, Venn diagrams, inclusion–exclusion & introductory countability.',
    learningOutcome:
      'Perform set operations, prove simple identities and count elements of finite sets.',
    labTitle: 'Course Registration Set Analysis, Power Sets & Inclusion–Exclusion',
    implemented: true,
  },
  {
    week: 5,
    title: 'Relations and Functions',
    shortTitle: 'Equivalence, Posets & Maps',
    phase: 'Relations, Number Theory & Induction',
    coreConcepts:
      'Binary relations, matrix & digraph forms; reflexivity, symmetry, antisymmetry & transitivity; equivalence classes & partitions; partial orders & Hasse diagrams; injective, surjective & bijective functions.',
    learningOutcome:
      'Classify relations; construct equivalence classes and partial orders; analyse mappings and inverse functions.',
    labTitle: 'Relation Property Checker & Transitive Closure in Python',
    implemented: true,
  },
  {
    week: 6,
    title: 'Number Theory and Modular Arithmetic',
    shortTitle: 'Euclid, Primes & Mod Inverse',
    phase: 'Relations, Number Theory & Induction',
    coreConcepts:
      'Divisibility, primes & Fundamental Theorem of Arithmetic; GCD/LCM; Euclidean & Extended Euclidean algorithms; congruences, modular inverses, Fermat’s Little Theorem & toy RSA concepts.',
    learningOutcome:
      'Calculate GCD and modular inverses; solve elementary congruences; explain the mathematical basis and limitations of toy cryptography.',
    labTitle: 'Euclidean GCD, Prime Sieve & Toy Modular Cipher (Educational Only)',
    implemented: true,
  },
  {
    week: 7,
    title: 'Induction, Recursion and Algorithmic Reasoning',
    shortTitle: 'Induction & Loop Invariants',
    phase: 'Relations, Number Theory & Induction',
    coreConcepts:
      'Well-ordering principle; ordinary, strong & structural induction; recursive definitions & termination; loop invariants; partial vs. total correctness; elementary asymptotic counting.',
    learningOutcome:
      'Prove finite-sum identities and recursive properties; distinguish proof of correctness from testing; reason about termination.',
    labTitle: 'Recursive vs. Iterative Summation, Loop Invariant Trace & Mid-Semester Assessment',
    milestone: 'mid-semester',
    implemented: true,
  },
  {
    week: 8,
    title: 'Combinatorics and Counting Principles',
    shortTitle: 'Permutations & Pigeonhole',
    phase: 'Counting, Recurrences & Boolean Logic',
    coreConcepts:
      'Addition & multiplication rules; permutations & combinations (with/without repetition); binomial theorem & Pascal’s identity; pigeonhole principle; multi-set inclusion–exclusion.',
    learningOutcome:
      'Choose appropriate counting methods; justify formulas and solve constrained selection and arrangement problems.',
    labTitle: 'Formula Counting (math.comb/perm) vs. Exhaustive Enumeration',
    implemented: true,
  },
  {
    week: 9,
    title: 'Sequences, Recurrence Relations and Generating Functions',
    shortTitle: 'Recurrences & Gen Functions',
    phase: 'Counting, Recurrences & Boolean Logic',
    coreConcepts:
      'Arithmetic & geometric sequences; first/second-order linear recurrences; characteristic roots; Fibonacci sequence; ordinary generating functions; divide-and-conquer recurrences.',
    learningOutcome:
      'Formulate and solve basic recurrences; interpret generating-function coefficients; connect recurrences with algorithm costs.',
    labTitle: 'Naive vs. Memoised Fibonacci & Closed-Form Recurrence Verification',
    implemented: true,
  },
  {
    week: 10,
    title: 'Boolean Algebra and Digital Logic',
    shortTitle: 'Gates, K-Maps & Adders',
    phase: 'Counting, Recurrences & Boolean Logic',
    coreConcepts:
      'Boolean laws, duality & absorption; SOP/POS, minterms & maxterms; AND/OR/NOT/XOR/NAND/NOR gates; Karnaugh maps; bitwise vs. logical operators; combinational circuits.',
    learningOutcome:
      'Simplify Boolean functions and translate between expressions, truth tables and gate diagrams.',
    labTitle: 'Half-Adder, Full-Adder & Bitwise vs. Logical Operator Lab',
    implemented: true,
  },
  {
    week: 11,
    title: 'Graph Theory',
    shortTitle: 'Graphs, BFS/DFS & Paths',
    phase: 'Graphs, Trees, Probability & Synthesis',
    coreConcepts:
      'Vertices, edges, directed/weighted graphs; Handshaking Lemma; connectivity; adjacency lists/matrices; BFS & DFS; Euler vs. Hamilton paths; bipartite colouring & shortest paths.',
    learningOutcome:
      'Model problems as graphs; reason about connectivity and degrees; distinguish Euler from Hamilton problems and explain traversal and shortest-path methods.',
    labTitle: 'Campus Network Graph: Handshaking Lemma, BFS & Shortest Paths',
    implemented: true,
  },
  {
    week: 12,
    title: 'Trees and Applications',
    shortTitle: 'Trees, Traversals & MST',
    phase: 'Graphs, Trees, Probability & Synthesis',
    coreConcepts:
      'Tree definitions & |E| = |V| − 1 property; rooted/binary trees; preorder, inorder & postorder traversals; expression trees; spanning trees; Kruskal & Prim Minimum Spanning Trees.',
    learningOutcome:
      'Recognise trees, justify the edge-count property, trace traversals and distinguish spanning from minimum spanning trees.',
    labTitle: 'Binary Expression Tree Traversals & Kruskal Minimum Spanning Tree',
    implemented: true,
  },
  {
    week: 13,
    title: 'Discrete Probability and Finite-State Machines',
    shortTitle: 'Bayes, Binomial & DFAs',
    phase: 'Graphs, Trees, Probability & Synthesis',
    coreConcepts:
      'Probability axioms, conditional probability, independence vs. mutual exclusion & Bayes’ theorem; expectation & variance; Bernoulli & binomial distributions; deterministic finite automata (DFA).',
    learningOutcome:
      'Calculate and interpret discrete probabilities; distinguish independence from mutual exclusion; model a simple finite-state system.',
    labTitle: 'Exact Binomial vs. Seeded Simulation & Ends-with-01 DFA Simulator',
    implemented: true,
  },
  {
    week: 14,
    title: 'Integrated Applications, Presentations and Revision',
    shortTitle: 'Project Studio & Final Exam',
    phase: 'Graphs, Trees, Probability & Synthesis',
    coreConcepts:
      'Mathematical modelling of computing problems; integrating logic, relations, counting, graphs & probability; assumptions, correctness, limitations & exam consolidation.',
    learningOutcome:
      'Defend a mathematical model, justify results with reasoning and evidence, and communicate limitations.',
    labTitle: 'Integrated Discrete Modelling Project Studio & Final Mock Exam',
    milestone: 'project',
    implemented: true,
  },
];
