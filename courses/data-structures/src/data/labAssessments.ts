export interface LabTestCase {
  id: string;
  label: string;
  hidden?: boolean;
  weight: number;
  assertionCode: string; // Python snippet executed after user code; raises AssertionError on failure
}

export interface WeeklyLabAssessment {
  week: number;
  title: string;
  prompt: string;
  starterCode: string;
  referenceSolution: string;
  hints: [string, string];
  testCases: LabTestCase[];
}

export const CSC723_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {
  1: {
    week: 1,
    title: 'Graded Lab 1: Defensive Score Summary (No Mutation)',
    prompt:
      'Implement `safe_score_stats(scores)` that validates a list of scores (0..100, non-empty; raise `ValueError` otherwise), computes `(min_val, max_val, round(mean, 2))`, and does NOT mutate the caller’s list.',
    starterCode: `def safe_score_stats(scores):
    # TODO: Raise ValueError if scores is empty or any item is outside 0..100
    # TODO: Return (min_score, max_score, round(mean, 2)) without mutating scores
    pass
`,
    referenceSolution: `def safe_score_stats(scores):
    if not scores:
        raise ValueError("Empty scores")
    for s in scores:
        if not isinstance(s, (int, float)) or isinstance(s, bool) or s < 0 or s > 100:
            raise ValueError(f"Invalid score: {s}")
    return (min(scores), max(scores), round(sum(scores) / len(scores), 2))
`,
    hints: [
      'Check `if not scores: raise ValueError(...)` first, then loop to reject any `s < 0 or s > 100`.',
      'Return `(min(scores), max(scores), round(sum(scores) / len(scores), 2))`. Built-ins `min`, `max`, and `sum` never mutate the list.',
    ],
    testCases: [
      { id: 't1', label: 'Normal score list returns (min, max, mean)', weight: 30, assertionCode: 'assert safe_score_stats([60, 80, 100]) == (60, 100, 80.0)' },
      { id: 't2', label: 'Handles duplicates & decimal rounding', weight: 25, assertionCode: 'assert safe_score_stats([70, 70, 71]) == (70, 71, 70.33)' },
      { id: 't3', label: 'Raises ValueError on empty list', weight: 20, assertionCode: 'ok=False\ntry:\n safe_score_stats([])\nexcept ValueError:\n ok=True\nassert ok' },
      { id: 't4', label: 'Hidden: rejects out-of-range (>100 or <0) & preserves original list', hidden: true, weight: 25, assertionCode: 'orig=[50, 90]\nres=safe_score_stats(orig)\nassert orig == [50, 90] and res == (50, 90, 70.0)\nok=False\ntry:\n safe_score_stats([50, 105])\nexcept ValueError:\n ok=True\nassert ok' },
    ],
  },
  2: {
    week: 2,
    title: 'Graded Lab 2: Encapsulated Bag ADT',
    prompt:
      'Implement a `Bag` class supporting `add(item)`, `remove(item)` (raise `KeyError` if missing), `count(item)`, and `__len__()` (total items including duplicates).',
    starterCode: `class Bag:
    def __init__(self):
        # TODO: Initialize private storage (e.g., self._counts = {})
        pass

    def add(self, item):
        # TODO: Add one occurrence of item
        pass

    def remove(self, item):
        # TODO: Remove one occurrence or raise KeyError if absent
        pass

    def count(self, item):
        # TODO: Return frequency of item (0 if absent)
        pass

    def __len__(self):
        # TODO: Return total item count
        pass
`,
    referenceSolution: `class Bag:
    def __init__(self):
        self._counts = {}
        self._size = 0

    def add(self, item):
        self._counts[item] = self._counts.get(item, 0) + 1
        self._size += 1

    def remove(self, item):
        if item not in self._counts:
            raise KeyError(item)
        self._counts[item] -= 1
        if self._counts[item] == 0:
            del self._counts[item]
        self._size -= 1

    def count(self, item):
        return self._counts.get(item, 0)

    def __len__(self):
        return self._size
`,
    hints: [
      'Store a private dictionary `self._counts = {}` mapping each item to its positive integer count, plus `self._size = 0`.',
      'In `remove(item)`, check `if item not in self._counts: raise KeyError(item)`; decrement count and delete key when it reaches 0.',
    ],
    testCases: [
      { id: 't1', label: 'add() and count() track duplicates', weight: 30, assertionCode: 'b=Bag(); b.add("a"); b.add("a"); b.add("b"); assert b.count("a")==2 and b.count("b")==1 and b.count("z")==0' },
      { id: 't2', label: '__len__() returns total elements', weight: 20, assertionCode: 'b=Bag(); b.add(1); b.add(1); b.add(2); assert len(b)==3' },
      { id: 't3', label: 'remove() decrements count and size', weight: 25, assertionCode: 'b=Bag(); b.add("x"); b.add("x"); b.remove("x"); assert b.count("x")==1 and len(b)==1' },
      { id: 't4', label: 'Hidden: remove() raises KeyError when item absent', hidden: true, weight: 25, assertionCode: 'b=Bag(); ok=False\ntry:\n b.remove("missing")\nexcept KeyError:\n ok=True\nassert ok' },
    ],
  },
  3: {
    week: 3,
    title: 'Graded Lab 3: Exact Pair-Sum & Comparison Counter',
    prompt:
      'Implement `count_pairs_sum(nums, target)` that checks all unordered pairs `(i, j)` with `i < j` and returns `(pair_count, comparisons)` where `comparisons == n*(n-1)//2`.',
    starterCode: `def count_pairs_sum(nums, target):
    # TODO: Count pairs (i < j) with nums[i] + nums[j] == target
    # TODO: Track exact number of pair comparisons performed
    pass
`,
    referenceSolution: `def count_pairs_sum(nums, target):
    n = len(nums)
    pairs = 0
    comps = 0
    for i in range(n):
        for j in range(i + 1, n):
            comps += 1
            if nums[i] + nums[j] == target:
                pairs += 1
    return (pairs, comps)
`,
    hints: [
      'Use nested loops `for i in range(n): for j in range(i + 1, n):` so each pair is tested once.',
      'Increment `comps += 1` inside the inner loop and `pairs += 1` when `nums[i] + nums[j] == target`.',
    ],
    testCases: [
      { id: 't1', label: 'Finds pairs and counts exact n(n-1)/2 comparisons', weight: 35, assertionCode: 'assert count_pairs_sum([1, 2, 3, 4], 5) == (2, 6)' },
      { id: 't2', label: 'Returns (0, 0) for empty or 1-element list', weight: 25, assertionCode: 'assert count_pairs_sum([], 5) == (0, 0) and count_pairs_sum([5], 5) == (0, 0)' },
      { id: 't3', label: 'Hidden: handles duplicate values accurately', hidden: true, weight: 40, assertionCode: 'assert count_pairs_sum([2, 2, 2], 4) == (3, 3)' },
    ],
  },
  4: {
    week: 4,
    title: 'Graded Lab 4: Contiguous Array Shift-Right Insertion',
    prompt:
      'Implement `insert_at(arr, index, value)` WITHOUT using `list.insert`. Return a new list with `value` placed at `index` and subsequent items shifted right. Raise `IndexError` if `index < 0` or `index > len(arr)`.',
    starterCode: `def insert_at(arr, index, value):
    # TODO: Validate 0 <= index <= len(arr), else raise IndexError
    # TODO: Build new list of size len(arr)+1 with elements shifted right
    pass
`,
    referenceSolution: `def insert_at(arr, index, value):
    if index < 0 or index > len(arr):
        raise IndexError("Index out of bounds")
    out = [None] * (len(arr) + 1)
    for i in range(index):
        out[i] = arr[i]
    out[index] = value
    for i in range(index, len(arr)):
        out[i + 1] = arr[i]
    return out
`,
    hints: [
      'Allocate `out = [None] * (len(arr) + 1)` and copy `arr[0..index-1]` directly.',
      'Place `out[index] = value`, then shift `arr[i]` to `out[i + 1]` for `i` from `index` to `len(arr) - 1`.',
    ],
    testCases: [
      { id: 't1', label: 'Inserts in middle and shifts tail right', weight: 35, assertionCode: 'assert insert_at([10, 20, 40], 2, 30) == [10, 20, 30, 40]' },
      { id: 't2', label: 'Inserts at head (0) and end (len)', weight: 30, assertionCode: 'assert insert_at([2, 3], 0, 1) == [1, 2, 3] and insert_at([1, 2], 2, 3) == [1, 2, 3]' },
      { id: 't3', label: 'Hidden: raises IndexError for invalid bounds', hidden: true, weight: 35, assertionCode: 'ok=False\ntry:\n insert_at([1,2], 5, 9)\nexcept IndexError:\n ok=True\nassert ok' },
    ],
  },
  5: {
    week: 5,
    title: 'Graded Lab 5: In-Place Singly Linked List Reversal',
    prompt:
      'Given `class SNode(val, nxt=None)`, implement `reverse_list(head)` that reverses all `nxt` pointers in-place in O(n) time and O(1) extra space, returning the new head.',
    starterCode: `class SNode:
    def __init__(self, val, nxt=None):
        self.val = val
        self.nxt = nxt

def reverse_list(head):
    # TODO: Rewire nxt pointers using prev, curr, nxt_node and return prev
    pass
`,
    referenceSolution: `class SNode:
    def __init__(self, val, nxt=None):
        self.val = val
        self.nxt = nxt

def reverse_list(head):
    prev = None
    curr = head
    while curr is not None:
        nxt_node = curr.nxt
        curr.nxt = prev
        prev = curr
        curr = nxt_node
    return prev
`,
    hints: [
      'Maintain three pointers: `prev = None`, `curr = head`, and inside the loop save `nxt_node = curr.nxt` BEFORE reversing.',
      'Rewire `curr.nxt = prev`, then advance `prev = curr` and `curr = nxt_node`. Return `prev` when `curr` is `None`.',
    ],
    testCases: [
      { id: 't1', label: 'Reverses a 3-node list [1 -> 2 -> 3]', weight: 40, assertionCode: 'h=SNode(1, SNode(2, SNode(3))); r=reverse_list(h); vals=[]\nwhile r:\n vals.append(r.val); r=r.nxt\nassert vals==[3, 2, 1]' },
      { id: 't2', label: 'Handles single-node list', weight: 30, assertionCode: 'r=reverse_list(SNode(99)); assert r.val==99 and r.nxt is None' },
      { id: 't3', label: 'Hidden: handles empty list (None) and preserves node identity in-place', hidden: true, weight: 30, assertionCode: 'assert reverse_list(None) is None\na=SNode(10); b=SNode(20); a.nxt=b; r=reverse_list(a)\nassert r is b and b.nxt is a and a.nxt is None' },
    ],
  },
  6: {
    week: 6,
    title: 'Graded Lab 6: Stack-Based Balanced Bracket Checker',
    prompt:
      'Implement `is_balanced(expr)` using a stack to verify that all `()`, `[]`, and `{}` delimiters in `expr` are properly nested and closed (ignoring other characters).',
    starterCode: `def is_balanced(expr):
    # TODO: Use a LIFO stack list to match (), [], {}
    pass
`,
    referenceSolution: `def is_balanced(expr):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in expr:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0
`,
    hints: [
      'Push opening brackets `([{` onto `stack`. Map each closing bracket to its expected opener in a dict.',
      'On a closing bracket, return `False` if `stack` is empty or `stack.pop() != pairs[ch]`. At the end, return `len(stack) == 0`.',
    ],
    testCases: [
      { id: 't1', label: 'Accepts valid nested expressions', weight: 35, assertionCode: 'assert is_balanced("({[a+b]})") is True and is_balanced("") is True' },
      { id: 't2', label: 'Rejects crossed or mismatched brackets', weight: 35, assertionCode: 'assert is_balanced("([)]") is False and is_balanced("{]") is False' },
      { id: 't3', label: 'Hidden: rejects unclosed openers & stray closers', hidden: true, weight: 30, assertionCode: 'assert is_balanced("(((") is False and is_balanced("())") is False' },
    ],
  },
  7: {
    week: 7,
    title: 'Graded Lab 7: Fixed-Capacity Circular Queue',
    prompt:
      'Implement `CircularQueue(capacity)` with `enqueue(x)` (return `False` if full, `True` otherwise) and `dequeue()` (return `None` if empty) using modulo wrap-around.',
    starterCode: `class CircularQueue:
    def __init__(self, capacity):
        # TODO: Initialize buffer, head, tail, size, capacity
        pass

    def enqueue(self, item):
        # TODO: Add item with (tail + 1) % capacity wrap-around
        pass

    def dequeue(self):
        # TODO: Remove and return front item with (head + 1) % capacity
        pass
`,
    referenceSolution: `class CircularQueue:
    def __init__(self, capacity):
        self._buf = [None] * capacity
        self._cap = capacity
        self._head = 0
        self._tail = 0
        self._size = 0

    def enqueue(self, item):
        if self._size == self._cap:
            return False
        self._buf[self._tail] = item
        self._tail = (self._tail + 1) % self._cap
        self._size += 1
        return True

    def dequeue(self):
        if self._size == 0:
            return None
        val = self._buf[self._head]
        self._head = (self._head + 1) % self._cap
        self._size -= 1
        return val
`,
    hints: [
      'Track `self._size` explicitly so full (`size == cap`) and empty (`size == 0`) are never ambiguous.',
      'Advance `self._tail = (self._tail + 1) % self._cap` on enqueue and `self._head = (self._head + 1) % self._cap` on dequeue.',
    ],
    testCases: [
      { id: 't1', label: 'Maintains FIFO order on enqueue/dequeue', weight: 35, assertionCode: 'q=CircularQueue(3); assert q.enqueue("A") and q.enqueue("B") and q.dequeue()=="A" and q.dequeue()=="B"' },
      { id: 't2', label: 'Wraps around cleanly after dequeue', weight: 35, assertionCode: 'q=CircularQueue(2); q.enqueue(1); q.enqueue(2); assert q.dequeue()==1 and q.enqueue(3) is True and q.dequeue()==2 and q.dequeue()==3' },
      { id: 't3', label: 'Hidden: handles full overflow (False) & empty underflow (None)', hidden: true, weight: 30, assertionCode: 'q=CircularQueue(1); assert q.dequeue() is None and q.enqueue(9) is True and q.enqueue(10) is False' },
    ],
  },
  8: {
    week: 8,
    title: 'Graded Lab 8: Recursive Binary Search',
    prompt:
      'Implement `rec_binary_search(arr, target, lo=0, hi=None)` recursively (no loops) returning the index of `target` in sorted `arr`, or `-1` if absent.',
    starterCode: `def rec_binary_search(arr, target, lo=0, hi=None):
    # TODO: Set hi = len(arr) - 1 on first call; base case lo > hi returns -1
    # TODO: Recurse on left or right half around mid = (lo + hi) // 2
    pass
`,
    referenceSolution: `def rec_binary_search(arr, target, lo=0, hi=None):
    if hi is None:
        hi = len(arr) - 1
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    if arr[mid] == target:
        return mid
    if target < arr[mid]:
        return rec_binary_search(arr, target, lo, mid - 1)
    return rec_binary_search(arr, target, mid + 1, hi)
`,
    hints: [
      'Initialize `if hi is None: hi = len(arr) - 1`, then check base case `if lo > hi: return -1`.',
      'Compare `target` with `arr[mid]` and recurse with `(lo, mid - 1)` or `(mid + 1, hi)`.',
    ],
    testCases: [
      { id: 't1', label: 'Finds target at start, middle, and end', weight: 40, assertionCode: 'a=[2, 5, 8, 12, 19]; assert rec_binary_search(a, 2)==0 and rec_binary_search(a, 8)==2 and rec_binary_search(a, 19)==4' },
      { id: 't2', label: 'Returns -1 for missing target', weight: 30, assertionCode: 'assert rec_binary_search([1, 3, 5], 4) == -1' },
      { id: 't3', label: 'Hidden: handles empty list cleanly', hidden: true, weight: 30, assertionCode: 'assert rec_binary_search([], 10) == -1' },
    ],
  },
  9: {
    week: 9,
    title: 'Graded Lab 9: First-Occurrence Binary Search (Duplicates)',
    prompt:
      'Implement `first_occurrence(arr, target)` in O(log n) to return the SMALLEST index where `target` appears in a sorted list containing duplicates, or `-1` if absent.',
    starterCode: `def first_occurrence(arr, target):
    # TODO: Use binary search; when arr[mid] == target, record ans=mid and keep searching left (hi = mid - 1)
    pass
`,
    referenceSolution: `def first_occurrence(arr, target):
    lo, hi, ans = 0, len(arr) - 1, -1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            ans = mid
            hi = mid - 1
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return ans
`,
    hints: [
      'Keep `ans = -1`. When `arr[mid] == target`, save `ans = mid` but DO NOT return immediately.',
      'Set `hi = mid - 1` to keep searching left for an earlier duplicate.',
    ],
    testCases: [
      { id: 't1', label: 'Returns first index among repeated duplicates', weight: 40, assertionCode: 'assert first_occurrence([1, 5, 5, 5, 9], 5) == 1' },
      { id: 't2', label: 'Works when all elements equal target', weight: 30, assertionCode: 'assert first_occurrence([7, 7, 7, 7], 7) == 0' },
      { id: 't3', label: 'Hidden: returns -1 on absent target or empty array', hidden: true, weight: 30, assertionCode: 'assert first_occurrence([2, 4, 6], 5) == -1 and first_occurrence([], 1) == -1' },
    ],
  },
  10: {
    week: 10,
    title: 'Graded Lab 10: Stable Merge Sort',
    prompt:
      'Implement `merge_sort(arr)` using divide-and-conquer (WITHOUT calling `sorted()` or `.sort()`) returning a new sorted list in O(n log n) time.',
    starterCode: `def merge_sort(arr):
    # TODO: Base case len(arr) <= 1 returns list(arr)
    # TODO: Recursively sort left & right halves, then merge in O(n)
    pass
`,
    referenceSolution: `def merge_sort(arr):
    if len(arr) <= 1:
        return list(arr)
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out
`,
    hints: [
      'Split at `mid = len(arr) // 2` and recursively sort `arr[:mid]` and `arr[mid:]`.',
      'Use two indices `i, j` and compare `left[i] <= right[j]` (using `<=` preserves stability!), then extend remaining tail items.',
    ],
    testCases: [
      { id: 't1', label: 'Sorts unsorted list with negatives & duplicates', weight: 40, assertionCode: 'assert merge_sort([5, -1, 3, 3, 0, 2]) == [-1, 0, 2, 3, 3, 5]' },
      { id: 't2', label: 'Handles empty and single-element lists', weight: 30, assertionCode: 'assert merge_sort([]) == [] and merge_sort([42]) == [42]' },
      { id: 't3', label: 'Hidden: sorts reverse-ordered array cleanly', hidden: true, weight: 30, assertionCode: 'assert merge_sort([9, 8, 7, 6, 5]) == [5, 6, 7, 8, 9]' },
    ],
  },
  11: {
    week: 11,
    title: 'Graded Lab 11: Hash-Table Top-K Word Frequencies',
    prompt:
      'Implement `top_k_words(words, k)` that counts case-insensitive word frequencies using a dictionary and returns the top `k` `(word, count)` tuples sorted by descending count, breaking ties alphabetically.',
    starterCode: `def top_k_words(words, k):
    # TODO: Count lowercase words in a dict, sort by (-count, word), return first k
    pass
`,
    referenceSolution: `def top_k_words(words, k):
    counts = {}
    for w in words:
        key = w.lower()
        counts[key] = counts.get(key, 0) + 1
    ranked = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))
    return ranked[:k]
`,
    hints: [
      'Normalize each word with `w.lower()` and increment `counts[key] = counts.get(key, 0) + 1`.',
      'Sort `counts.items()` with `key=lambda kv: (-kv[1], kv[0])` and slice `[:k]`.',
    ],
    testCases: [
      { id: 't1', label: 'Counts case-insensitively and returns top k', weight: 40, assertionCode: 'assert top_k_words(["Py", "py", "DSA", "dsa", "DSA", "lab"], 2) == [("dsa", 3), ("py", 2)]' },
      { id: 't2', label: 'Breaks equal-frequency ties alphabetically', weight: 30, assertionCode: 'assert top_k_words(["beta", "alpha", "gamma"], 2) == [("alpha", 1), ("beta", 1)]' },
      { id: 't3', label: 'Hidden: handles empty list or k=0', hidden: true, weight: 30, assertionCode: 'assert top_k_words([], 3) == [] and top_k_words(["a"], 0) == []' },
    ],
  },
  12: {
    week: 12,
    title: 'Graded Lab 12: BST Insertion & Sorted Inorder Traversal',
    prompt:
      'Implement `bst_inorder(values)` that inserts each integer from `values` into a Binary Search Tree (ignoring duplicates) and returns the sorted `inorder` traversal list.',
    starterCode: `class TNode:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

def bst_inorder(values):
    # TODO: Build BST from values (skip duplicates) and return inorder list
    pass
`,
    referenceSolution: `class TNode:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

def bst_inorder(values):
    def insert(root, key):
        if root is None:
            return TNode(key)
        if key < root.key:
            root.left = insert(root.left, key)
        elif key > root.key:
            root.right = insert(root.right, key)
        return root

    def inorder(node, out):
        if node is None:
            return
        inorder(node.left, out)
        out.append(node.key)
        inorder(node.right, out)

    root = None
    for v in values:
        root = insert(root, v)
    res = []
    inorder(root, res)
    return res
`,
    hints: [
      'Write a helper `insert(root, key)` that goes left for `key < root.key` and right for `key > root.key`.',
      'Inorder visits Left, appends `node.key`, then visits Right — always producing sorted keys.',
    ],
    testCases: [
      { id: 't1', label: 'Returns sorted keys from unsorted insertions', weight: 40, assertionCode: 'assert bst_inorder([50, 20, 70, 10, 30]) == [10, 20, 30, 50, 70]' },
      { id: 't2', label: 'Ignores duplicate keys cleanly', weight: 30, assertionCode: 'assert bst_inorder([5, 3, 5, 3, 8]) == [3, 5, 8]' },
      { id: 't3', label: 'Hidden: handles empty input', hidden: true, weight: 30, assertionCode: 'assert bst_inorder([]) == []' },
    ],
  },
  13: {
    week: 13,
    title: 'Graded Lab 13: Min-Heap Top-K Smallest Selector',
    prompt:
      'Implement `k_smallest(nums, k)` using Python’s `heapq` (`heapify` + `heappop`) without mutating the caller’s `nums` list, returning the `k` smallest items in ascending order.',
    starterCode: `import heapq

def k_smallest(nums, k):
    # TODO: Copy nums, heapify in O(n), pop min(k, len(nums)) times
    pass
`,
    referenceSolution: `import heapq

def k_smallest(nums, k):
    if k <= 0:
        return []
    h = list(nums)
    heapq.heapify(h)
    return [heapq.heappop(h) for _ in range(min(k, len(h)))]
`,
    hints: [
      'Copy first (`h = list(nums)`) so `heapq.heapify(h)` does not mutate the caller’s list.',
      'Pop `min(k, len(h))` times with `heapq.heappop(h)`.',
    ],
    testCases: [
      { id: 't1', label: 'Extracts k smallest elements in ascending order', weight: 40, assertionCode: 'assert k_smallest([9, 1, 7, 3, 5, 2], 3) == [1, 2, 3]' },
      { id: 't2', label: 'Does not mutate original caller list', weight: 30, assertionCode: 'src=[8, 4, 2]; res=k_smallest(src, 2); assert src==[8, 4, 2] and res==[2, 4]' },
      { id: 't3', label: 'Hidden: handles k > len(nums) and k <= 0', hidden: true, weight: 30, assertionCode: 'assert k_smallest([5, 1], 10) == [1, 5] and k_smallest([5, 1], 0) == []' },
    ],
  },
  14: {
    week: 14,
    title: 'Graded Lab 14: Unweighted BFS Shortest-Hop Finder',
    prompt:
      'Implement `shortest_hops(graph, start, goal)` using `collections.deque` BFS on an adjacency-list dict `graph`, returning minimum edge count from `start` to `goal` (or `-1` if unreachable).',
    starterCode: `from collections import deque

def shortest_hops(graph, start, goal):
    # TODO: Run BFS with visited/dist dict from start; return -1 if goal unreachable
    pass
`,
    referenceSolution: `from collections import deque

def shortest_hops(graph, start, goal):
    if start == goal:
        return 0
    dist = {start: 0}
    q = deque([start])
    while q:
        u = q.popleft()
        for v in graph.get(u, []):
            if v not in dist:
                dist[v] = dist[u] + 1
                if v == goal:
                    return dist[v]
                q.append(v)
    return -1
`,
    hints: [
      'Return `0` immediately when `start == goal`. Initialize `dist = {start: 0}` and `q = deque([start])`.',
      'For each unvisited neighbour `v`, set `dist[v] = dist[u] + 1` and push `v` to `q`. Return `-1` if the queue empties without reaching `goal`.',
    ],
    testCases: [
      { id: 't1', label: 'Finds shortest hop count in cyclic graph', weight: 40, assertionCode: 'g={"A":["B","C"],"B":["A","D"],"C":["A","D"],"D":["B","C","E"],"E":["D"]}; assert shortest_hops(g,"A","E")==3' },
      { id: 't2', label: 'Returns 0 when start == goal', weight: 25, assertionCode: 'assert shortest_hops({"A":[]}, "A", "A") == 0' },
      { id: 't3', label: 'Hidden: returns -1 for disconnected/unreachable target', hidden: true, weight: 35, assertionCode: 'assert shortest_hops({"A":["B"],"B":["A"],"Z":[]}, "A", "Z") == -1' },
    ],
  },
};
