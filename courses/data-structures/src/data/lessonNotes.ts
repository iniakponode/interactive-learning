// Spoken-style Lecturer Lesson Notes for CSC 723 — Data Structures & Algorithms Using Python (Weeks 1–14, 30 cards)

export const CSC723_LESSON_NOTES: Record<number, string[][]> = {
  1: [
    // 0: Data, Information & Classifying Data Structures
    [
      'At the heart of computer science lies a simple reality: raw data—isolated numbers, strings, or sensor readings—only becomes actionable information when it is structured for the questions your program needs to answer.',
      'A data structure is a systematic way of organizing data in memory so that specific operations—lookup, insertion, deletion, or range queries—run efficiently. We classify structures along two axes: linear structures like arrays, linked lists, stacks, and queues where elements follow a sequential order, versus non-linear structures like trees and graphs that model hierarchies and networks.',
      'We also distinguish static structures with fixed memory bounds from dynamic structures that grow and shrink at runtime. Choosing the right structure up front often yields a thousand-fold speedup compared to micro-optimizing a poor choice later.',
    ],
    // 1: Algorithms, Pseudocode & Flowcharts
    [
      'An algorithm is a finite, unambiguous, step-by-step procedure that transforms valid inputs into the required output and is guaranteed to terminate.',
      'Before writing a single line of Python, strong engineers sketch their logic in language-independent pseudocode or flowcharts. Pseudocode strips away syntax noise so you can reason directly about loop invariants, boundary conditions, and edge cases like empty lists or single-element inputs.',
      'Whenever you design an algorithm, ask two questions immediately: Is it correct on every valid input (including edge cases), and how does its work scale as input size n grows?',
    ],
    // 2: Python Refresher: References, Mutability & Aliasing
    [
      'In Python, variables do not hold raw values inside fixed boxes the way C integers do—variables are names bound to object references in memory.',
      'That distinction becomes critical when you compare immutable types (int, str, tuple) against mutable types (list, dict, set). Assigning b = a on a list does NOT copy the list; it creates an alias pointing to the exact same object in memory, so mutating b.append(99) silently mutates a as well.',
      'To avoid subtle aliasing bugs in algorithms and defensive APIs, either work non-destructively (using sorted() instead of .sort()) or explicitly copy via list(a), a.copy(), or copy.deepcopy() for nested structures.',
    ],
  ],
  2: [
    // 0: Abstract Data Types (ADTs): Interface vs. Implementation
    [
      'An Abstract Data Type—or ADT—separates WHAT operations a structure supports from HOW those operations are implemented in memory.',
      'Think of a Stack ADT: its contract promises push, pop, peek, and is_empty with Last-In, First-Out semantics. Whether you implement that stack internally using a Python dynamic array or a singly linked list, caller code depending only on the ADT interface continues to work unchanged.',
      'This separation of interface from implementation is the cornerstone of modular software engineering: it lets you swap a slow O(n) backing structure for an O(log n) or O(1) one without rewriting the rest of the application.',
    ],
    // 1: Python OOP: Classes, Encapsulation & Special Methods
    [
      'In Python, we realize ADTs using classes. Encapsulation protects internal invariants by keeping backing storage private by convention—prefixing attributes with an underscore like self._items—and exposing only validated methods.',
      'Python’s data model ("dunder" or special methods) makes custom ADTs feel native: implementing __len__ enables len(obj), __iter__ enables for-loops, __contains__ enables the in operator, and __repr__ gives clear debugging output.',
      'Clean encapsulation ensures no external caller can accidentally corrupt a linked list’s size counter or break a heap’s ordering property.',
    ],
    // 2: Assertions & Automated Unit Testing (unittest)
    [
      'Printing a few sample outputs by eye is not verification. As soon as you refactor a data structure, manual spot-checks miss regressions in corner cases.',
      'Python’s built-in unittest framework—and defensive assert statements—let you encode formal contracts: normal cases, duplicates, empty structures, single-element boundaries, and expected exceptions via assertRaises.',
      'Writing automated tests alongside your ADT implementation turns debugging from guesswork into an immediate, repeatable feedback loop.',
    ],
  ],
  3: [
    // 0: Operation Counting & Asymptotic Notation (O, Ω, Θ)
    [
      'Timing a program in seconds depends on your CPU speed, background processes, and interpreter version. To compare algorithms mathematically independent of hardware, we count primitive operations as a function of input size n and study asymptotic growth.',
      'Big-O (O) gives an asymptotic upper bound—the growth ceiling you will not exceed for large n. Big-Omega (Ω) gives a lower bound, and Big-Theta (Θ) gives a tight bound when upper and lower growth rates match.',
      'Dropping lower-order terms and constant factors focuses attention on what actually dominates at scale: the difference between O(n log n) and O(n^2) on one million records is the difference between a tenth of a second and several hours.',
    ],
    // 1: Best, Average, Worst Cases & Amortised Analysis
    [
      'Not all inputs of size n trigger the same amount of work. Searching for the first element in a list takes O(1) best-case time, while searching for a missing element takes O(n) worst-case time. In systems engineering, worst-case analysis gives us latency guarantees.',
      'Sometimes an operation is cheap almost every time and occasionally expensive—like Python’s list.append(), which copies the entire array whenever capacity doubles. Amortised analysis averages the cost over a sequence of n operations: because doubling happens at sizes 1, 2, 4, 8, ..., the geometric sum of copies is at most 2n, proving O(1) amortised cost per append.',
    ],
  ],
  4: [
    // 0: Contiguous Arrays & O(1) Random Access
    [
      'Arrays store elements in contiguous memory slots—one right after another. Because every slot has uniform pointer width, the address of element i is computed in a single arithmetic step: base_address + i * slot_size. That is why indexing a[i] is strictly O(1) regardless of whether the array holds ten items or ten million.',
      'That contiguous layout also creates a trade-off: inserting or deleting at the beginning or middle requires shifting all subsequent elements to keep memory contiguous—an O(n) operation. Never use list.pop(0) as a queue in Python when n is large!',
    ],
    // 1: Tuples, Strings, 2D Tables & Shallow vs. Deep Copy
    [
      'Tuples and strings are immutable contiguous sequences, which makes them hashable (usable as dictionary keys) and safe to share without aliasing surprises. Remember that concatenating strings inside a loop with += can degrade to O(n^2) if new strings are repeatedly allocated—prefer "".join(parts) for O(n) linear assembly.',
      'When building 2D tables in Python, watch out for the classic trap [[0] * cols] * rows: it duplicates references to the SAME inner row! Always use a list comprehension [[0] * cols for _ in range(rows)], and use copy.deepcopy() whenever nested mutable structures must be isolated.',
    ],
  ],
  5: [
    // 0: Nodes, References, Head & Tail
    [
      'Whereas arrays demand one contiguous block of memory, a linked list scatters small Node objects anywhere on the heap and chains them together with explicit next references (and prev references in a doubly linked list).',
      'Maintaining a head pointer gives O(1) insertion and deletion at the front—no element shifting required. Maintaining a tail pointer additionally makes appending at the back O(1).',
      'The trade-off is losing O(1) random access: reaching index k requires traversing k pointers from head in O(k) time, and every node carries extra memory overhead for its pointer fields.',
    ],
    // 1: Pointer Updates & Boundary Invariants
    [
      'Most linked-list bugs happen in two places: rewiring pointers in the wrong order (losing the reference to the rest of the list!) and forgetting boundary cases.',
      'Before modifying curr.next during an in-place reversal or insertion, always save nxt = curr.next in a local variable first. Then verify four boundary invariants on paper: empty list (head is None), single-node list (head is tail), operating at head, and operating at tail.',
    ],
  ],
  6: [
    // 0: Stacks: Last-In, First-Out (LIFO)
    [
      'A Stack enforces strict Last-In, First-Out (LIFO) discipline: the most recently pushed item is always the first one popped—just like a stack of plates or the browser Back button.',
      'Using a Python list’s end (append to push, pop() to remove, [-1] to peek) implements every core stack operation in O(1) amortised time. Stacks underpin function call frames in every programming language runtime, undo/redo editors, and depth-first traversal.',
    ],
    // 1: Balanced Brackets & Postfix (RPN) Evaluation
    [
      'Two classic algorithms reveal the real power of stacks. In balanced-bracket validation, every opening delimiter is pushed onto the stack, and every closing delimiter must match the exact top of the stack—catching mismatched or unclosed syntax in a single O(n) pass.',
      'In Postfix (Reverse Polish Notation) evaluation, operands are pushed and each operator pops its top two operands, computes the result, and pushes it back—evaluating arbitrary arithmetic expressions cleanly in O(n) time with zero parentheses or precedence ambiguity.',
    ],
  ],
  7: [
    // 0: Queues (FIFO) & Circular Buffers
    [
      'A Queue enforces First-In, First-Out (FIFO) fairness—the exact discipline needed for print spoolers, network packet buffers, task schedulers, and Breadth-First Search.',
      'Implementing a queue with a plain Python list’s pop(0) shifts every remaining item in O(n) time. A Circular Buffer avoids shifting entirely by wrapping front and rear indices around a fixed-capacity array using modulo arithmetic: (index + 1) % capacity—delivering true O(1) enqueue and dequeue.',
    ],
    // 1: Double-Ended Queues (collections.deque) & Priority Queues
    [
      'In production Python, collections.deque (implemented in C as a doubly linked list of blocks) provides O(1) append, appendleft, pop, and popleft—making it the idiomatic choice for both queues and sliding-window algorithms.',
      'When items must be served by urgency rather than arrival time—such as triage systems or Dijkstra’s algorithm—we upgrade from a FIFO queue to a Priority Queue backed by a binary heap (heapq).',
    ],
  ],
  8: [
    // 0: Base Cases, Recursive Cases & Call Stack Frames
    [
      'Recursion solves a problem by expressing it in terms of smaller instances of the exact same problem. Every sound recursive function needs two pillars: a base case that terminates immediately without recursing, and a recursive case that strictly shrinks the input toward that base case.',
      'Under the hood, each recursive call allocates a new stack frame on the runtime call stack holding local variables and return addresses. Missing a base case or failing to shrink the input exhausts that stack—raising Python’s RecursionError.',
    ],
    // 1: Divide-and-Conquer & Classic Recursive Algorithms
    [
      'Divide-and-Conquer splits a problem into independent subproblems, solves them recursively, and combines the results—powering binary search, merge sort, quicksort, and tree traversals.',
      'Watch out for overlapping subproblems: naive recursive Fibonacci recomputes the same values exponentially in O(2^n) time, whereas memoization or bottom-up iteration collapses it to O(n) linear time.',
    ],
  ],
  9: [
    // 0: Linear (Sequential) Search vs. Binary Search
    [
      'Linear search inspects elements one by one in O(n) time—it works on any unsorted sequence with zero preprocessing. Binary search requires a sorted sequence, and that single invariant transforms performance completely.',
      'By comparing the target against the midpoint and discarding half of the remaining search space on every step, binary search locates an element among one billion sorted records in at most 30 comparisons—O(log n) time.',
    ],
    // 1: Handling Duplicates (First Occurrence) & Python bisect
    [
      'Standard binary search stops as soon as it sees any match, which is arbitrary when duplicates exist. Finding the first (leftmost) occurrence simply records the match and continues narrowing the left half (hi = mid - 1) until the boundary converges.',
      'In real Python code, the standard library’s bisect module (bisect_left and bisect_right) gives you battle-tested, off-by-one-free C implementations of lower-bound and upper-bound binary search.',
    ],
  ],
  10: [
    // 0: Quadratic Sorts: Bubble, Selection & Insertion Sort
    [
      'Elementary comparison sorts—Bubble, Selection, and Insertion Sort—run in O(n^2) worst-case time and sort in-place using O(1) extra space.',
      'Among the three, Insertion Sort stands out in practice: it is stable, adaptive—running in O(n) linear time on nearly sorted data—and has such tiny constant overhead that production hybrid algorithms like Python’s Timsort switch to Insertion Sort for small subarrays.',
    ],
    // 1: Divide-and-Conquer Sorts: Merge Sort, Quicksort & Python Timsort
    [
      'To break the quadratic barrier, Divide-and-Conquer sorts achieve O(n log n) performance. Merge Sort guarantees O(n log n) worst-case time and stability at the cost of O(n) auxiliary merge memory. Quicksort partitions in-place with outstanding cache locality and O(n log n) expected time, though poor pivot choice on sorted input can degrade to O(n^2).',
      'Python’s built-in sorted() and list.sort() use Timsort—a hybrid of Merge Sort and Insertion Sort that detects existing sorted runs in real-world data for O(n) best-case and O(n log n) worst-case stable sorting.',
    ],
  ],
  11: [
    // 0: Hash Functions, Buckets & Collisions
    [
      'A Hash Table achieves O(1) expected lookup, insertion, and deletion by passing each key through a deterministic hash function and mapping it modulo table capacity into a bucket index.',
      'Because the space of possible keys vastly exceeds the number of buckets (the Pigeonhole Principle!), collisions are inevitable. We resolve collisions either by Separate Chaining—storing a short list of entries per bucket—or Open Addressing, probing alternate slots inside the array itself.',
    ],
    // 1: Load Factor Resizing, Worst Case & Python dict/set
    [
      'Hash table speed depends on keeping the load factor α = n / capacity bounded (typically below 0.70–0.75). Once α crosses that threshold, the table doubles its capacity and rehashes all keys—an O(n) event that amortizes to O(1) per insertion.',
      'If an adversary crafts colliding keys or a weak hash function dumps everything into one bucket, lookup degrades to O(n) worst case. Python’s dict and set protect against this with randomized SipHash seeds and compact open-addressing tables.',
    ],
  ],
  12: [
    // 0: Trees, Binary Trees & Binary Search Tree (BST) Ordering
    [
      'Trees model hierarchical relationships—file systems, HTML DOMs, syntax trees, and database indexes. A Binary Search Tree (BST) enforces a crisp ordering invariant at every node: every key in the left subtree is strictly smaller, and every key in the right subtree is strictly larger.',
      'Because of that invariant, an inorder traversal (Left, Node, Right) visits every key in sorted ascending order, and searching or inserting follows a single root-to-leaf path in O(h) time, where h is the tree height.',
    ],
    // 1: BST Deletion (0, 1, 2 Children), Skewed Trees, AVL & Tries
    [
      'BST deletion has three cases: deleting a leaf (0 children) simply detaches it; deleting a 1-child node splices its sole child upward; and deleting a 2-child node replaces its value with its inorder successor (minimum of the right subtree) and deletes that successor node.',
      'If keys are inserted in sorted order, an unbalanced BST degenerates into a skewed linked list of height O(n). Self-balancing trees like AVL and Red-Black trees perform O(1) rotations to keep h = O(log n), while Tries (prefix trees) index strings by character for O(L) autocomplete.',
    ],
  ],
  13: [
    // 0: Binary Heaps, Priority Queues, Heap Sort & heapq
    [
      'A Binary Heap is a complete binary tree stored compactly inside a flat array—no node pointers needed! For any node at index i, its children live at 2i + 1 and 2i + 2, and its parent lives at (i - 1) // 2.',
      'A Min-Heap guarantees the smallest key sits at index 0, giving O(1) peek and O(log n) push/pop via sift-up and sift-down. Python’s heapq module implements a min-heap directly over lists (and max-heaps simply negate keys).',
    ],
    // 1: Graphs: Representations, BFS, DFS & Dijkstra Shortest Path
    [
      'Graphs model arbitrary pairwise relationships—road networks, social graphs, and dependency pipelines. Sparse graphs belong in an Adjacency List (O(V + E) memory), whereas dense graphs can use an Adjacency Matrix (O(V^2) memory, O(1) edge check).',
      'Breadth-First Search (BFS) uses a queue to find shortest unweighted hop counts in O(V + E) time; Depth-First Search (DFS) uses a stack/recursion for cycle detection and topological sorting; and Dijkstra’s algorithm uses a min-heap to compute shortest paths on non-negative weighted graphs in O((V + E) log V) time.',
    ],
  ],
  14: [
    // 0: Choosing the Right Data Structure by Access Pattern
    [
      'There is no single "best" data structure—strong algorithm design is about matching the structure to the dominant operations in your workload.',
      'Need O(1) exact key lookup? Reach for a Hash Table (dict/set). Need ordered iteration or range queries? Reach for a Balanced BST or sorted array + bisect. Need FIFO buffering? Use collections.deque or a Circular Buffer. Need highest-priority dispatch? Use a Binary Heap. Real production systems routinely compose two structures together—like an LRU Cache combining a Hash Map with a Doubly Linked List.',
    ],
    // 1: Integrated Project & Final Examination Defense
    [
      'When defending an integrated DSA project or writing an algorithm exam, never stop at "my code works." Pair your working Python implementation with formal Big-O time and space derivations, edge-case unit tests, and reproducible timeit benchmarks comparing at least two structural alternatives.',
      'Being able to trace pointer updates, stack frames, BST deletions, and Dijkstra relaxations cleanly by hand proves you truly own the mechanics behind the code.',
    ],
  ],
};

export function getLessonNoteParagraphs(week: number, cardIndex: number): string[] {
  const weekNotes = CSC723_LESSON_NOTES[week];
  if (!weekNotes) return [];
  return weekNotes[cardIndex] ?? [];
}
