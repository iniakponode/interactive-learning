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
    quizzes: [{"id":"w8-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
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
    quizzes: [{"id":"w9-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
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
    quizzes: [{"id":"w10-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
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
    quizzes: [{"id":"w11-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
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
    quizzes: [{"id":"w12-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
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
    quizzes: [{"id":"w13-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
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
    quizzes: [{"id":"w14-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
    proofNote: 'Great software engineering unites clean modular architecture, zero-warning C++17 builds, thorough test evidence, and clear documentation.',
  },
};
