export const LESSON_NOTES_WEEKS_8_TO_14: Record<number, string[][]> = {
  8: [
    [
      'Understanding how CPython actually stores a `list` in memory turns Big-O performance from memorization into pure intuition. Internally, a Python list is NOT a linked list—it is a contiguous dynamic array of object pointers (`PyObject**`) with overallocated spare slots at the tail.',
      'Because pointers sit side by side in contiguous memory, random access `a[i]`, negative indexing `a[-1]`, `len(a)`, tail removal `a.pop()`, and amortized `a.append(x)` all execute in constant O(1) time. Conversely, inserting or popping at the front (`a.insert(0, x)` or `a.pop(0)`) must shift every subsequent pointer one slot over, costing linear O(n) time.',
      'Pay close attention to bounds safety and mutation contracts. Direct indexing past the end (`a[len(a)]`) raises `IndexError`, whereas slicing (`a[start:stop:step]`) clamps gracefully to the sequence boundaries and allocates a brand-new shallow copy of the slice.',
      'Finally, never confuse in-place mutation with returning a new object: `nums.sort()` mutates `nums` in place and returns `None`. Writing `nums = nums.sort()` silently replaces your list with `None`! Whenever you want to preserve the original list, call `sorted(nums)` instead.',
    ],
    [
      'Python offers multiple sequence types so you can match mutability and memory layout to your problem. A `tuple` is an immutable sequence ideal for fixed records like `(x, y)` coordinates or `(student_id, mark)` pairs: immutability prevents accidental edits, speeds up allocation, and allows tuples of hashable elements to serve as dictionary keys. Just remember that a single-element tuple MUST include a trailing comma: `(42,)`, because `(42)` is merely a parenthesized integer.',
      'When storing tens of thousands of homogeneous numbers, the standard library `array.array("d", ...)` packs raw unboxed 64-bit C doubles into contiguous memory rather than allocating separate Python `float` wrapper objects—cutting memory overhead by roughly three to four times.',
      'When building 2D tables (nested lists), avoid the classic multiplication trap: `grid = [[0] * 3] * 3` creates three references to the EXACT SAME inner list, so setting `grid[0][0] = 9` corrupts every row simultaneously! Always write a list comprehension: `[[0] * 3 for _ in range(3)]`.',
      'List comprehensions (`[s for s in scores if s >= 50]`) express filter-and-transform pipelines declaratively, run faster than manual `append` loops, and read almost like mathematical set-builder notation.',
    ],
    [
      'Searching and sorting are where algorithmic thinking produces dramatic real-world speedups. Linear search inspects elements one by one in O(n) time—simple and completely general, requiring zero assumptions about input order.',
      'Binary search achieves exponential speedup—O(log n)—by maintaining an active interval `[lo, hi]`, probing `mid = (lo + hi) // 2`, and discarding half of the remaining elements on every comparison. On one million sorted records, linear search may need 1,000,000 checks whereas binary search finishes in at most 20! The non-negotiable precondition, however, is that the input MUST already be sorted; running binary search on unsorted data silently returns wrong answers.',
      'For elementary sorting, insertion sort builds a sorted prefix `a[0..i-1]` one element at a time, shifting larger elements right to insert `key = a[i]` into place. Although worst-case O(n²) on reverse-sorted arrays, insertion sort is stable (preserving equal-key order) and O(n) on nearly sorted inputs.',
      'In production Python, `sorted(data, key=..., reverse=...)` uses Timsort—an adaptive, stable O(n log n) hybrid of merge sort and insertion sort engineered specifically to exploit pre-sorted runs in real-world data.',
    ],
  ],
  9: [
    [
      'One of Python 3’s greatest architectural strengths is drawing an unbreakable line between abstract Unicode text (`str`) and raw binary sequences (`bytes`). A `str` is a sequence of Unicode code points—never raw ASCII bytes—and Python has no separate `char` type; a single character is simply a `str` of length 1.',
      'You can inspect the exact integer code point of any character with `ord(ch)` and convert back with `chr(code)`: `ord("A")` is `65`, while the Naira symbol `ord("₦")` is `8358`. When text leaves RAM to be written to disk or sent across a network, it must be encoded into bytes—almost universally via UTF-8 (`text.encode("utf-8")`).',
      'Notice the critical consequence for systems programming: UTF-8 uses 1 byte for ASCII characters (0–127) and 2 to 4 bytes for non-ASCII symbols. Thus `"₦500"` has `len("₦500") == 4` characters, yet `len("₦500".encode("utf-8")) == 6` bytes!',
      'Never assume one character equals one byte, and always pass `encoding="utf-8"` explicitly when reading or writing files so your code behaves identically across Windows, Linux, and macOS.',
    ],
    [
      'Strings in Python are strictly immutable: once a `str` object is created in memory, you cannot overwrite a character at `s[0]`. Immutability guarantees that strings can safely be hashed as dictionary keys and shared internally via CPython string interning without fear of silent corruption.',
      'Because strings are immutable, every string method—`s.strip()`, `s.upper()`, `s.replace()`—allocates and returns a NEW string without modifying `s`. Calling `name.strip()` on a line by itself without assigning `name = name.strip()` is a classic no-op bug.',
      'Immutability also creates a major performance pitfall when building large strings inside a loop. Writing `result += chunk` repeatedly copies the entire growing prefix on every iteration, degrading runtime to quadratic O(n²).',
      'The idiomatic linear O(n) pattern is to append chunks to a Python list and assemble them once with `"".join(parts)`. `join()` computes the exact final byte size in a single pass, allocates one buffer, and copies each chunk exactly once.',
    ],
    [
      'Real-world user input and raw files rarely arrive neatly formatted—they contain leading tabs, doubled spaces, stray punctuation, and inconsistent capitalization. Python’s built-in string methods compose into crisp, reliable normalization pipelines.',
      'Compare `s.split()` with `s.split(" ")`: calling `.split()` with NO arguments collapses ANY run of whitespace (spaces, tabs, newlines) and trims both ends automatically, making `" ".join(raw.split()).title()` the cleanest one-line name normalizer in Python.',
      'When searching substrings, remember the difference between `s.find(sub)` (returns `-1` when absent) and `s.index(sub)` (raises `ValueError` when absent), and use `sub in s` whenever you only need a Boolean membership check. For case-insensitive matching across international Unicode alphabets, prefer `s.casefold()` over `s.lower()`.',
      'Finally, when testing phrase palindromes, filter down to normalized alphanumeric characters (`"".join(ch.casefold() for ch in text if ch.isalnum())`) before comparing with `cleaned[::-1]` so punctuation, spaces, and empty strings are handled consistently.',
    ],
  ],
  10: [
    [
      'If lists are the workhorse of ordered sequences, dictionaries (`dict`) are the beating heart of Python itself—even module namespaces and object attributes are stored in dictionaries. Internally, a Python `dict` is a compact open-addressing hash table that preserves insertion order while delivering constant O(1) average-time lookup, insertion, and deletion.',
      'That O(1) speed rests on the hashability contract: a dictionary key must provide a `hash(k)` that NEVER changes during the object’s lifetime, and whenever `a == b`, `hash(a) == hash(b)` must hold. Immutable types (`int`, `str`, `float`, `tuple` of hashables) satisfy this contract; mutable `list`, `dict`, and `set` objects do not, which is why Python raises `TypeError: unhashable type` if you try to use a list as a key.',
      'Write defensive dictionary lookups every day: instead of risking a `KeyError` with `counts[word]`, use `counts.get(word, 0)`—so counting word frequencies becomes the crisp one-liner `counts[word] = counts.get(word, 0) + 1`.',
      'Also note that `d.keys()`, `d.values()`, and `d.items()` return lightweight dynamic views in O(1) time without copying the underlying entries.',
    ],
    [
      'A `set` is essentially a hash table storing unique keys with no associated values. Whenever your algorithm asks "have I already seen this student ID?", checking `sid in seen_set` takes O(1) average time instead of scanning an entire list in O(n) time—turning minutes into milliseconds on large datasets.',
      'Watch one tiny syntax detail: `{}` always creates an empty DICTIONARY, never an empty set! Always write `seen = set()` to initialize an empty set.',
      'Sets also bring clean mathematical set algebra directly into Python syntax: union (`A | B`), intersection (`A & B`), difference (`A - B`), symmetric difference (`A ^ B`), and subset testing (`A <= B`). Computing students enrolled in both CS and Mathematics is literally `cs_ids & math_ids`.',
      'When you need to deduplicate items while keeping their original order of first appearance, `list(dict.fromkeys(items))` works in O(n) time; and when you need a set that can itself be used as a dictionary key, reach for immutable `frozenset`.',
    ],
    [
      'Every Python programmer eventually encounters a baffling bug where editing one list mysteriously alters another variable ten lines away. The root cause is aliasing: in Python, `b = a` NEVER copies an object—it simply binds a second name to the exact same object in memory (`b is a` is `True`).',
      'Keep object identity (`is`) strictly separate from value equality (`==`). Two separately constructed lists `[1, 2]` and `[1, 2]` satisfy `a == b` (`True`) yet `a is b` (`False`). Reserve `is` exclusively for singletons like `None` (`if x is None:`), and always use `==` for numbers, strings, and collections.',
      'Even when you explicitly copy a container via `a.copy()`, `list(a)`, or `a[:]`, Python performs a SHALLOW copy: it allocates a new outer list, but every inner nested list or dictionary is STILL shared by reference! Mutating `shallow[0].append(99)` mutates `orig[0]` too. To achieve complete isolation on nested mutable data, use `copy.deepcopy(a)`.',
      'Under the hood, CPython manages object lifetimes automatically via reference counting (freeing an object immediately when its last reference disappears) backed by a generational cyclic garbage collector that detects and frees unreachable reference cycles.',
    ],
  ],
  11: [
    [
      'Plain dictionaries are convenient for ad-hoc scripts, but they offer zero schema enforcement: a typo like `student["mrak"] = 85` silently inserts a stray key instead of updating `"mark"`. Classes solve this by bundling a fixed blueprint of attributes together with the cohesive methods that operate on them.',
      'Keep the distinction between a class and its instances crisp: `class Student:` defines the shared blueprint and methods once, while calling `Student("S01", "Ada", 88)` allocates a new instance with its own attribute state and runs `__init__(self, ...)` to initialize it. That first parameter `self` is simply the explicit reference to the specific instance being operated on.',
      'For clean data-centric records, Python’s `@dataclass` decorator (from `dataclasses`) automatically generates `__init__`, `__repr__`, and `__eq__` from type-annotated fields—saving boilerplate while keeping your domain schema crystal clear.',
      'Whenever you author a custom class, always implement `__repr__` so printing a list of objects shows meaningful diagnostics (`Student(\'S01\', \'Ada\', 88.0, \'A\')`) instead of opaque memory addresses like `<Student object at 0x...>`.',
    ],
    [
      'Encapsulation is the discipline of protecting an object’s internal invariants behind a controlled public interface so that an object can NEVER enter an impossible state—such as a student holding a score of `150` or a negative account balance.',
      'Python communicates visibility through clear conventions: a single leading underscore (`self._mark`) signals internal backing state not meant for direct external manipulation, while a double leading underscore (`self.__secret`) invokes name mangling (`_ClassName__secret`) to prevent accidental collisions in subclasses.',
      'The crown jewel of Pythonic encapsulation is `@property` paired with `@mark.setter`. Callers still write clean attribute syntax (`student.mark = 88`), yet behind the scenes every assignment executes your validation logic and raises `ValueError` immediately on out-of-range inputs—leaving the existing valid state untouched.',
      'Always assign `self.mark = mark` inside `__init__` (rather than bypassing the setter with `self._mark = mark`) so object construction and later updates enforce the exact same invariant. Likewise, compute derived values like `grade` via a read-only `@property` so they can never fall out of sync with `_mark`.',
    ],
    [
      'Real programs rarely hold a single object in isolation—they manage collections of domain objects such as `roster: list[Student]` or `by_id: dict[str, Student]`.',
      'Keeping entity logic inside `Student` and collection queries in clean helper functions keeps responsibilities sharp. Searching a small list by normalized ID is concise with a generator expression: `next((s for s in roster if s.student_id == target), None)` returns the matching `Student` or `None` cleanly without manual flag variables.',
      'Ranking students by score without mutating the roster is one readable line: `sorted(roster, key=lambda s: s.mark, reverse=True)`.',
      'And when a roster grows to thousands of records with frequent ID lookups, indexing into `dict[str, Student]` upgrades search from O(n) linear scans to O(1) hash lookups while keeping every `Student` object’s invariants intact.',
    ],
  ],
  12: [
    [
      'Variables in RAM evaporate the instant your program exits; files give software durable memory. Whenever you open a file in Python, ALWAYS use a `with` context manager—`with open(path, mode, encoding="utf-8", newline="") as f:`—so the operating system file handle is guaranteed to flush and close automatically when the block exits, even if an exception aborts execution halfway through.',
      'Understand the core file modes: `"r"` reads existing text, `"w"` truncates and writes fresh output, `"a"` appends to the end, and `"x"` creates exclusively (raising `FileExistsError` if the file already exists). Always specify `encoding="utf-8"` explicitly rather than relying on platform-dependent OS defaults.',
      'For tabular records, resist the temptation to parse CSV files with `line.split(",")`. Real CSV data contains quoted fields with embedded commas—like `"Lovelace, Ada"`—and header re-ordering that break naive splitting immediately.',
      'Instead, use Python’s standard-library `csv.DictReader` and `csv.DictWriter` with `newline=""` in `open()`. They handle quoting, escaping, and column-name mapping cleanly across every operating system.',
    ],
    [
      'Exception handling is how resilient software turns unexpected failures—missing files, locked directories, corrupt CSV rows—into controlled recovery rather than unhandled crashes. Python embraces EAFP ("Easier to Ask Forgiveness than Permission"): attempt the operation inside `try:` and handle SPECIFIC anticipated failure modes cleanly.',
      'Know the exact role of all four clauses: `try:` wraps the minimal risky operation; `except SpecificError as err:` handles that exact failure; `else:` executes ONLY if `try:` raised no exception; and `finally:` executes unconditionally for cleanup.',
      'Never write a bare `except:` or silent `except Exception: pass`. A bare `except:` catches `KeyboardInterrupt` and hides real programmer mistakes like `NameError` typos, turning loud, easy-to-fix bugs into silent data corruption.',
      'When validating CSV files, catch `(KeyError, ValueError, TypeError)` per row so one malformed record is logged and skipped cleanly while every valid student record loads intact—and use `raise ValueError(...)` in your own functions to reject broken contracts at the boundary.',
    ],
    [
      'Manual ad-hoc `print()` checks collapse the moment you refactor code: you forget to re-test edge cases and silently re-introduce old bugs. Automated unit testing with Python’s built-in `unittest.TestCase` verifies normal, boundary, empty-input, and invalid-input paths in milliseconds every time you make a change.',
      'Design every test suite around three pillars: normal representative inputs (`assertEqual`, `assertAlmostEqual`), boundary conditions (empty CSV, score `0` and `100`), and error contracts (`with self.assertRaises(ValueError):`).',
      'When a test or script does fail, read the Python traceback from the BOTTOM UP: the final line tells you WHAT exception occurred and why, and the stack frames immediately above pinpoint the exact file, line number, and call chain that led there.',
      'For stubborn logic bugs, replace guesswork with scientific debugging: set a breakpoint (`breakpoint()` or IDE debugger), step line by line (`n`, `s`), inspect live variable state (`p var`), confirm the exact line where actual state diverges from your trace table, fix the root cause, and lock in a regression test so that bug can never return.',
    ],
  ],
  13: [
    [
      'Inheritance models genuine specialization—an "is-a" relationship—where a derived class like `Rectangle` or `Circle` inherits shared attributes and contracts from a base class like `Shape` while adding its own specialized dimensions and formulas.',
      'Inside a subclass `__init__`, always delegate base initialization via `super().__init__(...)` rather than hard-coding the parent class name. `super()` walks Python’s deterministic C3 Method Resolution Order—inspectable via `Class.__mro__`—which guarantees every ancestor in a hierarchy is visited in a consistent, predictable order.',
      'Verify your inheritance design against the Liskov Substitution Principle: any function written to accept a `Shape` must work seamlessly when handed a `Rectangle`, `Circle`, or any future subclass without sneaking in `if type(s) == ...` special cases.',
      'If a subclass breaks the parent’s contract or has to disable inherited methods, that is a clear warning sign that inheritance was the wrong relationship.',
    ],
    [
      'Polymorphism—literally "many forms"—is the real payoff of clean interfaces. When `Rectangle` and `Circle` both override `area()`, a single loop `sum(s.area() for s in shapes)` dynamically dispatches each call at runtime to the exact concrete class’s implementation.',
      'Compare that with procedural type-switching (`if isinstance(s, Rectangle): ... elif isinstance(s, Circle): ...`). Every time you add a new `Triangle`, a type-switching codebase forces you to hunt down and edit every `if/elif` chain across the project. With polymorphism, adding `Triangle(Shape)` requires ZERO edits to existing summation or reporting code.',
      'To make base contracts airtight, inherit from `abc.ABC` and decorate required methods with `@abstractmethod`. Python then refuses to instantiate an incomplete `Shape()` directly and raises `TypeError` immediately if any subclass forgets to implement `area()`.',
      'Python also supports duck typing—if an unrelated `PlotPolygon` class implements `.area() -> float`, it works seamlessly in `sum(item.area() for item in items)` even without inheriting from `Shape`.',
    ],
    [
      'Knowing when NOT to use inheritance is just as important as knowing how to write it. Beginners often inherit merely to reuse a few helper methods—for example, making `StudentManager` inherit from `list` or `CsvFile`. That creates tight coupling and exposes inappropriate methods to callers.',
      'Apply the golden rule of OOP architecture: favor composition ("has-a") over inheritance ("is-a") whenever you are assembling a system from collaborating parts. A `ResultsManager` HAS-A dictionary of `Student` objects and HAS-A `CsvStorage` helper—it IS NOT a dictionary or a CSV file.',
      'Composition lets you swap storage backends (CSV today, JSON or SQLite tomorrow) without rewriting a single line of domain logic, and keeps class hierarchies shallow and easy to reason about.',
      'Before coding a multi-class module, sketch a quick UML class diagram: three-compartment boxes (Class Name, Attributes, Methods), hollow-triangle arrows (`───▷`) for inheritance, and filled-diamond arrows (`◆───`) for composition. Five minutes on paper saves hours of tangled refactoring.',
    ],
  ],
  14: [
    [
      'Every concept you studied across Weeks 1 through 13 converges in your capstone application—whether you build a Student Results Manager, a Library Inventory system, or an Expense Tracker. What elevates a student script into real software engineering is layered architecture: clean separation of concerns.',
      'Divide your project into four focused layers. First, the Domain Model layer (`models.py`) defines encapsulated classes or `@dataclass` entities with `@property` invariants. Second, the Service layer (`service.py`) houses pure business logic—searching, sorting, duplicate-ID checks, and summary statistics—with ZERO `input()` or `print()` calls.',
      'Third, the Persistence layer (`storage.py`) owns context-managed UTF-8 CSV reading and writing with explicit `FileNotFoundError` and `ValueError` recovery. Fourth, the CLI layer (`main.py`) runs a thin sentinel-controlled menu loop guarded by `if __name__ == "__main__":`.',
      'That clean boundary means your entire domain and service logic can be verified automatically by `unittest` in milliseconds, and replacing the CLI with a web UI later leaves your core logic untouched.',
    ],
    [
      'Professional engineers never submit code straight after it runs once—they run a structured code review and verification checklist. Audit every function for single responsibility, clear PEP 8 naming, type annotations, docstrings, and zero magic constants or global mutable state.',
      'Run a targeted defect scan for the classic Python hazards covered in this course: verify there are zero mutable default arguments (`def f(x=[]):`), zero bare `except:` clauses, zero `[[0]*n]*n` row-aliasing traps, explicit `encoding="utf-8"` on every file open, and `math.isclose` or `Decimal` wherever floating-point exactness matters.',
      'Assemble concrete verification evidence: execute your automated `unittest` suite covering normal, boundary, empty-roster, and invalid-input scenarios, and include clean run instructions alongside a concise technical report.',
      'Finally, uphold strict academic integrity: attribute any standard-library pattern or reference consulted, and be ready to explain, trace, and modify any function live during your individual oral defence.',
    ],
    [
      'In the final examination, you will be asked to trace unfamiliar Python snippets by hand without an interpreter. The secret to flawless tracing is to draw Python’s real memory model—names pointing to heap objects—rather than guessing from surface syntax.',
      'Keep a mental checklist of high-yield Python semantics as you trace: `-7 // 2` floors to `-4`; `-2 ** 2` evaluates to `-4`; `list.sort()` returns `None`; `dict` lookup via `.get()` avoids `KeyError`; mutable default arguments persist across calls; shallow `.copy()` shares nested lists; and `for ... else:` runs strictly when no `break` occurred.',
      'When tracing recursion, sketch the call stack vertically—pushing one frame per call down to the base case, then unwinding return values upward step by step.',
      'Finally, be ready to justify algorithmic choices concisely using Big-O reasoning: O(1) for `dict`/`set` lookup, O(log n) for binary search on sorted data, O(n) for linear search and `"".join()`, and O(n²) for nested loops and worst-case insertion sort.',
    ],
  ],
};
