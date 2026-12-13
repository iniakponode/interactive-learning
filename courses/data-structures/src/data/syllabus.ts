import { WeekMeta } from '../types/course';

export const COURSE_INFO = {
  code: 'CSC 723',
  title: 'Data Structures and Algorithms Using Python',
  institution: 'Open Computer Science Curriculum',
  faculty: 'Computer Science • Data Structures & Algorithms',
  location: 'Universal University Edition',
  level: 'PGD Computer Science (Universal University Edition)',
  credits: 3,
  durationWeeks: 14,
  contactHours: '2 theory + 3 practical hrs/week (70 hrs total)',
  weights: {
    labs: 12,
    midSemester: 6,
    project: 12,
    finalExam: 70,
  },
};

export const SYLLABUS_WEEKS: WeekMeta[] = [
  {
    week: 1,
    shortTitle: 'DSA Foundations & Python',
    title: 'Introduction to Data Structures and Algorithms',
    group: 'Foundations, ADTs & Complexity',
    summary:
      'Learn how raw data becomes organised information, compare primitive vs. composite and linear vs. non-linear structures, refresh core Python, and avoid reference aliasing bugs.',
    learningOutcome:
      'Classify structures, trace simple algorithms and write small Python functions using loops and collections.',
    pythonLabGoal:
      'Build a student-score analyser using lists and functions; test empty input, invalid scores and repeated values.',
    references: [
      { label: 'Python Docs — Data Structures Tutorial', url: 'https://docs.python.org/3/tutorial/datastructures.html' },
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 1 (Python Primer)' },
      { label: 'Miller & Ranum — Problem Solving with Algorithms & Data Structures (Runestone)', url: 'https://runestone.academy/ns/books/published/pythonds3/index.html' },
    ],
    implemented: true,
  },
  {
    week: 2,
    shortTitle: 'ADTs, OOP & unittest',
    title: 'Abstract Data Types and Object-Oriented Programming',
    group: 'Foundations, ADTs & Complexity',
    summary:
      'Separate WHAT a data structure does (its Abstract Data Type interface and invariants) from HOW it is built inside a Python class—using encapsulation, dunder methods, and automated unittest verification.',
    learningOutcome:
      'Specify an ADT, distinguish behaviour from representation and implement a class with meaningful tests.',
    pythonLabGoal:
      'Implement a small Bag ADT with add, remove, count and size operations; use unittest to verify normal and boundary cases.',
    references: [
      { label: 'Python Docs — Classes & Special Methods', url: 'https://docs.python.org/3/tutorial/classes.html' },
      { label: 'Python Docs — unittest Framework', url: 'https://docs.python.org/3/library/unittest.html' },
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 2 (OOP)' },
    ],
    implemented: true,
  },
  {
    week: 3,
    shortTitle: 'Algorithm Analysis & Big-O',
    title: 'Algorithm Analysis and Computational Complexity',
    group: 'Foundations, ADTs & Complexity',
    summary:
      'Measure how fast algorithms grow as input size n increases using operation counting, asymptotic O, Ω, and Θ bounds, amortised list.append cost, and empirical timing with timeit.',
    learningOutcome:
      'Derive simple growth rates, distinguish worst-case from amortised bounds and compare memory costs.',
    pythonLabGoal:
      'Count operations in three functions, time them on increasing input sizes and compare observations with theoretical predictions.',
    references: [
      { label: 'Cormen, Leiserson, Rivest & Stein (CLRS, 4th ed., 2022) — Ch. 3 (Growth of Functions)' },
      { label: 'Python Docs — timeit Module', url: 'https://docs.python.org/3/library/timeit.html' },
      { label: 'Python Wiki — TimeComplexity of Built-ins', url: 'https://wiki.python.org/moin/TimeComplexity' },
    ],
    implemented: true,
  },
  {
    week: 4,
    shortTitle: 'Arrays, Lists, Tuples & Strings',
    title: 'Arrays, Lists, Tuples and Strings',
    group: 'Foundations, ADTs & Complexity',
    summary:
      'See how contiguous memory enables O(1) indexing, how Python lists dynamically resize arrays of object references, and when to use immutable tuples, strings, array.array, and deep copying.',
    learningOutcome:
      'Explain array access and update costs, avoid aliasing errors and select appropriate sequence types.',
    pythonLabGoal:
      'Implement a fixed-capacity array-like ADT using preallocated storage; compare insertion costs with Python list; build a 2D score table.',
    references: [
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 5 (Array-Based Sequences)' },
      { label: 'Python Docs — array & copy Modules', url: 'https://docs.python.org/3/library/copy.html' },
    ],
    implemented: true,
  },
  {
    week: 5,
    shortTitle: 'Linked Lists',
    title: 'Linked Lists (Singly, Doubly & Circular)',
    group: 'Linear Structures & Recursion',
    summary:
      'Connect individual Node objects via references to achieve O(1) head insertions without shifting elements—mastering singly, doubly, and circular linked lists and tricky empty/singleton pointer updates.',
    learningOutcome:
      'Trace reference changes and implement linked-list operations while preserving structural invariants.',
    pythonLabGoal:
      'Implement singly and doubly linked lists; add tests for head/tail deletion and empty lists; demonstrate bounded circular traversal.',
    references: [
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 7 (Linked Lists)' },
      { label: 'CLRS (4th ed., 2022) — Section 10.2 (Linked Lists)' },
    ],
    implemented: true,
  },
  {
    week: 6,
    shortTitle: 'Stacks (LIFO)',
    title: 'Stacks and Expression Processing',
    group: 'Linear Structures & Recursion',
    summary:
      'Master Last-In, First-Out (LIFO) stacks—used everywhere from Python function call stacks and Undo buttons to balanced-bracket checking and postfix (RPN) expression evaluation.',
    learningOutcome:
      'Implement stack operations, trace expression processing and justify LIFO choices.',
    pythonLabGoal:
      'Implement a Stack class, a balanced-bracket checker and a postfix evaluator; reject malformed expressions.',
    references: [
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 6.1 (Stacks)' },
      { label: 'Miller & Ranum — Stacks & Postfix Evaluation', url: 'https://runestone.academy/ns/books/published/pythonds3/BasicDS/toctree.html' },
    ],
    implemented: true,
  },
  {
    week: 7,
    shortTitle: 'Queues & Deques (FIFO)',
    title: 'Queues, Circular Buffers and Deques',
    group: 'Linear Structures & Recursion',
    summary:
      'Organise fair First-In, First-Out (FIFO) waiting lines using O(1) circular buffers and collections.deque—avoiding the hidden O(n) trap of list.pop(0)—plus an introduction to priority queues.',
    learningOutcome:
      'Implement FIFO and circular queues, distinguish deque operations and explain efficiency trade-offs.',
    pythonLabGoal:
      'Simulate a campus registration service queue; implement a circular buffer and compare list.pop(0) with deque.popleft().',
    references: [
      { label: 'Python Docs — collections.deque', url: 'https://docs.python.org/3/library/collections.html#collections.deque' },
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 6.2–6.3 (Queues & Deques)' },
    ],
    implemented: true,
  },
  {
    week: 8,
    shortTitle: 'Recursion & Mid-Semester',
    title: 'Recursion and Recursive Algorithms',
    group: 'Linear Structures & Recursion',
    summary:
      'Solve big problems by breaking them into smaller self-similar subproblems with clear base cases—tracing call frames for factorial, Euclidean GCD, and recursive binary search, plus your Week 8 Mid-Semester Assessment (10%).',
    learningOutcome:
      'Trace recursion, identify termination conditions and compare recursive and iterative resource use.',
    pythonLabGoal:
      'Implement factorial, Euclidean GCD and recursive binary search; compare iterative variants and test base cases.',
    references: [
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 4 (Recursion)' },
      { label: 'CLRS (4th ed., 2022) — Ch. 4 (Divide-and-Conquer & Recurrences)' },
    ],
    implemented: true,
  },
  {
    week: 9,
    shortTitle: 'Searching Algorithms',
    title: 'Linear Search, Binary Search & bisect',
    group: 'Searching, Sorting & Hashing',
    summary:
      'Compare O(n) sequential scanning against O(log n) binary search on sorted data, handle duplicate keys accurately with first/last-occurrence binary search, and leverage Python’s bisect module.',
    learningOutcome:
      'Implement and trace linear and binary search, explain preconditions and handle duplicates correctly.',
    pythonLabGoal:
      'Search synthetic matriculation records using both algorithms; implement first-occurrence binary search and compare operation counts.',
    references: [
      { label: 'Python Docs — bisect Module', url: 'https://docs.python.org/3/library/bisect.html' },
      { label: 'Miller & Ranum — Searching Algorithms', url: 'https://runestone.academy/ns/books/published/pythonds3/SortSearch/toctree.html' },
    ],
    implemented: true,
  },
  {
    week: 10,
    shortTitle: 'Sorting Algorithms',
    title: 'Comparison Sorting, Stability & Timsort',
    group: 'Searching, Sorting & Hashing',
    summary:
      'Visualise and code Bubble, Selection, Insertion, Merge Sort, and Quicksort in Python—evaluating stability, in-place space, best/worst-case behaviour, and Python’s built-in Timsort (sorted / list.sort).',
    learningOutcome:
      'Implement comparison sorts, compare stability and complexity, and choose a suitable algorithm for a workload.',
    pythonLabGoal:
      'Implement five core sorts; test empty, sorted, reverse and duplicate-heavy inputs; compare with Python sorted().',
    references: [
      { label: 'Python Docs — Sorting HOWTO', url: 'https://docs.python.org/3/howto/sorting.html' },
      { label: 'CLRS (4th ed., 2022) — Ch. 2, 6, 7 (Insertion, Merge, Heap, Quicksort)' },
    ],
    implemented: true,
  },
  {
    week: 11,
    shortTitle: 'Hash Tables, Dicts & Sets',
    title: 'Hash Tables, Collisions, Dictionaries and Sets',
    group: 'Searching, Sorting & Hashing',
    summary:
      'Unlock expected O(1) lookups by mapping keys into bucket indices via hash functions, handling collisions with Separate Chaining or Open Addressing, managing load factor resizing, and mastering Python dict and set.',
    learningOutcome:
      'Explain collision handling, implement a hash table and use dictionaries and sets appropriately.',
    pythonLabGoal:
      'Build a separate-chaining hash table with insert, lookup and delete; force collisions in tests; build a word-frequency & duplicate detector.',
    references: [
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 10 (Maps & Hash Tables)' },
      { label: 'CLRS (4th ed., 2022) — Ch. 11 (Hash Tables)' },
    ],
    implemented: true,
  },
  {
    week: 12,
    shortTitle: 'Trees & Binary Search Trees',
    title: 'Trees, Binary Search Trees, AVL & Tries',
    group: 'Trees, Heaps, Graphs & Synthesis',
    summary:
      'Organise hierarchical data into rooted trees and Binary Search Trees (BSTs)—tracing Preorder, Inorder, Postorder, and Level-order traversals, implementing 0/1/2-child BST deletion, and seeing why AVL balancing prevents O(n) skew.',
    learningOutcome:
      'Trace tree traversals and implement BST operations; explain how height affects complexity.',
    pythonLabGoal:
      'Implement a BST for synthetic student records, including deletion of nodes with 0, 1 or 2 children; compare balanced vs. skewed insertion orders.',
    references: [
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Ch. 8 & 11 (Trees & Search Trees)' },
      { label: 'CLRS (4th ed., 2022) — Ch. 12 (Binary Search Trees)' },
    ],
    implemented: true,
  },
  {
    week: 13,
    shortTitle: 'Heaps, Priority Queues & Graphs',
    title: 'Binary Heaps, BFS, DFS and Dijkstra Shortest Path',
    group: 'Trees, Heaps, Graphs & Synthesis',
    summary:
      'Build array-backed Min-Heaps (and Heap Sort / heapq) for O(log n) priority scheduling, then model campus networks as Graphs—tracing BFS, DFS, connectivity, and Dijkstra’s shortest-path algorithm.',
    learningOutcome:
      'Implement a binary heap, represent a graph, trace BFS/DFS and explain priority-based shortest-path selection.',
    pythonLabGoal:
      'Build a min-heap priority scheduler; model a fictional campus network; implement BFS, DFS, and guided Dijkstra using heapq.',
    references: [
      { label: 'Python Docs — heapq Module', url: 'https://docs.python.org/3/library/heapq.html' },
      { label: 'CLRS (4th ed., 2022) — Ch. 6 (Heapsort), Ch. 20 (BFS/DFS), Ch. 22 (Dijkstra)' },
    ],
    implemented: true,
  },
  {
    week: 14,
    shortTitle: 'Integration, Project & Revision',
    title: 'Integration, Applications, Project & Exam Revision',
    group: 'Trees, Heaps, Graphs & Synthesis',
    summary:
      'Combine dictionaries, queues, trees, and graphs for real systems, explore optional Disjoint Sets and B-Trees, complete your Integrated Project Studio (10%), and master the 70% Final Examination prep.',
    learningOutcome:
      'Defend design choices, demonstrate working implementations and interpret test and benchmark results.',
    pythonLabGoal:
      'Present the integrated project, demonstrate edge-case tests, compare two alternative structures, and complete final complexity & trace revision.',
    references: [
      { label: 'Goodrich, Tamassia & Goldwasser (2013) — Data Structures & Algorithms in Python' },
      { label: 'CLRS (4th ed., 2022) — Introduction to Algorithms (MIT Press)' },
    ],
    implemented: true,
  },
];

export const PROJECT_RUBRIC_CRITERIA = [
  { id: 'correctness', weight: 35, title: 'Correctness & Working Implementations (35%)', description: 'Implements at least 3 relevant data structures (including at least 1 manual Python ADT) accurately on synthetic data.' },
  { id: 'design', weight: 25, title: 'ADT Design & Structural Comparison (25%)', description: 'Clean class interfaces, preserved invariants, pseudocode, and justified comparison against an alternative data structure.' },
  { id: 'testing', weight: 20, title: 'Automated Edge-Case Testing (20%)', description: 'Comprehensive unittest suite covering empty, singleton, duplicate, invalid, and boundary inputs.' },
  { id: 'analysis', weight: 15, title: 'Complexity & Reproducible Benchmark Analysis (15%)', description: 'Asymptotic Big-O time/space derivation paired with reproducible timeit measurements and honest limitations.' },
  { id: 'presentation', weight: 5, title: 'Technical Report, README & Defense (5%)', description: 'Clear source code documentation, setup instructions, and ability to trace operations live.' },
];
