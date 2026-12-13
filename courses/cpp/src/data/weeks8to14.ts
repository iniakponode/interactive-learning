import { WeekLessonContent } from './weeks1to7';

export const WEEKS_8_TO_14: Record<number, WeekLessonContent> = {
  8: {
    week: 8,
    summary: "Work with collections of marks. Choose a collection, visit its elements, and search or sort them.",
    concepts: [
      {
        heading: "Arrays and vectors",
        body: "A fixed array has a set length. A std::vector can grow or shrink. A vector’s size is its number of elements and its capacity is the space it has reserved.",
        bullets: [
          '`std::array<int, 5>`: fixed compile-time size on the stack, knows `.size()`, never decays silently.',
          '`std::vector<int>`: dynamic contiguous array that grows automatically via `.push_back(x)` and frees memory on scope exit (RAII).',
          '`size()` vs `capacity()`: `size()` is how many live elements exist; `capacity()` is allocated slots before reallocation (typically doubling for amortized O(1) push).',
          'Bounds safety: `v[i]` is unchecked (fast, UB if out of range); `v.at(i)` checks bounds and throws `std::out_of_range`.',
        ],
      },
      {
        heading: "Processing collections",
        body: "Index 0 identifies the first element. Use a range-based for loop when you only need each value. Use row and column indices for a two-dimensional table.",
        bullets: [
          'Always guard `scores.empty()` before indexing `scores[0]` or dividing by `scores.size()` to compute mean or standard deviation.',
          'Population standard deviation: `σ = sqrt(sum((x - mean)^2) / N)`.',
        ],
      },
      {
        heading: "Linear search and insertion sort",
        body: "Linear search checks elements in order. Insertion sort grows a sorted part by moving each new element to its place. In the worst case it can take work proportional to the square of the list length.",
        callout: 'Insertion sort is in-place (O(1) extra memory) and stable (preserves relative order of equal keys).',
      },
    ],
    animationTitle: 'Insertion Sort Pass-by-Pass & Vector Prefix Invariant',
    animationSubtitle: 'Sorting `[9, 3, 7, 1, 5]` by inserting each key into its exact position in the sorted left prefix.',
    animationSteps: [
      { label: '1. Insert Key 3', nodes: ['[9 | 3, 7, 1, 5]', '9 > 3 -> Shift right', '[3, 9 | 7, 1, 5]'], active: 2, detail: 'Save key = 3; shift 9 right; place 3 at index 0.', formula: 'Sorted prefix: [3, 9]' },
      { label: '2. Insert Key 7', nodes: ['[3, 9 | 7, 1, 5]', '9 > 7 -> Shift right', '[3, 7, 9 | 1, 5]'], active: 2, detail: '7 < 9 but 7 > 3, so stop shifting and place 7 at index 1.', formula: 'Sorted prefix: [3, 7, 9]' },
      { label: '3. Insert Key 1', nodes: ['Shift 9, 7, 3 right', 'j reaches -1', '[1, 3, 7, 9 | 5]'], active: 2, detail: '1 is smaller than every prefix element; insert at index 0.', formula: 'Sorted prefix: [1, 3, 7, 9]' },
      { label: '4. Insert Key 5', nodes: ['Shift 9, 7 right', '3 <= 5 -> Stop', '[1, 3, 5, 7, 9] ✓'], active: 2, detail: '5 settles cleanly between 3 and 7—vector fully sorted!', formula: 'O(n) best / O(n²) worst' },
    ],
    labPrompt: "Run the marks analysis. Check the summary values, search for a present and missing mark, and trace one insertion sort pass.",
    starterCode: `#include <cmath>
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores = {78, 92, 65, 85, 80};
    double sum = 0.0;
    int mn = scores[0], mx = scores[0];
    for (int s : scores) {
        sum += s;
        if (s < mn) mn = s;
        if (s > mx) mx = s;
    }
    double mean = sum / scores.size();
    double varSum = 0.0;
    for (int s : scores) varSum += (s - mean) * (s - mean);
    double stddev = std::sqrt(varSum / scores.size());

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Min=" << mn << " Max=" << mx << " Mean=" << mean << " StdDev=" << stddev << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w8-c1', label: 'Uses std::vector<int> and range-based for', hint: 'Iterate with for (int s : scores).', verify: (c) => c.includes('vector<int>') && c.includes('for (int s : scores)') },
      { id: 'w8-c2', label: 'Computes Min=65, Max=92, Mean=80.00', hint: '(78+92+65+85+80)/5 = 80.00.', verify: (_c, out) => out.includes('Min=65 Max=92 Mean=80.00') },
      { id: 'w8-c3', label: 'Computes population StdDev=8.88', hint: 'sqrt(((4+144+225+25+0)/5)) = sqrt(79.6) ≈ 8.92.', verify: (_c, out) => out.includes('StdDev=8.92') },
    ],
    quizzes: [
      {
        id: 'w8-q1',
        question: 'What is the difference between `v.size()` and `v.capacity()` on a `std::vector<int>`?',
        options: ['They are always identical', '`size()` is the current number of stored elements; `capacity()` is total reserved slots before reallocation', '`capacity()` is always smaller than `size()`', '`size()` returns bytes while `capacity()` returns bits'],
        correctIndex: 1,
        explanation: 'Vectors reserve extra capacity (typically doubling on growth) so `.push_back()` runs in amortized O(1) time.',
      },
      {
        id: 'w8-q2',
        question: 'How does `v.at(i)` differ from `v[i]` when `i >= v.size()`?',
        options: ['`v.at(i)` checks bounds and throws `std::out_of_range`; `v[i]` is unchecked Undefined Behavior', '`v[i]` throws an exception', 'Both automatically resize the vector', 'Both return 0'],
        correctIndex: 0,
        explanation: '`.at(i)` trades a tiny bounds check for guaranteed safety against silent buffer over-reads.',
      },
      {
        id: 'w8-q3',
        question: 'On an already-sorted vector of `n` elements, what is the time complexity of Insertion Sort?',
        options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
        correctIndex: 1,
        explanation: 'Each outer step makes 1 comparison and 0 shifts, completing in linear O(n) time.',
      },
      {
        id: 'w8-q4',
        question: 'Why should a read-only `std::vector<int>` parameter be passed as `const std::vector<int>&`?',
        options: ['Passing by value copies every element in O(n) time; `const &` avoids copying and prevents mutation', 'Vectors cannot be passed by value', '`const &` sorts the vector automatically', 'It converts vector to a raw pointer'],
        correctIndex: 0,
        explanation: '`const std::vector<T>&` gives O(1) pass cost with compile-time read-only safety.',
      },
    ],
    proofNote: 'Prefer `std::vector`, `std::array`, and range-based `for` loops to eliminate raw-array decay and buffer-overrun bugs.',
  },
  9: {
    week: 9,
    summary: "Read full lines of text, inspect characters and check words or sentences.",
    concepts: [
      {
        heading: "Characters and their encoding",
        body: "A char usually holds one byte. In simple ASCII examples, that byte represents a character. Functions such as std::isalpha and std::tolower can help classify or change ASCII text.",
        bullets: [
          'Always normalize case before comparing user-entered names, search terms, or palindromes.',
          'Handle edge inputs explicitly: empty strings `""`, single-character strings `"a"`, and whitespace-only strings `"   "`.',
        ],
      },
      {
        heading: "Reading and searching text",
        body: "std::getline reads a complete line, including spaces. Use find to locate text and substr to take part of a string. Check for std::string::npos when find fails.",
        bullets: [
          '`s.substr(pos, len)` extracts a substring starting at `pos` of up to `len` characters.',
          '`s.find(target)` returns the starting index or `std::string::npos` if absent—ALWAYS compare against `std::string::npos`!',
          'Use `std::getline(std::cin, line)` whenever input contains spaces (`cin >> word` stops at the first whitespace).',
        ],
      },
      {
        heading: "Null-terminated strings",
        body: "A C-style string ends at the first null character. std::string tracks its own length and offers operations for everyday text processing. Always check indices before you read them.",
        callout: 'Forgetting space for `\'\\0\'` or overflowing a fixed `char buf[32]` is one of the most notorious security vulnerabilities in history—always default to `std::string` in C++17.',
      },
    ],
    animationTitle: 'Two-Pointer Palindrome & Normalization Trace',
    animationSubtitle: 'Cleaning `"Never odd or even"` and comparing inward in O(n) time.',
    animationSteps: [
      { label: '1. Filter & Lower', nodes: ['"Never odd or even"', 'Strip spaces', 'Lowercase all', '"neveroddoreven"'], active: 3, detail: 'Keep only alphanumeric characters normalized with std::tolower.', formula: 'len = 14' },
      { label: '2. Outer Ends', nodes: ['left=0 (\'n\')', 'right=13 (\'n\')', 'Match ✓', 'Advance inward'], active: 2, detail: 'Both outer characters match; increment left, decrement right.', formula: 's[0] == s[13]' },
      { label: '3. Mid-Scan', nodes: ['s[1..5] == s[12..8]', 'e,v,e,r,o == e,v,e,r,o', 'All Match ✓'], active: 2, detail: 'Every symmetric pair matches cleanly without reversing a copy.', formula: 'O(n) time, O(1) pointers' },
      { label: '4. Cross & Confirm', nodes: ['left=6 (\'d\')', 'right=7 (\'d\')', 'left >= right -> Stop', 'Palindrome = true ✓'], active: 3, detail: 'Pointers meet cleanly—confirmed palindrome!', formula: 'return true ✓' },
    ],
    labPrompt: "Try the text lab with an empty line, multiple spaces and mixed case. Predict the word count and palindrome result first.",
    starterCode: `#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string text = "Computer Programming";
    int vowels = 0;
    int words = 0;
    bool inWord = false;
    for (int i = 0; i < text.length; i++) {
        std::string ch = std::tolower(text[i]);
        if (ch == "a" || ch == "e" || ch == "i" || ch == "o" || ch == "u") vowels++;
        if (std::isspace(text[i])) {
            inWord = false;
        } else if (!inWord) {
            words++;
            inWord = true;
        }
    }
    std::cout << "Words = " << words << " | Vowels = " << vowels << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w9-c1', label: 'Counts Words = 2 and Vowels = 6', hint: 'Computer Programming has 2 words and 6 vowels.', verify: (_c, out) => out.includes('Words = 2 | Vowels = 6') },
      { id: 'w9-c2', label: 'Normalizes characters with std::tolower', hint: 'Keep std::tolower(text[i]).', verify: (c) => c.includes('tolower') },
      { id: 'w9-c3', label: 'Tracks word transitions using std::isspace', hint: 'Use isspace and inWord flag.', verify: (c) => c.includes('isspace') },
    ],
    quizzes: [
      {
        id: 'w9-q1',
        question: 'How many bytes does the C-style string literal `"C++"` occupy in memory (including its terminator)?',
        options: ['3', '4', '8', '2'],
        correctIndex: 1,
        explanation: 'Three characters (`C`, `+`, `+`) plus 1 byte for the trailing null terminator `\'\\0\'` = 4 bytes.',
      },
      {
        id: 'w9-q2',
        question: 'What does `s.find("xyz")` return when `"xyz"` does not appear in `std::string s`?',
        options: ['0', 'std::string::npos', 'false', 'Throws std::invalid_argument'],
        correctIndex: 1,
        explanation: '`std::string::find` returns the sentinel constant `std::string::npos` when no match is found.',
      },
      {
        id: 'w9-q3',
        question: 'Why does `std::getline(std::cin, name)` succeed where `std::cin >> name` fails on `"Ada Lovelace"`?',
        options: ['`cin >>` stops at the first whitespace character, reading only `"Ada"`', '`getline` removes spaces', '`cin >>` cannot read strings', '`getline` converts to uppercase'],
        correctIndex: 0,
        explanation: 'Formatted extraction `>>` delimits tokens on whitespace; `getline` reads up to `\\n`.',
      },
      {
        id: 'w9-q4',
        question: 'Why is `std::string` preferred over raw `char buf[64]` in C++17?',
        options: ['Automatic memory sizing, O(1) length, safe concatenation, and elimination of buffer-overflow bugs', 'Raw char arrays cannot store ASCII', '`std::string` uses zero bytes of RAM', '`char` is deprecated in C++17'],
        correctIndex: 0,
        explanation: '`std::string` prevents manual null-byte accounting errors and fixed-buffer overflows.',
      },
    ],
    proofNote: 'Always test string algorithms on `""`, `"   "`, punctuation, and mixed case to guarantee bounds safety.',
  },
  10: {
    week: 10,
    summary: "Use addresses, pointers and references to explain how code accesses a live variable.",
    concepts: [
      {
        heading: "Addresses and pointers",
        body: "The address operator & gets the location of an object. A pointer stores an address. The * operator accesses the object at that address when the pointer is valid.",
        bullets: [
          'Always initialize unbound pointers to `nullptr` (never legacy `NULL` or uninitialized garbage!).',
          'Always guard `if (p != nullptr)` before dereferencing `*p`.',
          'Dereferencing `nullptr` or an uninitialized pointer causes immediate Undefined Behavior / Segmentation Fault.',
        ],
      },
      {
        heading: "References and object lifetime",
        body: "A reference is another name for an existing object. A pointer can store a different address later or hold nullptr. A pointer becomes dangling when the object it refers to has ended its lifetime.",
        bullets: [
          'Dangling pointer: a pointer referencing memory whose lifetime has already ended (e.g., returning `&localVar` after the function\'s stack frame is popped!).',
          'Array-pointer decay: a raw array name `arr` decays to `&arr[0]`, losing its element count—another reason to prefer `std::vector` and `std::array`.',
        ],
      },
      {
        heading: "Managing memory",
        body: "Dynamic allocation creates objects whose lifetime needs to be managed. Standard containers such as std::vector release the memory they own. Access an object only during its lifetime.",
        callout: 'Golden Rule of Safe C++17: prefer automatic stack variables, `std::vector`, and `std::string` over raw `new`/`delete`. They release memory deterministically when leaving scope (RAII)!',
      },
    ],
    animationTitle: 'Stack Addresses, Pointer Indirection & Dangling-Pointer Hazard',
    animationSubtitle: 'Tracing safe `nullptr` checks and value exchange versus invalid stack lifetimes.',
    animationSteps: [
      { label: '1. Safe Init', nodes: ['0x7ff0: x = 15', 'int* p = nullptr', 'Null-Checked ✓'], active: 1, detail: 'x lives on the stack; p initializes safely to nullptr rather than garbage.', formula: 'int x = 15; int* p = nullptr;' },
      { label: '2. Bind Address', nodes: ['0x7ff0: x = 15', 'p = 0x7ff0 (&x)', 'p != nullptr ✓'], active: 1, detail: 'p now holds x\'s exact memory address.', formula: 'p = &x;' },
      { label: '3. Indirect Update', nodes: ['if (p != nullptr)', '*p = 40', '0x7ff0: x = 40 ✓'], active: 2, detail: 'Writing through *p mutates x directly at address 0x7ff0.', formula: '*p = 40 -> x == 40' },
      { label: '4. Avoid Dangling', nodes: ['Never return &local', 'Prefer std::vector', 'RAII Auto-Free ✓'], active: 2, detail: 'Automatic containers free memory when leaving scope with zero leaks.', formula: '0 leaks, 0 dangling ptrs' },
    ],
    labPrompt: "Trace how the pointer changes the value and how the reference-based swap works. Identify the cases where an address would be unsafe to use.",
    starterCode: `#include <iostream>

int main() {
    int a = 15;
    int b = 40;
    std::cout << "Before: a=" << a << " b=" << b << std::endl;
    int temp = a;
    a = b;
    b = temp;
    std::cout << "After: a=" << a << " b=" << b << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w10-c1', label: 'Prints Before: a=15 b=40', hint: 'Start with a=15, b=40.', verify: (_c, out) => out.includes('Before: a=15 b=40') },
      { id: 'w10-c2', label: 'Prints After: a=40 b=15', hint: 'Swap via temporary variable.', verify: (_c, out) => out.includes('After: a=40 b=15') },
      { id: 'w10-c3', label: 'Uses explicit temporary variable', hint: 'int temp = a; a = b; b = temp;', verify: (c) => c.includes('temp') },
    ],
    quizzes: [
      {
        id: 'w10-q1',
        question: 'What is a dangling pointer in C++?',
        options: ['A pointer set to `nullptr`', 'A pointer holding the address of memory whose object lifetime has already ended', 'A `const` reference parameter', 'A vector iterator at index 0'],
        correctIndex: 1,
        explanation: 'Returning `&localVar` or using memory after `delete` leaves a dangling pointer—dereferencing it is Undefined Behavior.',
      },
      {
        id: 'w10-q2',
        question: 'Which property distinguishes a C++ reference (`int&`) from a raw pointer (`int*`)?',
        options: ['References can be `nullptr`', 'References must bind to a valid object at initialization and cannot be reseated', 'References require manual `delete`', 'Pointers cannot point to `double`'],
        correctIndex: 1,
        explanation: 'References are non-null, non-reseatable aliases, making them safer than raw pointers.',
      },
      {
        id: 'w10-q3',
        question: 'What causes a memory leak in a C++ program using raw `new`?',
        options: ['Allocating heap memory with `new` and losing all pointers to it without calling `delete`', 'Declaring local `int` variables on the stack', 'Using `std::vector`', 'Initializing a pointer to `nullptr`'],
        correctIndex: 0,
        explanation: 'Unfreed heap allocations remain occupied until process exit; preferring `std::vector` eliminates manual leaks.',
      },
      {
        id: 'w10-q4',
        question: 'Why should unbound pointers be initialized to `nullptr` instead of left uninitialized?',
        options: ['`nullptr` allows safe `if (p != nullptr)` checks instead of pointing to random garbage addresses', 'Uninitialized pointers automatically point to 0', '`nullptr` allocates 1 KB of memory', 'It speeds up `std::cout`'],
        correctIndex: 0,
        explanation: 'An uninitialized pointer holds indeterminate memory bits that cannot be distinguished from a valid address.',
      },
    ],
    proofNote: 'RAII (Resource Acquisition Is Initialization) via automatic storage and standard containers prevents both leaks and dangling pointers.',
  },
  11: {
    week: 11,
    summary: "Represent students as records or objects and enforce rules when values change.",
    concepts: [
      {
        heading: "Records and named choices",
        body: "A struct groups related fields, such as an identifier and a mark. An enum class names a fixed set of choices and keeps those names inside the enumeration type.",
        bullets: [
          'Use `struct` for passive data bundles where all fields are public and independent (e.g., `struct Point { double x; double y; };`).',
          'Use `enum class Standing { Distinction, Credit, Pass, Resit };` for finite named states—strongly scoped and immune to accidental integer conversions.',
        ],
      },
      {
        heading: "Constructors and encapsulation",
        body: "A constructor sets up an object. A class can make fields private and share public functions for using them. A function that changes a mark can check that the new value is between 0 and 100.",
        bullets: [
          'Constructors run automatically on object creation, guaranteeing zero half-initialized objects.',
          'Delegate validation from the constructor to `set_score(s)` so the invariant lives in exactly one place (DRY).',
          'Mark read-only getters `const` (e.g., `int get_score() const`) so they work on `const Student&` references.',
        ],
      },
      {
        heading: "Searching a roster",
        body: "A vector of Student objects stores a roster. To search it, compare each identifier with the one requested. Decide what the program should report when no identifier matches.",
        callout: 'Because every element inside `std::vector<Student>` passed through the constructor, every score in the roster is guaranteed valid `[0, 100]`.',
      },
    ],
    animationTitle: 'Encapsulation & Invariant Enforcement in `class Student`',
    animationSubtitle: 'Tracing how constructors and validated setters block invalid marks (`145`, `-10`).',
    animationSteps: [
      { label: '1. Construct Valid', nodes: ['Student("Ada", 88)', 'set_score(88)', '0 <= 88 <= 100 ✓', 'score = 88'], active: 2, detail: 'Valid mark 88 passes invariant check unchanged.', formula: 'Ada: score = 88' },
      { label: '2. Clamp Overflow', nodes: ['Student("Bob", 145)', '145 > 100!', 'Clamp -> 100 ✓', 'Invariant Held'], active: 2, detail: 'Constructor routes through set_score(), clamping 145 safely to 100.', formula: 'Bob: score = 100' },
      { label: '3. Query Derived', nodes: ['ada.passed()', '88 >= 50 -> true', 'Read-Only const ✓'], active: 1, detail: 'Derived predicates compute directly from encapsulated state.', formula: 'passed() == (score >= 50)' },
      { label: '4. Roster Vector', nodes: ['vector<Student>', 'Search by Name/ID', 'All Valid [0,100] ✓'], active: 2, detail: 'Every Student in the vector is guaranteed to satisfy class invariants.', formula: 'Invariant Preserved ✓' },
    ],
    labPrompt: "Use the Student class to create a roster. Search for an existing and missing identifier. Try one valid mark and one invalid mark.",
    starterCode: `#include <iostream>
#include <string>

class Student {
public:
    std::string name;
    int score;
    Student(std::string n, int s) {
        this->name = n;
        this->set_score(s);
    }
    void set_score(int s) {
        if (s < 0) this->score = 0;
        else if (s > 100) this->score = 100;
        else this->score = s;
    }
    bool passed() { return this->score >= 50; }
};

int main() {
    Student s1("Ada", 88);
    Student s2("Bob", 145);
    Student s3("Chidi", -10);
    std::cout << s1.name << ": " << s1.score << " pass=" << s1.passed() << std::endl;
    std::cout << s2.name << ": " << s2.score << " pass=" << s2.passed() << std::endl;
    std::cout << s3.name << ": " << s3.score << " pass=" << s3.passed() << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w11-c1', label: 'Defines class Student with constructor and set_score', hint: 'Delegate clamping to set_score.', verify: (c) => c.includes('class Student') && c.includes('set_score') },
      { id: 'w11-c2', label: 'Preserves valid Ada (88) and clamps Bob (145 -> 100)', hint: 'Check upper bound 100.', verify: (_c, out) => out.includes('Ada: 88 pass=1') && out.includes('Bob: 100 pass=1') },
      { id: 'w11-c3', label: 'Clamps negative Chidi (-10 -> 0, pass=0)', hint: 'Check lower bound 0.', verify: (_c, out) => out.includes('Chidi: 0 pass=0') },
    ],
    quizzes: [
      {
        id: 'w11-q1',
        question: 'What is a class invariant?',
        options: ['A variable that changes randomly', 'A logical condition guaranteed to hold immediately after construction and after every public method call', 'A compiler flag', 'A private header file'],
        correctIndex: 1,
        explanation: 'Invariants (such as `0 <= score <= 100`) keep objects permanently valid throughout their lifetime.',
      },
      {
        id: 'w11-q2',
        question: 'Why is `enum class Grade { A, B, C };` safer than a traditional C `enum Grade { A, B, C };`?',
        options: ['Enumerators are scoped inside `Grade::` and do not implicitly convert to integers', 'It uses zero bytes', 'It sorts strings automatically', 'It allows floating-point values'],
        correctIndex: 0,
        explanation: '`enum class` prevents global name collisions and accidental arithmetic on enum values.',
      },
      {
        id: 'w11-q3',
        question: 'Why should getter methods like `int get_score() const` be marked `const`?',
        options: ['So they can be called safely on `const Student&` references and promise not to mutate the object', 'To make them run faster on disk', 'To disable constructors', 'To allow modifying `score`'],
        correctIndex: 0,
        explanation: 'Const-correctness lets read-only code inspect objects passed by `const T&`.',
      },
      {
        id: 'w11-q4',
        question: 'When is a plain `struct` more idiomatic than a `class` with getters/setters in C++17?',
        options: ['When modelling a passive data bundle with no invariants between fields (e.g., 2D Point `{x, y}`)', 'Whenever fields must be clamped to `[0, 100]`', 'Whenever inheritance is required', 'Never'],
        correctIndex: 0,
        explanation: 'Use `struct` for plain-old-data records where all field combinations are valid; use `class` when invariants must be enforced.',
      },
    ],
    proofNote: 'Encapsulation turns runtime bugs into compile-time guarantees by controlling every path that mutates object state.',
  },
  12: {
    week: 12,
    summary: "Save records, read them back and test how the program responds to failures.",
    concepts: [
      {
        heading: "Saving and reading records",
        body: "Use std::ofstream to write a file and std::ifstream to read it. Check whether opening worked. Read and validate each line before adding its record to the collection.",
        bullets: [
          'RAII cleanup: file streams close automatically in their destructors when leaving scope—even if an exception is thrown!',
          'Use clear delimiters (CSV commas or tabs) and skip empty trailing lines cleanly.',
        ],
      },
      {
        heading: "Handling exceptions",
        body: "A throw statement reports an exception. A try block contains work that may throw, and a matching catch block handles the exception. Check stream state when a stream reports a failure there.",
        bullets: [
          'Separate error DETECTION (inside a pure parser helper) from error HANDLING (in the caller\'s `try`/`catch` block).',
        ],
      },
      {
        heading: "Testing and debugging",
        body: "Test ordinary, boundary and invalid inputs. Use assert for expected results in your own code. A debugger lets you pause and inspect values while following the program.",
        callout: '4-Step Debugging Loop: (1) Reproduce on the smallest input -> (2) Inspect actual variable values via breakpoints/stepping -> (3) Form & test a hypothesis -> (4) Fix root cause and add a regression test.',
      },
    ],
    animationTitle: 'Save -> Reload -> Malformed Row Exception Recovery',
    animationSubtitle: 'Writing persistent CSV rows, reloading line-by-line, and catching bad inputs cleanly.',
    animationSteps: [
      { label: '1. Write Roster', nodes: ['ofstream("roster.txt")', 'Write 3 CSV Rows', 'Close (RAII) ✓'], active: 1, detail: 'Serialize each student record onto its own newline-delimited row.', formula: 'out << "Ada,92\\n";' },
      { label: '2. Open & Read', nodes: ['ifstream("roster.txt")', 'is_open() == true', 'getline Loop'], active: 2, detail: 'Verify stream opened cleanly and read every line until EOF.', formula: 'while (getline(in, line))' },
      { label: '3. Validate Row', nodes: ['Row: "Bad,xyz"', 'isdigit check FAILS', 'throw invalid_argument'], active: 2, detail: 'Pure parser detects non-numeric score and throws std::invalid_argument.', formula: 'throw invalid_argument(...)' },
      { label: '4. Catch & Recover', nodes: ['catch (e)', 'Log e.what()', 'Skip Bad Row & Continue ✓'], active: 2, detail: 'Caller catches the exception cleanly without crashing the whole roster load.', formula: 'Graceful Recovery ✓' },
    ],
    labPrompt: "Save and reload the sample records. Test a missing file and a line with an invalid field. Check the result of each test.",
    starterCode: `#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    std::ofstream out("roster.txt");
    out << "Ada,92\\n";
    out << "Alan,88\\n";
    out << "Grace,95\\n";
    out.close();

    std::ifstream in("roster.txt");
    std::string line = "";
    int count = 0;
    while (std::getline(in, line)) {
        std::cout << "Loaded: " << line << std::endl;
        count++;
    }
    in.close();
    std::cout << "Total rows = " << count << std::endl;

    try {
        throw std::invalid_argument("Malformed score: xyz");
    } catch (const std::invalid_argument& e) {
        std::cout << "Caught: " << e.what() << std::endl;
    }
    return 0;
}
`,
    labChecks: [
      { id: 'w12-c1', label: 'Writes and reloads 3 rows via ofstream/ifstream', hint: 'Check Total rows = 3.', verify: (c, out) => c.includes('ofstream') && c.includes('ifstream') && out.includes('Total rows = 3') },
      { id: 'w12-c2', label: 'Throws and catches std::invalid_argument cleanly', hint: 'Keep try { throw std::invalid_argument(...) } catch (...).', verify: (_c, out) => out.includes('Caught: Malformed score: xyz') },
      { id: 'w12-c3', label: 'Reads line-by-line with std::getline', hint: 'Use while (std::getline(in, line)).', verify: (c) => c.includes('getline(') },
    ],
    quizzes: [
      {
        id: 'w12-q1',
        question: 'Which standard exception class best reports that a caller passed `"abc"` where a numeric score `[0, 100]` was expected?',
        options: ['std::invalid_argument', 'std::ifstream', 'std::cout', 'std::nullptr_t'],
        correctIndex: 0,
        explanation: '`std::invalid_argument` (from `<stdexcept>`) signals violated function input preconditions.',
      },
      {
        id: 'w12-q2',
        question: 'What happens to a local `std::ofstream` when an exception exits the function early?',
        options: ['The file handle leaks permanently', 'Stack unwinding invokes the destructor, flushing and closing the file automatically (RAII)', 'The entire disk is formatted', 'The compiler deletes the file'],
        correctIndex: 1,
        explanation: 'RAII guarantees stream destructors close files deterministically on both normal return and exception unwinding.',
      },
      {
        id: 'w12-q3',
        question: 'Why should `if (!in.is_open())` always be checked right after constructing `std::ifstream in("data.txt");`?',
        options: ['Missing files or permission errors silently leave the stream in a failed state if unchecked', 'It speeds up reading by 10x', 'It creates the missing file automatically', 'It converts text to binary'],
        correctIndex: 0,
        explanation: 'Constructing `ifstream` on a missing file does not throw by default—you must check `is_open()` or stream truthiness.',
      },
      {
        id: 'w12-q4',
        question: 'What is the proper distinction between `assert(...)` and `try`/`catch` exceptions?',
        options: ['Use `assert` for internal programmer bugs/unit tests; use exceptions for recoverable external runtime failures like bad files', 'They are interchangeable', 'Never use assertions in testing', 'Exceptions are only for syntax errors'],
        correctIndex: 0,
        explanation: 'Assertions catch internal logic violations during development/testing; exceptions handle untrusted external input/files gracefully.',
      },
    ],
    proofNote: 'Resilient C++ programs assume files can be missing and rows can be malformed—testing error paths as thoroughly as happy paths.',
  },
  13: {
    week: 13,
    summary: "Share an interface across classes and trace which version of a method runs.",
    concepts: [
      {
        heading: "Base and derived classes",
        body: "A base class describes a common interface. A derived class can provide its own implementation of a virtual function. Use override so the compiler checks that the derived method matches.",
        bullets: [
          'Always annotate overridden derived methods with `override`: if you misspell `double Area()` instead of `double area()`, the compiler catches the bug immediately!',
          'A pure virtual function (`virtual double area() const = 0;`) turns `Shape` into an abstract base class that cannot be instantiated directly.',
        ],
      },
      {
        heading: "Virtual functions at runtime",
        body: "When area is virtual, calling it through a Shape reference uses the actual object type at runtime. A Rectangle computes area using its sides, while a Circle uses its radius.",
        bullets: [
          'ALWAYS declare `virtual ~Shape() = default;` on any polymorphic base class—deleting a derived object through a base pointer without a virtual destructor is Undefined Behavior!',
          'Pass polymorphic objects by reference (`const Shape&`) or pointer—passing by value (`Shape s`) causes **object slicing**, stripping off derived members!',
        ],
        callout: 'Watch out for object slicing: `Shape s = rect;` slices off `Rectangle`\'s width/height and vtable!',
      },
      {
        heading: "Composition and inheritance",
        body: "Use inheritance to model a genuine is-a relationship, such as Rectangle and Shape. Use composition when one object contains or uses another object as a part.",
        bullets: [
          'UML Class Diagram arrows: hollow triangle (`──▷`) = inheritance ("is-a"); filled diamond (`◆──`) = composition ("has-a").',
        ],
      },
    ],
    animationTitle: 'Runtime Polymorphism: vtable Dynamic Dispatch on `Shape`',
    animationSubtitle: 'Dispatching `s.area()` across a heterogeneous list of `Rectangle` and `Circle` objects.',
    animationSteps: [
      { label: '1. Base Contract', nodes: ['class Shape', 'virtual double area()', 'virtual ~Shape()'], active: 1, detail: 'Shape establishes the polymorphic interface and virtual destructor.', formula: 'Base Interface' },
      { label: '2. Derived Overrides', nodes: ['Rectangle::area() override', 'Circle::area() override', 'Compiler Verified ✓'], active: 0, detail: 'Derived classes specialize area() with compiler-checked override.', formula: 'w*h  vs  π*r²' },
      { label: '3. Dynamic Dispatch', nodes: ['s = Rectangle(4,5) -> 20', 's = Circle(3) -> 28.27', 'Same Call Site!'], active: 2, detail: 'At runtime, each object\'s vtable routes s.area() to its exact derived method.', formula: '20.00 + 28.27 = 48.27' },
      { label: '4. Open-Closed Win', nodes: ['Add Triangle : Shape', 'Zero Changes to total_area()', 'Extensible Design ✓'], active: 2, detail: 'New shapes work automatically with existing polymorphic callers.', formula: 'Open-Closed Principle ✓' },
    ],
    labPrompt: "Run both Shape examples. Calculate each expected area by hand, then check the result returned through the base interface.",
    starterCode: `#include <iomanip>
#include <iostream>
#include <vector>

class Shape {
public:
    virtual double area() { return 0.0; }
};

class Rectangle : public Shape {
public:
    double w;
    double h;
    Rectangle(double width, double height) { this->w = width; this->h = height; }
    double area() override { return this->w * this->h; }
};

class Circle : public Shape {
public:
    double r;
    Circle(double radius) { this->r = radius; }
    double area() override { return 3.141592653589793 * this->r * this->r; }
};

int main() {
    Rectangle rect(4.0, 5.0);
    Circle circ(3.0);
    double combined = rect.area() + circ.area();
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Rect=" << rect.area() << " Circle=" << circ.area() << " Total=" << combined << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w13-c1', label: 'Derives Rectangle and Circle via : public Shape with override', hint: 'Keep : public Shape and override.', verify: (c) => c.includes(': public Shape') && c.includes('override') },
      { id: 'w13-c2', label: 'Prints Rect=20.00 and Circle=28.27', hint: '4*5=20.00; pi*9=28.27.', verify: (_c, out) => out.includes('Rect=20.00 Circle=28.27') },
      { id: 'w13-c3', label: 'Prints combined Total=48.27', hint: '20.00 + 28.27 = 48.27.', verify: (_c, out) => out.includes('Total=48.27') },
    ],
    quizzes: [
      {
        id: 'w13-q1',
        question: 'Why MUST a polymorphic base class declare a `virtual` destructor?',
        options: ['To prevent constructors from running', 'So deleting a derived object through a base pointer invokes the derived destructor and avoids Undefined Behavior/leaks', 'To disable `override`', 'To convert floats to ints'],
        correctIndex: 1,
        explanation: 'Without a virtual destructor, deleting via a base pointer skips the derived destructor (Undefined Behavior).',
      },
      {
        id: 'w13-q2',
        question: 'What is "object slicing" in C++?',
        options: ['Splitting a string with `substr`', 'Copying a derived object by value into a base-class variable, stripping off derived fields and dynamic behavior', 'Deleting half a vector', 'Dividing an integer by 2'],
        correctIndex: 1,
        explanation: 'Always pass polymorphic types by base reference (`const Shape&`) or pointer to avoid slicing.',
      },
      {
        id: 'w13-q3',
        question: 'Which design relationship is best modelled with COMPOSITION ("has-a") rather than inheritance?',
        options: ['Circle and Shape', 'UniversityCourse and `std::vector<Student>`', 'Rectangle and Shape', 'Triangle and Shape'],
        correctIndex: 1,
        explanation: 'A course HAS-A roster of students; it is not a subtype of `std::vector`.',
      },
      {
        id: 'w13-q4',
        question: 'What benefit does placing the `override` keyword on a derived method provide?',
        options: ['It makes the method run twice as fast', 'The compiler verifies at compile time that it genuinely overrides a base `virtual` method with a matching signature', 'It makes private fields public', 'It disables polymorphism'],
        correctIndex: 1,
        explanation: '`override` turns accidental signature typos into immediate compile-time errors.',
      },
    ],
    proofNote: 'Favor composition over inheritance; when true "is-a" polymorphism applies, always pair `virtual`, `override`, and a `virtual` destructor.',
  },
  14: {
    week: 14,
    summary: "Integrate the course skills into a project, prepare evidence of testing and practise tracing code for the exam.",
    concepts: [
      {
        heading: "Designing your project",
        body: "Write the required behaviour first. Divide your program into input, processing and storage tasks. Choose functions or classes that each have a clear responsibility.",
        bullets: [
          'Capstone Rubric: Design & Modularity (25%) · C++17 Correctness & Resource Safety (35%) · Testing & Robustness (25%) · Documentation & Defense (15%).',
          'Unified Course Grading Split: 12% Weekly Labs · 6% Mid-Course Exam · 12% Capstone Project · 70% Final Examination.',
        ],
      },
      {
        heading: "Reviewing code and crediting sources",
        body: "Review names, input checks, error handling and the tests for each requirement. Record what each test used, what you expected and what actually happened. Credit sources you used.",
        bullets: [
          'Provide normal, boundary, and invalid test evidence demonstrating every menu option and file-reload cycle.',
        ],
      },
      {
        heading: "Tracing code for the final exam",
        body: "For an exam trace, write down the starting values and update them one statement at a time. At each condition, record which path ran. At each call, track the arguments and the returned value.",
        callout: 'Complete the Capstone Project Studio (12%) and Final Mock Exam (70%) in the left sidebar and export your Markdown Transcript from the Dashboard!',
      },
    ],
    animationTitle: 'End-to-End Capstone Architecture & Defense Readiness',
    animationSubtitle: 'Connecting requirements, zero-warning C++17 code, test evidence, and final exam mastery.',
    animationSteps: [
      { label: '1. Design (25%)', nodes: ['Requirements', 'Flowcharts & IPO', 'Class Invariants'], active: 1, detail: 'Specify exact menu workflows, classes, and file schemas cleanly.', formula: 'Design & Modularity: 25%' },
      { label: '2. Build (35%)', nodes: ['std::vector + Classes', 'ifstream / ofstream', '-Wall -Wextra (0 warn)'], active: 2, detail: 'Compile portable C++17 with zero warnings and safe RAII storage.', formula: 'Correctness: 35%' },
      { label: '3. Test (25%)', nodes: ['Normal Cases', 'Exact Boundaries', 'Malformed Inputs ✓'], active: 2, detail: 'Verify assertions, stream recovery, and exception handling.', formula: 'Robustness: 25%' },
      { label: '4. Defend (15%)', nodes: ['Capstone Report (.md)', 'Live Code Trace', '70% Final Exam ✓'], active: 2, detail: 'Present design trade-offs confidently and complete Final Mock Exam.', formula: '12/6/12/70 Ready ✓' },
    ],
    labPrompt: "Choose a project option in the studio. Implement and test one feature at a time, then demonstrate the complete program and explain a design choice.",
    starterCode: `#include <iomanip>
#include <iostream>
#include <string>

std::string standing(double t) {
    if (t >= 70.0) return "Distinction";
    if (t >= 60.0) return "Credit";
    if (t >= 50.0) return "Pass";
    return "Resit";
}

int main() {
    double total = 0.12 * 95.0 + 0.06 * 85.0 + 0.12 * 90.0 + 0.70 * 78.0;
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Weighted Course Score = " << total << "% (" << standing(total) << ")" << std::endl;
    return 0;
}
`,
    labChecks: [
      { id: 'w14-c1', label: 'Applies unified 12/6/12/70 syllabus weights', hint: '0.12, 0.06, 0.12, 0.70.', verify: (c) => c.includes('0.12') && c.includes('0.06') && c.includes('0.70') },
      { id: 'w14-c2', label: 'Prints 81.90% (Distinction)', hint: '11.4 + 5.1 + 10.8 + 54.6 = 81.90.', verify: (_c, out) => out.includes('81.90% (Distinction)') },
      { id: 'w14-c3', label: 'Formats to 2 decimal places via iomanip', hint: 'Keep std::fixed << std::setprecision(2).', verify: (c) => c.includes('setprecision(2)') },
    ],
    quizzes: [
      {
        id: 'w14-q1',
        question: 'Under the unified course grading rubric, what are the four assessment weights?',
        options: ['20% Labs, 10% Mid, 20% Capstone, 50% Final', '12% Labs, 6% Mid-Course Exam, 12% Capstone, 70% Final Exam', '30% Labs, 70% Final', '25% each'],
        correctIndex: 1,
        explanation: 'All courses share the unified 12% Labs, 6% Mid-Course Exam, 12% Capstone, and 70% Final Exam split.',
      },
      {
        id: 'w14-q2',
        question: 'Which `g++` command enforces ISO C++17 and surfaces common latent defects as warnings?',
        options: ['g++ -O0 -w main.cpp', 'g++ -std=c++17 -Wall -Wextra main.cpp -o main', 'g++ -legacy main.cpp', 'g++ -quiet main.cpp'],
        correctIndex: 1,
        explanation: '`-std=c++17 -Wall -Wextra` targets portable C++17 and enables essential compiler diagnostics.',
      },
      {
        id: 'w14-q3',
        question: 'Which four criteria make up the COS 201 Capstone Project rubric?',
        options: ['Design 25%, Correctness 35%, Testing & Robustness 25%, Documentation & Defense 15%', 'Speed 100%', 'Lines of code 50%, Colors 50%', 'Syntax 80%, Comments 20%'],
        correctIndex: 0,
        explanation: 'The capstone rubric balances design (25%), C++17 correctness (35%), testing/robustness (25%), and documentation/defense (15%).',
      },
      {
        id: 'w14-q4',
        question: 'What is the single best way to prove to an examiner that your capstone handles edge cases reliably?',
        options: ['Hope nothing crashes during the demo', 'Present documented normal, boundary, and invalid test cases with expected vs actual outputs and assertions', 'Remove all `try`/`catch` blocks', 'Disable compiler warnings'],
        correctIndex: 1,
        explanation: 'Explicit test evidence across normal, boundary, and invalid inputs proves systematic engineering.',
      },
    ],
    proofNote: 'Great software engineering unites clean modular architecture, zero-warning C++17 builds, thorough test evidence, and clear documentation.',
  },
};
