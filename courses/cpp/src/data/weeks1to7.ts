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
    summary: "Write and run a first C++ program. Learn what happens before it runs and how to tell common errors apart.",
    concepts: [
      {
        heading: "Ways to organise programs",
        body: "A programming paradigm is a way to organise code. Procedural code breaks a task into steps and functions. Object-oriented code groups data with the functions that use it.",
        bullets: [
          'Procedural (C, Pascal, C++): breaks problems into step-by-step functions operating on explicit state.',
          'Object-Oriented (C++, Java, C#): bundles private data with public methods to enforce invariants.',
          'Functional (Haskell, Elixir, C++ lambdas): treats computation as pure mathematical transformations without side effects.',
          'Declarative & Logic (SQL, Prolog): specifies WHAT result is desired rather than HOW to loop over it.',
          'Scripting (Python, Bash): prioritizes rapid automation and gluing systems together via an interpreter.',
        ],
        callout: 'Why learn C++17? Operating systems, game engines, compilers, robotics, databases, and high-frequency systems rely on C++ because it gives deterministic memory control and zero-overhead abstractions.',
      },
      {
        heading: "How C++ builds a program",
        body: "A C++ build turns source text into a program. The preprocessor handles directives such as #include. The compiler checks the code and produces an object file. The linker combines compiled code and required libraries.",
        bullets: [
          '1. Preprocessing: expands `#include <iostream>` headers and strips `//` and `/* ... */` comments into a single translation unit.',
          '2. Compilation: checks C++17 grammar and static types, optimizes intermediate code, and emits an object file (`main.o`).',
          '3. Linking: resolves external library calls (`std::cout`, `std::sqrt`) against `libstdc++` to build a standalone executable binary.',
          '4. Execution: the OS loader maps the binary into RAM, invokes `int main()`, streams I/O, and reads the exit status (`0` = success).',
        ],
        callout: 'Portable standard build command: `g++ -std=c++17 -Wall -Wextra main.cpp -o main`. Avoid non-standard headers like `<conio.h>` or `<bits/stdc++.h>`.',
      },
      {
        heading: "Program structure and errors",
        body: "Execution begins in main(). A compile error can stop the build, a linker error can prevent the executable from being created, and a runtime error occurs while it runs. A logic error gives the wrong answer even when the program finishes.",
        bullets: [
          'Syntax / Compile-Time Error: missing `;`, misspelled `std::cout`, undeclared variable, or mismatched `{}` — caught BEFORE execution.',
          'Linker Error: declared a function prototype `int area(int w, int h);` or called a library symbol whose compiled body was never provided (`undefined reference`).',
          'Runtime Error: valid C++ that crashes while running — integer division by zero, out-of-bounds `.at()` exception, or dereferencing `nullptr`.',
          'Logic Error: compiles with zero warnings and exits with code 0, yet outputs the wrong answer (e.g., `length + width` instead of `length * width`).',
        ],
      },
    ],
    animationTitle: 'C++17 Source-to-Executable Build Pipeline',
    animationSubtitle: 'Tracing how main.cpp transforms through preprocessing, compilation, linking, and OS execution.',
    animationSteps: [
      { label: '1. Preprocessing', nodes: ['main.cpp', '#include <iostream>', 'Strip Comments', 'Translation Unit'], active: 1, detail: 'The preprocessor pastes header declarations like <iostream> and removes all comments.', formula: 'g++ -E main.cpp -> TU' },
      { label: '2. Compilation', nodes: ['Lex & Parse', 'Static Type Check', '-Wall -Wextra', 'main.o (Object)'], active: 2, detail: 'The compiler verifies C++17 syntax and static types, emitting machine-level object code.', formula: 'g++ -std=c++17 -Wall -Wextra -c main.cpp' },
      { label: '3. Linking', nodes: ['main.o', 'libstdc++', 'Resolve std::cout', './main Binary'], active: 2, detail: 'The linker binds unresolved standard library references into a runnable executable.', formula: 'main.o + libstdc++ -> ./main' },
      { label: '4. Execution', nodes: ['OS Loader', 'Enter int main()', 'Stream stdout', 'return 0 (OK) ✓'], active: 3, detail: 'The operating system loads the binary, executes main(), and receives exit code 0.', formula: 'Exit Code 0 = Normal Termination' },
    ],
    labPrompt: "Run the greeting program. Change the name and level, predict the two affected outputs, and compare your prediction with the result.",
    starterCode: `#include <iostream>
#include <string>

int main() {
    std::string student = "Ada Lovelace";
    int level = 200;
    std::cout << "Hello, " << student << "!" << std::endl;
    std::cout << "Course: COS 201 (Level " << std::to_string(level) << ", C++17)" << std::endl;
    std::cout << "Build flags: g++ -std=c++17 -Wall -Wextra" << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w1-c1', label: 'Uses portable headers <iostream> and <string> with int main()', hint: 'Keep #include <iostream>, #include <string>, and int main().', verify: (c) => c.includes('<iostream>') && c.includes('<string>') && c.includes('main(') },
      { id: 'w1-c2', label: 'Prints greeting and COS 201 Level 200 to stdout', hint: 'Ensure Hello, and COS 201 (Level 200, C++17) appear in stdout.', verify: (_c, out) => out.includes('Hello,') && out.includes('COS 201 (Level 200, C++17)') },
      { id: 'w1-c3', label: 'Displays standard C++17 warning flags', hint: 'Include -std=c++17 -Wall -Wextra in output.', verify: (_c, out) => out.includes('-std=c++17 -Wall -Wextra') },
    ],
    quizzes: [
      {
        id: 'w1-q1',
        question: 'Which stage of the C++17 build process resolves calls to `std::cout` against the standard library binary to produce an executable?',
        options: ['Preprocessor', 'Linker', 'Code Editor', 'Operating System Loader'],
        correctIndex: 1,
        explanation: 'The linker combines compiled object files (.o) with library archives (such as libstdc++) to resolve external symbols.',
      },
      {
        id: 'w1-q2',
        question: 'A program compiles with zero warnings and exits with code 0, but computes rectangle perimeter as `length + width` instead of `2 * (length + width)`. What error class is this?',
        options: ['Syntax error', 'Linker error', 'Runtime error', 'Logic error'],
        correctIndex: 3,
        explanation: 'Logic errors are syntactically valid and run without crashing, yet produce mathematically incorrect outputs.',
      },
      {
        id: 'w1-q3',
        question: 'Why should portable C++17 programs avoid compiler-specific headers like `<conio.h>` or `<bits/stdc++.h>`?',
        options: ['They are not part of the ISO C++17 standard and fail to compile across GCC, Clang, and MSVC', 'They prevent `main()` from returning 0', 'They disable floating-point math', 'They delete source comments'],
        correctIndex: 0,
        explanation: 'Standard headers like `<iostream>`, `<string>`, and `<vector>` guarantee portability across all ISO C++17 compilers.',
      },
      {
        id: 'w1-q4',
        question: 'What does returning `0` from `int main()` communicate to the operating system?',
        options: ['Zero bytes of RAM were used', 'The program terminated successfully without error', 'The program failed to compile', 'Standard output was empty'],
        correctIndex: 1,
        explanation: 'By POSIX and ISO C++ convention, exit code 0 signals normal success while non-zero codes signal errors.',
      },
    ],
    proofNote: 'Portable C++17 relies strictly on ISO standard headers and compiles cleanly under `-std=c++17 -Wall -Wextra` across GCC, Clang, and MSVC.',
  },
  2: {
    week: 2,
    summary: "Plan a solution before coding. Describe its inputs, steps and outputs, then test it by hand.",
    concepts: [
      {
        heading: "From problem to algorithm",
        body: "Start by listing the input, the work to do and the expected output. For rectangle area, the inputs are width and height, the work is multiplication and the output is the area.",
        bullets: [
          'Input: exact quantities, units (e.g., meters, °C), and valid domain constraints (e.g., width > 0).',
          'Processing: finite, deterministic sequence of arithmetic, decision, or repetition steps.',
          'Output: exact format and precision expected by the caller or user.',
          'Five properties of a valid algorithm: Input, Output, Definiteness (unambiguous), Finiteness (terminates), and Effectiveness.',
        ],
      },
      {
        heading: "Pseudocode and flowcharts",
        body: "Pseudocode describes steps in ordinary words. A flowchart shows the same steps with boxes and arrows. A decision has a separate path for each possible answer.",
        bullets: [
          'Oval (Terminator): Start / Stop.',
          'Parallelogram: Input (`READ width, height`) or Output (`PRINT area`).',
          'Rectangle: Processing step (`area <- width * height`).',
          'Diamond: Boolean decision with strictly labeled `Yes/True` and `No/False` outgoing arrows.',
        ],
        callout: 'Good pseudocode reads like structured English indented by block—independent of C++ semicolons yet precise enough to translate 1-to-1.',
      },
      {
        heading: "Dry runs and trace tables",
        body: "A dry run means following an algorithm by hand. Use a trace table to record how values change. Compare the result with the answer you expect.",
        bullets: [
          'Normal test case: typical valid inputs (e.g., `width=6.5, height=4.0 -> 26.0`; `25°C -> 77°F`).',
          'Boundary test case: exact edge inputs (e.g., `0°C -> 32°F`, `-40°C -> -40°F`, `100°C -> 212°F`).',
          'Invalid test case: out-of-domain inputs (e.g., `width = -3.0` or `height = 0.0 -> reject / return 0.0`).',
        ],
      },
    ],
    animationTitle: 'Dry-Run Trace Table: Three-Mark Average & Temperature Conversion',
    animationSubtitle: 'Recording every variable transition on paper before translating to C++17.',
    animationSteps: [
      { label: '1. IPO Inputs', nodes: ['m1 = 72', 'm2 = 85', 'm3 = 68', 'c = 25.0'], active: 0, detail: 'Initialize input columns in the trace table with verified test values.', formula: 'Inputs: 72, 85, 68 | 25°C' },
      { label: '2. Accumulate Sum', nodes: ['sum = 72+85+68', 'sum = 225.0', 'count = 3', 'avg = ?'], active: 1, detail: 'Evaluate sum = 225.0; count is 3 (non-zero, safe to divide).', formula: 'sum = 225.0' },
      { label: '3. Process Formulas', nodes: ['avg = 225.0/3 = 75.0', 'f = 25*9/5 + 32', 'f = 77.0'], active: 2, detail: 'Apply floating-point arithmetic so neither average nor temperature truncates.', formula: 'avg = 75.0, f = 77.0' },
      { label: '4. Verify Test Table', nodes: ['Expected: 75 & 77', 'Actual: 75 & 77', 'Boundary -40°C=-40°F', 'PASS ✓'], active: 3, detail: 'Compare hand-traced outputs against pre-written expected test cases.', formula: 'Actual == Expected ✓' },
    ],
    labPrompt: "Trace the area, temperature and average calculations on paper. Run the program and check each result against your trace.",
    starterCode: `#include <iostream>

int main() {
    double width = 6.5, height = 4.0;
    double area = (width > 0 && height > 0) ? (width * height) : 0.0;

    double c1 = 25.0, c2 = -40.0;
    double f1 = (c1 * 9.0 / 5.0) + 32.0;
    double f2 = (c2 * 9.0 / 5.0) + 32.0;

    double avg = (72.0 + 85.0 + 68.0) / 3.0;

    std::cout << "Area = " << area << std::endl;
    std::cout << "25C -> " << f1 << "F | -40C -> " << f2 << "F" << std::endl;
    std::cout << "Average = " << avg << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w2-c1', label: 'Prints rectangle Area = 26', hint: '6.5 * 4.0 = 26.', verify: (_c, out) => out.includes('Area = 26') },
      { id: 'w2-c2', label: 'Verifies both normal (25C -> 77F) and boundary (-40C -> -40F)', hint: 'Check (c * 9.0 / 5.0) + 32.0.', verify: (_c, out) => out.includes('25C -> 77F') && out.includes('-40C -> -40F') },
      { id: 'w2-c3', label: 'Computes three-mark Average = 75', hint: '(72 + 85 + 68) / 3 = 75.', verify: (_c, out) => out.includes('Average = 75') },
    ],
    quizzes: [
      {
        id: 'w2-q1',
        question: 'In standard flowchart notation, which symbol represents a conditional decision branch?',
        options: ['Rectangle', 'Parallelogram', 'Diamond', 'Oval'],
        correctIndex: 2,
        explanation: 'A diamond denotes a boolean decision with two labeled outgoing paths (True/False).',
      },
      {
        id: 'w2-q2',
        question: 'According to the Structured Program Theorem, which three control constructs suffice to express any algorithm?',
        options: ['Arrays, pointers, and classes', 'Sequence, selection, and repetition', 'Headers, linkers, and debuggers', 'Strings, files, and exceptions'],
        correctIndex: 1,
        explanation: 'Every computable algorithm can be structured purely from sequence, selection, and repetition.',
      },
      {
        id: 'w2-q3',
        question: 'At which temperature do Celsius and Fahrenheit read the exact same numeric value (a classic boundary test case)?',
        options: ['0', '32', '-40', '-273'],
        correctIndex: 2,
        explanation: '(-40 * 9.0 / 5.0) + 32.0 = -72 + 32 = -40.',
      },
      {
        id: 'w2-q4',
        question: 'Why should expected test outputs be written BEFORE running the C++ implementation?',
        options: ['To prevent confirmation bias where you assume whatever the program prints must be right', 'Because C++ requires test files to compile', 'To skip using a compiler', 'To make variables global'],
        correctIndex: 0,
        explanation: 'Pre-computing expected outputs independently ensures you actually catch logic errors when testing.',
      },
    ],
    proofNote: 'Every well-formed algorithm documents preconditions (valid input domain), deterministic steps, and verifiable postconditions.',
  },
  3: {
    week: 3,
    summary: "Choose types for numbers, characters and conditions. Predict the result of integer and decimal calculations.",
    concepts: [
      {
        heading: "Variables and basic types",
        body: "A variable has a name and a type. The type tells C++ which values it can hold and what operations it supports. Give each variable a starting value before reading it.",
        bullets: [
          '`int` (typically 32-bit signed): range `[-2,147,483,648, +2,147,483,647]` (~±2.14×10⁹).',
          '`long long` (at least 64-bit signed): range `±9.22×10¹⁸` — essential for large products like `20!` or file byte offsets.',
          '`double` (64-bit IEEE-754, ~15–17 decimal digits) vs `float` (32-bit, ~7 digits): prefer `double` by default.',
          '`char` (1 byte, ASCII/UTF-8 code unit like `\'A\'` = 65) and `bool` (`true` / `false`).',
        ],
        callout: 'Use clear `snake_case` or `camelCase` identifiers (e.g., `simple_interest`, not `x1`) and brace-initialization `int count{0};` to catch narrowing conversions.',
      },
      {
        heading: "Constants, scope and overflow",
        body: "Use const for a value the program should keep fixed. A constexpr variable must have a value that can be determined at compile time. A local variable is usually visible only inside its block.",
        bullets: [
          'Block scope: a variable declared inside `{ ... }` exists only until the closing `}` and is destroyed cleanly on exit.',
          'Signed integer overflow (e.g., `2147483647 + 1` in 32-bit `int`) is Undefined Behavior in C++—compilers assume it never happens!',
          'Floating-point precision: `0.1 + 0.2` in binary IEEE-754 is `0.30000000000000004`; compare doubles with a tolerance `std::abs(a - b) < 1e-6`, never `==`.',
        ],
      },
      {
        heading: "Integer division and conversion",
        body: "When both operands are integers, division drops the fractional part by rounding toward zero. Convert one operand to double before division when the result needs a fractional part.",
        bullets: [
          'Fix: cast at least one operand BEFORE dividing: `static_cast<double>(sum) / count`.',
          'Avoid C-style casts `(double)sum`: `static_cast<double>(sum)` is explicit, grep-searchable, and compiler-checked.',
          'Narrowing conversion (`double` -> `int`) truncates fractional digits (e.g., `static_cast<int>(3.9)` -> `3`, not rounded to `4`).',
        ],
      },
    ],
    animationTitle: 'Memory Width, Integer Division & Explicit static_cast<double>',
    animationSubtitle: 'Tracing why `double avg = 7 / 2` loses `.5` while `static_cast<double>(7) / 2` preserves `3.5`.',
    animationSteps: [
      { label: '1. Both int', nodes: ['int sum = 7', 'int count = 2', '7 / 2 -> int 3', 'avg = 3.0 (BUG!)'], active: 2, detail: 'Integer division executes first and truncates 3.5 to 3 before storing in double.', formula: 'int / int -> int (3)' },
      { label: '2. static_cast', nodes: ['static_cast<double>(7)', '7.0 / 2', 'Promote 2 -> 2.0', 'Result: 3.5 ✓'], active: 1, detail: 'Casting sum to double promotes count to double and yields exact 3.5.', formula: '7.0 / 2.0 == 3.5' },
      { label: '3. Overflow Guard', nodes: ['12! = 479,001,600 (int OK)', '13! = 6.22e9 (int OVERFLOW!)', 'Use long long ✓'], active: 1, detail: '32-bit int overflows at 13!; switching to 64-bit long long holds up to 20!.', formula: 'max(int) ≈ 2.14e9 < 13!' },
      { label: '4. Float Tolerance', nodes: ['0.1 + 0.2 = 0.30000000000000004', 'abs(a - b) < 1e-6', 'Safe Compare ✓'], active: 2, detail: 'Binary floating-point rounds decimals; compare with an epsilon tolerance.', formula: '|a - b| < 1e-6' },
    ],
    labPrompt: "Run the interest and distance examples. Compare integer and decimal division and explain why the outputs differ.",
    starterCode: `#include <iostream>

int main() {
    const double principal = 1000.0;
    const double rate_pct = 5.0;
    const int years = 3;
    double interest = (principal * rate_pct * years) / 100.0;

    const double speed_kmh = 62.5;
    const double hours = 2.4;
    double distance_km = speed_kmh * hours;

    int totalMarks = 7;
    int subjects = 2;
    double exactAvg = static_cast<double>(totalMarks) / subjects;

    std::cout << "Simple Interest = " << interest << std::endl;
    std::cout << "Distance = " << distance_km << " km" << std::endl;
    std::cout << "Exact Average = " << exactAvg << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w3-c1', label: 'Uses static_cast<double> to preserve 3.5 average', hint: 'Use static_cast<double>(totalMarks) / subjects.', verify: (c, out) => c.includes('static_cast<double>') && out.includes('Exact Average = 3.5') },
      { id: 'w3-c2', label: 'Computes Simple Interest = 150', hint: '(1000 * 5 * 3) / 100 = 150.', verify: (_c, out) => out.includes('Simple Interest = 150') },
      { id: 'w3-c3', label: 'Computes Distance = 150 km', hint: '62.5 * 2.4 = 150.', verify: (_c, out) => out.includes('Distance = 150 km') },
    ],
    quizzes: [
      {
        id: 'w3-q1',
        question: 'What value is stored in `double x = 9 / 4;` in C++17?',
        options: ['2.25', '2.0', '3.0', 'Compile error'],
        correctIndex: 1,
        explanation: 'Integer division `9 / 4` evaluates to `2` FIRST, and only then converts `2` to `2.0` on assignment.',
      },
      {
        id: 'w3-q2',
        question: 'Which fundamental type safely stores `20!` (~2.43 × 10¹⁸) without overflowing?',
        options: ['int', 'short', 'long long', 'char'],
        correctIndex: 2,
        explanation: '64-bit `long long` holds up to ~9.22 × 10¹⁸; 32-bit `int` overflows at `13!`.',
      },
      {
        id: 'w3-q3',
        question: 'What happens if you read a local `int total;` before assigning any value to it in C++?',
        options: ['It defaults to 0 automatically', 'Undefined Behavior—it contains indeterminate garbage from stack memory', 'The compiler sets it to -1', 'It throws std::runtime_error'],
        correctIndex: 1,
        explanation: 'Local primitive variables in C++ are NOT zero-initialized by default; always initialize them explicitly.',
      },
      {
        id: 'w3-q4',
        question: 'Why should two computed `double` values be compared via `std::abs(a - b) < 1e-6` instead of `a == b`?',
        options: ['`==` is illegal on doubles', 'Binary IEEE-754 representation introduces tiny rounding errors (e.g., 0.1 + 0.2 != 0.3)', '`abs` is faster than `==`', 'Doubles store only integers'],
        correctIndex: 1,
        explanation: 'Many base-10 fractions repeat infinitely in base-2 IEEE-754, causing tiny last-bit rounding differences.',
      },
    ],
    proofNote: 'Type discipline—explicit initialization, `const`/`constexpr`, `long long` for large counts, and `static_cast`—prevents silent data corruption.',
  },
  4: {
    week: 4,
    summary: "Read input, evaluate expressions and display results in a clear format.",
    concepts: [
      {
        heading: "Arithmetic and assignment",
        body: "Use +, -, * and / for arithmetic. The % operator gives the remainder of integer division. An assignment such as total += price adds price to the running total.",
        bullets: [
          'Modulo `%` works ONLY on integers: `n % 2 == 0` tests evenness, `total_sec % 60` extracts remaining seconds.',
          'Prefix `++i` increments first and returns the new value; postfix `i++` saves a copy of the old value, increments, and returns the old value.',
          'Never modify the same variable twice in one unsequenced expression (like `i = i++ + ++i;` — Undefined Behavior!).',
        ],
      },
      {
        heading: "Evaluation order and short-circuiting",
        body: "Precedence determines which operations group first. Parentheses show the grouping you intend. With &&, C++ checks the right condition only when the left condition is true.",
        bullets: [
          'Short-circuit `&&`: if the left side is `false`, the right side is NEVER evaluated (`count > 0 && sum / count >= 50` prevents division by zero).',
          'Short-circuit `||`: if the left side is `true`, the right side is NEVER evaluated.',
          'Watch the `=` vs `==` bug: writing `if (x = 5)` assigns 5 instead of comparing! `-Wall` warns you immediately.',
        ],
        callout: 'When in doubt about precedence, add explicit parentheses—clarity always beats cleverness.',
      },
      {
        heading: "Reading and formatting values",
        body: "Use std::cin to read and std::cout to display. Check whether a read succeeded before using the value. Use std::fixed and std::setprecision(2) to show two decimal places.",
        bullets: [
          '`std::fixed << std::setprecision(2)` locks decimals for currency-independent invoices (`189.00`).',
          '`std::cin >> x` skips leading whitespace and stops at the next space/newline; `std::getline(std::cin, line)` reads the entire line including spaces.',
          'Stream failure recovery: if a user types `"abc"` into `int qty`, `std::cin` enters a fail state—check `if (!(std::cin >> qty))`, then call `cin.clear()` and `cin.ignore(...)`.',
        ],
      },
    ],
    animationTitle: 'Operator Precedence, Short-Circuit Guard & iomanip Formatting',
    animationSubtitle: 'Tracing how safe guards and `<iomanip>` produce clean, crash-free invoices.',
    animationSteps: [
      { label: '1. Short-Circuit Guard', nodes: ['qty = 0', 'qty > 0 -> false', '&& skips division', 'No Crash ✓'], active: 1, detail: 'Short-circuit && prevents dividing by zero when qty is 0.', formula: 'qty > 0 && (total / qty > 10)' },
      { label: '2. Precedence Eval', nodes: ['10 * 20.0 = 200', 'qty >= 10 -> *0.90', 'subtotal = 180.0'], active: 2, detail: 'Bulk discount applies before tax calculation.', formula: 'subtotal = 200 * 0.90 = 180.0' },
      { label: '3. Tax Formula', nodes: ['1 + 5.0 / 100.0', '= 1.05', '180.0 * 1.05 = 189'], active: 2, detail: 'Division 5.0 / 100.0 runs before addition inside parentheses.', formula: '180.0 * 1.05 = 189.0' },
      { label: '4. iomanip Output', nodes: ['std::fixed', 'setprecision(2)', '189 -> "189.00" ✓'], active: 2, detail: 'Formatted output aligns cleanly to two decimal places.', formula: 'Total: 189.00' },
    ],
    labPrompt: "Run the converter and calculator with valid numbers. Try invalid input and check that the program reports the problem.",
    starterCode: `#include <iomanip>
#include <iostream>

int main() {
    double km = 12.5;
    double miles = km * 0.621371;

    int qty = 10;
    double unitPrice = 20.0;
    double subtotal = (qty > 0 && unitPrice >= 0.0) ? (qty * unitPrice) : 0.0;
    if (qty >= 10) subtotal *= 0.90;
    double total = subtotal * 1.05;

    std::cout << std::fixed << std::setprecision(2);
    std::cout << km << " km = " << miles << " miles" << std::endl;
    std::cout << "Subtotal: " << subtotal << std::endl;
    std::cout << "Total: " << total << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w4-c1', label: 'Uses std::fixed and std::setprecision(2)', hint: 'Format output to 2 decimal places.', verify: (c) => c.includes('setprecision(2)') },
      { id: 'w4-c2', label: 'Converts 12.50 km = 7.77 miles', hint: '12.5 * 0.621371 ≈ 7.77.', verify: (_c, out) => out.includes('7.77 miles') },
      { id: 'w4-c3', label: 'Prints Subtotal: 180.00 and Total: 189.00', hint: '10*20*0.90=180.00; *1.05=189.00.', verify: (_c, out) => out.includes('Subtotal: 180.00') && out.includes('Total: 189.00') },
    ],
    quizzes: [
      {
        id: 'w4-q1',
        question: 'In `if (n != 0 && 100 / n > 10)`, what happens when `n` is `0`?',
        options: ['Division-by-zero crash', 'Short-circuiting stops at `n != 0` (false) and never evaluates `100 / n`', 'Compile error', 'Condition evaluates to true'],
        correctIndex: 1,
        explanation: 'Logical `&&` skips its right operand whenever its left operand is false.',
      },
      {
        id: 'w4-q2',
        question: 'What does `std::cout << std::fixed << std::setprecision(2) << 18.5;` print?',
        options: ['18.5', '18.50', '19', '1.85e+01'],
        correctIndex: 1,
        explanation: '`std::fixed` + `std::setprecision(2)` prints exactly two digits after the decimal point.',
      },
      {
        id: 'w4-q3',
        question: 'What is the value of `17 % 5` in C++?',
        options: ['3', '2', '3.4', '0'],
        correctIndex: 1,
        explanation: '17 = 3 * 5 + 2, so the integer remainder `17 % 5` is 2.',
      },
      {
        id: 'w4-q4',
        question: 'What happens if you mix `std::cin >> age;` followed immediately by `std::getline(std::cin, fullName);` without clearing the leftover newline?',
        options: ['`getline` reads an empty string because the leftover `\\n` terminates it immediately', 'It skips `age`', 'It crashes the OS', 'It converts `fullName` to int'],
        correctIndex: 0,
        explanation: '`cin >>` leaves the trailing newline in the buffer; `cin.ignore(...)` or `std::ws` must discard it before `getline`.',
      },
    ],
    proofNote: 'Clean interactive C++ separates input validation, pure arithmetic expressions, and `<iomanip>` presentation.',
  },
  5: {
    week: 5,
    summary: "Choose the correct branch for each input and test the values where branches change.",
    concepts: [
      {
        heading: "Choosing with if and else",
        body: "An if condition decides whether a block runs. In an if, else if and else chain, the first true condition selects the branch. Put the most specific or strongest condition first when tests overlap.",
        bullets: [
          'Always guard invalid inputs first: `if (score < 0 || score > 100) return \'X\';`.',
          'Never write chained inequalities like `60 <= score < 70` in C++! In C++, `(60 <= score)` evaluates to `0` or `1`, which is ALWAYS `< 70`! Write `score >= 60 && score < 70`.',
          'Apply De Morgan\'s Laws when negating compound conditions: `!(a && b)` equals `(!a || !b)`.',
        ],
        callout: 'The `60 <= score < 70` trap compiles silently in C++ and is almost ALWAYS true—always split it with `&&`!',
      },
      {
        heading: "Choosing with switch",
        body: "Use switch to compare one integral or enumeration value with named cases. Use break when control should leave the switch. The default case handles values with no matching case.",
        bullets: [
          'Always terminate each `case` with `break;` or `return` so execution does not fall through unintentionally.',
          'Always include a `default:` branch to handle unexpected operator characters or menu selections.',
          'Guard division by zero inside `case \'/\':` before executing `a / b`.',
        ],
      },
      {
        heading: "Testing boundaries",
        body: "A boundary is a value where the expected result changes. If 70 begins a grade band, test 69 and 70. Include invalid values outside the permitted mark range.",
        bullets: [
          'Every branch in your code should be executed by at least one test case (100% branch coverage).',
        ],
      },
    ],
    animationTitle: 'Mutually Exclusive Selection & Boundary-Value Trace',
    animationSubtitle: 'Tracing boundary inputs (105, 70, 69, 45, 44) through a grade ladder.',
    animationSteps: [
      { label: '1. Invalid Guard', nodes: ['score = 105', '105 < 0 || 105 > 100?', 'TRUE -> Return X', 'Safe Reject ✓'], active: 2, detail: 'Out-of-range inputs are caught immediately at the top guard.', formula: '105 > 100 -> X' },
      { label: '2. Exact A Cutoff', nodes: ['score = 70', '70 >= 70?', 'TRUE -> Return A', 'Skip B/C/D/F'], active: 2, detail: 'Exact boundary 70 matches >= 70 and exits the ladder immediately.', formula: '70 >= 70 -> A' },
      { label: '3. Just Below A', nodes: ['score = 69', '69 >= 70 (false)', '69 >= 60 (true)', 'Return B ✓'], active: 2, detail: 'Boundary - 1 (69) falls cleanly to the B branch.', formula: '69 -> B' },
      { label: '4. Switch Div-Zero', nodes: ['op = \'/\'', 'b == 0.0?', 'Guard Triggered', 'Return 0.0 ✓'], active: 2, detail: 'Switch calculator checks b == 0.0 before dividing.', formula: 'safe_calc(10, \'/\', 0) == 0' },
    ],
    labPrompt: "Run the grading and menu examples. Check the values just below and at each grade boundary. Test invalid marks and division by zero.",
    starterCode: `#include <iostream>

char gradeOf(int s) {
    if (s < 0 || s > 100) return 'X';
    if (s >= 70) return 'A';
    if (s >= 60) return 'B';
    if (s >= 50) return 'C';
    if (s >= 45) return 'D';
    return 'F';
}

double calc(double a, char op, double b) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return (b == 0.0) ? 0.0 : (a / b);
        default: return 0.0;
    }
}

int main() {
    std::cout << "70->" << gradeOf(70) << " 69->" << gradeOf(69) << " 44->" << gradeOf(44) << " 105->" << gradeOf(105) << std::endl;
    std::cout << "9/2=" << calc(9, '/', 2) << " | 9/0=" << calc(9, '/', 0) << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w5-c1', label: 'Verifies boundary marks 70->A, 69->B, 44->F, 105->X', hint: 'Check descending >= thresholds and range guard.', verify: (_c, out) => out.includes('70->A 69->B 44->F 105->X') },
      { id: 'w5-c2', label: 'Computes 9/2=4.5 and guards 9/0=0', hint: 'Use switch(op) with b == 0.0 guard.', verify: (_c, out) => out.includes('9/2=4.5') && out.includes('9/0=0') },
      { id: 'w5-c3', label: 'Includes default branch in switch', hint: 'Always keep default: in switch.', verify: (c) => c.includes('default:') },
    ],
    quizzes: [
      {
        id: 'w5-q1',
        question: 'Why is `if (60 <= score < 70)` a bug in C++17?',
        options: ['Syntax error', '`60 <= score` evaluates to bool (0 or 1), which is ALWAYS `< 70`, making the whole expression always true!', 'It checks only score == 60', 'It rounds score down'],
        correctIndex: 1,
        explanation: 'C++ does not chain relational operators mathematically; write `score >= 60 && score < 70`.',
      },
      {
        id: 'w5-q2',
        question: 'What happens if a `switch` `case` omits `break;` and does not `return`?',
        options: ['Compile error', 'Control falls through and executes the next `case` body too', 'The loop exits', 'Only `default:` runs'],
        correctIndex: 1,
        explanation: 'Unintended fall-through is a classic C++ defect—always end cases with `break;` or `return`.',
      },
      {
        id: 'w5-q3',
        question: 'By De Morgan\'s Law, `!(score >= 0 && score <= 100)` is logically equivalent to:',
        options: ['score < 0 && score > 100', 'score < 0 || score > 100', 'score <= 0 || score >= 100', 'score == 0'],
        correctIndex: 1,
        explanation: 'Negating AND flips it to OR and negates each inequality (`>=` becomes `<`, `<=` becomes `>`).',
      },
      {
        id: 'w5-q4',
        question: 'Which set of scores best tests the boundary for Grade C (`>= 50` and `< 60`)?',
        options: ['55 only', '49, 50, 59, 60', '0, 100', '10, 20, 30'],
        correctIndex: 1,
        explanation: 'Testing just below and at both boundaries (49/50 and 59/60) catches off-by-one `>` vs `>=` bugs.',
      },
    ],
    proofNote: 'Decision tables and boundary-value tests guarantee 100% branch coverage across normal, edge, and invalid partitions.',
  },
  6: {
    week: 6,
    summary: "Use loops to repeat work and trace how counters and totals change.",
    concepts: [
      {
        heading: "Choosing a loop",
        body: "Use for when the steps are controlled by a count. Use while when repetition depends on a condition checked before each pass. A do-while loop checks its condition after the body, so the body runs at least once.",
        bullets: [
          '`for (int i = 0; i < n; i++)`: ideal for definite counter-controlled iteration (arrays, multiplication tables, 1..n factorials).',
          '`while (cond)`: pre-test loop that may execute 0 times—ideal for sentinel-controlled input streams or searching until found.',
          '`do { ... } while (cond);`: post-test loop guaranteed to execute at least once—ideal for interactive menus and input-validation prompts.',
        ],
      },
      {
        heading: "Counters and running totals",
        body: "A counter tracks how many times something happens. An accumulator keeps a running result, such as a sum. break exits the nearest loop. continue moves to its next pass.",
        bullets: [
          '`break` exits the innermost enclosing loop immediately; `continue` skips the rest of the current iteration and jumps to the loop update/test.',
          'Loop termination proof: identify a non-negative integer variant that strictly decreases on every iteration.',
        ],
      },
      {
        heading: "Checking when a loop stops",
        body: "An off-by-one error repeats a loop one time too many or too few. Trace the first and last passes. Check which change moves the loop toward stopping.",
        callout: 'Using `d * d <= n` instead of `d <= std::sqrt(n)` avoids slow floating-point calls and floating-point rounding inaccuracies.',
      },
    ],
    animationTitle: 'Loop Invariant & O(√n) Primality Trace',
    animationSubtitle: 'Tracing `safe_factorial(5)` and verifying `is_prime(29)` in just 4 divisor checks.',
    animationSteps: [
      { label: '1. Accumulator Init', nodes: ['fact = 1 (identity)', 'i = 2', 'Invariant: fact == (i-1)!'], active: 0, detail: 'Initialize multiplicative accumulator to 1 (handles 0! = 1 automatically).', formula: 'fact = 1' },
      { label: '2. Multiply 2..5', nodes: ['i=2 -> 2', 'i=3 -> 6', 'i=4 -> 24', 'i=5 -> 120'], active: 3, detail: 'Each iteration preserves fact == i! until i reaches 6 and exits.', formula: '5! = 120' },
      { label: '3. Prime Bound √29', nodes: ['d=2 (29%2=1)', 'd=3 (29%3=2)', 'd=4 (29%4=1)', 'd=5 (29%5=4)'], active: 3, detail: 'For n=29, check only d = 2, 3, 4, 5 because 6*6 = 36 > 29!', formula: 'd * d <= 29' },
      { label: '4. Early Proof ✓', nodes: ['No divisor <= √29', 'Stop at d=6', '29 is Prime ✓'], active: 2, detail: 'Stopping at √n saves 23 unnecessary modulo operations for n=29 (and ~999,000 for n=1,000,000!).', formula: 'O(√n) verified' },
    ],
    labPrompt: "Run the multiplication, factorial and prime examples. Trace a small input by hand and check the first and last values.",
    starterCode: `#include <iostream>

bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    long long fact = 1;
    for (int i = 2; i <= 6; i++) fact *= i;
    std::cout << "6! = " << fact << std::endl;

    std::cout << "3x3 Grid: ";
    for (int r = 1; r <= 3; r++) {
        for (int c = 1; c <= 3; c++) {
            std::cout << (r * c) << " ";
        }
    }
    std::cout << std::endl;

    std::cout << "Primes <= 30:";
    for (int n = 2; n <= 30; n++) {
        if (isPrime(n)) std::cout << " " << n;
    }
    std::cout << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w6-c1', label: 'Computes 6! = 720 in long long', hint: 'Multiply 2..6 into long long fact.', verify: (_c, out) => out.includes('6! = 720') },
      { id: 'w6-c2', label: 'Prints 3x3 nested-loop grid (1..9 products)', hint: 'Nested r=1..3, c=1..3.', verify: (_c, out) => out.includes('1 2 3 2 4 6 3 6 9') },
      { id: 'w6-c3', label: 'Lists all primes <= 30 including 23 and 29 using d*d <= n', hint: 'Keep d * d <= n.', verify: (c, out) => c.includes('d * d <= n') && out.includes('2 3 5 7 11 13 17 19 23 29') },
    ],
    quizzes: [
      {
        id: 'w6-q1',
        question: 'Which loop is guaranteed to execute its body at least once even if the condition is initially false?',
        options: ['for', 'while', 'do-while', 'range-based for'],
        correctIndex: 2,
        explanation: '`do-while` tests its condition at the end of each pass, making it ideal for interactive menus.',
      },
      {
        id: 'w6-q2',
        question: 'Why is `d * d <= n` sufficient when testing whether `n >= 2` is prime?',
        options: ['All primes are odd', 'Any composite `n = a * b` must have at least one factor `<= √n`', 'C++ loops cannot exceed √n', 'It skips composite divisors'],
        correctIndex: 1,
        explanation: 'If both factors exceeded √n, their product would strictly exceed n.',
      },
      {
        id: 'w6-q3',
        question: 'How many times does `for (int i = 0; i <= 10; i++)` execute its body?',
        options: ['9', '10', '11', 'Infinite'],
        correctIndex: 2,
        explanation: 'Inclusive 0 through 10 has `10 - 0 + 1 = 11` iterations (a classic off-by-one trap!).',
      },
      {
        id: 'w6-q4',
        question: 'What is the maximum `n` whose factorial `n!` fits without overflowing a 64-bit signed `long long`?',
        options: ['12', '15', '20', '50'],
        correctIndex: 2,
        explanation: '20! = 2,432,902,008,176,640,000 fits in 64-bit signed `long long` (max 9.22×10¹⁸); 21! overflows.',
      },
    ],
    proofNote: 'Combine a loop invariant (correctness) with a strictly decreasing variant (termination) to prove every loop is bug-free.',
  },
  7: {
    week: 7,
    summary: "Use functions to divide a problem into smaller tasks. Trace arguments, return values and recursive calls.",
    concepts: [
      {
        heading: "Writing and calling functions",
        body: "A declaration tells the compiler the function name, parameter types and result type. A definition supplies the body. A call gives the function its arguments and can use the returned value.",
        bullets: [
          'Function prototype (declaration): `int gcd(int a, int b);` lets callers above the definition compile cleanly.',
          'Single Responsibility Principle: each function should perform one cohesive, independently testable job.',
          'Function overloading: multiple functions may share a name (e.g., `area(double r)` vs `area(double w, double h)`) provided their parameter lists differ.',
        ],
      },
      {
        heading: "Passing values and references",
        body: "Pass by value gives the function its own copy. A reference parameter lets the function use the original object. A const reference gives access without allowing changes through that parameter.",
        bullets: [
          'Pass by value (`int n`): copies the argument — cheap for primitives (4–8 bytes) and guarantees caller isolation.',
          'Pass by `const` reference (`const std::vector<int>& data`): zero copy overhead for large objects PLUS compiler-enforced read-only protection.',
          'Pass by non-const reference (`int& a, int& b`): intentionally mutates the caller\'s variables (e.g., `swap_values`).',
        ],
        callout: 'Never rely on global mutable variables to communicate between functions—pass explicit parameters and return values.',
      },
      {
        heading: "Recursion and the call stack",
        body: "A recursive function calls itself with a smaller problem. A base case gives an answer directly. Each call waits for the result of the call it made.",
        bullets: [
          'Every recursive function requires (1) a reachable base case and (2) strict progress toward that base case.',
          'Each active call pushes a frame onto the call stack; missing base cases cause Stack Overflow.',
        ],
      },
    ],
    animationTitle: 'Call Stack Frame Trace: Recursive gcd(48, 18)',
    animationSubtitle: 'Observing frames push onto the call stack and unwind once `b == 0`.',
    animationSteps: [
      { label: '1. Push gcd(48,18)', nodes: ['Frame 1: a=48, b=18', '48 % 18 = 12', 'Call gcd(18, 12)'], active: 0, detail: 'b != 0; Frame 1 pauses and invokes gcd(18, 12).', formula: 'gcd(48,18) -> gcd(18,12)' },
      { label: '2. Push gcd(18,12)', nodes: ['Frame 1 (wait)', 'Frame 2: a=18, b=12', '18 % 12 = 6'], active: 1, detail: 'Frame 2 pauses and invokes gcd(12, 6).', formula: 'gcd(18,12) -> gcd(12,6)' },
      { label: '3. Push gcd(12,6)', nodes: ['Frame 3: a=12, b=6', '12 % 6 = 0', 'Call gcd(6, 0)'], active: 0, detail: 'Remainder drops to 0; next frame reaches the base case.', formula: 'gcd(12,6) -> gcd(6,0)' },
      { label: '4. Unwind Base Case', nodes: ['Frame 4: b==0 -> 6', 'Unwind F3->F2->F1', 'Return 6 ✓'], active: 2, detail: 'Base case returns 6 up through every waiting frame, clearing the stack.', formula: 'Result = 6 (4 frames)' },
    ],
    labPrompt: "Run the function examples. Trace the arguments in each greatest common divisor call, then compare the recursive and iterative results.",
    starterCode: `#include <iostream>

int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

long long factIter(int n) {
    long long r = 1;
    for (int i = 2; i <= n; i++) r *= i;
    return r;
}

long long factRec(int n) {
    if (n <= 1) return 1;
    return n * factRec(n - 1);
}

int main() {
    std::cout << "gcd(48, 18) = " << gcd(48, 18) << std::endl;
    std::cout << "factIter(6) = " << factIter(6) << " | factRec(6) = " << factRec(6) << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w7-c1', label: 'Computes gcd(48, 18) = 6 recursively', hint: 'Use gcd(b, a % b).', verify: (c, out) => c.includes('gcd(b, a % b)') && out.includes('gcd(48, 18) = 6') },
      { id: 'w7-c2', label: 'Matches iterative and recursive 6! = 720', hint: 'Both factIter(6) and factRec(6) equal 720.', verify: (_c, out) => out.includes('factIter(6) = 720 | factRec(6) = 720') },
      { id: 'w7-c3', label: 'Defines explicit base case n <= 1', hint: 'Keep if (n <= 1) return 1;.', verify: (c) => c.includes('n <= 1') },
    ],
    quizzes: [
      {
        id: 'w7-q1',
        question: 'Which parameter type avoids copying a large `std::vector<double>` while guaranteeing the function cannot modify it?',
        options: ['std::vector<double> v', 'const std::vector<double>& v', 'std::vector<double>& v', 'double v'],
        correctIndex: 1,
        explanation: '`const T&` passes by reference (zero copy) and enforces read-only immutability at compile time.',
      },
      {
        id: 'w7-q2',
        question: 'What happens if a recursive C++ function lacks a reachable base case?',
        options: ['It returns 0 automatically', 'Unbounded call-stack growth triggers a Stack Overflow crash', 'The compiler converts it to a for-loop', 'It prints an empty string'],
        correctIndex: 1,
        explanation: 'Every recursive call pushes a new stack frame until stack memory is exhausted.',
      },
      {
        id: 'w7-q3',
        question: 'Can two C++ functions share the same name if they differ ONLY in their return type (same parameter list)?',
        options: ['Yes, always', 'No—C++ function overloading requires distinct parameter lists', 'Only for `void` functions', 'Only inside `main()`'],
        correctIndex: 1,
        explanation: 'Overload resolution inspects argument types; return type alone cannot disambiguate overloaded functions.',
      },
      {
        id: 'w7-q4',
        question: 'Why is naive recursive `fib(n) = fib(n-1) + fib(n-2)` dramatically slower than an iterative loop for `n = 45`?',
        options: ['Recursion cannot use `long long`', 'It recomputes the same subproblems exponentially many times — O(2ⁿ) vs O(n)', 'Loops run on the GPU', 'Base cases are slow'],
        correctIndex: 1,
        explanation: 'Naive binary recursion branches into overlapping subtrees (O(2ⁿ)), whereas iteration computes each term once in O(n).',
      },
    ],
    proofNote: 'Well-decomposed functions have clear parameter contracts, zero hidden global state, and provable base-case termination.',
  },
};
