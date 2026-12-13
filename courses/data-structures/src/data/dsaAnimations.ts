export interface DsaAnimStep {
  label: string;
  nodes: string[];
  active: number;
  detail: string;
  complexity?: string;
}

export interface DsaAnimationSpec {
  id: string;
  shortLabel: string;
  title: string;
  steps: DsaAnimStep[];
}

export const DSA_WEEK_ANIMATIONS: Record<number, DsaAnimationSpec[]> = {
  1: [
    {
      id: 'w1-ref-mutability',
      shortLabel: 'References & Aliasing',
      title: 'Python Object References, Aliasing & Defensive Copy',
      steps: [
        { label: '1. Bind a = [10, 20]', nodes: ['a ──►', 'Heap [10, 20]', 'id = 0x104', '1 Reference'], active: 0, detail: 'Python variables are references pointing to objects allocated on the heap.' },
        { label: '2. Alias b = a', nodes: ['a & b ──►', 'Same [10, 20]', 'id(a)==id(b)', 'Aliased!'], active: 1, detail: 'Assignment copies the pointer, NOT the list — both names share the exact same heap object.' },
        { label: '3. Mutate b.append(30)', nodes: ['b.append(30)', '[10, 20, 30]', 'a Also Sees 30!', 'Side Effect'], active: 2, detail: 'In-place mutation through b immediately changes what a reads.' },
        { label: '4. Safe Copy c = a.copy()', nodes: ['a → [10,20,30]', 'c → New Heap', 'id(a) != id(c)', 'Isolated ✓'], active: 3, detail: 'Shallow copy allocates a new outer list; nested lists still require copy.deepcopy().', complexity: 'O(n) copy time & space' },
      ],
    },
  ],
  2: [
    {
      id: 'w2-adt-encap',
      shortLabel: 'ADT Encapsulation',
      title: 'ADT Contract: Swapping Implementation Without Breaking Callers',
      steps: [
        { label: '1. Public Interface', nodes: ['add(x)', 'remove(x)', 'count(x)', '__len__()'], active: 0, detail: 'Clients depend ONLY on the ADT operations and invariants, never private fields.' },
        { label: '2. List Backend', nodes: ['_items = [a,b,a]', 'add: O(1)', 'count: O(n)', 'Works ✓'], active: 1, detail: 'A list-backed Bag stores duplicates directly; count() scans linearly in O(n).' },
        { label: '3. Swap to Dict Backend', nodes: ['_counts={a:2,b:1}', 'add: O(1)', 'count: O(1) ✓', 'Same API!'], active: 2, detail: 'Replacing the internal representation with a frequency dict speeds up count() to O(1).' },
        { label: '4. Unit Tests Still Pass', nodes: ['unittest Suite', '0 Caller Edits', 'All Asserts ✓', 'Encapsulated!'], active: 3, detail: 'Because callers respected the ADT boundary, every unit test passes unchanged.', complexity: 'O(n) → O(1) lookup upgrade' },
      ],
    },
  ],
  3: [
    {
      id: 'w3-amortised',
      shortLabel: 'Amortised Array Doubling',
      title: 'Dynamic Array Growth & Amortised O(1) Append',
      steps: [
        { label: '1. Capacity = 2 (Full)', nodes: ['[10, 20]', 'len=2, cap=2', 'append(30)', 'Overflow!'], active: 0, detail: 'Appending when len == cap triggers a resize because contiguous memory is full.' },
        { label: '2. Allocate 2× Buffer', nodes: ['New cap = 4', 'Copy 10, 20', 'Write 30', 'Cost = O(n)'], active: 1, detail: 'Allocate a doubled array of size 4, copy existing elements, and insert 30.' },
        { label: '3. Next Append Free', nodes: ['[10,20,30,40]', 'Slot Free!', 'Direct Write', 'Cost = O(1)'], active: 2, detail: 'The next append drops straight into the reserved empty slot in O(1).' },
        { label: '4. Amortised Total', nodes: ['n Appends', 'Total Copies < 2n', 'Avg Cost / Op', 'Amortised O(1) ✓'], active: 3, detail: 'Geometric doubling ensures total copy work across n appends stays under 2n.', complexity: 'Worst O(n), Amortised O(1)' },
      ],
    },
  ],
  4: [
    {
      id: 'w4-2d-deepcopy',
      shortLabel: '2D Matrix & Deep Copy',
      title: '2D Table Trap (`[[0]*3]*3`) vs. Safe Comprehension & Deep Copy',
      steps: [
        { label: '1. The Row-Alias Trap', nodes: ['row = [0,0,0]', 'grid = [row]*3', '3 Pointers → 1 Row', 'Hidden Bug!'], active: 0, detail: 'Multiplying a list of lists repeats the SAME inner row reference 3 times.' },
        { label: '2. Mutate grid[0][0] = 9', nodes: ['Row 0: [9,0,0]', 'Row 1: [9,0,0]!', 'Row 2: [9,0,0]!', 'Corrupted!'], active: 1, detail: 'Changing one cell unexpectedly mutates every row because all rows alias one object.' },
        { label: '3. Safe Comprehension', nodes: ['[[0]*3 for _ in 3]', '3 Distinct Lists', 'grid[0][0] = 9', 'Only Row 0 ✓'], active: 2, detail: 'A list comprehension constructs a fresh inner list for every row.' },
        { label: '4. Nested Deep Copy', nodes: ['copy.deepcopy(g)', 'Clones Outer+Inner', '100% Independent', 'Safe ✓'], active: 3, detail: 'Use copy.deepcopy() whenever cloning nested mutable structures.', complexity: 'O(R × C) time & space' },
      ],
    },
  ],
  5: [
    {
      id: 'w5-ll-rewire',
      shortLabel: 'Pointer Rewiring (Insert/Delete)',
      title: 'Singly Linked List O(1) Insertion & Deletion Pointer Order',
      steps: [
        { label: '1. Before Insert', nodes: ['Head → [10]', 'prev → [20]', 'next → [40]', 'Insert [30]'], active: 0, detail: 'Goal: insert new node [30] right after prev [20] without losing [40].' },
        { label: '2. Link New → Next FIRST', nodes: ['[30].next = [40]', 'Prev Still Safe', 'No Lost Tail!', 'Step 1 Done'], active: 1, detail: 'CRITICAL: Point [30].next to prev.next ([40]) FIRST so the rest of the list stays reachable.' },
        { label: '3. Link Prev → New', nodes: ['[20].next = [30]', '[10]→[20]→[30]→[40]', 'Zero Shifts!', 'O(1) Insert ✓'], active: 2, detail: 'Now redirect prev.next to [30] — zero elements shifted in memory.' },
        { label: '4. Delete by Bypass', nodes: ['[20].next = [40]', '[30] Unlinked', 'GC Reclaims [30]', 'O(1) Delete ✓'], active: 3, detail: 'Deleting a node simply bypasses it; Python garbage-collects unreachable nodes.', complexity: 'O(1) given prev, O(n) to search' },
      ],
    },
  ],
  6: [
    {
      id: 'w6-rpn-stack',
      shortLabel: 'Postfix (RPN) Stack Evaluator',
      title: 'Evaluating Postfix Expression `3 4 + 2 *` with a LIFO Stack',
      steps: [
        { label: '1. Push Operands 3, 4', nodes: ['Read 3 → Push', 'Read 4 → Push', 'Stack: [3, 4]', 'Top = 4'], active: 0, detail: 'Numbers push straight onto the LIFO stack in O(1).' },
        { label: '2. Operator + Pops 2', nodes: ['Read "+"', 'Pop 4 & 3', 'Compute 3+4=7', 'Stack: [7]'], active: 1, detail: 'Binary operator pops the top two operands (right operand first!) and pushes the result.' },
        { label: '3. Push 2 & Apply *', nodes: ['Push 2 → [7, 2]', 'Read "*"', 'Pop 2 & 7', 'Push 7*2=14'], active: 2, detail: 'Notice zero parentheses are needed — operator order is unambiguous.' },
        { label: '4. Final Result = 14', nodes: ['End of Tokens', 'len(stack)==1', 'Pop Answer: 14', 'O(n) Single Pass ✓'], active: 3, detail: 'A valid postfix expression leaves exactly one final value on the stack.', complexity: 'O(n) time, O(n) stack space' },
      ],
    },
    {
      id: 'w6-brackets',
      shortLabel: 'Balanced Brackets',
      title: 'Matching Nested Delimiters `({[]})` with a Stack',
      steps: [
        { label: '1. Push Openers', nodes: ['Read "("', 'Read "{"', 'Read "["', 'Stack: ( { ['], active: 0, detail: 'Every opening bracket pushes onto the stack to remember what must close next.' },
        { label: '2. Match "]"', nodes: ['Read "]"', 'Top is "[" ✓', 'Pop "["', 'Stack: ( {'], active: 1, detail: 'Closing bracket must match the MOST RECENT unclosed opener (LIFO).' },
        { label: '3. Match "}" & ")"', nodes: ['Pop "{" ✓', 'Pop "(" ✓', 'Stack Empty', 'All Paired'], active: 2, detail: 'Each matching closer pops its partner in O(1).' },
        { label: '4. Empty Stack = Valid', nodes: ['Input Done', 'Stack == []', 'Balanced = True', 'O(n) Verified ✓'], active: 3, detail: 'If any mismatch occurs or the stack is non-empty at the end, delimiters are unbalanced.', complexity: 'O(n) time, O(n) space' },
      ],
    },
  ],
  7: [
    {
      id: 'w7-deque',
      shortLabel: 'Double-Ended Queue (deque)',
      title: 'O(1) Operations at Both Ends with `collections.deque`',
      steps: [
        { label: '1. Initial Deque', nodes: ['Front', '[B, C]', 'Back', 'Doubly-Linked Blocks'], active: 0, detail: 'Python collections.deque uses linked blocks so both ends grow/shrink in O(1).' },
        { label: '2. appendleft("A")', nodes: ['+ "A" at Front', '[A, B, C]', 'Zero Shifts!', 'O(1) Front ✓'], active: 1, detail: 'Unlike list.insert(0, x) which is O(n), deque.appendleft() is strictly O(1).' },
        { label: '3. append("D") & pop()', nodes: ['+ "D" at Back', '[A, B, C, D]', 'pop() → "D"', 'O(1) Back ✓'], active: 2, detail: 'Supports both FIFO Queue and LIFO Stack operations seamlessly.' },
        { label: '4. popleft() → "A"', nodes: ['Remove Front', '[B, C]', 'Sliding Window', 'O(1) Both Ends ✓'], active: 3, detail: 'Ideal for BFS queues, sliding-window maximums, and palindrome checks.', complexity: 'O(1) append/pop at both ends' },
      ],
    },
    {
      id: 'w7-pq',
      shortLabel: 'Priority Queue',
      title: 'Priority Queue: Highest-Priority Item Exits First',
      steps: [
        { label: '1. Enqueue Tasks', nodes: ['(3, "Email")', '(1, "ER Triage")', '(2, "Print")', 'Min-Heap Order'], active: 0, detail: 'Items arrive with priority keys; lower key = higher urgency in a min-heap.' },
        { label: '2. Peek Minimum', nodes: ['Root = (1, ER)', 'O(1) Peek', 'Not FIFO!', 'Urgent First'], active: 1, detail: 'Regardless of arrival order, priority 1 sits at the root.' },
        { label: '3. Dequeue Highest', nodes: ['Pop (1, ER) ✓', 'Sift-Down Heap', 'New Root: (2)', 'O(log n)'], active: 2, detail: 'Removing the root restores the heap invariant in O(log n).' },
        { label: '4. Process Remaining', nodes: ['Pop (2, Print)', 'Pop (3, Email)', 'All Served', 'OS & Dijkstra ✓'], active: 3, detail: 'Powers OS task schedulers, hospital triage, and Dijkstra’s shortest path.', complexity: 'O(log n) push/pop, O(1) peek' },
      ],
    },
  ],
  8: [
    {
      id: 'w8-dnc-tree',
      shortLabel: 'Divide & Conquer Tree',
      title: 'Divide-and-Conquer Recursion Tree (Split → Solve → Combine)',
      steps: [
        { label: '1. Divide Problem', nodes: ['[8, 3, 5, 1]', 'Split Mid', '[8, 3] | [5, 1]', 'Depth = 1'], active: 0, detail: 'Break a problem of size n into two independent subproblems of size n/2.' },
        { label: '2. Hit Base Cases', nodes: ['[8]', '[3]', '[5]', '[1] (len=1 ✓)'], active: 1, detail: 'Size-1 arrays are trivially sorted — recursion stops at depth log₂(n).' },
        { label: '3. Combine Level 1', nodes: ['Merge [8],[3]', '→ [3, 8]', 'Merge [5],[1]', '→ [1, 5]'], active: 2, detail: 'Linear-time merge combines sorted halves upward.' },
        { label: '4. Final Sorted Merge', nodes: ['Merge [3,8]+[1,5]', '→ [1, 3, 5, 8]', 'log₂(n) Levels', 'O(n log n) ✓'], active: 3, detail: 'Each of the log₂(n) levels does O(n) work, totaling Θ(n log n).', complexity: 'T(n) = 2T(n/2) + O(n) = Θ(n log n)' },
      ],
    },
  ],
  9: [
    {
      id: 'w9-linear-vs-bin',
      shortLabel: 'Linear vs. Binary Search',
      title: 'Linear Search O(n) vs. Binary Search O(log n) & First Occurrence',
      steps: [
        { label: '1. Linear Scan O(n)', nodes: ['Check idx 0', 'Check idx 1', '...Check idx k', 'Works Unsorted'], active: 0, detail: 'Linear search inspects elements one by one; works on any list but takes up to n steps.' },
        { label: '2. Binary Halving', nodes: ['Sorted Array', 'lo=0, hi=n-1', 'mid=(lo+hi)//2', 'Cut Half Each Step'], active: 1, detail: 'On sorted data, comparing target with a[mid] discards 50% of the search space immediately.' },
        { label: '3. Duplicate First-Match', nodes: ['[2, 5, 5, 5, 9]', 'Found 5 at mid', 'Keep Going Left!', 'hi = mid - 1'], active: 2, detail: 'To find the FIRST occurrence of duplicates, record ans=mid and keep searching left (bisect_left).' },
        { label: '4. Exponential Speedup', nodes: ['n = 1,000,000', 'Linear: 1,000,000', 'Binary: ≤ 20 Steps', 'O(log n) ✓'], active: 3, detail: 'Halving reaches 1 element in at most ⌈log₂(n)⌉ comparisons.', complexity: 'Linear O(n) vs. Binary O(log n)' },
      ],
    },
  ],
  10: [
    {
      id: 'w10-bubble-sel',
      shortLabel: 'Bubble & Selection Sort',
      title: 'Quadratic Sorts: Bubble Sort Swaps vs. Selection Sort Min-Pass',
      steps: [
        { label: '1. Unsorted Array', nodes: ['[5, 2, 4, 1]', 'Compare Adjacent', 'or Find Min', 'O(n²)'], active: 0, detail: 'Quadratic sorts build a sorted prefix or suffix one element per outer pass.' },
        { label: '2. Bubble Largest Right', nodes: ['Swap (5,2)', 'Swap (5,4)', 'Swap (5,1)', '[2, 4, 1 | 5] ✓'], active: 1, detail: 'Bubble Sort swaps adjacent inversions so the largest item "bubbles" to the right end.' },
        { label: '3. Selection Min-Swap', nodes: ['Scan Min = 1', 'Swap idx 0 ↔ 3', '[1 | 2, 4, 5]', 'Only n-1 Swaps!'], active: 2, detail: 'Selection Sort scans for the minimum and performs at most 1 swap per pass (unstable).' },
        { label: '4. Early-Exit Bubble', nodes: ['0 Swaps in Pass?', 'Already Sorted!', 'Best Case O(n)', 'Worst O(n²) ✓'], active: 3, detail: 'Adding a swapped flag lets Bubble Sort exit in O(n) on already-sorted inputs.', complexity: 'O(n²) worst/avg, O(1) extra space' },
      ],
    },
    {
      id: 'w10-merge-quick',
      shortLabel: 'Merge Sort, Quicksort & Timsort',
      title: 'Divide-and-Conquer Sorts: Merge Sort vs. Quicksort & Python Timsort',
      steps: [
        { label: '1. Merge Sort Split', nodes: ['Split Halves', 'Sort Left/Right', 'Two-Pointer Merge', 'Guaranteed O(n log n)'], active: 0, detail: 'Merge Sort is stable and always O(n log n), using O(n) auxiliary merge space.' },
        { label: '2. Quicksort Partition', nodes: ['Pick Pivot p', 'Left ≤ p', 'Right > p', 'In-Place Swap'], active: 1, detail: 'Quicksort partitions elements around a pivot in-place; good pivots give O(n log n) average.' },
        { label: '3. Quicksort Worst Case', nodes: ['Sorted + Bad Pivot', 'Unbalanced 1:(n-1)', 'O(n²) Risk!', 'Use Random Pivot'], active: 2, detail: 'Always picking the first/last element on sorted input degrades Quicksort to O(n²).' },
        { label: '4. Python Timsort', nodes: ['Detect Natural Runs', 'Insertion Sort Runs', 'Merge Runs', 'Stable O(n log n) ✓'], active: 3, detail: 'Python’s built-in sorted() uses Timsort: O(n) on nearly sorted data and stable O(n log n) worst case.', complexity: 'Merge/Timsort: Stable O(n log n)' },
      ],
    },
  ],
  11: [
    {
      id: 'w11-open-addr',
      shortLabel: 'Open Addressing & Rehashing',
      title: 'Linear Probing, Tombstones & Load-Factor Rehashing (α > 0.75)',
      steps: [
        { label: '1. Collision at Bucket 2', nodes: ['h("k1") = 2', 'h("k2") = 2!', 'Slot 2 Occupied', 'Probe Next'], active: 0, detail: 'In Open Addressing, colliding keys probe forward: (idx + 1) % cap until an empty slot.' },
        { label: '2. Linear Probe Place', nodes: ['Slot 2: "k1"', 'Slot 3: "k2" ✓', 'Primary Clustering', 'Lookup Probes 2→3'], active: 1, detail: 'Lookup follows the exact same probe sequence until finding the key or an empty slot.' },
        { label: '3. Tombstone Deletion', nodes: ['Delete "k1"', 'Slot 2 = TOMBSTONE', 'Keep Probe Chain!', '"k2" Still Found ✓'], active: 2, detail: 'Leaving a Tombstone prevents lookup("k2") from stopping prematurely at slot 2.' },
        { label: '4. Rehash at α > 0.75', nodes: ['α = n / m > 0.75', 'Double Cap 2m', 'Re-hash All Keys', 'Restores O(1) ✓'], active: 3, detail: 'Resizing doubles capacity and re-inserts live keys (clearing tombstones) to keep expected O(1).', complexity: 'Expected O(1), Worst O(n)' },
      ],
    },
  ],
  12: [
    {
      id: 'w12-bst-delete',
      shortLabel: 'BST Deletion (0/1/2 Children)',
      title: 'Binary Search Tree Deletion: Leaf, 1-Child & 2-Child Successor',
      steps: [
        { label: '1. Case 0: Leaf Node', nodes: ['Delete Leaf 20', '0 Children', 'Set Parent → None', 'BST Valid ✓'], active: 0, detail: 'Deleting a leaf node simply clears its parent pointer.' },
        { label: '2. Case 1: One Child', nodes: ['Delete 30 → 35', '1 Child (35)', 'Bypass 30 to 35', 'BST Valid ✓'], active: 1, detail: 'When a node has one child, promote that child directly into its parent slot.' },
        { label: '3. Case 2: Two Children', nodes: ['Delete Root 50', 'Find Min in Right', 'Inorder Succ = 60', 'Copy 60 → Root'], active: 2, detail: 'Replace the 2-child node’s value with its inorder successor (leftmost node of right subtree).' },
        { label: '4. Remove Duplicate Succ', nodes: ['Delete Old 60', 'Has ≤ 1 Child!', 'BST Order Kept', 'O(h) Time ✓'], active: 3, detail: 'The inorder successor has no left child, reducing deletion cleanly to Case 0 or Case 1.', complexity: 'O(h): O(log n) balanced, O(n) skewed' },
      ],
    },
    {
      id: 'w12-avl-trie',
      shortLabel: 'AVL Rotation & Trie Prefix',
      title: 'Self-Balancing AVL Left Rotation & Trie Prefix Lookup',
      steps: [
        { label: '1. Right-Skewed Imbalance', nodes: ['10 → 20 → 30', 'Balance = -2!', 'Height Degrades', 'Needs Rotation'], active: 0, detail: 'Inserting sorted keys into a plain BST creates an O(n) chain; AVL detects |bf| > 1.' },
        { label: '2. AVL Left Rotation', nodes: ['Promote 20 Root', 'Left = 10', 'Right = 30', 'Balance = 0 ✓'], active: 1, detail: 'A single O(1) pointer rotation restores O(log n) height while preserving BST ordering.' },
        { label: '3. Trie Character Path', nodes: ['Root → "c"', '→ "a"', '→ "t" (END ✓)', '→ "r" (END ✓)'], active: 2, detail: 'A Trie shares common prefixes along character edges for autocomplete & dictionaries.' },
        { label: '4. O(L) Prefix Query', nodes: ['Prefix "ca"', 'Walk 2 Edges', 'Suggest: cat, car', 'Independent of N ✓'], active: 3, detail: 'Trie lookup takes O(L) where L is word length — completely independent of total words N!', complexity: 'AVL: O(log n) | Trie: O(L)' },
      ],
    },
  ],
  13: [
    {
      id: 'w13-min-heap',
      shortLabel: 'Binary Min-Heap (Sift-Up / Down)',
      title: 'Binary Min-Heap (heapq): Array Layout, Sift-Up & Sift-Down',
      steps: [
        { label: '1. Complete Tree Array', nodes: ['idx 0: 5 (Min)', 'L=2i+1, R=2i+2', 'Parent=(i-1)//2', 'Zero Pointers!'], active: 0, detail: 'A Binary Heap packs a complete binary tree into a compact array using index arithmetic.' },
        { label: '2. heappush(3) Sift-Up', nodes: ['Append 3 at End', '3 < Parent(8)', 'Swap Up → Root', 'Heap Restored ✓'], active: 1, detail: 'New elements append at the end and bubble upward until parent ≤ child.' },
        { label: '3. heappop() Sift-Down', nodes: ['Remove Root 3', 'Move Last to 0', 'Swap Smaller Child', 'O(log n) ✓'], active: 2, detail: 'Replacing the root with the last element and sifting down preserves completeness and heap order.' },
        { label: '4. Heap Sort O(n log n)', nodes: ['heapify: O(n)', 'Pop Min n Times', 'Sorted Output', 'O(n log n) In-Place ✓'], active: 3, detail: 'Building a heap takes O(n) bottom-up; extracting n minima sorts in O(n log n).', complexity: 'push/pop O(log n), heapify O(n)' },
      ],
    },
  ],
  14: [
    {
      id: 'w14-union-find',
      shortLabel: 'Union-Find (Disjoint Sets)',
      title: 'Disjoint Set Union (Union by Rank + Path Compression)',
      steps: [
        { label: '1. Singleton Sets', nodes: ['{A}', '{B}', '{C}', '{D}'], active: 0, detail: 'Each element starts as its own parent root representing a disjoint component.' },
        { label: '2. Union(A, B) & (B, C)', nodes: ['parent[B] = A', 'parent[C] = A', 'Rank Heuristic', 'Keep Tree Flat'], active: 1, detail: 'Union by rank attaches the shorter tree under the taller root to prevent deep chains.' },
        { label: '3. Find + Path Compress', nodes: ['find(C) → A', 'Point C Directly→A', 'Flattens Future', 'Near O(1)!'], active: 2, detail: 'Path compression rewires visited nodes directly to the root on every find().' },
        { label: '4. Cycle Detection (MST)', nodes: ['Edge (A, C)?', 'find(A)==find(C)', 'Same Component!', 'Kruskal Ready ✓'], active: 3, detail: 'Combined heuristics yield O(α(n)) amortised time per operation — practically O(1).', complexity: 'Amortised O(α(n)) ≈ O(1)' },
      ],
    },
    {
      id: 'w14-btree',
      shortLabel: 'B-Tree Multi-Way Split',
      title: 'B-Tree Disk-Friendly Multi-Way Node Split (Databases & Filesystems)',
      steps: [
        { label: '1. Multi-Key Node', nodes: ['[10 | 20 | 30]', 'High Fan-Out', 'Fits 1 Disk Page', 'Shallow Height'], active: 0, detail: 'Unlike binary trees, a B-Tree node holds many sorted keys to minimize disk I/O.' },
        { label: '2. Insert 40 → Overflow', nodes: ['[10|20|30|40]', 'Exceeds Max Keys', 'Trigger Split!', 'Pick Median 20'], active: 1, detail: 'When a node exceeds its key limit, split it evenly around its median key.' },
        { label: '3. Promote Median Up', nodes: ['Parent: [20]', 'Left: [10]', 'Right: [30|40]', 'Balanced Leaves ✓'], active: 2, detail: 'Promoting the median key upward keeps ALL leaves at the exact same depth.' },
        { label: '4. Millions in 3 Hops', nodes: ['Fan-Out = 1000', 'Depth 3 = 10⁹ Keys', 'SQL Indexes', 'O(log_B n) I/O ✓'], active: 3, detail: 'High branching factor lets databases index billions of rows in just 3–4 disk reads.', complexity: 'O(log_B n) disk reads' },
      ],
    },
  ],
};
