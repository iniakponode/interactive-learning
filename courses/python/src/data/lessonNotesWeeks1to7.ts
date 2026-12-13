export const LESSON_NOTES_WEEKS_1_TO_7: Record<number, string[][]> = {
  1: [
    [
      'When you write software professionally, you are never just typing syntax into a blank file—you are choosing a mental model for how computation should be organized. That mental model is what we call a programming paradigm. In Computer Programming II, we use Python 3 precisely because it is intentionally multi-paradigm rather than forcing one rigid style onto every problem.',
      'In the procedural paradigm, you decompose a task into step-by-step functions that transform state explicitly. When your problem grows into interacting entities with strict data invariants—like students, bank accounts, or geometric shapes—you reach for object-oriented programming, bundling data and behavior inside classes. When you are cleaning and transforming streams of records, functional ideas such as pure functions, list comprehensions, and avoiding hidden side effects eliminate entire categories of bugs.',
      'Compare those imperative styles with declarative and logic paradigms such as SQL or Prolog. In SQL you declare WHAT rows you want—select every student whose average exceeds seventy—and the database engine chooses the index scan or hash join automatically. In imperative Python, you specify HOW to compute the result step by step, giving you fine-grained algorithmic control.',
      'Finally, understand why Python dominates scripting and scientific glue work: Python lets you orchestrate high-speed C and C++ libraries cleanly while keeping your application logic concise and readable. Choosing the cleanest paradigm for each sub-problem is a hallmark of mature software engineering.',
    ],
    [
      'One of the most persistent misconceptions in introductory computing is that Python is purely interpreted line by line straight from your `.py` text file. Under the hood, standard CPython actually runs a clean two-stage pipeline: compilation followed by virtual-machine execution.',
      'The moment you launch `python3 script.py`, CPython reads the entire UTF-8 source file through its tokenizer and PEG parser to build an Abstract Syntax Tree, or AST. If you missed a colon on line forty or left an unmatched parenthesis on line ninety, the parser halts right there with a `SyntaxError`—not even line one executes. Next, the compiler lowers that AST into compact, platform-independent stack-machine bytecode, caching `.pyc` files inside `__pycache__` whenever a module is imported.',
      'Only after bytecode generation succeeds does the Python Virtual Machine—the PVM—enter its evaluation loop, popping and pushing object references on an internal value stack as it executes opcodes such as `LOAD_FAST`, `BINARY_OP`, and `RETURN_VALUE`. You can inspect those exact instructions anytime with the standard-library `dis` module.',
      'Keep the interactive shell (REPL) and script files mentally distinct as well. The REPL is an extraordinary scratchpad for probing a single expression or inspecting an object’s `repr()`, whereas scripts give you reproducible, version-controlled execution from top to bottom every single time.',
    ],
    [
      'In brace-delimited languages like C++ or Java, indentation is merely visual etiquette for human readers—the compiler only cares about curly braces. Python deliberately merges visual structure and syntactic structure: leading whitespace defines every code block. Following PEP 8 strictly with four spaces per indentation level prevents `IndentationError` and eliminates the classic dangling-else bug where misaligned code misleads the human eye.',
      'Now separate the three error classes sharply because each one requires a completely different debugging strategy. First, syntax errors violate Python’s grammar and stop CPython before execution begins—read the caret pointer and check the line immediately above it for unclosed parentheses or missing colons.',
      'Second, runtime exceptions happen when syntactically valid bytecode attempts an illegal operation on live data—dividing by zero, indexing past the end of a list, or converting `"abc"` with `int()`. Here CPython rewards you with a detailed traceback showing the exact failing line and exception type.',
      'Third, and most dangerous of all, are logic errors. A logic error compiles cleanly, runs to exit code zero with zero exceptions, and prints a confident-looking wrong answer—like computing a triangle’s area without multiplying by `0.5`. No interpreter can catch a logic error for you; only hand-worked test cases and systematic verification expose them.',
    ],
  ],
  2: [
    [
      'Before writing a single line of Python, pause and resist the urge to start typing. In real engineering projects, jumping straight into an editor without a crisp problem specification almost always produces tangled code that solves the wrong problem or breaks on edge cases.',
      'Start every task with the Input–Processing–Output, or IPO, model. Write down every input along with its type and valid domain, specify the exact mathematical or logical transformation, and define the required output format and units. Once the boundary is clear, apply decomposition—breaking a large problem into small, independent sub-problems—and abstraction, hiding low-level detail behind clean named steps so your working memory focuses on one layer at a time.',
      'Every true algorithm must also satisfy five classic properties formalized by Donald Knuth: finiteness (it must terminate in a finite number of steps), definiteness (every step is completely unambiguous), well-defined inputs, well-defined outputs, and effectiveness (each step is basic enough to execute in finite time).',
      'Think of an algorithm as a blueprint independent of any programming language. If your algorithm is vague or fails to terminate on paper, translating it into Python will only make it fail faster.',
    ],
    [
      'Once you have decomposed a problem, you need a clean way to express and verify the control flow before committing to syntax details. That is where pseudocode and standard flowcharts earn their keep. Pseudocode uses structured plain English with clear indentation so you can refine logic rapidly without wrestling with punctuation.',
      'Flowcharts give you a visual map of execution paths using standard ISO shapes: ovals mark Start and End terminators, parallelograms represent Input and Output operations, rectangles denote processing steps, and diamonds mark Boolean decision branches with explicit True and False arrows.',
      'A foundational result in computer science—the Böhm–Jacopini structured program theorem—proves that ANY computable algorithm can be built exclusively from just three control structures: sequence (one step after another), selection (branching on a condition), and repetition (looping while a condition holds).',
      'Because those three building blocks are complete, you never need chaotic spaghetti jumps. Every Python script you write this semester—from a five-line temperature converter to your Week 14 capstone—is simply a disciplined composition of sequence, selection, and repetition.',
    ],
    [
      'A trace table is the single most effective technique for catching logic bugs before they ever reach the keyboard. Treat yourself as a literal, obedient CPU: list every variable and loop condition as columns, then walk through your pseudocode or Python line by line, recording the exact new value in a new row each time state changes.',
      'Never trace "in your head." Human brains are terrible compilers because we subconsciously substitute what we MEANT to write instead of what we ACTUALLY wrote. Writing every intermediate value on paper immediately exposes uninitialized accumulators, swapped variables, and off-by-one loop bounds.',
      'Pair every trace table with a structured test suite spanning three categories. First, normal cases verify everyday behavior against hand-calculated answers. Second, boundary cases probe the exact edges of your valid domain—such as `0°C → 32°F`, `100°C → 212°F`, or a zero-width rectangle.',
      'Third, invalid and edge cases—such as an empty list of marks or negative rectangle dimensions—verify that your algorithm guards against division by zero and nonsense inputs rather than crashing silently.',
    ],
  ],
  3: [
    [
      'To master Python, you must unlearn the C-style mental model of a variable as a fixed-size typed memory box. In Python, a variable is a NAME—an entry in a namespace dictionary—bound to a heap-allocated object that carries its own type tag, identity, and reference count.',
      'Because types live on objects rather than on variable names, Python is dynamically typed: the name `x` can point to an `int` on line one and rebind to a `str` on line two without a compile-time declaration. Yet Python is also STRONGLY typed: it refuses silent, error-prone coercions such as `"5" + 3`, raising a clear `TypeError` instead of guessing whether you wanted `"53"` or `8`.',
      'Follow Python’s identifier rules and PEP 8 naming conventions strictly. Identifiers must begin with a letter or underscore, are case-sensitive, and may never collide with reserved keywords like `class`, `def`, or `return`. Use `snake_case` for variables and functions, and `UPPER_SNAKE_CASE` for module-level constants such as `TAX_RATE = 0.075`.',
      'Remember that Python constants are enforced by engineering convention rather than compiler locks. Giving them clear uppercase names signals immediately to teammates that those values are configuration invariants not meant to be reassigned.',
    ],
    [
      'Python’s numeric tower contains two workhorses with radically different internal representations: `int` and `float`. Python integers have arbitrary precision—meaning CPython dynamically allocates extra machine words as numbers grow, so `2 ** 200` produces every single exact digit with zero silent 32-bit or 64-bit integer overflow.',
      'Floating-point numbers (`float`), by contrast, use hardware 64-bit IEEE-754 binary64 arithmetic. That gives you roughly fifteen to seventeen significant decimal digits and blazing hardware speed, but it comes with a fundamental mathematical trade-off: simple base-10 fractions like `0.1` and `0.2` are infinite repeating fractions in base 2, just as `1/3` repeats forever in base 10.',
      'When IEEE-754 rounds those repeating binary expansions to 53 significand bits, `0.1 + 0.2` evaluates to `0.30000000000000004`, making `(0.1 + 0.2) == 0.3` return `False`! That is not a Python bug—it happens identically in C++, Java, and JavaScript.',
      'Engineering discipline makes this trap harmless: for scientific and geometric floats, compare with `math.isclose(a, b, rel_tol=1e-9)` instead of `==`; for money, invoices, and accounting where base-10 exactness is non-negotiable, use `decimal.Decimal("0.1")` initialized from strings.',
    ],
    [
      'Alongside numbers, three built-in types appear in nearly every Python function: `bool`, `str`, and `None`. A subtle detail worth knowing is that `bool` is actually a subclass of `int`, where `True == 1` and `False == 0`. That explains why `isinstance(True, int)` returns `True` and why `sum(s >= 50 for s in scores)` neatly counts passing students.',
      '`None` is Python’s sole instance of `NoneType`, representing the deliberate absence of a value—such as a search function returning `None` when a student ID is not found. Always test against `None` using identity (`if result is None:`) rather than equality (`==`).',
      'When inspecting types at runtime, prefer `isinstance(x, (int, float))` over `type(x) == int` because `isinstance` respects inheritance hierarchies and cleanly accepts a tuple of acceptable types. Similarly, keep true division (`/`, which ALWAYS returns `float`) distinct from floor division (`//`, which always rounds toward negative infinity, making `-7 // 2 == -4`).',
      'Explicit constructors—`int()`, `float()`, `str()`, and `bool()`—convert cleanly between compatible representations, while raising `ValueError` whenever a string like `"12x"` cannot be parsed honestly.',
    ],
  ],
  4: [
    [
      'Every non-trivial calculation combines multiple operators in a single expression, and misreading Python’s precedence table is a fast route to silent logic bugs. At the top sit parentheses `()`, followed by exponentiation `**`, then unary `+` and `-`, then multiplicative operators (`*`, `/`, `//`, `%`), additive (`+`, `-`), comparisons, and finally logical `not`, `and`, `or`.',
      'Two quirks trip up even experienced programmers. First, exponentiation `**` is RIGHT-associative: `2 ** 3 ** 2` evaluates as `2 ** (3 ** 2) == 512`, NOT `(2 ** 3) ** 2 == 64`. Second, `**` binds tighter than unary minus, so `-3 ** 2` means `-(3 ** 2) == -9`, whereas `(-3) ** 2 == 9`. Whenever you raise a negative base to a power, wrap the base in parentheses.',
      'Also internalize Python’s exact division identity: for any non-zero divisor `b`, `a == (a // b) * b + (a % b)`, and the remainder `a % b` always shares the sign of `b`. That identity guarantees wrap-around indexing and clock arithmetic work smoothly even on negative offsets.',
      'Finally, augmented assignment operators (`+=`, `*=`, `//=`) both clarify intent and avoid repeating long target expressions. Remember that for immutable numbers `x += 1` rebinds `x` to a new integer, whereas for mutable lists `a += b` extends the existing list in place.',
    ],
    [
      'Python’s relational and logical operators offer two extraordinarily clean features: chained comparisons and short-circuit evaluation. Instead of writing `x >= 0 and x <= 100`, Python lets you write the natural mathematical interval `0 <= x <= 100`—evaluating `x` only once while remaining completely readable.',
      'Logical `and` and `or` do not blindly evaluate both sides and coerce to `bool`. Instead, they evaluate left-to-right and stop the instant the outcome is determined, returning the deciding operand itself. In `count != 0 and total / count >= 60`, when `count` is zero the left side is `False`, so Python short-circuits immediately and NEVER executes the division by zero on the right.',
      'Similarly, `or` returns the first truthy operand—making `title = raw_title.strip() or "Untitled"` a crisp idiom for string defaults. However, exercise caution with numeric inputs: if `0` is a legitimate value (like `0°C` or `0` items), `val or 10` will mistakenly overwrite `0` with `10` because `0` is falsy! For optional numbers, always check `if val is None:` explicitly.',
      'Understanding short-circuiting transforms logical expressions into safe precondition guards that protect downstream computations in a single line.',
    ],
    [
      'Interactive programs fail in the real world not because the math is wrong, but because human users type `"twenty"` where a number was expected, paste extra spaces, or hit Enter on an empty line. Because Python’s `input()` ALWAYS returns a `str`, robust I/O requires two distinct stages: parsing and domain validation.',
      'First, wrap numeric conversion inside a targeted `try / except ValueError:` block. If `float(raw.strip())` fails, catch `ValueError` and return `None` or re-prompt clearly rather than letting an ugly traceback terminate the application. Second, once you have a valid `float`, check domain constraints—such as rejecting negative prices or zero quantities.',
      'On the output side, Python f-strings (`f"..."`) provide a complete formatting mini-language that eliminates awkward string concatenation. You can specify alignment (`<` left, `>` right, `^` center), field width, thousands separators (`,`), fixed decimals (`.2f`), and percentages (`.1%`) right inside the braces, as in `f"{grand_total:>10,.2f}"`.',
      'Clean tabular formatting is not cosmetic polish—aligned columns and explicit units make invoice totals, lab telemetry, and audit logs immediately verifiable at a glance.',
    ],
  ],
  5: [
    [
      'Every branching statement in Python ultimately evaluates a condition for its truthiness. Rather than requiring strict `True` or `False` values, Python defines a small, crisp set of falsy objects: `False`, `None`, numeric zeros (`0`, `0.0`, `0j`), and empty collections (`""`, `[]`, `()`, `{}`, `set()`). Virtually every other object—including non-empty strings like `"False"` or `"0"`—is truthy.',
      'Embracing idiomatic truthiness makes code cleaner and less error-prone: write `if not records:` instead of `if len(records) == 0:`, and `if is_valid:` instead of `if is_valid == True:`.',
      'Whenever you find yourself negating compound conditions, reach for De Morgan’s Laws: `not (A and B)` is equivalent to `(not A) or (not B)`, and `not (A or B)` is equivalent to `(not A) and (not B)`. Applying De Morgan’s Laws turns confusing double negatives into straightforward positive checks.',
      'Finally, flatten deeply nested `if` pyramids with guard clauses at the top of a function: reject invalid inputs immediately with an early `return` or `raise ValueError`, leaving the main logic unindented and crystal clear.',
    ],
    [
      'An `if / elif / else` ladder evaluates its predicates strictly top-to-bottom and executes AT MOST ONE branch—the very first condition that evaluates truthy. That single rule makes branch ordering critical whenever you classify continuous ranges like exam scores or tax brackets.',
      'Consider what happens if a programmer accidentally checks `if score >= 50:` before `elif score >= 70:`. A score of `88` satisfies `>= 50` on line one, receives a `"C"`, and the `"A"` branch becomes unreachable dead code! Ordering thresholds strictly descending (`>= 70`, `>= 60`, `>= 50`, `>= 45`, `else`) after an outer domain guard (`0 <= score <= 100`) guarantees mutually exclusive, collectively exhaustive intervals with zero overlap and zero gaps.',
      'Whenever you test selection logic, apply boundary-value analysis systematically. For every threshold `T`, test `T - 1`, `T`, and `T + 1`, plus values just outside the legal domain such as `-1` and `101`.',
      'For simple two-way value assignments, Python’s conditional expression `label = "Pass" if score >= 45 else "Fail"` is clean and expressive—just avoid nesting ternary expressions inside one another, which destroys readability.',
    ],
    [
      'Python 3.10 introduced structural pattern matching via `match` and `case`, giving you a far more expressive alternative to long `elif command == ...` chains. You can match literals, combine aliases with `|` (`case "+" | "add":`), attach conditional guards (`case "/" if b == 0:`), and provide a universal fallback with `case _:`.',
      'Notice the power of pairing a pattern with a guard: `case "/" if b == 0:` keeps division-by-zero protection right next to the division operator rather than burying it inside a nested `if` block. If the guard fails (`b != 0`), matching falls cleanly through to the next `case "/":` clause.',
      'When business logic depends on multiple independent Boolean flags—say, whether a student is registered, has paid fees, and passed the prerequisite—writing ad-hoc nested `if`s almost always misses a combination. Instead, build a decision table listing all `2^k` combinations of `k` conditions and verify the exact expected action for every row.',
      'Decision tables turn messy policy rules into a complete, auditable specification that maps directly into clean Python tests.',
    ],
  ],
  6: [
    [
      'Choosing between `for` and `while` is primarily a question of intent and termination safety. Use a `for` loop for definite iteration—when you are traversing a known collection or a bounded sequence of integers via `range(start, stop, step)`. Reserve `while` for indefinite iteration where the stopping point depends on dynamic state or an incoming sentinel value.',
      'Python’s `range(a, b)` deliberately uses a half-open interval `[a, b)` that includes `a` and excludes `b`. That mathematical choice eliminates countless off-by-one bugs: `range(0, n)` yields exactly `n` indices `0..n-1`, `range(1, n + 1)` yields `1..n`, and `range(a, b)` always produces `b - a` items. Even better, `range` is lazy—`range(10_000_000)` occupies constant O(1) memory.',
      'With `while` loops, you take direct responsibility for termination. Always identify a loop variant—a non-negative integer quantity that strictly decreases on every iteration, such as `remaining = limit - i`.',
      'If a code path fails to advance that variant (for instance, executing `continue` before `i += 1`, or subtracting `2` from an odd number while testing `n != 0`), the loop spins forever. Verifying the loop variant takes ten seconds and prevents catastrophic hangs.',
    ],
    [
      'Most iterative algorithms you will ever write are variations on four core patterns: counters, accumulators, sentinels, and nested loops. Counters increment by one when a predicate holds; accumulators fold values together starting from the mathematical identity element—`0` for addition, `1` for multiplication (`factorial`), and `""` or `[]` for sequences.',
      'Sentinel-controlled loops keep reading commands or sensor values until a designated terminator such as `"quit"` or `-1` arrives, decoupling input processing from knowing the total count upfront.',
      'Nested loops pair an outer traversal with an inner traversal—ideal for multiplication grids, 2D matrices, and pairwise comparisons—but watch their computational cost closely: two nested loops of size `n` execute `n²` inner steps, turning `n = 10,000` into `100,000,000` operations.',
      'Algorithmic insight can slash that cost dramatically. Testing whether `n` is prime by dividing up to `n - 1` takes O(n) steps, whereas stopping at `math.isqrt(n)` takes O(√n) steps—checking just `1,000` divisors instead of `1,000,000` for a million-scale integer because any composite number `n = a * b` must have at least one factor `<= √n`.',
    ],
    [
      'Loop control keywords let you express early exits and filtering cleanly. `break` immediately terminates the innermost enclosing loop the moment your goal is reached—such as finding a divisor of a composite number or hitting a sentinel. `continue` skips the rest of the current iteration and moves straight to the next one.',
      'Python also provides a distinctive construct that confuses newcomers until they read it as "no-break": the `for ... else:` (and `while ... else:`) clause. The `else:` block runs ONLY when the loop completes naturally without executing `break`.',
      'That pattern shines in search and primality loops: scan candidate divisors, `break` if one divides `n`, and let `else:` handle the "none found—therefore `n` is prime" case without needing an awkward boolean flag variable like `found_divisor = False`.',
      'Finally, practice stating a one-sentence loop invariant for every non-trivial loop—for example, "after iteration `k`, `acc` equals `k!`." If the invariant holds before iteration one and is preserved by every pass, correctness upon termination follows automatically.',
    ],
  ],
  7: [
    [
      'Functions are the backbone of modular software design. A well-designed function performs one cohesive task, communicates its contract through clear parameter names and type annotations, and RETURNS a computed value rather than printing directly to the screen—because a returned value can be composed, saved to CSV, or asserted in an automated test, whereas printed text vanishes into the terminal.',
      'Python gives you flexible call syntax: positional arguments match by order, keyword arguments (`interest(principal=5000, rate=6.5)`) document meaning at the call site, and default values make common options effortless. Remember that any function reaching the end without an explicit `return` implicitly returns `None`.',
      'Now pay special attention to the most infamous Python trap in existence: mutable default arguments. Python evaluates default parameter expressions ONCE when the `def` statement executes—NOT each time the function is called. If you write `def append_item(x, bucket=[]):`, every single call that omits `bucket` mutates the EXACT SAME list object!',
      'The universal, rock-solid fix is to default to immutable `None`: write `def append_item(x, bucket=None):` and inside the body write `if bucket is None: bucket = []`. That guarantees a fresh, isolated list on every call.',
    ],
    [
      'Whenever Python encounters an identifier inside a function, it resolves that name strictly along the LEGB chain: Local (current function frame), Enclosing (outer function scopes for nested closures), Global (module-level namespace), and Built-in (`len`, `sum`, `ValueError`).',
      'Watch out for `UnboundLocalError`: if Python sees an assignment to `x` ANYWHERE inside a function body—even on line twenty—it marks `x` as a local variable for the ENTIRE function. Attempting to read a global `x` on line two before that local assignment crashes immediately. Rather than reaching for the `global` keyword, pass values in as parameters and return updated results cleanly.',
      'Equally crucial is Python’s parameter-passing model, accurately called call-by-object-sharing. When you call `f(data)`, the parameter receives a reference to the caller’s exact object. Rebinding the parameter name inside `f` (`data = [0]`) never affects the caller’s variable, because you only moved the local label.',
      'HOWEVER, if the object is mutable (like a `list` or `dict`) and you mutate it in place (`data.append(99)`), the caller sees that mutation immediately! Always decide consciously whether a function should mutate its input or work on a fresh copy `list(data)`.',
    ],
    [
      'As programs outgrow a single file, organize related functions into `.py` modules and import them cleanly (`import math`, `from geometry import area`). Always guard script-level runner code inside `if __name__ == "__main__":` so importing your module in a test suite never triggers interactive prompts or unwanted prints.',
      'Recursion is a powerful decomposition tool where a function solves a problem by reducing it to a smaller instance of itself. Every sound recursive function obeys two iron rules: it must have at least one non-recursive base case, and every recursive call must make strict progress toward that base case.',
      'Mentally picture CPython’s call stack whenever you trace recursion: each active call allocates its own stack frame holding local variables and return address. When the base case returns, frames unwind one by one in Last-In-First-Out order. If a base case is missing or unreachable, CPython hits its recursion limit (~1,000 frames) and raises `RecursionError`.',
      'Compare iterative and recursive implementations honestly: Euclidean `gcd(a, b)` takes only O(log min(a, b)) frames—tiny and elegant—whereas naive recursive Fibonacci recomputes subproblems exponentially in O(2ⁿ) time unless memoized or written iteratively.',
    ],
  ],
};
