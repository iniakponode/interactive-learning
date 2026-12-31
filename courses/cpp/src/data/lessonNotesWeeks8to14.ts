// Deep Spoken-Style Lecturer Lesson Notes for COS 201 — Computer Programming I (C++17) (Weeks 8–14, 21 cards)
// 4–5 rich spoken paragraphs per card, zero salutations, zero institutional branding.

export const LESSON_NOTES_WEEKS_8_TO_14: Record<number, string[][]> = {
  8: [
    // 0: Fixed Arrays, std::array, std::vector & Size vs Capacity
    [
      'Up to Week 7, every variable held a single number or string. Real applications process collections—hundreds of student marks, sensor logs, or inventory items. In C++, beginners often start with raw C-style arrays like `int a[5]`, only to hit a frustrating wall: the moment you pass a raw array to a function, it silently decays into a bare pointer and forgets its own length!',
      'Modern C++17 solves this cleanly with two standard containers. When the size is fixed at compile time—like 7 days of the week or 3 spatial coordinates—use `std::array<int, 7>`. When the size is determined at runtime—like loading a class roster from a file—use `std::vector<int>`.',
      'Understand one crucial internal detail of `std::vector`: the difference between `size()` and `capacity()`. `size()` tells you how many live elements are currently stored; `capacity()` tells you how many contiguous slots the vector has reserved in memory before it needs to allocate a larger block and move elements over. Because vectors typically double their capacity when full, appending with `.push_back()` achieves amortized O(1) speed.',
      'Finally, respect bounds safety. Indexing with `v[i]` is blazingly fast because it skips bounds checking, meaning `v[100]` on a 5-element vector silently reads or corrupts neighboring memory (Undefined Behavior). During debugging or whenever indices come from user input, `v.at(i)` checks bounds and throws a clean `std::out_of_range` exception instead.',
    ],
    // 1: Range-Based for, Passing Collections & 2D Marks Tables
    [
      'Once your data lives in a `std::vector`, how should you traverse it? Whenever you do not need the numeric index itself, prefer a range-based `for` loop: `for (const auto& score : scores)`. It reads like plain English and makes off-by-one indexing bugs structurally impossible.',
      'When writing helper functions that analyze a vector—such as computing minimum, maximum, mean, and population standard deviation—ALWAYS pass the vector as `const std::vector<int>&`. Passing by value copies every element in O(n) time on every call; `const &` passes zero copies while guaranteeing the helper cannot accidentally modify the roster.',
      'Before computing statistics, guard the empty-collection edge case: `if (scores.empty()) return 0.0;`. Dividing by `scores.size()` when `size() == 0` produces `NaN` or crashes, and reading `scores[0]` on an empty vector is immediate Undefined Behavior.',
      'For two-dimensional data—such as a table of students across multiple exam papers—`std::vector<std::vector<int>>` models rows and columns cleanly, traversed naturally with nested range-based loops.',
    ],
    // 2: Linear Search & Insertion Sort Complexity
    [
      'Collections become truly useful when we search and organize them. Linear search is the simplest search algorithm: scan from index `0` through `size() - 1`, return the first index matching `target`, and return `-1` if you reach the end. It requires zero preconditions—it works on any unsorted vector—and runs in O(n) worst-case time.',
      'When you need data ordered—say, ranking student scores or preparing for faster binary search—Insertion Sort is an ideal first sorting algorithm. Think of sorting playing cards in your hand: the cards on the left stay sorted; you pick up the next card (`key`), slide every larger card one slot to the right, and drop `key` into the open gap.',
      'Trace Insertion Sort carefully on `[9, 3, 7, 1, 5]`: after placing `3`, the prefix `[3, 9]` is sorted; after `7`, `[3, 7, 9]`; after `1`, `[1, 3, 7, 9]`; and after `5`, the entire vector is sorted. It runs in-place using O(1) extra memory and is stable, meaning equal values keep their original relative order.',
      'Notice its performance profile: on reversed input it shifts everything (O(n²)), yet on nearly sorted data each key barely moves—giving lightning-fast O(n) best-case behavior!',
    ],
  ],
  9: [
    // 0: Character Encoding & <cctype> Classification / Normalization
    [
      'Computers do not actually know what the letter `A` looks like—they store numeric character codes. In ASCII and UTF-8, `\'A\'` is 65, `\'a\'` is 97, and the digit `\'0\'` is 48. That is why `\'a\'` and `\'A\'` are NOT equal when compared directly.',
      'While you might see clever tricks like `ch + 32` to lowercase a letter, never rely on brittle ASCII arithmetic in production C++17. Include `<cctype>` and use standard, self-documenting helpers: `std::isalpha`, `std::isdigit`, `std::isspace`, `std::tolower`, and `std::toupper`.',
      'Whenever you count vowels, normalize student names, or test whether a phrase is a palindrome, normalize every character to lowercase first so `"Ada"` matches `"ADA"` and `"Never odd or even"` is recognized cleanly.',
      'Always test text functions against the three classic boundary strings: the empty string `""`, a single character `"x"`, and a string containing only spaces `"   "`. If your loop survives all three without crashing or miscounting, your bounds logic is solid.',
    ],
    // 1: std::string Operations, substr, find & std::getline
    [
      'In modern C++17, `std::string` is your go-to text type. It manages its own dynamic buffer, knows its length in O(1) time, concatenates naturally with `+`, compares alphabetically with `==` and `<`, and releases memory automatically when leaving scope.',
      'Two member functions appear in almost every text-processing lab: `s.substr(pos, len)` extracts a slice starting at `pos` of length `len`, and `s.find(target)` locates the first index of a substring. Crucially, when `find` does NOT locate the substring, it returns the special sentinel `std::string::npos`—always test `if (pos != std::string::npos)` before slicing!',
      'When reading text interactively from the keyboard, remember the sharp difference between `std::cin >> word` and `std::getline(std::cin, line)`. `cin >>` skips leading whitespace and stops at the very first space, which silently chops `"Grace Hopper"` into `"Grace"`.',
      'Whenever a prompt asks for a full name, sentence, or address, use `std::getline(std::cin, line)` so spaces are preserved intact.',
    ],
    // 2: C-Style Null-Terminated Strings & Why std::string Wins
    [
      'Because C++ evolved from C, you will inevitably encounter C-style strings in textbooks, operating-system APIs, and legacy codebases. A C-style string is simply a raw `char` array terminated by a hidden null byte `\'\\0\'` (numeric value 0).',
      'That hidden terminator is easy to underestimate: the 5-letter word `"Hello"` actually requires 6 bytes in a C array (`H, e, l, l, o, \\0`). Functions like `strlen` have no stored length field—they walk byte by byte through RAM until they stumble across a `0` byte!',
      'If a programmer forgets to leave room for `\'\\0\'` or copies a 50-character name into a `char buf[32]`, the extra bytes spill right past the end of the array, corrupting neighboring stack variables—the classic buffer-overflow vulnerability behind decades of security breaches.',
      'Understanding null termination makes you literate in systems-level C++, while choosing `std::string` by default keeps your own applications safe, concise, and leak-free.',
    ],
  ],
  10: [
    // 0: Memory Addresses, Pointers & nullptr Discipline
    [
      'Think of computer RAM as a massive street of numbered mailboxes, where every byte has a unique numeric address. When you declare `int x = 15;`, C++ reserves 4 consecutive mailboxes for `x` and stores `15` inside them. Applying the address-of operator `&x` tells you the exact starting mailbox number (for example, `0x7ff0`).',
      'A pointer (`int* p = &x;`) is simply a variable whose value is another variable\'s memory address. Applying the dereference operator `*p` follows that address to inspect or modify the live value stored at `x`—so writing `*p = 40;` updates `x` directly to `40`!',
      'With direct memory access comes non-negotiable safety discipline. An uninitialized pointer `int* p;` points to whatever random garbage bits happened to sit on the stack—dereferencing it crashes your program or silently corrupts memory.',
      'Therefore, ALWAYS initialize unbound pointers to `nullptr` (C++11/17\'s type-safe null pointer literal) and ALWAYS check `if (p != nullptr)` before reading or writing `*p`.',
    ],
    // 1: References vs Pointers & Dangling Pointers
    [
      'New C++ students often ask: if pointers let us access variables indirectly, why does C++ also have references (`int& r = x;`)? Because references eliminate the two biggest pointer hazards in everyday code.',
      'A reference is a permanent alias for an existing live object. Unlike a pointer, a reference MUST bind to a valid object at creation, CANNOT be `nullptr`, and CANNOT be reseated to point elsewhere later. That is why swapping two integers is written cleanly as `void swap_values(int& a, int& b)` with zero `*` or `nullptr` clutter.',
      'Now watch out for the deadliest pointer bug: the dangling pointer. Every local variable declared inside a function lives on that function\'s stack frame and is destroyed the instant the function returns. If you return `&localVar`, the caller receives an address pointing to dead, reclaimed stack memory—reading or writing it is Undefined Behavior!',
      'Trace pointer diagrams carefully on paper: draw boxes for variables, arrows for pointers, and cross out boxes the moment their scope ends so you can spot dangling arrows immediately.',
    ],
    // 2: Dynamic Allocation, Memory Leaks & Automatic Storage (RAII)
    [
      'In addition to automatic stack storage, C++ allows manual heap allocation with `new` and manual deallocation with `delete`. Heap memory stays alive until you explicitly free it—which gives flexibility, yet introduces two notorious failure modes.',
      'If a function allocates memory with `new` and returns early (or throws an exception) before reaching `delete`, that memory is stranded forever until the program exits—a memory leak. Conversely, calling `delete` twice on the same address (double-free) corrupts the heap allocator and crashes the process.',
      'In modern C++17, the best way to manage memory safely is NOT trying to juggle raw `new` and `delete` by hand—it is **RAII** (Resource Acquisition Is Initialization).',
      'Standard containers like `std::vector` and `std::string` allocate dynamic memory internally and release it automatically in their destructors the instant they leave scope. Preferring automatic storage and standard containers prevents leaks and dangling pointers by design.',
    ],
  ],
  11: [
    // 0: Records (struct) & Strongly Typed Enumerations (enum class)
    [
      'Imagine managing 300 students using three separate parallel vectors: `names[i]`, `ids[i]`, and `scores[i]`. If you sort `scores` and forget to swap `names` and `ids` in lockstep, every student gets someone else\'s grade! User-defined types solve this permanently by binding related fields into one single record.',
      'Use `struct` when you want a simple, passive data bundle whose fields are public and independent—like a 2D coordinate `struct Point { double x; double y; };` or an invoice line item.',
      'Alongside `struct`, C++17 gives you `enum class` for finite sets of named states—such as `enum class Standing { Distinction, Credit, Pass, Resit };`.',
      'Unlike old C `enum` values that polluted the global namespace and silently converted into integers, `enum class` keeps names cleanly scoped (`Standing::Distinction`) and prevents nonsensical math like `Standing::Pass + 3`.',
    ],
    // 1: Classes, Constructors & Encapsulation
    [
      'When a domain entity has rules that MUST NEVER be broken—called class invariants—upgrade from a passive `struct` to an encapsulated `class`. For a `Student`, the invariant is crystal clear: a student\'s mark must ALWAYS stay between `0` and `100`.',
      'Encapsulation separates an object into two zones: `private:` hides the raw data members so external code cannot scribble `-50` or `999` directly into `score`, while `public:` exposes a clean, validated interface (`set_score`, `get_score`, `passed`).',
      'A constructor is a special member function sharing the class\'s name that runs automatically whenever an object is created. By initializing `this->name` and routing the initial score through `this->set_score(s)`, you guarantee that no `Student` object can EVER exist in an invalid half-built state.',
      'Finally, mark read-only query methods like `int get_score() const` and `bool passed() const` with `const`. That tells the compiler—and every caller—that inspecting a student never mutates it, allowing calls on `const Student&` references.',
    ],
    // 2: Collections of Objects & Roster Search
    [
      'Encapsulation pays huge dividends once you combine classes with `std::vector`. A `std::vector<Student>` holds an entire class roster of hundreds of learners where every single element passed through the `Student` constructor and is therefore guaranteed to hold a valid name and a clamped `[0, 100]` score.',
      'Searching that roster by student ID or name becomes a clean, readable helper function taking `const std::vector<Student>& roster` and returning the matching index or `-1`, without ever copying the vector or exposing raw internal fields.',
      'Notice how clean separation of concerns scales as real university policies evolve: if the passing threshold later shifts from `50` to `45`, you update ONE single line inside `Student::passed()`, and every report, filter, transcript, and summary across the entire codebase updates automatically.',
      'That is the real engineering power of object-oriented abstraction: localizing policy changes inside one cohesive class while keeping every invariant rock-solid across the entire application.',
    ],
  ],
  12: [
    // 0: Text File Persistence (ifstream, ofstream, fstream) & RAII
    [
      'Every variable and vector we created in Weeks 1 through 11 lived purely in volatile RAM—the moment the program closed, all student records vanished. Persistent file I/O bridges RAM to permanent storage on disk.',
      'Including `<fstream>` gives you `std::ofstream` for writing text files and `std::ifstream` for reading them back. Notice that they obey the exact same `<<` and `std::getline` idioms you already mastered with `std::cout` and `std::cin`!',
      'Always check `if (!in.is_open())` immediately after opening an input file—if `"roster.txt"` does not exist yet or permissions are denied, failing gracefully with a clear message beats silently processing zero rows.',
      'Even better, C++ file streams obey RAII: when your `ifstream` or `ofstream` variable leaves scope, its destructor automatically flushes buffered bytes and closes the operating-system file handle—preventing resource leaks even if an error interrupts execution.',
    ],
    // 1: Standard Exceptions for External Failures
    [
      'Real-world data files are messy: someone opens `"roster.txt"` in a spreadsheet, accidentally types `"ninety"` in the score column or leaves a blank row, and saves it. How should your parser react?',
      'Returning a magic error code like `-1` forces every caller to remember to check for `-1`—and if they forget, `-1` quietly poisons the class average! Exceptions provide a structured alternative: when `parse_valid_score("ninety")` detects invalid input, it executes `throw std::invalid_argument("Invalid score");`.',
      'Execution immediately unwinds the stack—cleaning up local RAII objects cleanly along the way—until it lands inside the nearest matching `catch (const std::invalid_argument& e)` block, where your caller can print `e.what()`, skip the corrupted row, and keep loading the rest of the valid roster.',
      'This cleanly separates error detection (inside small, reusable parser helpers) from error recovery policy (inside your application\'s main workflow).',
    ],
    // 2: Assertions, Test Partitions & Systematic Debugging
    [
      'When a program fails, beginners often fall into "shotgun debugging"—changing random lines and recompiling in hope. Professional engineers debug scientifically using four disciplined steps.',
      'First, reproduce the defect reliably on the smallest possible input. Second, inspect actual runtime state using debugger breakpoints and single-stepping (or targeted trace prints) rather than guessing what a variable holds. Third, form a concrete hypothesis about the root cause and verify it. Fourth, fix the root cause and add an automated test so the bug can never return.',
      'Pair `assert(...)` checks from `<cassert>` with three test partitions for every function: normal cases, exact boundary cases (`0`, `100`, empty file), and invalid/malformed inputs (`"abc"`, `"105"`, missing file).',
      'Compiling with `-Wall -Wextra` and treating warnings as bugs catches a huge share of defects before you even launch the debugger.',
    ],
  ],
  13: [
    // 0: Base & Derived Classes, Public Inheritance & override
    [
      'Suppose you are building a geometry engine or campus asset system with `Rectangle`, `Circle`, and `Triangle` objects. Each shape computes its area differently, yet all of them share the exact same conceptual contract: "every shape has an `area()`."',
      'Public inheritance (`class Rectangle : public Shape`) models that exact "is-a" relationship. `Shape` defines the shared base interface, and each derived class inherits it and supplies its specialized formula—`width * height` for `Rectangle`, `π * r * r` for `Circle`.',
      'Always mark overridden derived methods with the C++11/17 `override` keyword: `double area() override`. Why? Suppose you accidentally typed `double Area()` with a capital `A`—without `override`, C++ silently treats it as a brand-new unrelated method and polymorphism breaks quietly. With `override`, the compiler stops you immediately with an exact error!',
      'When a base class has no meaningful default implementation (what is the area of a generic unknown shape?), declaring `virtual double area() const = 0;` makes it a pure virtual abstract base class, forcing every concrete derived class to implement `area()`.',
    ],
    // 1: Runtime Polymorphism, Dynamic Dispatch & Virtual Destructors
    [
      'The magic of object-oriented C++ happens when you declare `virtual double area()` in `Shape` and call `s.area()` through a base reference (`const Shape&`) or base pointer (`const Shape*`).',
      'Without `virtual`, C++ uses static binding—looking only at the declared type `Shape` and calling `Shape::area()` every time! With `virtual`, C++ uses dynamic dispatch (implemented via a hidden virtual-function table, or vtable) to look up and invoke the exact derived class\'s `area()` at runtime.',
      'Remember two critical C++ polymorphism rules. First, ALWAYS declare a virtual destructor (`virtual ~Shape() = default;`) on any base class that has virtual functions—otherwise deleting a derived object through a `Shape*` skips the derived destructor and triggers Undefined Behavior.',
      'Second, never pass polymorphic objects by value (`void print(Shape s)`): copying a `Rectangle` into a plain `Shape` value performs **object slicing**, chopping off `Rectangle`\'s width, height, and vtable! Always pass polymorphic objects by reference or pointer.',
    ],
    // 2: Composition ("has-a") vs Inheritance ("is-a") & Class Diagrams
    [
      'Once students learn inheritance, a common temptation is to inherit from everything just to reuse a few helper methods. Seasoned C++ architects follow a clearer principle: **favor composition over inheritance**.',
      'Ask the strict "is-a" substitutability test: is a `Circle` genuinely a `Shape` in every context? Yes—so public inheritance fits cleanly. Now ask: is a `Library` a subtype of `std::vector<Book>`? No! A `Library` HAS-A collection of books—so `Library` should hold a private `std::vector<Book>` member (composition).',
      'Composition keeps classes loosely coupled: you can swap the internal container from a vector to a hash map later without changing a single line of caller code.',
      'In UML class diagrams, draw a hollow triangle arrow (`──▷`) for inheritance ("is-a") and a filled diamond (`◆──`) for composition ("has-a") so anyone reviewing your architecture sees the relationships at a glance.',
    ],
  ],
  14: [
    // 0: Integrated C++17 Capstone Architecture & Rubric
    [
      'Week 14 brings every single concept from Weeks 1 through 13 together into one coherent, working C++17 application. Whether you build a Student Results Manager, Library Inventory, or Expense Tracker, your capstone demonstrates that you can architect software from requirements all the way to verified code.',
      'Notice how every week plays a concrete role: Week 2 flowcharts shape your menu workflow; Weeks 3–6 power validated input and menu loops; Week 7 modularizes each menu command into clean functions; Weeks 8–9 store records in `std::vector` and search/normalize `std::string` fields; Week 11 encapsulates invariants inside classes; and Week 12 persists everything to disk with `ifstream`/`ofstream` and exception recovery.',
      'Your capstone is assessed on four balanced pillars: Algorithm Design & Modularity (25%), C++17 Correctness & Resource Safety (35%), Testing & Robustness (25%), and Documentation & Individual Defense (15%)—contributing 12% toward your unified course grade (12% Labs, 6% Mid-Course, 12% Capstone, 70% Final Exam).',
      'Aim for a zero-warning build under `g++ -std=c++17 -Wall -Wextra`—clean compilation is the baseline signature of disciplined C++ engineering.',
    ],
    // 1: Code Review Checklist & Academic Integrity
    [
      'Before packaging your capstone source files and technical report, put on your reviewer hat and audit your own codebase ruthlessly. Are all variables initialized? Are magic numbers replaced with `const`? Does every division guard against zero? Does opening a missing file recover cleanly instead of crashing?',
      'Document your test evidence explicitly: show at least one normal scenario, one boundary scenario (such as empty file, score `0`, score `100`, or duplicate ID), and one invalid scenario (malformed text input) with expected versus actual output.',
      'Equally fundamental is academic integrity. Real engineers read documentation and discuss design trade-offs, yet you must write and understand every line you submit and attribute any permitted external reference honestly.',
      'During your individual oral check, being able to trace any function in your own project live on the whiteboard proves genuine mastery.',
    ],
    // 2: Final Examination (70%) Mastery & Manual Tracing Strategy
    [
      'Your Final Examination carries 70% of the course grade, and the best preparation is active hand-tracing rather than passive re-reading. Practice tracing short C++17 snippets on paper line by line with a trace table—especially integer division vs `static_cast<double>`, short-circuit `&&` guards, `switch` fall-through, and off-by-one loop bounds.',
      'Review recursive call-stack frames (`gcd`, `factorial`), Insertion Sort passes on small vectors, two-pointer string normalization, safe `nullptr` vs dangling-pointer diagrams, `Student` class invariant enforcement, RAII file-stream closing, and `virtual` dynamic dispatch.',
      'When answering written design questions, always justify WHY you chose a construct—for example, explaining why `const std::vector<Student>&` beats pass-by-value or why composition beats inheritance for a `Library` holding books.',
      'Use the Capstone Studio (12%) and Comprehensive Final Mock Exam (70%) right here in the course to verify your readiness and export your complete Markdown Transcript.',
    ],
  ],
  15: [
    [
      'Up until Week 14, every C++ program we built ran inside a text terminal, reading keystrokes from `std::cin` and printing tables to `std::cout`. That is ideal for developer utilities and servers, yet everyday users in pharmacies, supermarkets, and offices expect clickable desktop windows with text boxes, buttons, and friendly dialogs.',
      'Moving to a Graphical User Interface (GUI) changes who controls the timeline. In a console program, your code marches from top to bottom in a fixed order. In a desktop GUI, the user is in charge: they may fill the second box before the first, click Clear, resize the window, or click Close at any moment.',
      'To handle that freedom, Qt starts a continuous listener called an event loop (`app.exec()`). While idle, the event loop sleeps calmly using almost zero CPU; the millisecond a mouse click or key press arrives, it delivers that event to your C++ handler.',
      'Remember one golden rule: never call `std::cin` inside a GUI button handler, because blocking the main thread freezes the entire desktop window.',
    ],
    [
      'Every visible building block inside a Qt desktop window (`QLabel`, `QLineEdit`, `QPushButton`, `QTableWidget`) is a widget. When you create child widgets and attach them to a parent `QWidget` window, Qt links them into a parent-child widget tree.',
      'That widget tree gives you automatic memory safety: the instant the user closes the parent window, Qt walks down the tree and deletes every child widget automatically, guaranteeing zero memory leaks.',
      'To connect a user action to your C++ code, Qt uses signals and slots. A button emits its `clicked` signal, and `QObject::connect` routes that signal straight to your C++ function or compact lambda expression `[&]() { ... }`.',
      'Always keep your pure C++ business logic (such as `compute_subtotal` and `compute_vat` at 7.5% Nigerian VAT) separate from Qt widgets, and validate text-box entries with `.toDouble(&ok)` plus `QMessageBox::warning` so invalid letters never crash your app.',
    ],
    [
      'Never place buttons and text boxes at fixed pixel coordinates like `(120, 85)`, because resizing the window or opening the app on a high-resolution laptop will clip labels and overlap buttons.',
      'Instead, arrange widgets inside layout managers: `QVBoxLayout` stacks items vertically, `QHBoxLayout` places buttons side by side, and `QFormLayout` aligns descriptive labels neatly beside input boxes.',
      'Because GUI applications link multiple graphics libraries, real-world C++ teams use `CMakeLists.txt` with `find_package(Qt6 REQUIRED COMPONENTS Widgets)` so the exact same project compiles cleanly on Windows, macOS, and Linux.',
      'Always remember the two final lines of `main()`: `window.show();` to draw the window on screen, and `return app.exec();` to start the event loop.',
    ],
  ],
  16: [
    [
      'In Week 14, we separated our Smart Inventory Manager into four clean layers: Presentation (Layer 1), Application Services (Layer 2), Domain Models (Layer 3), and CSV Persistence (Layer 4). Today you see the massive payoff of that discipline.',
      'Layers 2, 3, and 4 (`Product`, `compute_total_valuation`, `count_low_stock`, `save_inventory`, and `load_inventory`) stay 100% unchanged! We simply swap Layer 1 from `std::cout` to a live Qt 6 desktop window.',
      'Before typing GUI code, always sketch a quick wireframe dividing the window into clear layout bands: an Entry Bar at the top, a multi-column `QTableWidget` in the centre, an Action Bar below, and a Live Naira Status Bar anchored at the bottom.',
      'Use `QString::fromStdString()` and `.toStdString()` whenever moving text cleanly between standard C++ `std::string` and Qt widgets.',
    ],
    [
      'A classic desktop bug is letting UI table cells drift out of sync with in-memory data. Solve this permanently by keeping `std::vector<Product> stock` as your single source of truth, and centralising all screen redraws inside one `refresh_ui()` helper.',
      'Lock direct cell editing on `QTableWidget` using `QAbstractItemView::NoEditTriggers` so clerks cannot accidentally type letters into a price cell; every change flows through your validated `Product` methods.',
      'Always guard `table->currentRow()` against `-1` (the value Qt returns when no row is highlighted) before indexing `stock[row]`, and show polite `QMessageBox` feedback when stock hits zero.',
      'Follow the four-step click-to-disk pipeline on every action: Signal emitted, Validate Product model, Refresh UI table and Naira totals, and Save cleanly to `inventory_gui.csv`.',
    ],
    [
      'Compiling a debug build on your own laptop is only half the story; real software must run smoothly on a shop owner or office colleague computer that has no C++ compiler or Qt installed.',
      'In `CMakeLists.txt`, adding `WIN32` to `add_executable(inventory_gui WIN32 inventory_gui.cpp)` hides the extra black console window on Windows so your app launches cleanly like commercial software.',
      'Compile in Release mode for maximum native speed, then run `windeployqt` on Windows (or `macdeployqt` on macOS / `linuxdeployqt` on Linux) to bundle every required Qt shared library right beside your executable.',
      'Congratulations: you now have the full-stack C++ engineering toolkit to design, build, test, and ship both command-line utilities and live real-world desktop applications!',
    ],
  ],
};
