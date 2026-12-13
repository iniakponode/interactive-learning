import { WeekLessonContent } from './weeks1to7';

export const WEEKS_8_TO_14: Record<number, WeekLessonContent> = {
  8: {
    week: 8,
    summary: "Use lists and tuples to group values. Apply search and sorting methods to a collection.",
    concepts: [
      {
        heading: "Lists, indices and slices",
        body: "A list can grow and its items can change. The first index is 0. A slice such as values[1:3] copies references to the items at indices 1 and 2 into a new list.",
        bullets: [
          'O(1) Operations: random indexing `a[i]`, negative indexing `a[-1]`, `len(a)`, `a.pop()` from the tail, and amortized `a.append(x)`.',
          'O(n) Operations: `a.insert(0, x)`, `a.pop(0)`, `x in a` membership scan, and slicing `a[start:stop:step]` (which allocates a shallow copy of the selected slice).',
          'Bounds Safety: direct indexing `a[n]` raises `IndexError`, whereas slicing `a[0:999]` clamps safely to the sequence end without crashing.',
          'Mutation vs. Return Value: `a.sort()` sorts IN PLACE and returns `None`; `sorted(a)` leaves `a` untouched and returns a NEW sorted list.',
        ],
        callout: 'Never write `a = a.sort()` — `list.sort()` returns `None` and overwrites your list reference!',
      },
      {
        heading: "Tuples and nested lists",
        body: "A tuple has a fixed sequence of items. Use a list of lists for a small table and use separate indices for row and column. A comprehension builds a collection from selected or transformed items.",
        bullets: [
          'Tuples (`(x, y)`): immutable sequences—faster to construct, safe from accidental mutation, and usable as dictionary keys when all elements are hashable. Note single-element syntax: `(42,)` requires the trailing comma.',
          'Typed `array.array("d", [1.5, 2.5])`: stores contiguous raw 64-bit C doubles rather than boxed Python `float` objects—cutting memory ~3–4× for large numeric vectors.',
          'Nested 2D Lists Trap: NEVER initialize a grid with `[[0] * 3] * 3` (all 3 rows alias the same inner list!). Use `[[0] * 3 for _ in range(3)]`.',
          'List Comprehensions: `[s for s in scores if s >= 50]` builds transformed lists cleanly and faster than manual `append` loops.',
        ],
      },
      {
        heading: "Searching and sorting",
        body: "Linear search checks each item in order. Binary search halves the remaining range after each comparison, which requires sorted data. Insertion sort grows a sorted portion one item at a time.",
        bullets: [
          'Linear Search: scans left-to-right in O(n); requires zero preconditions on input order.',
          'Binary Search Precondition: input MUST be sorted! Maintains `[lo, hi]` invariant with `mid = (lo + hi) // 2`; checks at most `⌊log₂ n⌋ + 1` elements (~20 comparisons for 1,000,000 items).',
          'Insertion Sort: grows a sorted prefix `a[0..i-1]` by shifting larger elements right and inserting `key = a[i]` into place; stable and adaptive.',
          'Built-in `sorted(data, key=..., reverse=...)`: uses Timsort (O(n log n) worst-case, stable, exploits pre-sorted runs).',
        ],
      },
    ],
    animationTitle: 'Binary Search Interval Halving (`target = 78`)',
    animationSubtitle: 'Watch `[lo, hi]` shrink logarithmically on a sorted score array',
    animationSteps: [
      {
        label: '1. Full Interval `[0, 6]`',
        nodes: ['Full Interval `[0, 6]`', 'Right Half `[4, 6]`', 'Missing Target Termination (`target = 75`)', 'Insertion Sort Prefix Invariant'],
        active: 0,
        detail: 'Sorted array has 7 elements. Compute `mid = (0 + 6) // 2 = 3`, `a[3] = 65`. One comparison eliminates 4 elements (indices 0..3) at once.',
        formula: 'idx:  0   1   2  [3]  4   5   6  |  val: 42  51  58  [65] 72  78  91  |  65 < 78 -> search right half: lo = mid + 1 = 4',
      },
      {
        label: '2. Right Half `[4, 6]`',
        nodes: ['Full Interval `[0, 6]`', 'Right Half `[4, 6]`', 'Missing Target Termination (`target = 75`)', 'Insertion Sort Prefix Invariant'],
        active: 1,
        detail: 'Compute `mid = (4 + 6) // 2 = 5`, inspect `a[5] = 78`. Found in just 2 comparisons instead of 6 for linear search.',
        formula: 'idx:  4  [5]  6  |  val: 72  [78] 91  |  a[5] == 78 -> FOUND at index 5!',
      },
      {
        label: '3. Missing Target Termination (`target = 75`)',
        nodes: ['Full Interval `[0, 6]`', 'Right Half `[4, 6]`', 'Missing Target Termination (`target = 75`)', 'Insertion Sort Prefix Invariant'],
        active: 2,
        detail: 'When `lo > hi`, the interval is empty and binary search returns `-1` cleanly. Strictly updating `lo = mid + 1` or `hi = mid - 1` guarantees termination.',
        formula: 'lo=5, hi=4 -> interval empty -> return -1',
      },
      {
        label: '4. Insertion Sort Prefix Invariant',
        nodes: ['Full Interval `[0, 6]`', 'Right Half `[4, 6]`', 'Missing Target Termination (`target = 75`)', 'Insertion Sort Prefix Invariant'],
        active: 3,
        detail: 'Before inserting `a[i]`, the prefix `a[0..i-1]` is already sorted in ascending order. Stability: using `>` (not `>=`) preserves original order of equal keys.',
        formula: '[51, 65, 78 | 58, 91] -> shift 78, 65 right -> [51, 58, 65, 78 | 91]',
      },
    ],
    labPrompt: "Run the collection examples. Search for an existing and missing value and compare your trace with the result.",
    starterCode: `import math

def insertion_sort(values: list[float]) -> list[float]:
    arr = list(values)
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

def binary_search(sorted_arr: list[float], target: float) -> int:
    lo, hi = 0, len(sorted_arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if sorted_arr[mid] == target:
            return mid
        elif sorted_arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

scores = [78, 51, 91, 65, 42, 72, 58]
mean = sum(scores) / len(scores)
pop_std = math.sqrt(sum((x - mean) ** 2 for x in scores) / len(scores))
ordered = insertion_sort(scores)
idx = binary_search(ordered, 78)

print(f"Min: {min(scores)} | Max: {max(scores)} | Mean: {mean:.2f} | PopStd: {pop_std:.2f}")
print("Sorted:", ordered)
print("Binary search 78 -> index:", idx)
`,
    labChecks: [
      {
        id: 'w8-stats',
        label: 'Computes min, max, mean (65.29), and pop std (15.43)',
        hint: 'Check Mean: 65.29 and PopStd: 15.43 in output.',
        verify: (_c, out) => out.includes('Mean: 65.29') && out.includes('PopStd: 15.43'),
      },
      {
        id: 'w8-sort',
        label: 'Insertion sort orders scores ascending without mutating input',
        hint: 'Sorted list must be [42, 51, 58, 65, 72, 78, 91].',
        verify: (_c, out) => out.includes('Sorted: [42, 51, 58, 65, 72, 78, 91]'),
      },
      {
        id: 'w8-bsearch',
        label: 'Binary search finds 78 at index 5',
        hint: 'Ensure Binary search 78 -> index: 5 appears.',
        verify: (_c, out) => out.includes('Binary search 78 -> index: 5'),
      },
    ],
    quizzes: [
      {
        id: 'w8-q1',
        question: 'What is the value of `result` after `nums = [3, 1, 2]; result = nums.sort()`?',
        options: ['`[1, 2, 3]`', '`[3, 1, 2]`', '`None`', 'Raises TypeError'],
        correctIndex: 2,
        explanation: '`list.sort()` sorts the list in place and returns `None`. Use `sorted(nums)` when you want a new sorted list returned.',
      },
      {
        id: 'w8-q2',
        question: 'Why is `grid = [[0] * 3] * 3` a dangerous way to create a 3×3 matrix in Python?',
        options: [
          'It creates a tuple instead of a list',
          'All three rows reference the exact same inner list object, so mutating `grid[0][0]` mutates every row',
          'It raises MemoryError',
          'It only works for strings',
        ],
        correctIndex: 1,
        explanation: 'List repetition `* 3` copies references to the same inner list rather than cloning it. Use `[[0] * 3 for _ in range(3)]`.',
      },
      {
        id: 'w8-q3',
        question: 'What precondition MUST hold for binary search to return correct results?',
        options: [
          'The list length must be a power of 2',
          'All elements must be positive integers',
          'The input sequence must be sorted in monotonic order',
          'The target must be present in the list',
        ],
        correctIndex: 2,
        explanation: 'Binary search discards half the search space based on ordering; on unsorted data it can silently miss existing elements.',
      },
      {
        id: 'w8-q4',
        question: 'Which statement correctly constructs a single-element tuple containing `42`?',
        options: ['`(42)`', '`tuple(42)`', '`(42,)`', '`[42,]`'],
        correctIndex: 2,
        explanation: 'Without a trailing comma, `(42)` is just a parenthesized `int`; `(42,)` creates a 1-tuple.',
      },
    ],
    proofNote:
      'Binary search maintains the invariant that if `target` exists in `sorted_arr`, its index lies in `[lo, hi]`. Because each non-matching iteration replaces `[lo, hi]` with `[mid+1, hi]` or `[lo, mid-1]`, the interval length at least halves every step—guaranteeing O(log n) worst-case termination.',
  },

  9: {
    week: 9,
    summary: "Distinguish text from encoded bytes and use string operations to clean or inspect text.",
    concepts: [
      {
        heading: "Unicode text and bytes",
        body: "A str holds Unicode text. A bytes object holds byte values. Encoding converts text to bytes and decoding converts bytes back to text. UTF-8 is one common encoding.",
        bullets: [
          '`ord(ch)` and `chr(code)`: convert between a 1-character string and its integer Unicode code point (`ord("A") == 65`, `ord("₦") == 8358`).',
          'UTF-8 Encoding: `text.encode("utf-8")` maps code points to 1–4 bytes (`"A"` → 1 byte, `"₦"` → 3 bytes, `"🚀"` → 4 bytes); `raw.decode("utf-8")` reverses it.',
          'ASCII Compatibility: every ASCII character (0–127) encodes to the exact same single byte in UTF-8, making UTF-8 the universal standard for web, CSV, and JSON files.',
          'Encoding Errors: decoding non-UTF-8 bytes raises `UnicodeDecodeError`—always specify `encoding="utf-8"` explicitly when opening text files.',
        ],
      },
      {
        heading: "Working with immutable strings",
        body: "Strings are immutable. A slice or a transformation creates a string value. For many pieces of text, collect the pieces and use join to assemble them.",
        bullets: [
          'Every transformation (`s.upper()`, `s.strip()`, `s.replace()`) returns a NEW `str`—forgetting to capture the return value (`s.strip()` alone) leaves `s` unchanged!',
          'O(n²) Loop Concatenation Trap: building a string via `out += chunk` inside a loop allocates and copies the entire growing prefix repeatedly; collect chunks in a list and call `"".join(parts)` for O(n) linear performance.',
          'Slicing & Reversal: `s[a:b:step]` extracts substrings safely; `s[::-1]` creates a reversed copy in one concise expression.',
          'Lexicographical Comparison: `"apple" < "banana"` compares code points left-to-right (`"B" < "a"` because `ord("B") == 66 < 97 == ord("a")`).',
        ],
      },
      {
        heading: "Cleaning and joining text",
        body: "Use strip to remove whitespace at the ends, split to break text into pieces and casefold to help compare text without case differences. Choose which characters matter for your task.",
        bullets: [
          '`s.split()` (no argument) splits on ANY run of whitespace and strips leading/trailing spaces automatically—prefer it over `s.split(" ")` for word counting!',
          '`s.find(sub)` returns `-1` when not found, whereas `s.index(sub)` raises `ValueError`.',
          '`s.casefold()` is stronger than `s.lower()` for international Unicode case-insensitive matching (e.g., German `"ß".casefold() == "ss"`).',
          'Palindrome Normalization: filter alphanumeric characters (`ch.casefold() for ch in s if ch.isalnum()`) before comparing with its reverse.',
        ],
      },
    ],
    animationTitle: 'Unicode `str` vs. UTF-8 `bytes` & O(n) `"".join()`',
    animationSubtitle: 'See why character length `len(s)` can differ from UTF-8 byte length',
    animationSteps: [
      {
        label: '1. Abstract Code Points (`str`)',
        nodes: ['Abstract Code Points (`str`)', 'UTF-8 Byte Encoding', 'Whitespace Normalization', 'Palindrome Check'],
        active: 0,
        detail: 'Inspect `"₦500"`: 4 Unicode characters (`len == 4`). `ord("₦") == 8358` (> 127, so it requires multiple bytes in UTF-8).',
        formula: 's = "₦500"  |  Code points: U+20A6 (\'₦\'), U+0035 (\'5\'), U+0030 (\'0\'), U+0030 (\'0\')  |  len(s) == 4',
      },
      {
        label: '2. UTF-8 Byte Encoding',
        nodes: ['Abstract Code Points (`str`)', 'UTF-8 Byte Encoding', 'Whitespace Normalization', 'Palindrome Check'],
        active: 1,
        detail: 'Encode `s.encode("utf-8")`: `₦` takes 3 bytes (`e2 82 a6`), each ASCII digit takes 1 byte. Never assume 1 character == 1 byte in network protocols or file offsets!',
        formula: 'b = b"\\xe2\\x82\\xa6500"  |  len(b) == 6 bytes  (3 + 1 + 1 + 1)',
      },
      {
        label: '3. Whitespace Normalization',
        nodes: ['Abstract Code Points (`str`)', 'UTF-8 Byte Encoding', 'Whitespace Normalization', 'Palindrome Check'],
        active: 2,
        detail: 'Collapse irregular whitespace using `" ".join(raw.split())`. Handles tabs, newlines, and multiple spaces in one idiomatic pass.',
        formula: 'raw = "  ada   lovelace\\t "  |  raw.split() -> ["ada", "lovelace"]  |  " ".join(...).title() -> "Ada Lovelace"',
      },
      {
        label: '4. Palindrome Check',
        nodes: ['Abstract Code Points (`str`)', 'UTF-8 Byte Encoding', 'Whitespace Normalization', 'Palindrome Check'],
        active: 3,
        detail: 'Strip punctuation/spaces, casefold, and compare `clean == clean[::-1]`. Works uniformly on empty strings, spaces, and mixed-case phrases.',
        formula: '"Never odd or even!" -> "neveroddoreven"  |  reversed -> "neveroddoreven" -> True',
      },
    ],
    labPrompt: "Run the text examples with spaces, mixed case and an accented word. Compare character and byte counts.",
    starterCode: `def normalize_name(raw: str) -> str:
    return " ".join(raw.split()).title()

def count_words_and_vowels(text: str) -> tuple[int, int]:
    words = text.split()
    vowels = sum(1 for ch in text.casefold() if ch in "aeiou")
    return len(words), vowels

def is_palindrome(text: str) -> bool:
    cleaned = "".join(ch.casefold() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]

print("Normalized:", normalize_name("   ada   lovelace  "))
print("Words & vowels:", count_words_and_vowels("Python handles Unicode cleanly"))
print("Palindrome 'A man, a plan, a canal: Panama':", is_palindrome("A man, a plan, a canal: Panama"))
print("Palindrome 'python':", is_palindrome("python"))
currency = "₦500"
print(f"Chars: {len(currency)} | UTF-8 bytes: {len(currency.encode('utf-8'))}")
`,
    labChecks: [
      {
        id: 'w9-norm',
        label: 'Normalizes irregular spaces and capitalization to "Ada Lovelace"',
        hint: 'Check Normalized: Ada Lovelace in stdout.',
        verify: (_c, out) => out.includes('Normalized: Ada Lovelace'),
      },
      {
        id: 'w9-pal',
        label: 'Detects phrase palindrome while rejecting non-palindrome',
        hint: 'Panama phrase must be True and "python" False.',
        verify: (_c, out) => out.includes('Panama\': True') && out.includes("'python': False"),
      },
      {
        id: 'w9-utf8',
        label: 'Distinguishes 4 Unicode characters from 6 UTF-8 bytes for "₦500"',
        hint: 'Output must show Chars: 4 | UTF-8 bytes: 6.',
        verify: (_c, out) => out.includes('Chars: 4 | UTF-8 bytes: 6'),
      },
    ],
    quizzes: [
      {
        id: 'w9-q1',
        question: 'Why does `s = "hello"; s.upper(); print(s)` print `"hello"` instead of `"HELLO"`?',
        options: [
          '`upper()` only works on single characters',
          'Strings are immutable; `s.upper()` returns a new string without mutating `s`',
          '`print()` automatically converts strings to lowercase',
          '`upper()` requires an argument',
        ],
        correctIndex: 1,
        explanation: 'Because `str` is immutable, every string method returns a new string object that must be assigned if you want to keep it.',
      },
      {
        id: 'w9-q2',
        question: 'What is the key difference between `"a  b".split()` and `"a  b".split(" ")`?',
        options: [
          'They return identical lists',
          '`split()` collapses consecutive whitespace to `["a", "b"]`, while `split(" ")` yields `["a", "", "b"]`',
          '`split()` raises ValueError on double spaces',
          '`split(" ")` returns a tuple',
        ],
        correctIndex: 1,
        explanation: 'Calling `.split()` with no separator treats any run of whitespace as a single delimiter and discards leading/trailing whitespace.',
      },
      {
        id: 'w9-q3',
        question: 'Why is `"".join(parts)` preferred over repeated `out += part` inside a large loop?',
        options: [
          '`+=` is deprecated in Python 3.12',
          '`"".join()` computes the total length once and copies in O(n) time instead of O(n²) repeated reallocations',
          '`"".join()` mutates strings in place',
          '`+=` cannot concatenate Unicode characters',
        ],
        correctIndex: 1,
        explanation: '`"".join(parts)` pre-calculates the exact final buffer size in one pass, guaranteeing linear O(n) time complexity.',
      },
      {
        id: 'w9-q4',
        question: 'How does `s.find("xyz")` behave compared to `s.index("xyz")` when `"xyz"` is absent?',
        options: [
          'Both return `-1`',
          '`find()` returns `-1`, while `index()` raises `ValueError`',
          '`find()` raises `KeyError`, while `index()` returns `None`',
          'Both return `False`',
        ],
        correctIndex: 1,
        explanation: '`str.find()` signals absence with `-1`; `str.index()` raises `ValueError`.',
      },
    ],
    proofNote:
      'Because Python strings are immutable sequences of Unicode scalar values, concatenating `k` chunks of size `c` via `+=` copies `c + 2c + ... + kc = c·k(k+1)/2 = Θ(k²)` bytes, whereas `"".join(chunks)` allocates once and copies `k·c = Θ(k)` bytes.',
  },

  10: {
    week: 10,
    summary: "Use dictionaries and sets for lookup. Predict what happens when several names refer to the same object.",
    concepts: [
      {
        heading: "Dictionary keys and values",
        body: "A dictionary stores values under keys. Look up a value by its key. A key must be hashable, which means it has a hash value that stays stable while it is used as a key.",
        bullets: [
          'Hashability Contract: a key must be hashable (`hash(k)` never changes during its lifetime) and satisfy `a == b ⇒ hash(a) == hash(b)`. Immutable types (`int`, `str`, `tuple` of hashables) are hashable; mutable `list`, `dict`, `set` are NOT.',
          'Safe Lookup Patterns: use `counts.get(word, 0)` instead of `counts[word]` to avoid `KeyError`, or `collections.Counter` / `defaultdict`.',
          'Views & Iteration: `d.keys()`, `d.values()`, and `d.items()` return live dynamic views in O(1) without copying the dictionary.',
          'Dictionary Comprehensions: `{k: v for k, v in pairs if v > 0}` constructs filtered mappings concisely.',
        ],
      },
      {
        heading: "Sets and membership",
        body: "A set stores distinct hashable values. Use in to test membership, | to combine sets and & to find values they share.",
        bullets: [
          'Empty Set Syntax: `{}` creates an empty `dict`! Always write `set()` for an empty set.',
          'Set Algebra: union (`A | B`), intersection (`A & B`), difference (`A - B`), symmetric difference (`A ^ B`), subset (`A <= B`).',
          'Deduplication: `set(ids)` eliminates duplicates in O(n); `dict.fromkeys(ids)` deduplicates while preserving first-seen order.',
          '`frozenset`: an immutable, hashable set that can itself be placed inside another set or used as a dictionary key.',
        ],
      },
      {
        heading: "Identity and copying",
        body: "Two names can refer to one list. A shallow copy creates a new outer list but keeps references to the same nested items. Use == to compare values and is to check whether two references point to the same object.",
        bullets: [
          '`a == b` checks value equality; `a is b` checks whether `id(a) == id(b)` (same object in memory). Never use `is` for strings or integers—reserve `is` for singletons like `None`.',
          'Shallow Copy (`a.copy()`, `list(a)`, `a[:]`): allocates a new outer container, BUT inner nested lists/dicts are STILL SHARED with the original!',
          'Deep Copy (`copy.deepcopy(a)`): recursively clones nested mutable structures so mutating inner lists never leaks back.',
          'Automatic Memory Management: CPython reclaims objects immediately when their reference count drops to 0, and runs a generational cyclic garbage collector to break reference cycles (e.g., `a.append(a)`).',
        ],
        callout: 'For nested lists or dicts, `.copy()` only copies the outer shell—use `copy.deepcopy()` to achieve full isolation.',
      },
    ],
    animationTitle: 'Aliasing vs. Shallow Copy vs. `copy.deepcopy()`',
    animationSubtitle: 'Trace what happens in memory when you mutate `nested[0].append(99)`',
    animationSteps: [
      {
        label: '1. Alias (`alias = orig`)',
        nodes: ['Alias (`alias = orig`)', 'Shallow Copy (`shallow = orig.copy()`)', 'Deep Copy (`deep = copy.deepcopy(orig)`)', 'Reference Counting & Lifetime'],
        active: 0,
        detail: 'Both names point to the exact same outer list and inner lists. `alias is orig` is True; ANY mutation through `alias` changes `orig`.',
        formula: 'orig  ──┐  |          ├──► [ ref_row0, ref_row1 ] -> [[1, 2], [3, 4]]  |  alias ──┘',
      },
      {
        label: '2. Shallow Copy (`shallow = orig.copy()`)',
        nodes: ['Alias (`alias = orig`)', 'Shallow Copy (`shallow = orig.copy()`)', 'Deep Copy (`deep = copy.deepcopy(orig)`)', 'Reference Counting & Lifetime'],
        active: 1,
        detail: 'A new outer list is created, but `shallow[0]` still points to `orig[0]`! `shallow is orig` is False, YET `shallow[0] is orig[0]` is True!',
        formula: 'orig    ──► [ ref_row0, ref_row1 ]  |                  │  |  shallow ──► [ ref_row0, ref_row1 ]  |  shallow[0].append(99) -> mutates orig[0] too!',
      },
      {
        label: '3. Deep Copy (`deep = copy.deepcopy(orig)`)',
        nodes: ['Alias (`alias = orig`)', 'Shallow Copy (`shallow = orig.copy()`)', 'Deep Copy (`deep = copy.deepcopy(orig)`)', 'Reference Counting & Lifetime'],
        active: 2,
        detail: 'Every nested mutable object is recursively cloned to a fresh address. `deep[0] is orig[0]` is False—100% isolated.',
        formula: 'orig ──► [ [1, 2], [3, 4] ]  |  deep ──► [ [1, 2, 99], [3, 4] ]  (orig untouched!)',
      },
      {
        label: '4. Reference Counting & Lifetime',
        nodes: ['Alias (`alias = orig`)', 'Shallow Copy (`shallow = orig.copy()`)', 'Deep Copy (`deep = copy.deepcopy(orig)`)', 'Reference Counting & Lifetime'],
        active: 3,
        detail: 'When all names referencing an object go out of scope or rebind, refcount hits 0 and CPython frees it. Python manages heap allocation automatically; cyclic GC handles self-referential loops.',
        formula: 'del orig -> refcount drops -> memory reclaimed automatically',
      },
    ],
    labPrompt: "Run the lookup and copy examples. Predict what changes after modifying an outer list and then a nested list.",
    starterCode: `import copy

def word_frequencies(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for raw in text.casefold().split():
        word = "".join(ch for ch in raw if ch.isalnum())
        if word:
            counts[word] = counts.get(word, 0) + 1
    return counts

freqs = word_frequencies("Python sets and Python dicts make lookup fast and clean.")
print("Freqs:", freqs)

cs_ids = {"CS01", "CS02", "CS03", "CS02"}
math_ids = {"CS02", "CS03", "CS04"}
print("Both courses (intersection):", sorted(cs_ids & math_ids))
print("Only CS (difference):", sorted(cs_ids - math_ids))

orig = [[10, 20], [30, 40]]
shallow = orig.copy()
deep = copy.deepcopy(orig)
shallow[0].append(99)
deep[0].append(777)
print("orig after shallow+deep edits:", orig)
print("deep copy isolated:", deep)
`,
    labChecks: [
      {
        id: 'w10-freq',
        label: 'Counts word frequencies accurately without KeyError',
        hint: 'Verify python: 2 and and: 2 in Freqs output.',
        verify: (_c, out) => out.includes("'python': 2") && out.includes("'and': 2"),
      },
      {
        id: 'w10-set',
        label: 'Computes set intersection and difference on student IDs',
        hint: "Intersection should be ['CS02', 'CS03'] and difference ['CS01'].",
        verify: (_c, out) => out.includes("['CS02', 'CS03']") && out.includes("['CS01']"),
      },
      {
        id: 'w10-copy',
        label: 'Demonstrates shallow-copy mutation leakage vs. deepcopy isolation',
        hint: 'orig should contain 99 (from shallow) but NOT 777 (from deep).',
        verify: (_c, out) => out.includes('[[10, 20, 99], [30, 40]]') && out.includes('[[10, 20, 777], [30, 40]]'),
      },
    ],
    quizzes: [
      {
        id: 'w10-q1',
        question: 'Why does using a `list` as a dictionary key raise `TypeError: unhashable type: \'list\'`?',
        options: [
          'Lists cannot hold strings',
          'Mutating a key after insertion would change its hash and break hash-table lookup invariants',
          'Dictionaries only accept integers as keys',
          'Lists have no `==` operator',
        ],
        correctIndex: 1,
        explanation: 'Hash-table buckets depend on a key’s hash remaining constant for its lifetime; mutable lists cannot guarantee a stable hash.',
      },
      {
        id: 'w10-q2',
        question: 'What is the type of `{}` in Python?',
        options: ['`set`', '`dict`', '`frozenset`', '`tuple`'],
        correctIndex: 1,
        explanation: '`{}` is always an empty `dict`; an empty set must be constructed with `set()`.',
      },
      {
        id: 'w10-q3',
        question: 'If `a = [[1, 2]]` and `b = a.copy()`, what is `a` after `b[0].append(3)`?',
        options: ['`[[1, 2]]`', '`[[1, 2, 3]]`', '`[[3]]`', 'Raises AttributeError'],
        correctIndex: 1,
        explanation: '`a.copy()` performs a shallow copy: `b[0]` and `a[0]` reference the exact same inner list, so appending `3` mutates `a[0]` too.',
      },
      {
        id: 'w10-q4',
        question: 'Which operator should you always use to test whether a variable `x` is `None`?',
        options: ['`x == None`', '`x is None`', '`x in None`', '`type(x) == None`'],
        correctIndex: 1,
        explanation: '`None` is a singleton object; `is None` is faster, idiomatic (PEP 8), and immune to custom `__eq__` overrides.',
      },
    ],
    proofNote:
      'Open-addressing hash tables maintain load factor `α < 2/3` via dynamic resizing, ensuring expected probe length `E[probes] = O(1)` for `dict` and `set` lookups—compared to `Θ(n)` linear scans over lists.',
  },

  11: {
    week: 11,
    summary: "Define objects for related data and enforce rules through the methods that change it.",
    concepts: [
      {
        heading: "Records and classes",
        body: "A dictionary can hold fields for a record. A dataclass provides a named record type and can generate its constructor. A regular class lets you write the constructor and behaviour yourself.",
        bullets: [
          'Class vs. Instance: a `class` is the blueprint (namespace of methods); calling `Student(...)` allocates a fresh instance with its own attribute dictionary (`__dict__`).',
          '`self` Parameter: Python passes the target instance explicitly as the first argument to every instance method—so `s.grade()` calls `Student.grade(s)`.',
          '`@dataclass`: auto-generates clean `__init__`, `__repr__`, and `__eq__` from typed field declarations, eliminating boilerplate.',
          'Dunder (Special) Methods: implementing `__repr__` produces unambiguous debugging output; `__eq__` defines value equality between objects.',
        ],
      },
      {
        heading: "Properties and validation",
        body: "An underscore prefix marks an attribute intended for internal use. A property can give callers a simple way to read a value and a setter can check a new value before storing it.",
        bullets: [
          'Single Underscore (`_mark`): signals "internal/protected—use the public property instead" (convention respected by linters and teammates).',
          'Double Underscore (`__secret`): triggers name mangling (`_ClassName__secret`) to prevent accidental attribute collisions in subclasses.',
          '`@property` & `@mark.setter`: lets callers read/write `student.mark = 88` cleanly while routing every assignment—including inside `__init__`—through validation logic that raises `ValueError` on invalid values!',
          'Invariant Guarantee: validating inside the setter and calling `self.mark = mark` in `__init__` guarantees zero invalid `Student` objects can ever exist.',
        ],
        callout: 'Route `self.mark = mark` through your `@property` setter inside `__init__` so construction and mutation enforce the exact same invariant.',
      },
      {
        heading: "Searching a list of objects",
        body: "A list can hold objects such as Student instances. Search by comparing one field, such as student ID. Decide what should happen if the ID is missing.",
        bullets: [
          'Linear Search over `list[Student]`: `next((s for s in roster if s.student_id == target_id), None)` returns the matching object or `None` cleanly.',
          'Sorting Objects: `sorted(roster, key=lambda s: s.mark, reverse=True)` ranks students by score without mutating the roster.',
          'Indexing by Key: for frequent lookups by ID, maintain `by_id = {s.student_id: s for s in roster}` for O(1) retrieval.',
        ],
      },
    ],
    animationTitle: 'Enforcing Invariants with `@property` Encapsulation',
    animationSubtitle: 'See how `self.mark = value` routes both `__init__` and later edits through validation',
    animationSteps: [
      {
        label: '1. Construct Valid Object',
        nodes: ['Construct Valid Object', 'Reject Invalid Mutation', 'Computed Read-Only Property', 'Search & Rank Roster'],
        active: 0,
        detail: '`Student("S01", "Ada", 88)` invokes `__init__`, which assigns `self.mark = 88`. Backing field `_mark` is only written after validation succeeds.',
        formula: '__init__ -> self.mark = 88  |  @mark.setter checks 0 <= 88 <= 100 -> OK  |  self._mark = 88',
      },
      {
        label: '2. Reject Invalid Mutation',
        nodes: ['Construct Valid Object', 'Reject Invalid Mutation', 'Computed Read-Only Property', 'Search & Rank Roster'],
        active: 1,
        detail: 'Attempting `s.mark = 120` invokes the setter and raises `ValueError` immediately. Object state remains untouched (`s.mark == 88`)—invariant preserved!',
        formula: 's.mark = 120  |  @mark.setter checks 0 <= 120 <= 100 -> False!  |  Raises ValueError("Mark must be in 0..100")',
      },
      {
        label: '3. Computed Read-Only Property',
        nodes: ['Construct Valid Object', 'Reject Invalid Mutation', 'Computed Read-Only Property', 'Search & Rank Roster'],
        active: 2,
        detail: '`@property def grade(self)` derives `"A".."F"` live from `self._mark` so it can never go stale. Derived properties eliminate stale-cache bugs automatically.',
        formula: 's.mark = 72 -> s.grade == "A"  |  s.mark = 58 -> s.grade == "C" (always consistent!)',
      },
      {
        label: '4. Search & Rank Roster',
        nodes: ['Construct Valid Object', 'Reject Invalid Mutation', 'Computed Read-Only Property', 'Search & Rank Roster'],
        active: 3,
        detail: 'Store `Student` objects in a list, search by ID, and rank with `sorted(..., key=...)`. Clean `__repr__` makes debugging rosters effortless.',
        formula: 'find_by_id(roster, "S02") -> Student(S02, Tunde, 64, B)',
      },
    ],
    labPrompt: "Create sample student objects. Test a valid and invalid mark, and search for one present and one absent student ID.",
    starterCode: `class Student:
    def __init__(self, student_id: str, name: str, mark: float) -> None:
        self.student_id = student_id.strip().upper()
        self.name = name.strip()
        self.mark = mark  # routes through @mark.setter

    @property
    def mark(self) -> float:
        return self._mark

    @mark.setter
    def mark(self, value: float) -> None:
        if not isinstance(value, (int, float)) or not (0 <= value <= 100):
            raise ValueError(f"Invalid mark: {value} (must be 0..100)")
        self._mark = float(value)

    @property
    def grade(self) -> str:
        if self._mark >= 70: return "A"
        if self._mark >= 60: return "B"
        if self._mark >= 50: return "C"
        if self._mark >= 45: return "D"
        return "F"

    def __repr__(self) -> str:
        return f"Student({self.student_id!r}, {self.name!r}, {self._mark:.1f}, {self.grade!r})"

def find_student(roster: list[Student], sid: str) -> Student | None:
    target = sid.strip().upper()
    return next((s for s in roster if s.student_id == target), None)

roster = [Student("S01", "Ada", 88), Student("S02", "Tunde", 64), Student("S03", "Zainab", 47)]
print("Found S02:", find_student(roster, "s02"))
try:
    roster[0].mark = 150
except ValueError as err:
    print("Guard caught:", err)
print("S01 preserved:", roster[0])
`,
    labChecks: [
      {
        id: 'w11-find',
        label: 'Finds Student S02 case-insensitively with derived grade B',
        hint: "Output must include Student('S02', 'Tunde', 64.0, 'B').",
        verify: (_c, out) => out.includes("Student('S02', 'Tunde', 64.0, 'B')"),
      },
      {
        id: 'w11-guard',
        label: 'Rejects invalid mark 150 via @property setter',
        hint: 'Ensure Guard caught: Invalid mark: 150 appears.',
        verify: (_c, out) => out.includes('Guard caught: Invalid mark: 150'),
      },
      {
        id: 'w11-preserve',
        label: 'Preserves valid state (88.0, A) after failed mutation',
        hint: "Output must show S01 preserved: Student('S01', 'Ada', 88.0, 'A').",
        verify: (_c, out) => out.includes("Student('S01', 'Ada', 88.0, 'A')"),
      },
    ],
    quizzes: [
      {
        id: 'w11-q1',
        question: 'Why should `__init__` assign `self.mark = mark` instead of `self._mark = mark` when a `@mark.setter` exists?',
        options: [
          'Python forbids writing to `_mark` inside `__init__`',
          'So construction goes through the exact same validation rules as later attribute updates',
          'It runs faster than direct assignment',
          'It prevents `__repr__` from working',
        ],
        correctIndex: 1,
        explanation: 'Routing `self.mark = mark` through the property setter enforces the class invariant from the moment the object is born.',
      },
      {
        id: 'w11-q2',
        question: 'What does `self` represent inside an instance method of a Python class?',
        options: [
          'The class definition itself',
          'The specific object instance on which the method was invoked',
          'A global keyword reserved by CPython',
          'The parent module',
        ],
        correctIndex: 1,
        explanation: 'When you call `s.grade()`, Python binds `self` to `s` so the method accesses `s`’s own instance attributes.',
      },
      {
        id: 'w11-q3',
        question: 'What advantage does Python’s `@dataclass` decorator provide for record-like classes?',
        options: [
          'It automatically saves instances to SQL',
          'It auto-generates `__init__`, `__repr__`, and `__eq__` from type-annotated fields',
          'It forces all attributes to be global variables',
          'It disables type checking',
        ],
        correctIndex: 1,
        explanation: '`@dataclass` eliminates repetitive boilerplate while keeping clear typed schemas and readable representations.',
      },
      {
        id: 'w11-q4',
        question: 'In Python OOP naming conventions, what does a single leading underscore (e.g., `self._balance`) communicate?',
        options: [
          'The attribute is deleted after `__init__`',
          'The attribute is an internal implementation detail intended for access via public methods/properties',
          'The attribute is a constant integer',
          'The attribute is shared across all processes',
        ],
        correctIndex: 1,
        explanation: 'A single leading underscore signals non-public internal state by convention across the Python ecosystem.',
      },
    ],
    proofNote:
      'A class invariant `I(obj)` holds for the entire lifetime of an object when (1) `__init__` establishes `I(self)` (or raises before returning) and (2) every public method and `@property` setter preserves `I(self)` on all code paths.',
  },

  12: {
    week: 12,
    summary: "Save and read records. Handle file and conversion errors, and test the result.",
    concepts: [
      {
        heading: "Reading and writing records",
        body: "Open files with with so Python closes the file when the block ends. Use the csv module when records contain fields separated by commas. Validate each field after reading.",
        bullets: [
          'Context Manager Protocol: `with` calls `__enter__()` on entry and GUARANTEES `__exit__()` (closing the file and flushing OS buffers) on exit—even if an exception aborts the block.',
          'Modes: `"r"` (read), `"w"` (truncate & write), `"a"` (append), `"x"` (exclusive create—fails if file exists).',
          'Why `csv` Module Beats `line.split(",")`: `csv.DictReader` and `csv.DictWriter` properly handle quoted commas (`"Lovelace, Ada"`), embedded newlines, and header-name mapping.',
          'Always pass `newline=""` to `open()` when using Python’s `csv` module on Windows/cross-platform so blank rows are never inserted.',
        ],
      },
      {
        heading: "Handling exceptions",
        body: "Put a step that may fail in try. Handle known failures in a matching except block. An else block runs when the try block finishes without an exception. A finally block runs when control leaves the statement.",
        bullets: [
          'Full 4-Clause Structure: `try` (risky operation) → `except SpecificError as e` (handle failure) → `else` (runs ONLY if `try` succeeded with no exception) → `finally` (ALWAYS runs for cleanup).',
          'Catch Specific Exceptions: catch `FileNotFoundError`, `ValueError`, or `KeyError`—never bare `except:` which hides `KeyboardInterrupt` and typos like `NameError`!',
          'Raising Domain Errors: `raise ValueError("Score out of range")` signals contract violations immediately instead of letting corrupted data propagate downstream.',
          'Malformed CSV Recovery: log/count bad rows with `try: float(row["mark"]) except ValueError:` while cleanly loading valid rows.',
        ],
        callout: 'Never write a silent `except: pass` — it turns loud, fixable bugs into silent data corruption.',
      },
      {
        heading: "Tests and tracebacks",
        body: "A traceback shows the path to an exception. Read the final line for the type and message. Write tests for normal values, boundaries and bad input using unittest.",
        bullets: [
          '`unittest.TestCase`: group assertions (`assertEqual`, `assertAlmostEqual`, `assertRaises`) into repeatable `test_*` methods.',
          'Test Pyramid Coverage: every function needs (1) normal cases, (2) boundary cases (0, empty, max), and (3) invalid-input exception tests (`with self.assertRaises(ValueError):`).',
          'Reading Tracebacks Bottom-Up: the bottom line shows the exception type & message; the frames above show the exact call chain from entry point to failure line.',
          'Scientific Debugging (Breakpoints & Stepping): form a hypothesis, inspect state with breakpoints (`breakpoint()` / `pdb` commands `n`, `s`, `p var`, `c`), verify the root cause, fix it, and add a regression test.',
        ],
      },
    ],
    animationTitle: 'Lifecycle of `with open(...)` & `try / except / else / finally`',
    animationSubtitle: 'Trace how exceptions flow and why `finally` + `__exit__` always protect resources',
    animationSteps: [
      {
        label: '1. Enter `with` Context',
        nodes: ['Enter `with` Context', 'Parse Rows Defensively', '`else` vs. `finally`', 'Guaranteed `__exit__` Close'],
        active: 0,
        detail: '`open()` acquires an OS file handle and binds it to `f`. File descriptor is tracked by the context manager.',
        formula: 'with open("scores.csv", "r", encoding="utf-8", newline="") as f:  |      -> f.__enter__() returns stream',
      },
      {
        label: '2. Parse Rows Defensively',
        nodes: ['Enter `with` Context', 'Parse Rows Defensively', '`else` vs. `finally`', 'Guaranteed `__exit__` Close'],
        active: 1,
        detail: 'Valid rows parse cleanly; malformed row `"S03,Bad,NaN"` raises `ValueError` inside inner `try`. Granular exception handling prevents one corrupt line from crashing the entire batch.',
        formula: 'Row 1: S01, Ada, 88 -> OK  |  Row 2: S02, Bad, oops -> except ValueError -> skipped & logged',
      },
      {
        label: '3. `else` vs. `finally`',
        nodes: ['Enter `with` Context', 'Parse Rows Defensively', '`else` vs. `finally`', 'Guaranteed `__exit__` Close'],
        active: 2,
        detail: '`else` runs only if no exception escaped `try`; `finally` runs unconditionally. Keep `try:` blocks minimal so `except:` never catches unrelated bugs.',
        formula: 'No exception -> try -> else -> finally  |  Exception    -> try -> except -> finally',
      },
      {
        label: '4. Guaranteed `__exit__` Close',
        nodes: ['Enter `with` Context', 'Parse Rows Defensively', '`else` vs. `finally`', 'Guaranteed `__exit__` Close'],
        active: 3,
        detail: 'Leaving the `with` block closes `f` automatically—even on exceptions or `return`. Zero leaked file handles across all exit paths.',
        formula: 'f.__exit__() -> f.close() -> f.closed == True',
      },
    ],
    labPrompt: "Save and load the sample records. Try a missing file and a malformed row, then check which error path runs.",
    starterCode: `import csv
import io
import unittest

def load_valid_scores(csv_text: str) -> tuple[list[tuple[str, float]], int]:
    valid: list[tuple[str, float]] = []
    skipped = 0
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    for row in reader:
        try:
            score = float(row["mark"])
            if not (0 <= score <= 100):
                raise ValueError("out of range")
            valid.append((row["id"].strip(), score))
        except (KeyError, ValueError, TypeError):
            skipped += 1
    return valid, skipped

sample_csv = """id,mark
S01,88.5
S02,not_a_number
S03,105
S04,72.0
"""
records, bad_count = load_valid_scores(sample_csv)
print("Loaded:", records, "| Skipped:", bad_count)

class TestScoreLoader(unittest.TestCase):
    def test_valid_and_malformed(self):
        recs, bad = load_valid_scores(sample_csv)
        self.assertEqual(recs, [("S01", 88.5), ("S04", 72.0)])
        self.assertEqual(bad, 2)

    def test_empty_rows(self):
        recs, bad = load_valid_scores("id,mark\\n")
        self.assertEqual(recs, [])
        self.assertEqual(bad, 0)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestScoreLoader)
res = unittest.TextTestRunner(verbosity=0).run(suite)
print("Unit tests passed:", res.wasSuccessful(), "| Count:", res.testsRun)
`,
    labChecks: [
      {
        id: 'w12-csv',
        label: 'Loads valid CSV rows and skips 2 malformed/out-of-range rows',
        hint: "Output must show [('S01', 88.5), ('S04', 72.0)] and Skipped: 2.",
        verify: (_c, out) => out.includes("[('S01', 88.5), ('S04', 72.0)]") && out.includes('Skipped: 2'),
      },
      {
        id: 'w12-unittest',
        label: 'Executes unittest.TestCase suite with 2 passing tests',
        hint: 'Ensure Unit tests passed: True | Count: 2 appears.',
        verify: (_c, out) => out.includes('Unit tests passed: True | Count: 2'),
      },
      {
        id: 'w12-specific',
        label: 'Catches specific exceptions instead of bare except:',
        hint: 'Check code uses except (KeyError, ValueError, TypeError).',
        verify: (code) => code.includes('ValueError') && !/except\s*:/.test(code),
      },
    ],
    quizzes: [
      {
        id: 'w12-q1',
        question: 'Why is `with open(path, "r", encoding="utf-8") as f:` strongly preferred over calling `f = open(path); ...; f.close()`?',
        options: [
          'Files opened without `with` are read-only',
          '`with` guarantees `f.close()` runs automatically even if an exception occurs inside the block',
          '`with` encrypts the file contents',
          '`f.close()` is removed in Python 3.12',
        ],
        correctIndex: 1,
        explanation: 'The context manager protocol guarantees `__exit__` closes the file descriptor on every exit path, preventing resource leaks.',
      },
      {
        id: 'w12-q2',
        question: 'When does the `else:` block of a `try / except / else / finally` statement execute?',
        options: [
          'Always, even after an exception',
          'Only when an exception was caught',
          'Only when the `try:` block completed without raising any exception',
          'Only when `finally:` is omitted',
        ],
        correctIndex: 2,
        explanation: '`else:` runs strictly when `try:` succeeds cleanly; `finally:` runs unconditionally.',
      },
      {
        id: 'w12-q3',
        question: 'Why is a bare `except:` block considered an anti-pattern in Python?',
        options: [
          'It causes a SyntaxError',
          'It silently catches programmer bugs (`NameError`, `TypeError`) and system signals (`KeyboardInterrupt`)',
          'It cannot catch `ValueError`',
          'It runs slower than `if/else`',
        ],
        correctIndex: 1,
        explanation: 'Bare `except:` inherits from `BaseException`, swallowing `KeyboardInterrupt` and masking typos that should crash loudly during development.',
      },
      {
        id: 'w12-q4',
        question: 'How do you verify in `unittest.TestCase` that calling `factorial(-1)` raises `ValueError`?',
        options: [
          '`self.assertEqual(factorial(-1), ValueError)`',
          '`with self.assertRaises(ValueError): factorial(-1)`',
          '`self.assertFalse(factorial(-1))`',
          '`assert factorial(-1) == None`',
        ],
        correctIndex: 1,
        explanation: '`with self.assertRaises(ValueError):` passes iff the expected exception is raised inside the context block.',
      },
    ],
    proofNote:
      'A context manager enforces resource safety structurally: every acquisition (`__enter__`) is paired with a guaranteed release (`__exit__`), eliminating file-descriptor leaks across normal returns and exceptional unwind paths.',
  },

  13: {
    week: 13,
    summary: "Trace method selection and choose when to use inheritance or composition.",
    concepts: [
      {
        heading: "Base classes and method lookup",
        body: "In inheritance, a subclass uses behaviour from a base class. The method resolution order tells Python where to look for a method. super() continues the search along that order.",
        bullets: [
          'Base & Derived Classes: `class Rectangle(Shape):` inherits all attributes and methods of `Shape`; `isinstance(rect, Shape)` and `issubclass(Rectangle, Shape)` are both `True`.',
          'Cooperative `super().__init__(...)`: initializes the base class cleanly without hard-coding the parent class name—essential if the hierarchy evolves.',
          'C3 Linearization (`__mro__`): Python resolves attribute/method lookups by walking `cls.__mro__` from most-specific subclass up to `object`, guaranteeing a consistent diamond-inheritance order.',
          'Liskov Substitution Principle (LSP): any code expecting a `Shape` must work seamlessly when given a `Rectangle` or `Circle` without type-checking `if type(s) == ...`.',
        ],
      },
      {
        heading: "Overriding and duck typing",
        body: "A subclass can override a method by providing its own version. Which implementation runs depends on the object used in the call. Duck typing lets different types be used when they support the needed operation.",
        bullets: [
          'Dynamic Dispatch: Python resolves `s.area()` at RUNTIME on the concrete object’s class, not on the static variable annotation.',
          'Abstract Base Classes (`abc.ABC`, `@abstractmethod`): prevent instantiating an incomplete base class (`Shape()`) and force every concrete subclass to implement `area()`.',
          'Duck Typing ("If it walks like a duck and quacks like a duck..."): any object providing `.area()` works in `total_area(items)` even without inheriting from `Shape` (formalized statically via `typing.Protocol`).',
        ],
        callout: 'Prefer polymorphism (`s.area()`) over `if isinstance(s, Circle): ... elif isinstance(s, Rectangle): ...` — adding a new `Triangle` requires ZERO changes to existing loops!',
      },
      {
        heading: "Composition and inheritance",
        body: "Use inheritance to model a genuine is-a relationship. Use composition when one object contains another object as a part. A class diagram can show both relationships.",
        bullets: [
          'Inheritance ("is-a"): use when the subclass is genuinely a behavioral subtype of the base (`Circle` IS-A `Shape`).',
          'Composition ("has-a"): use when an object delegates work to modular helper components (`CourseRoster` HAS-A `CsvStorage` and a `list[Student]`). Composition makes swapping behaviors trivial at runtime.',
          'Fragile Base Class Problem: deep inheritance trees (4+ levels) couple subclasses tightly to parent internals; favor shallow hierarchies + composition.',
          'UML Class Diagrams: represent classes as 3-box rectangles (Name / Attributes / Methods), hollow-triangle arrows (`───▷`) for inheritance, and diamond arrows (`◆───`) for composition.',
        ],
      },
    ],
    animationTitle: 'Dynamic Dispatch Across a Polymorphic `Shape` List',
    animationSubtitle: 'One loop dispatches to `Rectangle.area()` and `Circle.area()` at runtime via MRO',
    animationSteps: [
      {
        label: '1. Abstract Base Contract',
        nodes: ['Abstract Base Contract', 'Subclass Overriding + `super()`', 'Polymorphic Loop Dispatch', 'Composition Alternative ("has-a")'],
        active: 0,
        detail: '`Shape(ABC)` declares `@abstractmethod def area(self) -> float`. Calling `Shape()` raises `TypeError`. Guarantees every concrete subclass implements `area()`.',
        formula: 'Shape (ABC)  |    └── @abstractmethod area() -> float',
      },
      {
        label: '2. Subclass Overriding + `super()`',
        nodes: ['Abstract Base Contract', 'Subclass Overriding + `super()`', 'Polymorphic Loop Dispatch', 'Composition Alternative ("has-a")'],
        active: 1,
        detail: '`Rectangle(Shape)` and `Circle(Shape)` call `super().__init__(name)` and override `area()`. Python looks up methods left-to-right in `__mro__`.',
        formula: 'Rectangle.__mro__ = (Rectangle, Shape, ABC, object)  |  Circle.__mro__    = (Circle, Shape, ABC, object)',
      },
      {
        label: '3. Polymorphic Loop Dispatch',
        nodes: ['Abstract Base Contract', 'Subclass Overriding + `super()`', 'Polymorphic Loop Dispatch', 'Composition Alternative ("has-a")'],
        active: 2,
        detail: '`for s in shapes: total += s.area()` resolves each object’s concrete method dynamically. Open/Closed Principle: add `Triangle(Shape)` with zero edits to the loop!',
        formula: 's = Rectangle(4, 5) -> Rectangle.area() -> 20.00  |  s = Circle(3)       -> Circle.area()    -> 28.27',
      },
      {
        label: '4. Composition Alternative ("has-a")',
        nodes: ['Abstract Base Contract', 'Subclass Overriding + `super()`', 'Polymorphic Loop Dispatch', 'Composition Alternative ("has-a")'],
        active: 3,
        detail: 'A `Canvas` object HAS-A list of `Shape` objects rather than inheriting from `list`. Favor composition over inheritance when assembling systems from parts.',
        formula: 'Canvas ◆─── list[Shape]  |  canvas.total_area() -> 48.27',
      },
    ],
    labPrompt: "Run the shape examples. Calculate an expected result for each shape and check that the program calls the matching method.",
    starterCode: `from abc import ABC, abstractmethod
import math

class Shape(ABC):
    def __init__(self, label: str) -> None:
        self.label = label

    @abstractmethod
    def area(self) -> float:
        ...

class Rectangle(Shape):
    def __init__(self, width: float, height: float) -> None:
        super().__init__("Rectangle")
        if width <= 0 or height <= 0:
            raise ValueError("Dimensions must be positive")
        self.width = width
        self.height = height

    def area(self) -> float:
        return self.width * self.height

class Circle(Shape):
    def __init__(self, radius: float) -> None:
        super().__init__("Circle")
        if radius <= 0:
            raise ValueError("Radius must be positive")
        self.radius = radius

    def area(self) -> float:
        return math.pi * (self.radius ** 2)

shapes: list[Shape] = [Rectangle(4, 5), Circle(3)]
for s in shapes:
    print(f"{s.label}: area = {s.area():.2f}")
total = sum(s.area() for s in shapes)
print(f"Total polymorphic area: {total:.2f}")
print("Circle MRO:", [cls.__name__ for cls in Circle.__mro__])
`,
    labChecks: [
      {
        id: 'w13-areas',
        label: 'Dispatches Rectangle (20.00) and Circle (28.27) areas polymorphically',
        hint: 'Check Rectangle: area = 20.00 and Circle: area = 28.27.',
        verify: (_c, out) => out.includes('Rectangle: area = 20.00') && out.includes('Circle: area = 28.27'),
      },
      {
        id: 'w13-total',
        label: 'Computes combined polymorphic area = 48.27',
        hint: 'Ensure Total polymorphic area: 48.27 appears.',
        verify: (_c, out) => out.includes('Total polymorphic area: 48.27'),
      },
      {
        id: 'w13-mro',
        label: 'Inspects C3 Method Resolution Order for Circle',
        hint: "Circle MRO should list ['Circle', 'Shape', 'ABC', 'object'].",
        verify: (_c, out) => out.includes("['Circle', 'Shape', 'ABC', 'object']"),
      },
    ],
    quizzes: [
      {
        id: 'w13-q1',
        question: 'What happens if you try to instantiate a class inheriting from `abc.ABC` that still has an unimplemented `@abstractmethod`?',
        options: [
          'It creates an object with `None` methods',
          'Python raises `TypeError` at instantiation time',
          'It silently skips the abstract method',
          'It raises `SyntaxError`',
        ],
        correctIndex: 1,
        explanation: '`abc.ABC` enforces the interface contract by raising `TypeError: Can\'t instantiate abstract class ...` until all abstract methods are implemented.',
      },
      {
        id: 'w13-q2',
        question: 'What does `super().__init__(label)` do inside a subclass?',
        options: [
          'Creates a separate unrelated parent object',
          'Delegates initialization to the next class in the C3 Method Resolution Order (`__mro__`)',
          'Deletes the parent class attributes',
          'Makes the subclass immutable',
        ],
        correctIndex: 1,
        explanation: '`super()` resolves the next method in `cls.__mro__`, supporting clean single and cooperative multiple inheritance.',
      },
      {
        id: 'w13-q3',
        question: 'Which design relationship is best modelled with COMPOSITION rather than inheritance?',
        options: [
          '`Circle` and `Shape`',
          '`Dog` and `Animal`',
          '`LibraryInventory` containing a `list[Book]` and a `CsvRepository`',
          '`ValueError` and `Exception`',
        ],
        correctIndex: 2,
        explanation: 'A `LibraryInventory` HAS-A collection of books and HAS-A storage repository; it is NOT a subtype of a CSV file.',
      },
      {
        id: 'w13-q4',
        question: 'What is "duck typing" in Python?',
        options: [
          'Restricting functions to accept only subclasses of `object`',
          'Judging an object’s suitability by the methods/attributes it supports rather than its explicit class hierarchy',
          'Converting every type to `str` automatically',
          'Declaring static C++ templates',
        ],
        correctIndex: 1,
        explanation: 'With duck typing, any object implementing `.area()` can participate in `sum(s.area() for s in shapes)` regardless of its base class.',
      },
    ],
    proofNote:
      'Polymorphic dispatch satisfies the Open/Closed Principle: a function `total_area(shapes)` is closed for modification yet open for extension to any new `Shape` subtype obeying the `area() -> float` Liskov contract.',
  },

  14: {
    week: 14,
    summary: "Combine input, data modelling, saving and testing in a complete project. Practise tracing code for the final exam.",
    concepts: [
      {
        heading: "Planning the project",
        body: "Give each part of the program a clear task. The menu reads the user’s choice. A function checks input and applies the rules. The storage code saves and loads records.",
        bullets: [
          '1. Domain Model Layer (`models.py`): `@dataclass` or encapsulated classes (`StudentRecord`, `Book`, `Expense`) with `@property` invariants and pure methods.',
          '2. Service / Analytics Layer (`service.py`): pure functions for search, sorting, summary statistics, and validation—100% unit-testable with zero I/O.',
          '3. Persistence Layer (`storage.py`): context-managed UTF-8 CSV save/load with explicit `FileNotFoundError` and `ValueError` recovery.',
          '4. CLI Presentation Layer (`main.py`): thin sentinel-controlled menu loop guarded by `if __name__ == "__main__":` that formats outputs and catches user errors gracefully.',
        ],
      },
      {
        heading: "Reviewing and testing the code",
        body: "Test each requirement and record expected and actual results. Refactoring improves the structure while keeping the same behaviour. Run the tests after you change the structure.",
        bullets: [
          'PEP 8 & Modularity Check: descriptive names, short single-purpose functions (< 30 lines), docstrings, type hints, zero magic numbers, and zero global mutable state.',
          'Defensive Audit: no bare `except:`, no mutable default arguments, no `[[0]*n]*n` aliasing, `math.isclose` / `Decimal` where precision matters, `with open(..., encoding="utf-8")`.',
          'Test Evidence Package: run `python -m unittest discover -v` and include normal, boundary, empty-dataset, and invalid-input assertions.',
          'Academic Integrity & Attribution: document any external reference or standard-library pattern used and be prepared to trace and modify every function live during oral defence.',
        ],
      },
      {
        heading: "Tracing code for the final exam",
        body: "In an exam trace, start with the given input. Follow one statement at a time and write down values that change. Record which branch runs and what each function returns.",
        bullets: [
          'Trace Objects, Not Just Names: draw arrows from names to heap objects whenever lists, dicts, or function parameters appear.',
          'Watch High-Yield Traps: `-7 // 2 == -4`, `-2 ** 2 == -4`, `list.sort()` returns `None`, mutable default arguments persist, shallow copy shares inner lists, `for ... else:` runs only on no-break.',
          'Time & Space Complexity Readiness: justify why `set`/`dict` lookup is O(1), binary search is O(log n), linear search & `"".join()` are O(n), and nested loops / insertion sort worst-case are O(n²).',
        ],
      },
    ],
    animationTitle: '4-Layer Capstone Request Flow (Student Results Manager)',
    animationSubtitle: 'Follow one menu action cleanly across CLI → Service → Model → CSV Storage',
    animationSteps: [
      {
        label: '1. CLI Parses & Dispatches',
        nodes: ['CLI Parses & Dispatches', 'Model Enforces Invariant', 'Service Updates & Indexes', 'Persistence Writes UTF-8 CSV'],
        active: 0,
        detail: 'User selects `"Add Student"` in the sentinel loop; CLI collects raw strings. CLI owns `input()`/`print()` only—zero business formulas here.',
        formula: 'CLI -> raw("S05", "Chidi", "82.5") -> delegates to Service',
      },
      {
        label: '2. Model Enforces Invariant',
        nodes: ['CLI Parses & Dispatches', 'Model Enforces Invariant', 'Service Updates & Indexes', 'Persistence Writes UTF-8 CSV'],
        active: 1,
        detail: '`Student("S05", "Chidi", 82.5)` validates `0 <= mark <= 100` via `@property`. Invalid input raises `ValueError` caught cleanly by CLI.',
        formula: 'Model -> Student(S05, Chidi, 82.5, grade="A") created safely',
      },
      {
        label: '3. Service Updates & Indexes',
        nodes: ['CLI Parses & Dispatches', 'Model Enforces Invariant', 'Service Updates & Indexes', 'Persistence Writes UTF-8 CSV'],
        active: 2,
        detail: 'Service checks duplicate ID in O(1) dict, inserts record, and computes class GPA. Pure Python logic—verified by `unittest` in < 5 ms.',
        formula: 'Service -> records["S05"] = student -> avg = 76.40',
      },
      {
        label: '4. Persistence Writes UTF-8 CSV',
        nodes: ['CLI Parses & Dispatches', 'Model Enforces Invariant', 'Service Updates & Indexes', 'Persistence Writes UTF-8 CSV'],
        active: 3,
        detail: 'Storage saves all records inside `with open(..., "w", encoding="utf-8", newline="")`. Clean separation makes swapping CSV for JSON or SQLite a 1-file change.',
        formula: 'Storage -> students.csv saved (5 rows) -> closed cleanly',
      },
    ],
    labPrompt: "Choose a project in the studio. Build one feature at a time and prepare a demonstration, test evidence and a short explanation of your design.",
    starterCode: `import csv
import io

class ResultRecord:
    def __init__(self, sid: str, name: str, mark: float) -> None:
        if not (0 <= mark <= 100):
            raise ValueError("Mark must be 0..100")
        self.sid = sid.strip().upper()
        self.name = " ".join(name.split()).title()
        self.mark = float(mark)

    @property
    def grade(self) -> str:
        return "A" if self.mark >= 70 else "B" if self.mark >= 60 else "C" if self.mark >= 50 else "D" if self.mark >= 45 else "F"

class ResultsManager:
    def __init__(self) -> None:
        self._records: dict[str, ResultRecord] = {}

    def add(self, rec: ResultRecord) -> None:
        if rec.sid in self._records:
            raise ValueError(f"Duplicate ID: {rec.sid}")
        self._records[rec.sid] = rec

    def to_csv(self) -> str:
        buf = io.StringIO()
        writer = csv.DictWriter(buf, fieldnames=["sid", "name", "mark", "grade"])
        writer.writeheader()
        for r in sorted(self._records.values(), key=lambda x: x.sid):
            writer.writerow({"sid": r.sid, "name": r.name, "mark": f"{r.mark:.1f}", "grade": r.grade})
        return buf.getvalue().strip()

    def mean_mark(self) -> float:
        if not self._records:
            return 0.0
        return sum(r.mark for r in self._records.values()) / len(self._records)

mgr = ResultsManager()
mgr.add(ResultRecord("s02", "tunde  bello", 64.0))
mgr.add(ResultRecord("s01", "ada lovelace", 88.0))
print(f"Class mean: {mgr.mean_mark():.2f}")
print(mgr.to_csv())
`,
    labChecks: [
      {
        id: 'w14-mean',
        label: 'Computes class mean accurately across managed records (76.00)',
        hint: 'Ensure Class mean: 76.00 appears.',
        verify: (_c, out) => out.includes('Class mean: 76.00'),
      },
      {
        id: 'w14-csv',
        label: 'Exports sorted UTF-8 CSV with normalized names and derived grades',
        hint: 'S01,Ada Lovelace,88.0,A should appear before S02,Tunde Bello,64.0,B.',
        verify: (_c, out) => out.includes('S01,Ada Lovelace,88.0,A') && out.includes('S02,Tunde Bello,64.0,B'),
      },
      {
        id: 'w14-dup',
        label: 'Enforces duplicate-ID protection via ValueError',
        hint: 'Check that ResultsManager.add guards against duplicate sid.',
        verify: (code) => code.includes('Duplicate ID') && code.includes('raise ValueError'),
      },
    ],
    quizzes: [
      {
        id: 'w14-q1',
        question: 'Why should core calculation and storage functions avoid calling `input()` and `print()` directly?',
        options: [
          'Python forbids `print()` inside imported modules',
          'Decoupling domain logic from CLI I/O makes functions reusable and directly testable with `unittest`',
          '`input()` only works in Week 4',
          'It reduces RAM usage by 90%',
        ],
        correctIndex: 1,
        explanation: 'Pure domain and service functions that accept parameters and return values can be tested automatically without mocking terminal stdin/stdout.',
      },
      {
        id: 'w14-q2',
        question: 'What is the purpose of `if __name__ == "__main__":` at the bottom of a Python module?',
        options: [
          'It is required before any `def` statement',
          'It runs CLI entry-point code ONLY when executed as a script, not when imported by tests or other modules',
          'It compiles the script to C++',
          'It catches all runtime exceptions',
        ],
        correctIndex: 1,
        explanation: 'When imported, `__name__` is the module name; when run directly, `__name__ == "__main__"`, keeping imports side-effect-free.',
      },
      {
        id: 'w14-q3',
        question: 'During a code review, you spot `def add_record(rec, store=[]):`. What is the correct refactoring?',
        options: [
          'Change `store=[]` to `store={}`',
          'Use `store: list | None = None` and initialize `if store is None: store = []` inside the function',
          'Make `store` a global variable',
          'Use a tuple instead of a list and call `store.append(rec)`',
        ],
        correctIndex: 1,
        explanation: 'Defaulting to `None` and allocating a fresh list inside the function eliminates shared mutable-default state across calls.',
      },
      {
        id: 'w14-q4',
        question: 'Which combination of data structures gives O(1) lookup by student ID AND clean CSV export sorted by ID?',
        options: [
          'Store in a `dict[str, Student]` and iterate `sorted(records.values(), key=lambda s: s.sid)` during export',
          'Store in a single concatenated string',
          'Store in a `set` of unhashable lists',
          'Store in a tuple and rebuild it on every edit',
        ],
        correctIndex: 0,
        explanation: 'A `dict` keyed by `sid` provides O(1) insertion/lookup/duplicate checks, and sorting on export produces deterministic CSV output in O(n log n).',
      },
    ],
    proofNote:
      'Separating an application into Model (invariants), Service (pure algorithms), Storage (context-managed persistence), and CLI (presentation) turns a fragile script into maintainable, verifiable software.',
  },
};
