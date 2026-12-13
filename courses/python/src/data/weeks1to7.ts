import { AnimStep } from '../components/common/AnimatedStepWalkthrough';
import { LabCheckItem, QuizQuestion } from '../types/course';

export interface ConceptCard {
  heading: string;
  body: string;
  bullets?: string[];
  callout?: string;
}

export interface WeekLessonContent {
  week: number;
  summary: string;
  concepts: ConceptCard[];
  animationTitle: string;
  animationSubtitle: string;
  animationSteps: AnimStep[];
  labPrompt: string;
  starterCode: string;
  labChecks: LabCheckItem[];
  quizzes: QuizQuestion[];
  proofNote: string;
}

export const WEEKS_1_TO_7: Record<number, WeekLessonContent> = {
  1: {
    week: 1,
    summary: "Write and run a first Python program. Describe how Python executes it and recognise common errors.",
    concepts: [
      {
        heading: "Ways to organise programs",
        body: "A programming paradigm is a way to organise code. Python supports several approaches. You can arrange steps in functions, model objects with classes or use functions to transform data.",
        bullets: [
          'Procedural (imperative): organizes programs into sequences of statements and subroutines that mutate state step-by-step (e.g., C, Pascal, Python functions).',
          'Object-Oriented (OOP): binds data attributes and behavior into cohesive objects communicating via methods, encapsulation, and polymorphism.',
          'Functional: treats computation as evaluating pure functions over immutable values (map, filter, comprehensions, avoiding hidden side effects).',
          'Declarative & Logic: specifies WHAT result is desired rather than HOW to compute it step-by-step (SQL queries, Prolog unification rules).',
          'Scripting & Glue Programming: automates workflows and orchestrates compiled C/C++ libraries cleanly—Python excels here because of its C-API.',
        ],
        callout: 'Choosing the right paradigm for a sub-problem keeps code readable, testable, and maintainable as projects scale.',
      },
      {
        heading: "How CPython runs a program",
        body: "CPython reads the source and checks its structure. It compiles the source to bytecode, a set of instructions for the Python virtual machine. The virtual machine executes those instructions.",
        bullets: [
          '1. Lexical & Syntax Analysis: the tokenizer and PEG parser verify grammar and construct an Abstract Syntax Tree (AST). Any SyntaxError halts execution here before a single line runs.',
          '2. Bytecode Compilation: the compiler lowers the AST into compact stack-machine opcodes (LOAD_FAST, BINARY_OP, RETURN_VALUE) cached in __pycache__/*.pyc.',
          '3. Python Virtual Machine (PVM): a C evaluation loop fetches and executes each bytecode instruction on a runtime value stack.',
          'REPL (Interactive Shell) vs. Script: the REPL evaluates one expression at a time and echoes its repr(); scripts execute top-to-bottom reproducibly via `python3 script.py`.',
        ],
      },
      {
        heading: "Indentation and error types",
        body: "Indentation groups statements into blocks. A syntax error stops Python from understanding the code. An exception can interrupt a running program. A logic error lets the program run but gives the wrong result.",
        bullets: [
          'IndentationRule: mixing tabs and spaces triggers TabError; misaligned blocks trigger IndentationError at parse time.',
          'Syntax Errors: violate Python grammar (missing colon, unclosed parenthesis) and prevent the entire file from starting.',
          'Runtime Exceptions: syntactically valid code that fails during PVM execution (ZeroDivisionError, NameError, TypeError, ValueError).',
          'Logic Errors: the hardest class—the program runs cleanly to exit code 0, yet computes the wrong answer (e.g., wrong formula or boundary). Only systematic test cases catch logic bugs.',
        ],
      },
    ],
    animationTitle: 'Inside CPython: How `hello.py` Runs',
    animationSubtitle: 'Trace source code from tokens and AST to bytecode opcodes on the PVM stack',
    animationSteps: [
      {
        label: '1. Source File & Lexing',
        nodes: ['Source File & Lexing', 'PEG Parser → AST', 'Bytecode Generation', 'PVM Execution & Output'],
        active: 0,
        detail: 'CPython reads UTF-8 source text, emits INDENT/DEDENT tokens from leading spaces, and strips `#` comments. Comments never reach bytecode; indentation becomes explicit INDENT/DEDENT tokens.',
        formula: 'name = "Ada"  |  print("Hi,", name)   # stripped  |  -> [NAME, EQ, STRING, NEWLINE, ...]',
      },
      {
        label: '2. PEG Parser → AST',
        nodes: ['Source File & Lexing', 'PEG Parser → AST', 'Bytecode Generation', 'PVM Execution & Output'],
        active: 1,
        detail: 'The parser builds a tree of Assign and Call nodes. Any missing `:` or `)` raises SyntaxError immediately. Zero lines execute if ANY line in the module has a SyntaxError.',
        formula: 'Module(  |    Assign(targets=[Name("name")], value=Constant("Ada")),  |    Expr(Call(func=Name("print"), args=[...]))  |  )',
      },
      {
        label: '3. Bytecode Generation',
        nodes: ['Source File & Lexing', 'PEG Parser → AST', 'Bytecode Generation', 'PVM Execution & Output'],
        active: 2,
        detail: 'The compiler translates the AST into stack-based opcodes inspectable with `dis.dis()`. Imported modules cache bytecode in `__pycache__` to speed up future startups.',
        formula: 'LOAD_CONST  "Ada"  |  STORE_NAME  name  |  LOAD_NAME   print  |  LOAD_CONST  "Hi,"  |  LOAD_NAME   name  |  CALL        2',
      },
      {
        label: '4. PVM Execution & Output',
        nodes: ['Source File & Lexing', 'PEG Parser → AST', 'Bytecode Generation', 'PVM Execution & Output'],
        active: 3,
        detail: 'The CPython evaluation loop executes opcodes, catches runtime exceptions with tracebacks, and writes stdout. If `1 / 0` runs here, PVM unwinds the call stack and prints a traceback.',
        formula: 'PVM stdout -> Hi, Ada  |  Exit code  -> 0',
      },
    ],
    labPrompt: "Run the greeting. Change the name, predict the output, and compare. Try a missing closing quote to see a syntax error.",
    starterCode: `import dis

def greet(name: str) -> str:
    # Return a clean greeting string
    return f"Welcome to COS 202, {name}!"

message = greet("Ada Lovelace")
print(message)
print("Paradigms:", "Procedural", "OOP", "Functional", sep=" | ")

# Inspect actual CPython bytecode instructions for greet()
instructions = [ins.opname for ins in dis.get_instructions(greet)]
print("Bytecode ops count:", len(instructions))
print("Contains RETURN_VALUE:", "RETURN_VALUE" in instructions)
`,
    labChecks: [
      {
        id: 'w1-greet',
        label: 'Prints formatted COS 202 greeting',
        hint: 'Ensure greet("Ada Lovelace") prints "Welcome to COS 202, Ada Lovelace!".',
        verify: (_c, out) => out.includes('Welcome to COS 202, Ada Lovelace!'),
      },
      {
        id: 'w1-sep',
        label: 'Uses print(..., sep=" | ") to format paradigms',
        hint: 'Verify the pipe-separated paradigms line appears in stdout.',
        verify: (_c, out) => out.includes('Procedural | OOP | Functional'),
      },
      {
        id: 'w1-dis',
        label: 'Disassembles function bytecode via dis module',
        hint: 'Check that RETURN_VALUE is detected in the disassembled opcodes.',
        verify: (_c, out) => out.includes('Contains RETURN_VALUE: True'),
      },
    ],
    quizzes: [
      {
        id: 'w1-q1',
        question: 'When does CPython detect a SyntaxError on line 40 of a 50-line script?',
        options: [
          'Only when execution reaches line 40 at runtime',
          'During parsing before line 1 is executed',
          'Only if the function containing line 40 is called',
          'Only when the script is imported as a module',
        ],
        correctIndex: 1,
        explanation: 'CPython tokenizes and parses the entire source file into an AST before the PVM executes a single statement.',
      },
      {
        id: 'w1-q2',
        question: 'A program computes the area of a triangle as `base * height` instead of `0.5 * base * height`, and exits with code 0. What kind of error is this?',
        options: ['SyntaxError', 'IndentationError', 'Runtime Exception', 'Logic Error'],
        correctIndex: 3,
        explanation: 'The program is syntactically valid and raises no runtime exception, yet produces an incorrect result—the definition of a logic error.',
      },
      {
        id: 'w1-q3',
        question: 'Which paradigm focuses on expressing WHAT result is desired (such as SQL queries) rather than step-by-step state mutation?',
        options: ['Procedural', 'Declarative', 'Assembly', 'Imperative'],
        correctIndex: 1,
        explanation: 'Declarative languages describe desired outcomes and constraints while the engine decides the execution plan.',
      },
      {
        id: 'w1-q4',
        question: 'What is stored inside the `__pycache__` directory created when Python imports a module?',
        options: [
          'Backup copies of the plain `.py` source files',
          'Compiled CPython bytecode (`.pyc`) for faster subsequent imports',
          'Encrypted user passwords',
          'CPU-specific native x86-64 machine code',
        ],
        correctIndex: 1,
        explanation: 'CPython caches compiled `.pyc` bytecode in `__pycache__` so future imports can skip re-parsing unchanged source files.',
      },
    ],
    proofNote:
      'Every Python program goes through a deterministic compilation phase (Source → Tokens → AST → Bytecode) before execution. Separating parse-time syntax errors from PVM runtime exceptions and specification-level logic errors is the foundation of systematic debugging.',
  },

  2: {
    week: 2,
    summary: "Plan a solution by identifying the inputs, processing and outputs. Trace the steps before coding.",
    concepts: [
      {
        heading: "From problem to algorithm",
        body: "State what goes in and what should come out. To find an average, read the marks, add them and divide by how many there are. Decide what to do when a mark is invalid.",
        bullets: [
          'IPO Specification: list every input (name, type, valid domain), processing rule (formulas, branching), and output (format, units).',
          'Decomposition: split a monolithic task into independent sub-problems (e.g., parse input → validate → compute → format report).',
          'Abstraction: hide low-level implementation details behind clean interfaces so you reason about one layer at a time.',
          'Five Classic Algorithm Properties: Finiteness (must terminate), Definiteness (unambiguous steps), Input, Output, and Effectiveness (each step executable in finite time).',
        ],
      },
      {
        heading: "Pseudocode and flowcharts",
        body: "Write the steps in pseudocode or draw a flowchart. Use an arrow to show the next step. A decision can lead to two paths, such as valid input or invalid input.",
        bullets: [
          'Sequence: execute statements one after another in strict top-to-bottom order.',
          'Selection: branch between alternatives based on a Boolean predicate (diamond symbol in flowcharts).',
          'Repetition (Iteration): repeat a block while a continuation condition holds, moving monotonically toward termination.',
          'Standard Flowchart Symbols: Oval (Start/End), Parallelogram (Input/Output), Rectangle (Process), Diamond (Decision), Arrows (Control Flow).',
        ],
      },
      {
        heading: "Dry runs and trace tables",
        body: "Dry run the algorithm by following the steps by hand. Store the values in a trace table as they change. Your expected answer gives you a way to check the program.",
        bullets: [
          'Trace Table Discipline: write down EVERY variable update—never compute "in your head" where human memory silently fixes bugs the computer will not.',
          'Normal Test Cases: representative everyday inputs with hand-verified expected outputs.',
          'Boundary Test Cases: exact limits of valid domains (0, 100, freezing point 0°C = 32°F, empty list).',
          'Invalid / Edge Cases: negative dimensions, division by zero, or non-numeric strings that must be rejected cleanly.',
        ],
      },
    ],
    animationTitle: 'Trace Table Dry Run: Computing Average Marks',
    animationSubtitle: 'Watch how accumulator `total` and counter `count` evolve row-by-row',
    animationSteps: [
      {
        label: '1. Initialize State',
        nodes: ['Initialize State', 'Iteration 1 (mark = 72)', 'Iterations 2 & 3', 'Guard & Final Output'],
        active: 0,
        detail: 'Before entering the loop, initialize accumulator `total = 0` and `count = 0`. Forgetting to initialize accumulators causes NameError or wrong baselines.',
        formula: 'marks = [72, 84, 90]  |  total = 0 | count = 0 | mark = -',
      },
      {
        label: '2. Iteration 1 (mark = 72)',
        nodes: ['Initialize State', 'Iteration 1 (mark = 72)', 'Iterations 2 & 3', 'Guard & Final Output'],
        active: 1,
        detail: 'Add 72 to `total` and increment `count` by 1. Loop invariant: `total` equals the exact sum of the first `count` marks.',
        formula: 'step 1: mark = 72 | total = 72  | count = 1',
      },
      {
        label: '3. Iterations 2 & 3',
        nodes: ['Initialize State', 'Iteration 1 (mark = 72)', 'Iterations 2 & 3', 'Guard & Final Output'],
        active: 2,
        detail: 'Process 84 then 90, preserving the invariant at every row. Every iteration strictly advances through the finite list (Finiteness).',
        formula: 'step 2: mark = 84 | total = 156 | count = 2  |  step 3: mark = 90 | total = 246 | count = 3',
      },
      {
        label: '4. Guard & Final Output',
        nodes: ['Initialize State', 'Iteration 1 (mark = 72)', 'Iterations 2 & 3', 'Guard & Final Output'],
        active: 3,
        detail: 'Guard against `count == 0`, then compute `average = total / count = 82.0`. Checking `count == 0` handles the empty-input boundary case safely.',
        formula: 'count > 0 -> average = 246 / 3 = 82.0',
      },
    ],
    labPrompt: "Trace the calculations with a simple input. Run the program and compare each output with the expected result.",
    starterCode: `def rectangle_area(length: float, width: float) -> float:
    if length < 0 or width < 0:
        raise ValueError("Dimensions must be non-negative")
    return length * width

def celsius_to_fahrenheit(c: float) -> float:
    return (c * 9 / 5) + 32

def average_with_trace(marks: list[float]) -> float:
    total = 0.0
    count = 0
    print("Step | Mark | Total | Count")
    for step, m in enumerate(marks, start=1):
        total += m
        count += 1
        print(f"{step:>4} | {m:>4.1f} | {total:>5.1f} | {count:>5}")
    return total / count if count > 0 else 0.0

print("Area(8, 5):", rectangle_area(8, 5))
print("Temp(0C):", celsius_to_fahrenheit(0), "Temp(100C):", celsius_to_fahrenheit(100))
avg = average_with_trace([72, 84, 90])
print(f"Average: {avg:.2f}")
`,
    labChecks: [
      {
        id: 'w2-area',
        label: 'Computes rectangle area accurately',
        hint: 'Ensure rectangle_area(8, 5) outputs 40.',
        verify: (_c, out) => out.includes('Area(8, 5): 40'),
      },
      {
        id: 'w2-temp',
        label: 'Verifies Celsius-to-Fahrenheit freezing and boiling boundaries',
        hint: '0C should convert to 32.0 and 100C to 212.0.',
        verify: (_c, out) => out.includes('32.0') && out.includes('212.0'),
      },
      {
        id: 'w2-trace',
        label: 'Prints step-by-step trace table and average 82.00',
        hint: 'Check that the trace rows and Average: 82.00 appear.',
        verify: (_c, out) => out.includes('156.0') && out.includes('Average: 82.00'),
      },
    ],
    quizzes: [
      {
        id: 'w2-q1',
        question: 'Which three control structures are sufficient to express any computable algorithm (Böhm–Jacopini theorem)?',
        options: [
          'Input, Processing, and Output',
          'Sequence, Selection, and Repetition',
          'Classes, Inheritance, and Polymorphism',
          'Variables, Constants, and Comments',
        ],
        correctIndex: 1,
        explanation: 'Structured programming proves that sequence, selection (branching), and repetition (loops) can express any flowchartable algorithm.',
      },
      {
        id: 'w2-q2',
        question: 'In a standard flowchart, which shape represents a Boolean decision point?',
        options: ['Oval', 'Rectangle', 'Parallelogram', 'Diamond'],
        correctIndex: 3,
        explanation: 'Diamonds represent conditional branches with True/False outgoing arrows; ovals are terminators, rectangles are processes, and parallelograms are I/O.',
      },
      {
        id: 'w2-q3',
        question: 'An algorithm that keeps looping forever on valid input violates which classic algorithm property?',
        options: ['Definiteness', 'Finiteness', 'Abstraction', 'Decomposition'],
        correctIndex: 1,
        explanation: 'Finiteness requires that an algorithm must always terminate after a finite number of steps for every valid input.',
      },
      {
        id: 'w2-q4',
        question: 'Why should test cases include boundary values like 0°C, 100°C, or an empty list `[]`?',
        options: [
          'Because Python cannot compute normal numbers accurately',
          'Because off-by-one and division-by-zero defects cluster at domain boundaries',
          'Because boundary inputs run faster in CPython',
          'Because trace tables only work on zeros',
        ],
        correctIndex: 1,
        explanation: 'Bugs such as `<` vs `<=` or dividing by `len(items) == 0` almost always manifest at domain boundaries.',
      },
    ],
    proofNote:
      'A trace table paired with a loop invariant (such as `total == sum(marks[:count])`) provides a lightweight correctness proof: if the invariant holds before iteration 1 and is preserved by every step, the final output is guaranteed correct upon termination.',
  },

  3: {
    week: 3,
    summary: "Choose useful names and types. Predict how Python handles whole numbers, decimals, text and false or missing values.",
    concepts: [
      {
        heading: "Names and assignment",
        body: "Assignment binds a name to an object. After score = 70, score refers to an integer. Assigning score = '70' later changes what the name refers to.",
        bullets: [
          'Identifier Rules: start with a letter or `_`, followed by letters, digits, or `_`; case-sensitive; cannot use reserved keywords (`keyword.kwlist` such as `class`, `def`, `return`, `None`).',
          'PEP 8 Conventions: `snake_case` for variables and functions, `UPPER_SNAKE_CASE` for module-level constants (by convention, not compiler-enforced).',
          'Dynamic + Strong Typing: a name can rebind from an `int` to a `str`, yet Python refuses unsafe implicit coercion (`"5" + 3` raises `TypeError`, unlike JavaScript).',
          'Everything Is an Object: even integers, functions, and modules have an identity `id(x)`, a type `type(x)`, and a value.',
        ],
      },
      {
        heading: "Whole numbers and decimals",
        body: "An int stores a whole number. Python integers can grow beyond the size of a typical machine word. A float stores an approximate real value, so some decimal fractions are rounded internally.",
        bullets: [
          'Arbitrary-Precision `int`: `2 ** 200` computes exact digits without silent integer overflow.',
          'IEEE-754 Binary Representation: `0.1 + 0.2 == 0.30000000000000004` because 1/10 is a repeating binary fraction (0.0001100110011...₂).',
          'Safe Float Comparison: never compare floats with `==`; use `math.isclose(a, b, rel_tol=1e-9)` or use `decimal.Decimal` for currency/financial arithmetic.',
          'Complex Numbers: `z = 3 + 4j` supports `z.real`, `z.imag`, and `abs(z)` (magnitude = 5.0) natively.',
        ],
        callout: 'Use `Decimal` for money and `math.isclose()` for scientific floats—never `==` on computed floats.',
      },
      {
        heading: "Text, conditions and conversions",
        body: "Use bool for True or False, str for text and None to represent an absent value. A conversion such as int('42') creates a value of the requested type if the input is valid.",
        bullets: [
          '`bool` is a subclass of `int`: `isinstance(True, int)` is `True` (`True == 1`, `False == 0`), which is why `sum([True, False, True]) == 2`.',
          '`None` is a singleton object of `NoneType` representing the absence of a value; always test it with `is None` or `is not None`.',
          '`type(x) is int` checks exact type equality, whereas `isinstance(x, (int, float))` respects inheritance hierarchies and accepts tuples of types.',
          'True Division vs. Floor Division: `7 / 2` always returns `float` (`3.5`); `7 // 2` returns floor `int` (`3`), and `-7 // 2` floors toward -∞ (`-4`).',
        ],
      },
    ],
    animationTitle: 'Dynamic Binding & IEEE-754 Precision Under the Hood',
    animationSubtitle: 'See how Python names point to typed heap objects and why 0.1 + 0.2 != 0.3',
    animationSteps: [
      {
        label: '1. Name Binding (`x = 42`)',
        nodes: ['Name Binding (`x = 42`)', 'Rebinding (`x = "42"`)', 'Binary64 Representation', 'Exact Fix with `math.isclose` & `Decimal`'],
        active: 0,
        detail: 'Python binds the name `x` in the current namespace to an `int` object holding 42. The type lives on the OBJECT, not on the variable name.',
        formula: 'Namespace:  x ──────► [ int object | value: 42 | refcount: 1 ]',
      },
      {
        label: '2. Rebinding (`x = "42"`)',
        nodes: ['Name Binding (`x = 42`)', 'Rebinding (`x = "42"`)', 'Binary64 Representation', 'Exact Fix with `math.isclose` & `Decimal`'],
        active: 1,
        detail: 'Reassigning `x` does NOT mutate 42; it points `x` to a brand-new `str` object. Attempting `x + 8` now raises TypeError because Python is strongly typed.',
        formula: 'Namespace:  x ──────► [ str object | value: "42" ]  |  (old int 42 refcount drops to 0 -> reclaimed)',
      },
      {
        label: '3. Binary64 Representation',
        nodes: ['Name Binding (`x = 42`)', 'Rebinding (`x = "42"`)', 'Binary64 Representation', 'Exact Fix with `math.isclose` & `Decimal`'],
        active: 2,
        detail: 'Decimal 0.1 has an infinite repeating binary expansion, truncated to 53 significand bits. `0.1 + 0.2 == 0.3` evaluates to False!',
        formula: '0.1 (float) = 0.10000000000000000555...  |  0.2 (float) = 0.20000000000000001110...  |  sum         = 0.30000000000000004440...',
      },
      {
        label: '4. Exact Fix with `math.isclose` & `Decimal`',
        nodes: ['Name Binding (`x = 42`)', 'Rebinding (`x = "42"`)', 'Binary64 Representation', 'Exact Fix with `math.isclose` & `Decimal`'],
        active: 3,
        detail: 'Use `math.isclose()` for scientific tolerances and `Decimal("0.1")` for exact base-10 money. Pass strings—never floats—into `Decimal("0.1")` to avoid importing binary error.',
        formula: 'math.isclose(0.1 + 0.2, 0.3) -> True  |  Decimal("0.1") + Decimal("0.2") == Decimal("0.3") -> True',
      },
    ],
    labPrompt: "Run the type examples. Predict what the names refer to after each assignment and compare integer and floating-point outputs.",
    starterCode: `import math
from decimal import Decimal

PRINCIPAL = 15000.0
RATE_PCT = 6.5
YEARS = 3
simple_interest = (PRINCIPAL * RATE_PCT * YEARS) / 100
print(f"Simple Interest: {simple_interest:.2f}")

x1, y1, x2, y2 = 1.0, 2.0, 4.0, 6.0
distance = math.hypot(x2 - x1, y2 - y1)
print(f"Distance: {distance:.2f}")

print("Float 0.1+0.2 == 0.3:", (0.1 + 0.2) == 0.3)
print("math.isclose:", math.isclose(0.1 + 0.2, 0.3))
print("Decimal exact:", Decimal("0.1") + Decimal("0.2") == Decimal("0.3"))
print("True div 7/2:", 7 / 2, "| Floor div 7//2:", 7 // 2, "| Neg floor -7//2:", -7 // 2)
print("isinstance(True, int):", isinstance(True, int), "| type(None):", type(None).__name__)
`,
    labChecks: [
      {
        id: 'w3-si',
        label: 'Computes simple interest = 2925.00',
        hint: 'Verify (15000 * 6.5 * 3) / 100 prints 2925.00.',
        verify: (_c, out) => out.includes('Simple Interest: 2925.00'),
      },
      {
        id: 'w3-dist',
        label: 'Computes 3-4-5 Euclidean distance = 5.00',
        hint: 'Distance between (1,2) and (4,6) must be 5.00.',
        verify: (_c, out) => out.includes('Distance: 5.00'),
      },
      {
        id: 'w3-prec',
        label: 'Demonstrates IEEE-754 float trap and Decimal/isclose fix',
        hint: 'Ensure Float == is False while math.isclose and Decimal exact are True.',
        verify: (_c, out) => out.includes('Float 0.1+0.2 == 0.3: False') && out.includes('Decimal exact: True'),
      },
    ],
    quizzes: [
      {
        id: 'w3-q1',
        question: 'What is the result of `-7 // 2` in Python 3?',
        options: ['-3', '-3.5', '-4', '3'],
        correctIndex: 2,
        explanation: 'Python floor division `//` always rounds toward negative infinity, so `floor(-3.5) == -4` (unlike C++ integer truncation toward zero which gives `-3`).',
      },
      {
        id: 'w3-q2',
        question: 'Why does `0.1 + 0.2 == 0.3` evaluate to `False` in Python?',
        options: [
          'Python floats only store 4 decimal digits',
          'Base-10 fractions 0.1 and 0.2 have repeating binary representations rounded in IEEE-754 binary64',
          'The `==` operator does not work on numbers',
          'Python converts floats to integers during addition',
        ],
        correctIndex: 1,
        explanation: 'IEEE-754 binary64 rounds repeating binary fractions to 53 significand bits, producing `0.30000000000000004`.',
      },
      {
        id: 'w3-q3',
        question: 'What does `isinstance(True, int)` return in Python?',
        options: ['True', 'False', 'TypeError', 'None'],
        correctIndex: 0,
        explanation: '`bool` is a subclass of `int` in Python (`True == 1`, `False == 0`), so `isinstance(True, int)` is `True` while `type(True) is int` is `False`.',
      },
      {
        id: 'w3-q4',
        question: 'Which statement accurately describes Python’s type system?',
        options: [
          'Statically and weakly typed',
          'Dynamically and weakly typed',
          'Dynamically and strongly typed',
          'Statically and strongly typed',
        ],
        correctIndex: 2,
        explanation: 'Types are bound to runtime objects (dynamic), and incompatible operations like `"5" + 3` raise `TypeError` rather than silently coercing (strong).',
      },
    ],
    proofNote:
      'Python’s division identity holds universally for every non-zero divisor `b`: `a == (a // b) * b + (a % b)`, with `a % b` always taking the sign of `b`. This mathematical invariant is why `-7 // 2 == -4` and `-7 % 2 == 1` (`(-4)*2 + 1 == -7`).',
  },

  4: {
    week: 4,
    summary: "Use Python operators to calculate results, validate input and format the output.",
    concepts: [
      {
        heading: "Operations and evaluation order",
        body: "Precedence defines which operators group first. Parentheses show your intended order. / divides, // gives the floor of the quotient and % gives the corresponding remainder.",
        bullets: [
          'Precedence (highest → lowest): `()` → `**` (right-associative!) → unary `+x, -x` → `*, /, //, %` → `+, -` → comparisons (`<, <=, ==, !=, in, is`) → `not` → `and` → `or`.',
          'Right-Associative Exponentiation: `2 ** 3 ** 2` means `2 ** (3 ** 2) == 512`, NOT `(2 ** 3) ** 2 == 64`.',
          'Unary Minus Trap: `-3 ** 2` parses as `-(3 ** 2) == -9`, whereas `(-3) ** 2 == 9`. Always parenthesize negative bases.',
          'Augmented Assignment (`+=`, `*=`, `//=`): concise and for mutable objects like lists, `a += b` mutates in place rather than rebinding.',
        ],
      },
      {
        heading: "Comparisons and short-circuiting",
        body: "A chained comparison such as 0 <= mark <= 100 checks both limits. With and, Python checks the second operand only if the first is true enough to continue. With or, it continues only if the first is false enough.",
        bullets: [
          'Chained Comparisons: `0 <= x <= 100` evaluates `x` only ONCE and means `(0 <= x) and (x <= 100)`.',
          'Short-Circuit `and`: stops at the first falsy operand and returns it; prevents crashes in guards like `count != 0 and total / count > 50`.',
          'Short-Circuit `or`: stops at the first truthy operand and returns it; useful for defaults like `label = user_input.strip() or "Anonymous"`.',
          'Important Caveat: never use `x or default` when `0` or `0.0` is a valid non-missing value—check `if x is None:` instead.',
        ],
      },
      {
        heading: "Reading and formatting input",
        body: "input() returns text. Convert it with int() or float() before doing arithmetic. Catch ValueError for invalid numeric text and use an f-string to show a fixed number of decimal places.",
        bullets: [
          'f-String Mini-Language: `f"{amount:>10,.2f}"` right-aligns in width 10, inserts thousands commas, and formats 2 decimal places.',
          'Debug Specifier (Python 3.8+): `f"{rate=:.2%}"` prints both the expression name and formatted percentage (`rate=7.50%`).',
          'Guided `try`/`except ValueError`: wrap `float(raw)` inside `try:` and handle bad text cleanly in `except ValueError:`.',
          'Domain Validation: after parsing succeeds, verify domain constraints (e.g., `qty > 0`, `price >= 0`) before computing totals.',
        ],
      },
    ],
    animationTitle: 'Short-Circuit Guard & Precedence Evaluation',
    animationSubtitle: 'Step through how Python avoids ZeroDivisionError and evaluates `-2 ** 2`',
    animationSteps: [
      {
        label: '1. Guard Expression',
        nodes: ['Guard Expression', 'Safe Short-Circuit Result', 'Right-Associative `**`', 'Invoice f-String Layout'],
        active: 0,
        detail: 'Evaluate `count != 0 and (total / count >= 60)` when `count = 0`. Because `and` sees False on the left, the right operand is NEVER evaluated.',
        formula: 'count = 0, total = 240  |  Left operand: (0 != 0) -> False',
      },
      {
        label: '2. Safe Short-Circuit Result',
        nodes: ['Guard Expression', 'Safe Short-Circuit Result', 'Right-Associative `**`', 'Invoice f-String Layout'],
        active: 1,
        detail: 'Division by zero is completely bypassed; expression evaluates to `False`. Order matters: reversing the operands would crash immediately.',
        formula: 'False and [SKIPPED: 240 / 0 >= 60]  |  Result -> False (ZeroDivisionError avoided!)',
      },
      {
        label: '3. Right-Associative `**`',
        nodes: ['Guard Expression', 'Safe Short-Circuit Result', 'Right-Associative `**`', 'Invoice f-String Layout'],
        active: 2,
        detail: 'Trace `2 ** 3 ** 2` and `-3 ** 2` using Python’s precedence table. When in doubt, explicit parentheses communicate intent to humans and compilers alike.',
        formula: '2 ** (3 ** 2) = 2 ** 9 = 512  |  -(3 ** 2)     = -9   (vs (-3) ** 2 = 9)',
      },
      {
        label: '4. Invoice f-String Layout',
        nodes: ['Guard Expression', 'Safe Short-Circuit Result', 'Right-Associative `**`', 'Invoice f-String Layout'],
        active: 3,
        detail: 'Align columns cleanly using `<` (left), `>` (right), `,` (grouping), and `.2f`. Clean tabular formatting turns raw numbers into readable engineering reports.',
        formula: 'f"{\'Keyboard\':<12} {2:>3} {45.5:>9,.2f}"  |  -> "Keyboard       2     45.50"',
      },
    ],
    labPrompt: "Run the calculator with valid values and invalid text. Check whether the output has the required decimal places.",
    starterCode: `def parse_positive_float(raw: str) -> float | None:
    try:
        val = float(raw.strip())
    except ValueError:
        return None
    return val if val > 0 else None

def km_to_miles(km: float) -> float:
    return km * 0.621371

items = [("SSD 1TB", 2, 74.50), ("USB-C Hub", 3, 19.99)]
TAX_RATE = 0.075

subtotal = 0.0
print(f"{'Item':<12} {'Qty':>3} {'Unit':>8} {'Line':>9}")
print("-" * 36)
for name, qty, unit in items:
    line = qty * unit
    subtotal += line
    print(f"{name:<12} {qty:>3} {unit:>8.2f} {line:>9.2f}")

tax = subtotal * TAX_RATE
grand_total = subtotal + tax
print("-" * 36)
print(f"Subtotal: {subtotal:,.2f} | Tax: {tax:,.2f} | Total: {grand_total:,.2f}")
print(f"10 km -> {km_to_miles(10):.3f} mi")
print("Validate 'abc':", parse_positive_float("abc"), "| '42.5':", parse_positive_float("42.5"))
`,
    labChecks: [
      {
        id: 'w4-invoice',
        label: 'Formats invoice subtotal, tax, and grand total accurately',
        hint: 'Subtotal should be 208.97 and Total 224.64.',
        verify: (_c, out) => out.includes('Subtotal: 208.97') && out.includes('Total: 224.64'),
      },
      {
        id: 'w4-unit',
        label: 'Converts 10 km to 6.214 miles',
        hint: 'Ensure km_to_miles(10) prints 6.214 mi.',
        verify: (_c, out) => out.includes('10 km -> 6.214 mi'),
      },
      {
        id: 'w4-validate',
        label: 'Rejects non-numeric input safely via try/except',
        hint: 'parse_positive_float("abc") must return None and "42.5" must return 42.5.',
        verify: (_c, out) => out.includes("Validate 'abc': None") && out.includes("'42.5': 42.5"),
      },
    ],
    quizzes: [
      {
        id: 'w4-q1',
        question: 'What is the value of `-2 ** 4` in Python?',
        options: ['16', '-16', '-8', 'SyntaxError'],
        correctIndex: 1,
        explanation: 'Exponentiation `**` binds tighter than unary `-`, so `-2 ** 4` is evaluated as `-(2 ** 4) == -16`.',
      },
      {
        id: 'w4-q2',
        question: 'What does `"" or 0 or "fallback" or "later"` evaluate to?',
        options: ['True', 'False', '"fallback"', '"later"'],
        correctIndex: 2,
        explanation: '`or` returns the first truthy operand it encounters and short-circuits without evaluating `"later"`.',
      },
      {
        id: 'w4-q3',
        question: 'What type does Python’s built-in `input()` function ALWAYS return?',
        options: ['`int` if the user types digits', '`float` if the user types a decimal', '`str` regardless of what the user types', '`Any` inferred dynamically'],
        correctIndex: 2,
        explanation: '`input()` always returns a `str`; numeric values must be explicitly converted with `int()` or `float()`.',
      },
      {
        id: 'w4-q4',
        question: 'What does `f"{1234.5:>10,.2f}"` produce?',
        options: ['`"  1,234.50"`', '`"1,234.50  "`', '`"001,234.50"`', '`"1234.50"`'],
        correctIndex: 0,
        explanation: '`>` right-aligns in a 10-character field, `,` adds thousands separators, and `.2f` formats two decimal places: `"  1,234.50"`.',
      },
    ],
    proofNote:
      'Short-circuiting converts logical expressions into control-flow guards: `P and Q` guarantees `Q` executes only in states where `P` is truthy, enabling safe precondition checks in a single expression.',
  },

  5: {
    week: 5,
    summary: "Use conditions to select one action. Test the exact points where the result changes.",
    concepts: [
      {
        heading: "Truth values in conditions",
        body: "Python treats values such as 0, an empty string and an empty list as false in conditions. Use a direct comparison when you need a particular value or range.",
        bullets: [
          'Falsy Values: `False`, `None`, numeric zeros (`0`, `0.0`, `0j`), and empty collections (`""`, `[]`, `()`, `{}`, `set()`). Almost everything else is truthy.',
          'De Morgan’s Laws: `not (A and B) == (not A) or (not B)` and `not (A or B) == (not A) and (not B)`.',
          'Avoid Redundant Comparisons: write `if is_valid:` or `if not items:` rather than `if is_valid == True:` or `if len(items) == 0:`.',
          'Guard Clauses: handle invalid inputs at the top (`if score < 0 or score > 100: return "INVALID"`) to eliminate deep nested `if` pyramids.',
        ],
      },
      {
        heading: "Choosing a branch and testing boundaries",
        body: "Python checks an if/elif chain in order and runs the first true branch. For grade bands, check the highest threshold first and test exact boundaries.",
        bullets: [
          'Unreachable Branch Trap: writing `if score >= 50:` before `if score >= 70:` silently swallows all A and B grades into C!',
          'Partition Coverage: valid ranges must be mutually exclusive and collectively exhaustive (e.g., 70–100 A, 60–69 B, 50–59 C, 45–49 D, 0–44 F).',
          'Boundary Test Set: for threshold `70`, test `69`, `69.99`, `70`, and `70.01`, plus out-of-range `-1` and `101`.',
          'Conditional Expression: `status = "Pass" if score >= 45 else "Fail"` is ideal for concise value selection—avoid nesting ternary expressions.',
        ],
        callout: 'Always test every threshold boundary (`T - 1`, `T`, `T + 1`) plus invalid inputs outside `[min, max]`.',
      },
      {
        heading: "Matching a menu choice",
        body: "Use match and case for patterns such as particular menu choices. Use case _ for values that match no earlier case. A decision table lists the action for each possible condition.",
        bullets: [
          'Wildcard Default: `case _:` catches all unmatched cases cleanly (like `else:`).',
          'OR Patterns & Guards: `case "+" | "add":` matches multiple aliases; `case "/" if b == 0:` attaches a runtime guard.',
          'Decision Tables: tabulate `2^k` combinations of `k` independent Boolean flags (e.g., `enrolled`, `paid`, `prerequisite_met`) so no combination is accidentally forgotten.',
        ],
      },
    ],
    animationTitle: 'Boundary-Safe Grade Ladder & Guard Clauses',
    animationSubtitle: 'See how a guard clause rejects invalid scores before descending threshold checks',
    animationSteps: [
      {
        label: '1. Input Guard First',
        nodes: ['Input Guard First', 'Strict Descending Order', '`match`/`case` with Guard', 'Exhaustive Boundary Matrix'],
        active: 0,
        detail: 'Reject out-of-range values immediately before evaluating grade bands. Testing `score = 105` or `-5` exits cleanly on line 1.',
        formula: 'if not (0 <= score <= 100):  |      return "INVALID"',
      },
      {
        label: '2. Strict Descending Order',
        nodes: ['Input Guard First', 'Strict Descending Order', '`match`/`case` with Guard', 'Exhaustive Boundary Matrix'],
        active: 1,
        detail: 'Check `>= 70`, then `>= 60`, then `>= 50`, then `>= 45`, else `F`. Because `>= 70` already failed, `>= 60` implicitly covers `[60, 70)`.',
        formula: 'score = 69.5  |  >= 70? False  |  >= 60? True -> "B"',
      },
      {
        label: '3. `match`/`case` with Guard',
        nodes: ['Input Guard First', 'Strict Descending Order', '`match`/`case` with Guard', 'Exhaustive Boundary Matrix'],
        active: 2,
        detail: 'Dispatch calculator commands cleanly while guarding division by zero. Guards keep edge-case handling co-located with the operator pattern.',
        formula: 'match op:  |      case "/" if b == 0: return "ERR_DIV0"  |      case "/": return a / b',
      },
      {
        label: '4. Exhaustive Boundary Matrix',
        nodes: ['Input Guard First', 'Strict Descending Order', '`match`/`case` with Guard', 'Exhaustive Boundary Matrix'],
        active: 3,
        detail: 'Verify every boundary: `-1, 0, 44, 45, 50, 60, 70, 100, 101`. 100% branch coverage guarantees zero hidden dead code.',
        formula: '-1->INVALID | 0->F | 45->D | 50->C | 60->B | 70->A | 101->INVALID',
      },
    ],
    labPrompt: "Try values on both sides of each threshold and enter an invalid mark. Check that the program selects one appropriate outcome.",
    starterCode: `def classify_grade(score: float) -> str:
    if not (0 <= score <= 100):
        return "INVALID"
    if score >= 70:
        return "A"
    elif score >= 60:
        return "B"
    elif score >= 50:
        return "C"
    elif score >= 45:
        return "D"
    return "F"

def calculate(a: float, op: str, b: float) -> float | str:
    match op:
        case "+":
            return a + b
        case "-":
            return a - b
        case "*":
            return a * b
        case "/" if b == 0:
            return "ERROR: Division by zero"
        case "/":
            return round(a / b, 4)
        case _:
            return "ERROR: Unknown operator"

boundaries = [-1, 0, 44, 45, 50, 60, 70, 100, 101]
results = {s: classify_grade(s) for s in boundaries}
print("Boundaries:", results)
print("Calc 15 / 4:", calculate(15, "/", 4))
print("Calc 15 / 0:", calculate(15, "/", 0))
`,
    labChecks: [
      {
        id: 'w5-bounds',
        label: 'Classifies all grade boundaries and invalid marks accurately',
        hint: 'Check -1->INVALID, 45->D, 70->A, 101->INVALID.',
        verify: (_c, out) => out.includes("-1: 'INVALID'") && out.includes("70: 'A'") && out.includes("45: 'D'"),
      },
      {
        id: 'w5-div',
        label: 'Computes 15 / 4 = 3.75 via match/case',
        hint: 'Ensure Calc 15 / 4 outputs 3.75.',
        verify: (_c, out) => out.includes('Calc 15 / 4: 3.75'),
      },
      {
        id: 'w5-div0',
        label: 'Guards division by zero without crashing',
        hint: 'Ensure Calc 15 / 0 returns ERROR: Division by zero.',
        verify: (_c, out) => out.includes('ERROR: Division by zero'),
      },
    ],
    quizzes: [
      {
        id: 'w5-q1',
        question: 'Which of the following Python values is TRUTHY?',
        options: ['`0.0`', '`[]`', `'"False"'`, '`None`'],
        correctIndex: 2,
        explanation: 'Any non-empty string—even `"False"` or `"0"`—is truthy. Only the empty string `""`, numeric zeros, `None`, `False`, and empty containers are falsy.',
      },
      {
        id: 'w5-q2',
        question: 'By De Morgan’s Law, `not (x >= 0 and x <= 100)` is logically equivalent to:',
        options: [
          '`x < 0 and x > 100`',
          '`x < 0 or x > 100`',
          '`x <= 0 or x >= 100`',
          '`not x >= 0 and not x <= 100`',
        ],
        correctIndex: 1,
        explanation: 'Negating a conjunction flips `and` to `or` and negates each inequality (`>=` becomes `<`, `<=` becomes `>`).',
      },
      {
        id: 'w5-q3',
        question: 'What happens if you write `if score >= 50: return "C"` BEFORE `elif score >= 70: return "A"`?',
        options: [
          'Python automatically reorders the branches',
          'A SyntaxError is raised',
          'The `>= 70` branch becomes unreachable dead code and scores like 85 return "C"',
          'Both branches execute and return `"CA"`',
        ],
        correctIndex: 2,
        explanation: 'An `if`/`elif` chain takes the FIRST matching branch; because 85 >= 50 is true, `"A"` can never be reached.',
      },
      {
        id: 'w5-q4',
        question: 'In Python 3.10+ `match`/`case`, what does `case _:` represent?',
        options: [
          'Matches only the underscore character `"_"`',
          'A wildcard fallback pattern that matches any value not matched above',
          'Deletes the matched variable',
          'Raises a MatchError',
        ],
        correctIndex: 1,
        explanation: '`case _:` is the irrefutable wildcard pattern that acts as the default branch.',
      },
    ],
    proofNote:
      'A decision tree over a continuous interval `[0, 100]` is sound iff its guards form a mathematical partition: pairwise disjoint (`B_i ∩ B_j = ∅`) and collectively exhaustive (`⋃ B_i = [0, 100]`), with an explicit outer guard rejecting values outside the domain.',
  },

  6: {
    week: 6,
    summary: "Choose a loop for repeated work. Trace what changes on each pass and what makes it end.",
    concepts: [
      {
        heading: "Choosing a loop",
        body: "A for loop takes items from an iterable such as a range. The stop value of range is excluded. A while loop repeats while its condition is true.",
        bullets: [
          'Half-Open `range(a, b)`: includes `a` and excludes `b`, so it produces exactly `b - a` integers—eliminating most off-by-one bugs (`range(1, n + 1)` covers `1..n`).',
          'Loop Variant (Termination Proof): every `while` loop must have a non-negative integer quantity that strictly decreases on every iteration, guaranteeing termination.',
          'Infinite Loop Trap: forgetting `i += 1` or writing `while n != 0: n -= 2` with odd `n` skips 0 and loops forever.',
          'Lazy `range` Memory: `range(10_000_000)` occupies O(1) memory because it generates integers on demand rather than allocating a 10-million-element list.',
        ],
      },
      {
        heading: "Counters, totals and sentinels",
        body: "A counter keeps track of how many times something happens. An accumulator keeps a running total. A sentinel is a special input used to end a loop.",
        bullets: [
          'Accumulator Identity: initialize additive accumulators to `0` and multiplicative accumulators (like factorial) to `1`.',
          'Sentinel Pattern: repeatedly read commands/records until a sentinel value (e.g., `"quit"` or `-1`) signals end-of-stream.',
          'Nested Loops & Complexity: an outer loop of `n` iterations containing an inner loop of `n` iterations executes `n²` inner steps (e.g., multiplication tables, matrix scans).',
          'Early Exit Optimization: checking primality of `n` only needs trial divisors `d` up to `math.isqrt(n)`—reducing O(n) to O(√n)!',
        ],
      },
      {
        heading: "Stopping and continuing",
        body: "break leaves the loop and continue starts the next pass. A loop’s else block runs when the loop finishes without break. This can help report that a search found no match.",
        bullets: [
          '`break`: immediately exits the innermost enclosing loop (ideal when a divisor or search target is found).',
          '`continue`: skips the remainder of the current iteration and jumps straight to the next iteration (watch out in `while` loops: update the loop counter BEFORE `continue`!).',
          'Python’s `for ... else:`: means "no-break"—perfect for primality testing (`for d in range(2, isqrt(n)+1): if n % d == 0: break` / `else: return True`).',
          'Loop Invariant: a property true before the loop, preserved by each iteration, and implying the desired post-condition upon exit.',
        ],
      },
    ],
    animationTitle: 'O(√n) Primality Test with `for ... else`',
    animationSubtitle: 'Why checking divisors only up to `isqrt(n)` is mathematically complete',
    animationSteps: [
      {
        label: '1. Base Guard (`n < 2`)',
        nodes: ['Base Guard (`n < 2`)', 'Trial Division Loop', 'Natural Exit Triggers `else:`', 'Composite Early Exit (`n = 35`)'],
        active: 0,
        detail: 'Numbers 0, 1, and negatives are not prime by definition. If `n = a * b` with `a <= b`, then `a <= sqrt(n)` MUST hold.',
        formula: 'n = 29  |  29 < 2? False -> limit = isqrt(29) = 5',
      },
      {
        label: '2. Trial Division Loop',
        nodes: ['Base Guard (`n < 2`)', 'Trial Division Loop', 'Natural Exit Triggers `else:`', 'Composite Early Exit (`n = 35`)'],
        active: 1,
        detail: 'Test `d = 2, 3, 4, 5` (skipping even numbers after 2 in optimized versions). Loop invariant: no integer in `2..d` divides `n`.',
        formula: 'd=2: 29%2=1 | d=3: 29%3=2 | d=4: 29%4=1 | d=5: 29%5=4',
      },
      {
        label: '3. Natural Exit Triggers `else:`',
        nodes: ['Base Guard (`n < 2`)', 'Trial Division Loop', 'Natural Exit Triggers `else:`', 'Composite Early Exit (`n = 35`)'],
        active: 2,
        detail: 'No `break` occurred, so Python executes the `else:` block and returns `True`. For `n = 1_000_003`, O(√n) checks ~1,000 divisors instead of 1,000,000!',
        formula: 'Loop finished without break -> else: is_prime = True',
      },
      {
        label: '4. Composite Early Exit (`n = 35`)',
        nodes: ['Base Guard (`n < 2`)', 'Trial Division Loop', 'Natural Exit Triggers `else:`', 'Composite Early Exit (`n = 35`)'],
        active: 3,
        detail: 'At `d = 5`, `35 % 5 == 0` triggers `break`, skipping the `else:` block immediately. `else:` runs ONLY when `break` was never executed.',
        formula: 'd=5 -> 35 % 5 == 0 -> break -> returns False',
      },
    ],
    labPrompt: "Run the loop examples. Write down the first and last iterations. Test a prime, a composite number and a value below 2.",
    starterCode: `import math

def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("n must be non-negative")
    acc = 1
    for k in range(2, n + 1):
        acc *= k
    return acc

def is_prime(n: int) -> bool:
    if n < 2:
        return False
    for d in range(2, math.isqrt(n) + 1):
        if n % d == 0:
            return False
    return True

print("5! =", factorial(5), "| 0! =", factorial(0))
primes_50 = [x for x in range(2, 51) if is_prime(x)]
print("Primes <= 50:", primes_50)

# 3x3 multiplication grid
for r in range(1, 4):
    row = " ".join(f"{r * c:>2}" for c in range(1, 4))
    print(f"Row {r}: {row}")

# Sentinel-controlled command trace
commands = ["add", "status", "quit", "ignored"]
processed = []
for cmd in commands:
    if cmd == "quit":
        break
    processed.append(cmd)
print("Processed before sentinel:", processed)
`,
    labChecks: [
      {
        id: 'w6-fact',
        label: 'Computes 5! = 120 and 0! = 1 accurately',
        hint: 'Ensure factorial(0) returns 1 and factorial(5) returns 120.',
        verify: (_c, out) => out.includes('5! = 120') && out.includes('0! = 1'),
      },
      {
        id: 'w6-primes',
        label: 'Identifies all 15 primes <= 50',
        hint: 'Primes up to 50 end with 43, 47.',
        verify: (_c, out) => out.includes('[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]'),
      },
      {
        id: 'w6-sentinel',
        label: 'Stops processing cleanly at the "quit" sentinel',
        hint: 'Processed list should contain only ["add", "status"].',
        verify: (_c, out) => out.includes("Processed before sentinel: ['add', 'status']"),
      },
    ],
    quizzes: [
      {
        id: 'w6-q1',
        question: 'How many integers does `range(5, 12)` yield?',
        options: ['6', '7', '8', '12'],
        correctIndex: 1,
        explanation: 'Half-open `range(a, b)` yields `b - a = 12 - 5 = 7` integers: 5, 6, 7, 8, 9, 10, 11.',
      },
      {
        id: 'w6-q2',
        question: 'When does the `else:` block attached to a Python `for` loop execute?',
        options: [
          'Whenever the loop executes at least once',
          'Only when the loop terminates via `break`',
          'Only when the loop finishes normally without executing `break`',
          'Whenever a `continue` statement runs',
        ],
        correctIndex: 2,
        explanation: 'A `for ... else:` block runs iff no `break` exited the loop prematurely (including if the iterable was empty).',
      },
      {
        id: 'w6-q3',
        question: 'Why is testing divisors up to `math.isqrt(n)` sufficient to decide whether `n >= 2` is prime?',
        options: [
          'Because all prime numbers are smaller than their square root',
          'Because if `n = a * b` is composite, at least one factor satisfies `a <= sqrt(n)`',
          'Because `isqrt(n)` is always prime',
          'Because Python `range` cannot exceed `sqrt(n)`',
        ],
        correctIndex: 1,
        explanation: 'If both factors exceeded `sqrt(n)`, their product would exceed `n`—contradiction. Thus every composite `n` has a divisor `<= sqrt(n)`.',
      },
      {
        id: 'w6-q4',
        question: 'What bug occurs if `continue` executes BEFORE `i += 1` inside `while i < 10:`?',
        options: [
          'SyntaxError',
          'Off-by-one skips the last element',
          'Infinite loop because `i` never advances',
          'ZeroDivisionError',
        ],
        correctIndex: 2,
        explanation: 'Jumping back to the `while` condition without updating `i` leaves `i` frozen forever.',
      },
    ],
    proofNote:
      'For `factorial(n)`, the loop invariant at the end of iteration `k` is `acc == k!`. Before the loop (`k = 1`), `acc = 1 = 1!`; multiplying by `k` preserves `acc == (k-1)! * k == k!`; upon termination (`k = n`), `acc == n!`.',
  },

  7: {
    week: 7,
    summary: "Divide a task into functions and trace how arguments and return values move between calls.",
    concepts: [
      {
        heading: "Writing and calling functions",
        body: "A parameter is a name used in a function definition. An argument is the value supplied by the caller. Use return to send a result back to the caller.",
        bullets: [
          'Positional & Keyword Arguments: keyword calls (`interest(principal=5000, rate=6.0)`) make call sites self-documenting and immune to argument-order swaps.',
          'Implicit `None` Return: a function with no `return` statement returns `None`—forgetting `return` is a classic beginner bug when composing functions.',
          'Default Arguments & Mutable Trap: default values are evaluated ONCE at `def` time, NOT on every call! Never write `def add(x, bucket=[]):`—use `bucket=None` and `if bucket is None: bucket = []`.',
          'Pure vs. Impure Functions: pure functions depend only on their arguments and produce no side effects, making them trivial to unit-test.',
        ],
        callout: 'NEVER use a mutable list or dict as a default parameter value (`def f(x=[]):`)—every call shares the exact same list object!',
      },
      {
        heading: "Scope and shared objects",
        body: "Python looks for names in local, enclosing, global and built-in scopes in that order. A parameter can refer to the same list as the caller. Changing that list can affect the caller, while rebinding the parameter does not change the caller’s name.",
        bullets: [
          'LEGB Lookup: Python searches the current function frame (L), enclosing closure scopes (E), module globals (G), and `builtins` (B).',
          'UnboundLocalError Trap: assigning to a name ANYWHERE inside a function makes it local for the ENTIRE function body, shadowing any global of the same name.',
          'Call-by-Object-Sharing: the parameter receives a reference to the caller’s object. Rebinding the parameter inside the function never affects the caller, BUT mutating a mutable object (e.g., `lst.append(9)`) IS visible to the caller.',
          'Avoid `global`: pass state in as arguments and return new results instead of mutating module globals.',
        ],
      },
      {
        heading: "Modules and recursion",
        body: "A module groups related code. A recursive function calls itself with a smaller problem. A base case provides a result without another call.",
        bullets: [
          'Two Rules of Sound Recursion: (1) at least one non-recursive base case; (2) every recursive call strictly shrinks the problem toward that base case.',
          'Call-Stack Cost: each recursive call pushes a frame onto CPython’s call stack (~1,000 frame default limit via `sys.getrecursionlimit()`). Missing base cases trigger `RecursionError`.',
          'Iterative vs. Recursive Trade-off: Euclidean `gcd(a, b)` takes O(log min(a, b)) stack frames (tiny), whereas naive recursive Fibonacci takes exponential O(2ⁿ) time unless memoized.',
          '`if __name__ == "__main__":` guards script-only code so importing a module for unit testing does not trigger CLI side effects.',
        ],
      },
    ],
    animationTitle: 'Call Stack Trace: Recursive Euclidean `gcd(48, 18)`',
    animationSubtitle: 'Watch stack frames push down to the base case and unwind with the result',
    animationSteps: [
      {
        label: '1. Push Frame 1: `gcd(48, 18)`',
        nodes: ['Push Frame 1: `gcd(48, 18)`', 'Push Frame 2: `gcd(18, 12)`', 'Base Case Reached: `gcd(6, 0)`', 'Stack Unwinds to Caller'],
        active: 0,
        detail: '`b = 18 != 0`, so compute `48 % 18 = 12` and call `gcd(18, 12)`. Mathematical identity: `gcd(a, b) == gcd(b, a % b)`.',
        formula: '[Frame 1] gcd(48, 18) -> awaits gcd(18, 12)',
      },
      {
        label: '2. Push Frame 2: `gcd(18, 12)`',
        nodes: ['Push Frame 1: `gcd(48, 18)`', 'Push Frame 2: `gcd(18, 12)`', 'Base Case Reached: `gcd(6, 0)`', 'Stack Unwinds to Caller'],
        active: 1,
        detail: '`b = 12 != 0`, so compute `18 % 12 = 6` and call `gcd(12, 6)`. Notice `b` strictly decreases: 18 → 12 → 6 → 0.',
        formula: '[Frame 2] gcd(18, 12) -> awaits gcd(12, 6)  |  [Frame 1] gcd(48, 18)',
      },
      {
        label: '3. Base Case Reached: `gcd(6, 0)`',
        nodes: ['Push Frame 1: `gcd(48, 18)`', 'Push Frame 2: `gcd(18, 12)`', 'Base Case Reached: `gcd(6, 0)`', 'Stack Unwinds to Caller'],
        active: 2,
        detail: '`b == 0` hits the base case and returns `a = 6` immediately. Without `if b == 0: return abs(a)`, Python raises RecursionError.',
        formula: '[Frame 4] gcd(6, 0)   -> returns 6 (BASE CASE)  |  [Frame 3] gcd(12, 6)  |  [Frame 2] gcd(18, 12)  |  [Frame 1] gcd(48, 18)',
      },
      {
        label: '4. Stack Unwinds to Caller',
        nodes: ['Push Frame 1: `gcd(48, 18)`', 'Push Frame 2: `gcd(18, 12)`', 'Base Case Reached: `gcd(6, 0)`', 'Stack Unwinds to Caller'],
        active: 3,
        detail: 'Each waiting frame receives `6`, pops off the stack, and returns `6`. Euclidean GCD finishes in O(log b) steps even for 100-digit integers.',
        formula: 'gcd(48, 18) == 6   (only 4 stack frames!)',
      },
    ],
    labPrompt: "Run the function examples. Trace each greatest common divisor call by hand, then compare the result with the program.",
    starterCode: `def gcd_recursive(a: int, b: int) -> int:
    a, b = abs(a), abs(b)
    if b == 0:
        return a
    return gcd_recursive(b, a % b)

def gcd_iterative(a: int, b: int) -> int:
    a, b = abs(a), abs(b)
    while b != 0:
        a, b = b, a % b
    return a

def factorial_rec(n: int) -> int:
    if n < 0:
        raise ValueError("n must be >= 0")
    return 1 if n <= 1 else n * factorial_rec(n - 1)

def append_safe(item: str, bucket: list[str] | None = None) -> list[str]:
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

print("GCD(48, 18) rec/iter:", gcd_recursive(48, 18), gcd_iterative(48, 18))
print("6! recursive:", factorial_rec(6))
print("Safe defaults:", append_safe("A"), append_safe("B"))
`,
    labChecks: [
      {
        id: 'w7-gcd',
        label: 'Recursive and iterative GCD both return 6 for (48, 18)',
        hint: 'Verify both gcd_recursive and gcd_iterative output 6.',
        verify: (_c, out) => out.includes('GCD(48, 18) rec/iter: 6 6'),
      },
      {
        id: 'w7-fact',
        label: 'Recursive factorial computes 6! = 720',
        hint: 'Ensure factorial_rec(6) prints 720.',
        verify: (_c, out) => out.includes('6! recursive: 720'),
      },
      {
        id: 'w7-default',
        label: 'Safe None-default prevents cross-call list aliasing',
        hint: 'Output must show two independent single-element lists ["A"] and ["B"].',
        verify: (_c, out) => out.includes("Safe defaults: ['A'] ['B']"),
      },
    ],
    quizzes: [
      {
        id: 'w7-q1',
        question: 'What happens if you define `def log_item(x, items=[]): items.append(x); return items` and call `log_item(1)` then `log_item(2)`?',
        options: [
          'Returns `[1]` then `[2]`',
          'Returns `[1]` then `[1, 2]` because the default list is created once at `def` time',
          'Raises a TypeError',
          'Returns `None` on the second call',
        ],
        correctIndex: 1,
        explanation: 'Default argument objects are evaluated once when `def` executes; mutating a default list persists across all future calls.',
      },
      {
        id: 'w7-q2',
        question: 'In Python’s LEGB scope resolution rule, what does the letter `E` stand for?',
        options: ['External', 'Enclosing (nonlocal closure scope)', 'Exception', 'Environment'],
        correctIndex: 1,
        explanation: 'LEGB stands for Local → Enclosing (outer function scopes for nested functions) → Global → Built-in.',
      },
      {
        id: 'w7-q3',
        question: 'Inside `def f(lst): lst.append(99); lst = [0]`, what happens to the caller’s list `a = [1, 2]` after `f(a)`?',
        options: [
          '`a` becomes `[0]`',
          '`a` stays `[1, 2]`',
          '`a` becomes `[1, 2, 99]` because mutation affects the shared object while rebinding `lst` is local',
          'Raises UnboundLocalError',
        ],
        correctIndex: 2,
        explanation: 'Call-by-object-sharing means `lst.append(99)` mutates the shared list, whereas `lst = [0]` only rebinds the local parameter name.',
      },
      {
        id: 'w7-q4',
        question: 'Why does a recursive function without a reachable base case fail in Python?',
        options: [
          'It automatically switches to a `while` loop',
          'It overflows CPython’s call stack and raises `RecursionError`',
          'It returns `0` after 10 calls',
          'It causes a SyntaxError before running',
        ],
        correctIndex: 1,
        explanation: 'Each recursive call allocates a new stack frame until CPython hits `sys.getrecursionlimit()` and raises `RecursionError`.',
      },
    ],
    proofNote:
      'By strong mathematical induction on `b`, Euclidean `gcd(a, b)` terminates and is exact: any common divisor `d` of `a` and `b` divides `a - q*b = a % b`, and conversely any common divisor of `b` and `a % b` divides `a`, while `0 <= a % b < b` forces strict descent to `0`.',
  },
};
