// Deep Spoken-Style Lecturer Lesson Notes for COS 201 — Computer Programming I (C++17) (Weeks 1–7, 21 cards)
// 4–5 rich spoken paragraphs per card, zero salutations, zero institutional branding.

export const LESSON_NOTES_WEEKS_1_TO_7: Record<number, string[][]> = {
  1: [
    // 0: Programming Paradigms & Why C++17 Matters
    [
      'Before writing a single semicolon of C++, step back and ask a foundational question: why do so many programming languages exist at all? The answer is programming paradigms—distinct mental models for organizing how humans express computation.',
      'In procedural programming, you decompose a task into step-by-step functions that transform variables in sequence. In object-oriented programming, you group private data together with the public operations allowed to touch it, protecting invariants as systems scale. Functional programming treats computation as pure mathematical transformations without hidden side effects, while declarative languages like SQL let you describe WHAT result you want and leave the execution plan to the engine.',
      'Scripting languages such as Python and Bash optimize for rapid prototyping and automation by running through an interpreter. C++17 takes a different engineering stance: it is a compiled, multi-paradigm language that gives you procedural clarity, object-oriented encapsulation, and generic standard library algorithms while translating directly into native CPU machine instructions.',
      'That combination—high-level abstraction with zero hidden runtime tax—is why operating systems, compilers, robotics controllers, game engines, databases, and high-throughput networking stacks are built in C++. Learning C++17 teaches you not only how to make a computer obey instructions, but what the machine is actually doing underneath.',
    ],
    // 1: From Source File to Native Executable
    [
      'When you run a Python script, an interpreter reads and executes your code on the fly. C++ works differently—it transforms your source file through a four-stage build pipeline before a single instruction runs on the processor.',
      'Stage one is preprocessing. The preprocessor scans lines starting with `#`, such as `#include <iostream>`, literally pasting header declarations into your file and stripping out all comments to form a single translation unit. Stage two is compilation: the compiler parses C++17 grammar, verifies every variable type statically, warns you about suspicious code when `-Wall -Wextra` is enabled, and emits a binary object file like `main.o`.',
      'Stage three is linking. Your object file calls library routines like `std::cout`, whose compiled machine code lives inside the C++ standard library (`libstdc++`). The linker stitches your object files and library binaries together into one standalone executable. Stage four is execution: the operating system loads that binary into memory, jumps to `int main()`, runs your statements, and checks the integer exit status returned at the end.',
      'Always compile with `g++ -std=c++17 -Wall -Wextra main.cpp -o main` and stick strictly to ISO standard headers. Non-standard shortcuts like `<conio.h>` or `<bits/stdc++.h>` break portability the moment you move from one compiler or operating system to another.',
    ],
    // 2: Anatomy of a C++17 Program & The Four Error Classes
    [
      'Every hosted C++ program shares the same clean skeleton: standard `#include` headers at the top, a single `int main()` entry point, statements terminated by semicolons, and `return 0;` signaling normal completion to the operating system.',
      'Every programmer—novice or senior—encounters errors daily. What separates an effective engineer from a frustrated one is classifying the error within five seconds. Syntax errors (missing semicolons, typos, mismatched braces, or wrong types) are caught by the compiler before the binary is even created; read the FIRST error line in the compiler output first, because one missing semicolon often causes ten cascading complaints below it.',
      'Linker errors happen after compilation succeeds, usually showing `undefined reference` when you declared a function prototype but forgot to compile or define its body. Runtime errors occur only after the program starts running—such as integer division by zero, reading out of bounds with `.at()`, or opening a missing file.',
      'Finally, logic errors are the quietest and most dangerous: the program compiles with zero warnings, runs cleanly, and exits with code 0, yet prints the wrong answer because your formula or condition was flawed. Catching logic errors requires deliberate testing, never just trusting that "it compiled."',
    ],
  ],
  2: [
    // 0: Problem Definition, IPO Model & Decomposition
    [
      'One of the biggest traps in introductory programming is rushing straight to the editor and typing C++ before you fully understand the problem. Experienced engineers spend the first phase away from the keyboard defining the Input–Processing–Output (IPO) contract.',
      'Ask three concrete questions: What exact inputs enter the program, in what units, and what values are illegal? What deterministic steps transform those inputs into the answer? And what exact output format and precision must be produced? Answering those three questions eliminates half of all bugs before a single line of code is written.',
      'Next comes decomposition and abstraction. Instead of trying to hold an entire invoice calculator or grading system in your head at once, break it into small, self-contained subproblems—read and validate input, compute the formula, format the result—and solve each piece cleanly.',
      'Keep the five classical properties of a valid algorithm in mind: clear inputs, verifiable outputs, definiteness (every step is unambiguous), finiteness (it must terminate in a finite number of steps), and effectiveness (every step is basic enough to execute mechanically).',
    ],
    // 1: Pseudocode, Flowchart Symbols & Structured Control Flow
    [
      'Pseudocode and flowcharts are your blueprints. Just as civil engineers draw structural plans before pouring concrete, programmers sketch control flow so they can inspect decisions and loops without fighting syntax errors.',
      'Standard flowcharts use four core shapes: ovals for Start and Stop terminators, parallelograms for Input and Output, rectangles for Processing calculations, and diamonds for Boolean decisions with explicitly labeled True and False arrows.',
      'A landmark result in computer science—the Böhm–Jacopini Structured Program Theorem—proved that you never need tangled `goto` jumps. Every computable algorithm can be built cleanly by nesting just three control structures: Sequence (one step after another), Selection (branching on a condition), and Repetition (looping while a condition holds).',
      'When writing pseudocode, indent every branch and loop body clearly and use unambiguous verbs like `READ`, `SET`, `IF ... THEN`, `WHILE`, and `PRINT`. When your pseudocode is crisp, translating it into C++17 becomes almost mechanical.',
    ],
    // 2: Manual Dry Runs, Trace Tables & Test-First Design
    [
      'Before running a single test on the computer, dry-run your algorithm by hand with a trace table. Draw one column for each variable plus an Output column, and write a new row every time a statement updates a value.',
      'Dry-running feels slow the first time you try it, yet it is the fastest debugging habit you will ever acquire. Watching `sum` or `count` change row by row exposes uninitialized variables, inverted `<` signs, and off-by-one counts immediately.',
      'Pair every trace table with three categories of pre-computed test cases: normal inputs (such as a 6.5 × 4.0 rectangle giving area 26.0, or 25°C giving 77°F), boundary inputs (0°C giving 32°F, 100°C giving 212°F, and −40°C equalling −40°F), and invalid inputs (negative width or height returning 0.0 or an error).',
      'Writing expected outputs BEFORE running your C++ program prevents confirmation bias—the human tendency to look at whatever number appears on screen and assume it must be right.',
    ],
  ],
  3: [
    // 0: Identifiers, Initialization & Fundamental Data Types
    [
      'In C++17, every variable has a fixed static type that tells the compiler both how many bytes to reserve in memory and which CPU instructions to emit. Choosing the right type is an engineering decision about range, precision, and memory.',
      'Use `int` for everyday whole-number counts within roughly ±2.1 billion, and switch to `long long` (at least 64 bits, up to ±9.22 × 10¹⁸) whenever products or totals can grow large—such as factorials, populations, or byte counts. For real numbers, prefer 64-bit `double` (~15 to 17 significant digits) over 32-bit `float` (~7 digits) unless you have a specific memory constraint.',
      'Use `char` for single character codes and `bool` for true/false conditions. Equally important: ALWAYS initialize local variables at declaration (for example `int count = 0;` or `int count{0};`). Unlike some managed languages, C++ does NOT automatically zero out local variables—reading an uninitialized local `int` reads random leftover stack bytes and triggers Undefined Behavior.',
      'Finally, choose descriptive identifiers like `principal_amount` and `exact_average` instead of cryptic single letters like `p` and `a`, and indent blocks consistently so another human can audit your code effortlessly.',
    ],
    // 1: const, constexpr, Scope & Signed Integer Overflow
    [
      'One of the simplest ways to eliminate bugs in C++ is to mark every value that should not change as `const` or `constexpr`. If you accidentally write `tax_rate = 0;` twenty lines later, the compiler immediately rejects it instead of letting a silent calculation bug slip into production.',
      'Notice the subtle difference: `const` locks a variable after it is initialized (even if its value came from `std::cin` at runtime), whereas `constexpr` guarantees the value is known at compile time with zero runtime storage overhead.',
      'Every variable also obeys block scope—it is born at its declaration and destroyed automatically at the closing brace `}` of its enclosing block. Keeping variables in the tightest possible scope prevents accidental reuse across unrelated calculations.',
      'Finally, respect numeric limits. Signed integer overflow—such as pushing a 32-bit `int` past 2,147,483,647 at `13!`—is Undefined Behavior in C++, meaning the compiler is not required to wrap around cleanly. And with `double`, remember that binary IEEE-754 cannot represent `0.1` exactly, so always compare floating-point results using a tolerance like `std::abs(a - b) < 1e-6` rather than exact `==`.',
    ],
    // 2: Implicit Promotions, Integer Division & static_cast
    [
      'If there is one Week 3 concept that trips up nearly every new C++ programmer, it is integer division. When BOTH operands of `/` are integers, C++ performs integer division and truncates the fractional remainder toward zero: `7 / 2` evaluates to `3`, not `3.5`.',
      'Watch out for a very sneaky variant of this bug: `double avg = 7 / 2;`. Students often assume that because `avg` is a `double`, the answer will be `3.5`. It will NOT—it stores `3.0`! Why? Because C++ evaluates the right-hand expression `7 / 2` FIRST (producing integer `3`), and only converts that `3` into `3.0` during assignment.',
      'To force exact floating-point division, convert at least one operand BEFORE the `/` operator executes using `static_cast<double>(sum) / count`. Once one operand is `double`, C++ automatically promotes the other operand to `double` and performs IEEE-754 floating-point division.',
      'Prefer `static_cast<double>(x)` over legacy C-style casts like `(double)x`. `static_cast` makes conversions visually unmistakable during code review and lets the compiler reject dangerous, nonsensical casts at compile time.',
    ],
  ],
  4: [
    // 0: Arithmetic, Remainder, Compound & Increment Operators
    [
      'Operators are the verbs of C++ expressions. Beyond standard addition, subtraction, multiplication, and division, the integer remainder operator `%` is indispensable in computer science—it tests divisibility (`n % 2 == 0`), extracts digits (`n % 10`), and wraps circular buffers back to index 0.',
      'Compound assignment operators like `total += price;` and `subtotal *= 0.90;` express updates concisely without repeating long variable names. When incrementing by one, understand the distinction between prefix `++i` (increment first, then yield the new value) and postfix `i++` (yield the old value first, then increment).',
      'As a clean style rule, keep `++i` or `i++` on its own statement or inside a `for`-loop header rather than burying it inside complex arithmetic expressions.',
      'Never modify the same variable twice inside one expression without a sequence point—code like `int y = i++ + ++i;` has Undefined Behavior in C++ and can produce different results on different compilers.',
    ],
    // 1: Precedence, Associativity & Short-Circuit Logic
    [
      'Every C++ expression is parsed according to strict precedence and associativity tables: multiplication, division, and remainder bind tighter than addition and subtraction; relational comparisons bind tighter than equality; and logical AND (`&&`) binds tighter than logical OR (`||`).',
      'Even when you know the table cold, add explicit parentheses whenever an expression mixes multiple operator families—code is read ten times more often than it is written.',
      'One of C++\'s most practical runtime guarantees is short-circuit evaluation for `&&` and `||`. In `if (count > 0 && sum / count >= 50)`, C++ evaluates `count > 0` strictly from left to right. If `count` is zero, the left side is false, so `&&` immediately returns false and NEVER evaluates `sum / count`—saving your program from a division-by-zero crash!',
      'Likewise, guard against the classic single-equals typo: `if (qty = 0)` assigns zero instead of comparing! Compiling with `-Wall` catches this instantly, and reading `==` aloud as "equals" versus `=` as "gets" reinforces the habit.',
    ],
    // 2: Formatted Output (<iomanip>) & Interactive Input Validation
    [
      'Raw unformatted console output like `Total: 189` or `Miles: 7.7671375` looks unprofessional in financial invoices and engineering tables. Including `<iomanip>` and streaming `std::fixed << std::setprecision(2)` locks floating-point output cleanly to two decimal places—turning `189` into `189.00` and `7.7671` into `7.77`.',
      'On the input side, understand how `std::cin` tokenizes text. Stream extraction `std::cin >> x` skips leading whitespace and stops at the first space or newline, which is perfect for numbers and single-word IDs. When reading a person\'s full name or address with spaces, switch to `std::getline(std::cin, name)`.',
      'Watch the famous mix-up when `std::cin >> qty;` is followed by `std::getline(std::cin, item_name);`: `cin >>` leaves the pressing of Enter (`\\n`) sitting in the input buffer, so `getline` reads an empty line immediately unless you discard the leftover newline first.',
      'Finally, never trust user input blindly. If a user types letters when `std::cin >> price` expects a number, the stream enters a failed state (`!std::cin`). Checking stream validity and rejecting negative quantities or unit prices separates toy scripts from resilient software.',
    ],
  ],
  5: [
    // 0: Boolean Logic, Mutually Exclusive else-if Ladders & Pitfalls
    [
      'Selection is where programs begin making intelligent decisions. When an input must fall into exactly one mutually exclusive category—such as classifying an exam mark into A, B, C, D, or F—always use a single `if / else-if / else` ladder rather than five separate `if` statements.',
      'Order the ladder systematically: put your invalid-input guard at the very top (`if (score < 0 || score > 100) return \'X\';`), and then step cleanly downward through your thresholds (`>= 70`, `>= 60`, `>= 50`, `>= 45`, `else F`). Because each `else if` only runs when every condition above it was false, you never need redundant upper bounds like `score >= 60 && score < 70` inside a descending ladder.',
      'Watch out for a notorious C++ pitfall borrowed from algebra: writing `if (60 <= score < 70)`. In C++, that compiles without an error, yet it is completely broken! `60 <= score` evaluates first to boolean `0` or `1`, and BOTH `0` and `1` are less than `70`, so the condition is ALWAYS true! Whenever you test a range standalone, write `score >= 60 && score < 70`.',
      'When negating compound boolean expressions, apply De Morgan\'s Laws cleanly: `!(score >= 0 && score <= 100)` simplifies directly to `score < 0 || score > 100`—far easier to read and audit.',
    ],
    // 1: switch, case, break, default & Conditional Ternary
    [
      'When your program branches on a single discrete integral value, character, or `enum class`—such as choosing a calculator operator `+`, `-`, `*`, `/` or a menu option `1` through `5`—a `switch` statement expresses that multi-way dispatch much more cleanly than a long chain of `else if (op == ...)` tests.',
      'Every `switch` statement has two strict safety rules. First, end every non-empty `case` with `break;` or `return`. Without it, C++ silently falls through into the next `case` block, executing unrelated logic! Second, always provide a `default:` branch to catch invalid operators or menu choices gracefully.',
      'Inside a calculator\'s `case \'/\':`, always guard `b == 0.0` before dividing. A single unchecked division by zero turns a clean menu app into a runtime crash.',
      'C++ also offers the ternary conditional operator `cond ? val_if_true : val_if_false`. Use it for crisp, single-line value choices like `(b == 0.0) ? 0.0 : (a / b)`, but avoid nesting ternaries inside ternaries—nested `if/else` is much easier to read.',
    ],
    // 2: Decision Tables & Boundary-Value Analysis
    [
      'How do you know your branching logic has no hidden gaps or overlapping conditions? Build a decision table: list every input condition partition in columns—such as score < 0, 0..44, 45..49, 50..59, 60..69, 70..100, and score > 100—and verify that every single partition maps to one exact, unambiguous outcome.',
      'Once your code is written, test it systematically using boundary-value analysis. Most real-world branching bugs live right on the fence: writing `score > 70` instead of `score >= 70` passes happily on `75` and `65`, yet silently awards a B instead of an A when a student scores an exact `70`!',
      'Therefore, for every numeric threshold, always probe three points: `boundary - 1`, `boundary`, and `boundary + 1`. For a 70-mark A cutoff, test `69`, `70`, and `71`. For a valid range `[0, 100]`, test `-1`, `0`, `100`, and `101`.',
      'Pairing boundary-value analysis with 100% branch coverage—confirming that every `if`, `else if`, `else`, `case`, and `default` branch has been executed by at least one test case—gives you genuine engineering confidence before deployment.',
    ],
  ],
  6: [
    // 0: Choosing for, while, and do-while Loops
    [
      'Loops are what give computers their real leverage—repeating a clean calculation ten times or ten million times with the same five lines of code. C++ provides three loop constructs, and choosing the right one signals your intent immediately.',
      'Use a `for` loop whenever the number of iterations is known in advance—such as printing a multiplication table from 1 to 12, summing `n` marks, or computing `n!`. It keeps initialization, continuation test, and step update together on a single readable line.',
      'Use a `while` loop when repetition depends on a condition or sentinel value that might already be false before the first pass—such as reading transactions until the user enters `-1` or searching until a target is found.',
      'Use a `do-while` loop when the loop body MUST execute at least once before checking the condition—the classic pattern for interactive console menus and input-validation loops that prompt the user until they enter a valid number.',
    ],
    // 1: Counters, Accumulators, break/continue & Nested Loops
    [
      'Inside almost every loop you will find two classic variable roles: a counter that tracks how many passes have occurred, and an accumulator that builds a running result across iterations. Always initialize a sum accumulator to `0` and a product accumulator to `1` (the additive and multiplicative identities)—forgetting that initialization is one of the top lab errors.',
      'Nested loops place one loop inside another to process two-dimensional structures like multiplication grids or tables of student marks across multiple subjects. Notice the multiplicative cost: an outer loop of 10 rows and an inner loop of 10 columns executes the inner body 100 times.',
      '`break` exits the innermost loop immediately once a search succeeds or a divisor is found, while `continue` skips the remainder of the current pass and jumps straight to the next iteration. Use both sparingly so loop control flow remains easy to trace.',
      'Finally, always verify termination: ask yourself what strictly changes on each iteration to guarantee the loop condition eventually becomes `false`. If nothing updates the condition variable—or if it moves in the wrong direction—your program hangs in an infinite loop.',
    ],
    // 2: Off-By-One Errors, Overflow Bounds & O(sqrt(n)) Primality
    [
      'Even seasoned developers watch carefully for off-by-one errors—running a loop one iteration too few or one too many. Compare `for (int i = 0; i < n; i++)` (which runs `n` times for 0-based indices `0..n-1`) against `for (int i = 1; i <= n; i++)` (which runs `n` times for 1-based counts `1..n`). Mixing `0` with `<= n` runs `n + 1` times!',
      'In iterative numerical algorithms, always guard overflow bounds before starting the loop. For factorials in 64-bit `long long`, `20!` fits cleanly while `21!` overflows—so checking `if (n < 0 || n > 20) return -1;` protects the caller from silent garbage.',
      'Loop efficiency also matters early. To test whether an integer `n >= 2` is prime, a naive loop tests every divisor `2` through `n - 1`—requiring nearly a million checks for `n = 1,000,000`.',
      'A simple mathematical observation slashes that work dramatically: if `n = a × b` is composite, at least one of `a` or `b` must be `<= √n`. Writing `for (int d = 2; d * d <= n; d++)` checks at most 1,000 divisors for one million—and avoids floating-point `sqrt()` rounding bugs completely!',
    ],
  ],
  7: [
    // 0: Declarations, Definitions, Scope & Modular Decomposition
    [
      'Once a program grows beyond a single screen of code, stuffing everything into `main()` turns debugging into a nightmare. Modular programming solves this by breaking a system into small, named functions—each responsible for one crisp task with clear inputs and a single return value.',
      'In C++, the compiler reads your file strictly from top to bottom. If `main()` calls `gcd(48, 18)` before `gcd` is defined, you either place the definition above `main()` or provide a forward function declaration (prototype) `int gcd(int a, int b);` at the top.',
      'Variables declared inside a function have local scope and automatic lifetime: they live strictly inside that call\'s stack frame and disappear cleanly when the function returns. Avoiding global mutable state ensures that calling `gcd(48, 18)` can never silently corrupt an unrelated calculation elsewhere in your program.',
      'C++ also supports function overloading: you can define both `double area(double radius)` and `double area(double width, double height)` under the same clean name `area`, and the compiler picks the exact match from the argument types at compile time.',
    ],
    // 1: Pass by Value, Pass by Reference & const Reference
    [
      'Choosing how to pass arguments into a C++ function directly affects both correctness and performance. You have three clean options, each with a clear engineering purpose.',
      'First, pass by value (`int x`, `double rate`): the function receives an independent copy. This is fast and safe for small primitives (4 to 8 bytes) and guarantees the caller\'s variable can never be altered.',
      'Second, pass by `const` reference (`const std::string& text`, `const std::vector<int>& scores`): instead of copying megabytes of text or thousands of scores, C++ passes a lightweight alias to the caller\'s object while the `const` qualifier guarantees at compile time that the function can only read it—zero copy overhead, zero accidental mutation.',
      'Third, pass by non-const reference (`int& a, int& b`): use this ONLY when the explicit contract of the function is to modify the caller\'s variables directly, such as swapping two values or returning multiple outputs.',
    ],
    // 2: Introductory Recursion vs. Iteration & Call-Stack Tracing
    [
      'Recursion is a powerful problem-solving technique where a function calls itself on a strictly smaller instance of the same problem. Euclid\'s greatest common divisor algorithm is the textbook gem: `gcd(a, b)` equals `a` when `b == 0`, and otherwise reduces immediately to `gcd(b, a % b)`.',
      'Trace `gcd(48, 18)` on the call stack: Frame 1 calls `gcd(18, 12)`, Frame 2 calls `gcd(12, 6)`, Frame 3 calls `gcd(6, 0)`, and Frame 4 hits the base case and returns `6` straight back up every waiting frame—solving it in just 4 steps!',
      'Every valid recursive function requires two non-negotiable guarantees: a reachable base case that stops the recursion, and a recursive step that moves strictly closer to that base case. Omit the base case, and stack frames pile up until the program crashes with a Stack Overflow.',
      'Finally, always compare recursion against iteration honestly. While `gcd` is lightning fast recursively (O(log n)), naive recursive Fibonacci `fib(n-1) + fib(n-2)` recomputes the same subproblems exponentially many times (O(2ⁿ))—whereas a simple `for` loop computes `fib(45)` in 45 steps. Choosing the right tool is true engineering maturity.',
    ],
  ],
};
