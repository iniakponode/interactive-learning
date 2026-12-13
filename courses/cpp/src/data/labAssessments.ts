export interface LabTestCase {
  id: string;
  label: string;
  weight: number;
  hidden?: boolean;
  assertionCode: string;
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

export const CPP_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {
  1: {
    week: 1,
    title: 'Graded Lab 01: Portable C++17 Greeting & Banner Formatter',
    prompt: "Complete `build_greeting(student_name, level)`. Use `std::to_string(level)` to turn the level into text. Return exactly `\"Hello, <student_name>! Welcome to COS 201 (Level <level>).\"`.",
    starterCode: `#include <iostream>
#include <string>

std::string build_greeting(std::string student_name, int level) {
    // TODO: return "Hello, <student_name>! Welcome to COS 201 (Level <level>)."
    return "";
}
`,
    referenceSolution: `#include <iostream>
#include <string>

std::string build_greeting(std::string student_name, int level) {
    return "Hello, " + student_name + "! Welcome to COS 201 (Level " + std::to_string(level) + ").";
}
`,
    hints: [
      'Convert the integer `level` to text using `std::to_string(level)`.',
      'Concatenate: `"Hello, " + student_name + "! Welcome to COS 201 (Level " + std::to_string(level) + ")."`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Formats standard 200-level student greeting',
        weight: 40,
        assertionCode:
          'assert(build_greeting("Ada", 200) === "Hello, Ada! Welcome to COS 201 (Level 200).", "Expected exact greeting for Ada, 200");',
      },
      {
        id: 't2',
        label: 'Handles full name with spaces',
        weight: 30,
        assertionCode:
          'assert(build_greeting("Grace Hopper", 200) === "Hello, Grace Hopper! Welcome to COS 201 (Level 200).", "Expected exact greeting for Grace Hopper");',
      },
      {
        id: 't3',
        label: 'Hidden: handles different academic level value',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(build_greeting("Turing", 300) === "Hello, Turing! Welcome to COS 201 (Level 300).", "Expected Level 300 formatting");',
      },
    ],
  },
  2: {
    week: 2,
    title: 'Graded Lab 02: IPO Algorithm Translation (Area & Temperature)',
    prompt: "Complete two functions. In `rectangle_area(width, height)`, return `0.0` when either side is zero or negative. Otherwise multiply the sides. In `celsius_to_fahrenheit(c)`, return `(c * 9.0 / 5.0) + 32.0`.",
    starterCode: `#include <iostream>

double rectangle_area(double width, double height) {
    // TODO: return 0.0 if width <= 0 or height <= 0, otherwise width * height
    return -1.0;
}

double celsius_to_fahrenheit(double c) {
    // TODO: return (c * 9.0 / 5.0) + 32.0
    return 0.0;
}
`,
    referenceSolution: `#include <iostream>

double rectangle_area(double width, double height) {
    if (width <= 0.0 || height <= 0.0) {
        return 0.0;
    }
    return width * height;
}

double celsius_to_fahrenheit(double c) {
    return (c * 9.0 / 5.0) + 32.0;
}
`,
    hints: [
      'Guard invalid non-positive dimensions with `if (width <= 0.0 || height <= 0.0) return 0.0;`.',
      'Use floating-point literals `9.0 / 5.0` (not integer `9 / 5`) so Celsius-to-Fahrenheit does not truncate.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes rectangle area for positive dimensions',
        weight: 35,
        assertionCode: 'assert(Math.abs(rectangle_area(4.5, 2.0) - 9.0) < 1e-6, "4.5 * 2.0 should be 9.0");',
      },
      {
        id: 't2',
        label: 'Converts 0°C and 100°C accurately to Fahrenheit',
        weight: 35,
        assertionCode:
          'assert(Math.abs(celsius_to_fahrenheit(0) - 32) < 1e-6 && Math.abs(celsius_to_fahrenheit(100) - 212) < 1e-6, "0C=32F and 100C=212F");',
      },
      {
        id: 't3',
        label: 'Hidden: rejects non-positive dimensions and handles -40°C',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(rectangle_area(-3, 5) === 0 && rectangle_area(4, 0) === 0 && Math.abs(celsius_to_fahrenheit(-40) - (-40)) < 1e-6, "Boundary checks failed");',
      },
    ],
  },
  3: {
    week: 3,
    title: 'Graded Lab 03: Types, Simple Interest & Floating-Point Cast',
    prompt: "Complete `simple_interest(principal, rate_pct, years)` using `(principal * rate_pct * years) / 100.0`. In `exact_average(sum, count)`, return `0.0` when the count is zero or negative. Otherwise convert `sum` to `double` before dividing.",
    starterCode: `#include <iostream>

double simple_interest(double principal, double rate_pct, int years) {
    // TODO: compute simple interest = (principal * rate_pct * years) / 100.0
    return 0.0;
}

double exact_average(int sum, int count) {
    // TODO: avoid integer division using static_cast<double>(sum) / count (return 0.0 if count <= 0)
    return 0.0;
}
`,
    referenceSolution: `#include <iostream>

double simple_interest(double principal, double rate_pct, int years) {
    if (principal <= 0.0 || rate_pct <= 0.0 || years <= 0) return 0.0;
    return (principal * rate_pct * years) / 100.0;
}

double exact_average(int sum, int count) {
    if (count <= 0) return 0.0;
    return static_cast<double>(sum) / count;
}
`,
    hints: [
      'Multiply `principal * rate_pct * years` and divide by `100.0`.',
      'Check `if (count <= 0) return 0.0;` before dividing `static_cast<double>(sum) / count`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes simple interest accurately',
        weight: 35,
        assertionCode: 'assert(Math.abs(simple_interest(1000, 5, 3) - 150) < 1e-6, "SI(1000,5,3) should be 150");',
      },
      {
        id: 't2',
        label: 'Preserves fractional average using static_cast<double>',
        weight: 35,
        assertionCode: 'assert(Math.abs(exact_average(7, 2) - 3.5) < 1e-6, "7 / 2 should be 3.5");',
      },
      {
        id: 't3',
        label: 'Hidden: handles count <= 0 safely without NaN/Infinity',
        hidden: true,
        weight: 30,
        assertionCode: 'assert(exact_average(50, 0) === 0 && exact_average(50, -2) === 0 && Math.abs(exact_average(250, 3) - 83.333333) < 1e-4, "Guard or precision failed");',
      },
    ],
  },
  4: {
    week: 4,
    title: 'Graded Lab 04: Operators, Precedence & Invoice Calculator',
    prompt: "In `invoice_total(qty, unit_price, tax_pct)`, return `0.0` for a zero or negative quantity or a negative price. Otherwise multiply quantity by price. Give a 10% discount on orders of 10 or more items, then apply tax to the discounted total.",
    starterCode: `#include <iostream>

double invoice_total(int qty, double unit_price, double tax_pct) {
    // TODO: reject invalid inputs, apply 10% discount when qty >= 10, then add tax_pct%
    return 0.0;
}
`,
    referenceSolution: `#include <iostream>

double invoice_total(int qty, double unit_price, double tax_pct) {
    if (qty <= 0 || unit_price < 0.0 || tax_pct < 0.0) return 0.0;
    double subtotal = qty * unit_price;
    if (qty >= 10) {
        subtotal *= 0.90;
    }
    return subtotal * (1.0 + tax_pct / 100.0);
}
`,
    hints: [
      'Compute `subtotal = qty * unit_price`. If `qty >= 10`, multiply `subtotal` by `0.90` (10% off).',
      'Apply tax after the discount: `subtotal * (1.0 + tax_pct / 100.0)`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Calculates invoice without bulk discount (qty < 10)',
        weight: 35,
        assertionCode: 'assert(Math.abs(invoice_total(4, 25.0, 10.0) - 110.0) < 1e-6, "4*25 + 10% tax = 110");',
      },
      {
        id: 't2',
        label: 'Applies 10% bulk discount when qty >= 10 before tax',
        weight: 35,
        assertionCode: 'assert(Math.abs(invoice_total(10, 20.0, 5.0) - 189.0) < 1e-6, "200 * 0.9 * 1.05 = 189");',
      },
      {
        id: 't3',
        label: 'Hidden: rejects invalid negative quantity or unit price',
        hidden: true,
        weight: 30,
        assertionCode: 'assert(invoice_total(0, 50, 7.5) === 0 && invoice_total(-2, 10, 5) === 0 && invoice_total(5, -1, 5) === 0, "Invalid inputs must return 0");',
      },
    ],
  },
  5: {
    week: 5,
    title: 'Graded Lab 05: Selection, Boundary Grading & Safe Calculator',
    prompt: "Complete `classify_grade(score)`. Return `'X'` outside 0–100. For valid scores, check these bands in order: `'A'` from 70, `'B'` from 60, `'C'` from 50, `'D'` from 45, and `'F'` below 45. In `safe_calc(a, op, b)`, support `+`, `-`, `*` and `/`. Return `0.0` when dividing by zero.",
    starterCode: `#include <iostream>

char classify_grade(int score) {
    // TODO: return 'X' for out-of-range, else A/B/C/D/F at boundaries 70/60/50/45
    return 'X';
}

double safe_calc(double a, char op, double b) {
    // TODO: use switch(op) for '+', '-', '*', '/' (return 0.0 when dividing by 0)
    return 0.0;
}
`,
    referenceSolution: `#include <iostream>

char classify_grade(int score) {
    if (score < 0 || score > 100) return 'X';
    if (score >= 70) return 'A';
    if (score >= 60) return 'B';
    if (score >= 50) return 'C';
    if (score >= 45) return 'D';
    return 'F';
}

double safe_calc(double a, char op, double b) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return (b == 0.0) ? 0.0 : (a / b);
        default: return 0.0;
    }
}
`,
    hints: [
      'Check out-of-range (`score < 0 || score > 100`) FIRST, then test descending thresholds: `>= 70`, `>= 60`, `>= 50`, `>= 45`, else `\'F\'`.',
      'In `switch (op)`, check `b == 0.0` inside `case \'/\':` to prevent division by zero.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Classifies exact boundary marks (70, 60, 50, 45, 44)',
        weight: 40,
        assertionCode:
          'assert(classify_grade(70)==="A" && classify_grade(60)==="B" && classify_grade(50)==="C" && classify_grade(45)==="D" && classify_grade(44)==="F", "Grade boundaries failed");',
      },
      {
        id: 't2',
        label: 'Executes switch calculator for +, -, *, /',
        weight: 30,
        assertionCode:
          'assert(safe_calc(8,"+",2)===10 && safe_calc(8,"-",3)===5 && safe_calc(4,"*",3)===12 && Math.abs(safe_calc(9,"/",2)-4.5)<1e-6, "Calculator ops failed");',
      },
      {
        id: 't3',
        label: 'Hidden: handles invalid scores and division by zero',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(classify_grade(-1)==="X" && classify_grade(101)==="X" && safe_calc(10,"/",0)===0, "Invalid boundary or div-by-zero failed");',
      },
    ],
  },
  6: {
    week: 6,
    title: 'Graded Lab 06: Loops — Safe Factorial & Primality Tester',
    prompt: "In `safe_factorial(n)`, return `-1` outside 0–20. Otherwise use a loop to multiply the integers from 1 to `n`, starting with a product of 1. In `is_prime(n)`, return `true` only for integers of at least 2 with no divisor from 2 through the square root of `n`.",
    starterCode: `#include <iostream>

long long safe_factorial(int n) {
    // TODO: return -1 if n < 0 or n > 20, else compute n! using a loop
    return -1;
}

bool is_prime(int n) {
    // TODO: return true if n is prime, false otherwise
    return false;
}
`,
    referenceSolution: `#include <iostream>

long long safe_factorial(int n) {
    if (n < 0 || n > 20) return -1;
    long long result = 1;
    for (int i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}
`,
    hints: [
      'For `safe_factorial(0)`, the loop `for (int i = 2; i <= n; i++)` does not run and returns `1`. Guard `n < 0 || n > 20` first.',
      'For `is_prime(n)`, return `false` for `n < 2`, then loop `d * d <= n` checking `n % d == 0`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes 0!, 5!, and rejects out-of-bound inputs',
        weight: 40,
        assertionCode:
          'assert(safe_factorial(0)===1 && safe_factorial(5)===120 && safe_factorial(-3)===-1 && safe_factorial(21)===-1, "Factorial check failed");',
      },
      {
        id: 't2',
        label: 'Identifies primes (2, 13, 29) and composites (1, 9, 15)',
        weight: 30,
        assertionCode:
          'assert(is_prime(2)===true && is_prime(13)===true && is_prime(29)===true && is_prime(1)===false && is_prime(9)===false && is_prime(15)===false, "Prime check failed");',
      },
      {
        id: 't3',
        label: 'Hidden: handles 10! and larger prime/square-composite boundary',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(safe_factorial(10)===3628800 && is_prime(97)===true && is_prime(49)===false && is_prime(0)===false, "Hidden loop bounds failed");',
      },
    ],
  },
  7: {
    week: 7,
    title: 'Graded Lab 07: Modular Functions, Euclidean GCD & Recursion',
    prompt: "Complete `gcd_recursive(a, b)` using Euclid’s algorithm. Use `std::abs` to handle negative values. In `fib_recursive(n)`, return `0` for `n <= 0` and `1` for `n == 1`. Otherwise add the results of the two previous calls.",
    starterCode: `#include <cmath>
#include <iostream>

int gcd_recursive(int a, int b) {
    // TODO: base case b == 0 returns abs(a), else recurse with (b, a % b)
    return 0;
}

long long fib_recursive(int n) {
    // TODO: base cases n <= 0 -> 0, n == 1 -> 1; recursive step
    return 0;
}
`,
    referenceSolution: `#include <cmath>
#include <iostream>

int gcd_recursive(int a, int b) {
    a = std::abs(a);
    b = std::abs(b);
    if (b == 0) return a;
    return gcd_recursive(b, a % b);
}

long long fib_recursive(int n) {
    if (n <= 0) return 0;
    if (n == 1) return 1;
    return fib_recursive(n - 1) + fib_recursive(n - 2);
}
`,
    hints: [
      'Normalize `a = std::abs(a); b = std::abs(b);`, then `if (b == 0) return a; return gcd_recursive(b, a % b);`.',
      'Always define base cases (`n <= 0` and `n == 1`) before calling `fib_recursive(n - 1) + fib_recursive(n - 2)`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes GCD for coprime and non-coprime integers',
        weight: 40,
        assertionCode:
          'assert(gcd_recursive(48, 18) === 6 && gcd_recursive(17, 13) === 1, "GCD values failed");',
      },
      {
        id: 't2',
        label: 'Computes Fibonacci sequence via recursion',
        weight: 30,
        assertionCode:
          'assert(fib_recursive(0) === 0 && fib_recursive(1) === 1 && fib_recursive(7) === 13, "Fibonacci values failed");',
      },
      {
        id: 't3',
        label: 'Hidden: handles negative GCD inputs and fib(10)',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(gcd_recursive(-54, 24) === 6 && gcd_recursive(0, 9) === 9 && fib_recursive(10) === 55, "Hidden recursion edge case failed");',
      },
    ],
  },
  8: {
    week: 8,
    title: 'Graded Lab 08: Vectors, Linear Search & Insertion Sort',
    prompt: "In `linear_search(data, target)`, return the first index containing `target`, or `-1` if it is missing. In `insertion_sort(data)`, use insertion sort to return the elements in ascending order.",
    starterCode: `#include <iostream>
#include <vector>

int linear_search(std::vector<int> data, int target) {
    // TODO: scan data and return first index where data[i] == target, else -1
    return -2;
}

std::vector<int> insertion_sort(std::vector<int> data) {
    // TODO: sort data in ascending order using insertion sort and return it
    return data;
}
`,
    referenceSolution: `#include <iostream>
#include <vector>

int linear_search(std::vector<int> data, int target) {
    for (int i = 0; i < data.size(); i++) {
        if (data[i] == target) return i;
    }
    return -1;
}

std::vector<int> insertion_sort(std::vector<int> data) {
    for (int i = 1; i < data.size(); i++) {
        int key = data[i];
        int j = i - 1;
        while (j >= 0 && data[j] > key) {
            data[j + 1] = data[j];
            j--;
        }
        data[j + 1] = key;
    }
    return data;
}
`,
    hints: [
      'For `linear_search`, loop `i` from `0` to `data.size() - 1`; return `i` on match and `-1` after the loop.',
      'For `insertion_sort`, save `key = data[i]` and shift elements `data[j] > key` one position right while `j >= 0`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Finds present elements and returns -1 when absent',
        weight: 35,
        assertionCode:
          'const v = __vec([12, 4, 19, 4, 7]); assert(linear_search(v, 19) === 2 && linear_search(v, 4) === 1 && linear_search(v, 99) === -1, "Linear search failed");',
      },
      {
        id: 't2',
        label: 'Sorts unsorted integer vector in ascending order',
        weight: 35,
        assertionCode:
          'const s = insertion_sort(__vec([9, 3, 7, 1, 5])); assert(JSON.stringify(s) === JSON.stringify([1, 3, 5, 7, 9]), "Insertion sort failed");',
      },
      {
        id: 't3',
        label: 'Hidden: handles duplicates, negatives, and empty vector',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(JSON.stringify(insertion_sort(__vec([5, -2, 5, 0]))) === JSON.stringify([-2, 0, 5, 5]) && linear_search(__vec([]), 1) === -1, "Hidden edge cases failed");',
      },
    ],
  },
  9: {
    week: 9,
    title: 'Graded Lab 09: Strings — Vowel Counter & Palindrome Checker',
    prompt: "In `count_vowels(text)`, count `a`, `e`, `i`, `o` and `u` in either case. In `is_palindrome(text)`, compare the letters and digits from both ends after using one letter case. Ignore spaces and punctuation.",
    starterCode: `#include <cctype>
#include <iostream>
#include <string>

int count_vowels(std::string text) {
    // TODO: count vowels (a,e,i,o,u) case-insensitively
    return -1;
}

bool is_palindrome(std::string text) {
    // TODO: ignore spaces/punctuation & case; return true if palindrome
    return false;
}
`,
    referenceSolution: `#include <cctype>
#include <iostream>
#include <string>

int count_vowels(std::string text) {
    int count = 0;
    for (int i = 0; i < text.length; i++) {
        std::string ch = std::tolower(text[i]);
        if (ch == "a" || ch == "e" || ch == "i" || ch == "o" || ch == "u") {
            count++;
        }
    }
    return count;
}

bool is_palindrome(std::string text) {
    std::string cleaned = "";
    for (int i = 0; i < text.length; i++) {
        if (std::isalpha(text[i]) || std::isdigit(text[i])) {
            cleaned += std::tolower(text[i]);
        }
    }
    int left = 0;
    int right = cleaned.length - 1;
    while (left < right) {
        if (cleaned[left] != cleaned[right]) return false;
        left++;
        right--;
    }
    return true;
}
`,
    hints: [
      'Normalize each character with `std::tolower(text[i])` before comparing against `"a"`, `"e"`, `"i"`, `"o"`, `"u"`.',
      'Build a cleaned lowercase alphanumeric string first, then compare indices `left` and `right` moving inward.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Counts vowels case-insensitively across sentences',
        weight: 35,
        assertionCode:
          'assert(count_vowels("Computer Programming") === 6 && count_vowels("AEIOU") === 5, "Vowel count mismatch");',
      },
      {
        id: 't2',
        label: 'Detects palindromes ignoring case and spaces',
        weight: 35,
        assertionCode:
          'assert(is_palindrome("Never odd or even") === true && is_palindrome("C++ Lab") === false, "Palindrome check failed");',
      },
      {
        id: 't3',
        label: 'Hidden: handles empty strings and punctuation',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(count_vowels("") === 0 && is_palindrome("A man, a plan, a canal: Panama!") === true && is_palindrome("hello") === false, "Hidden string test failed");',
      },
    ],
  },
  10: {
    week: 10,
    title: 'Graded Lab 10: Safe Memory, Null-Guard & Reference-Style Swap',
    prompt: "In `safe_deref(ptr, fallback)`, return `fallback` when `ptr` is `nullptr`. Otherwise read the value through the pointer. In `swap_pair(a, b)`, return a vector containing `b` followed by `a`.",
    starterCode: `#include <iostream>
#include <vector>

int safe_deref(int* ptr, int fallback) {
    // TODO: if ptr == nullptr return fallback; otherwise return ptr's value
    return -999;
}

std::vector<int> swap_pair(int a, int b) {
    // TODO: swap a and b using a temporary variable and return {a, b}
    std::vector<int> out = {a, b};
    return out;
}
`,
    referenceSolution: `#include <iostream>
#include <vector>

int safe_deref(int* ptr, int fallback) {
    if (ptr == nullptr) {
        return fallback;
    }
    return ptr;
}

std::vector<int> swap_pair(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
    std::vector<int> out = {a, b};
    return out;
}
`,
    hints: [
      'Always test `if (ptr == nullptr) return fallback;` before using a pointer.',
      'Use `int temp = a; a = b; b = temp;` before returning `{a, b}`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Guards nullptr with fallback value',
        weight: 40,
        assertionCode: 'assert(safe_deref(null, -1) === -1 && safe_deref(42, -1) === 42, "Null-guard failed");',
      },
      {
        id: 't2',
        label: 'Swaps two distinct integer values accurately',
        weight: 30,
        assertionCode: 'assert(JSON.stringify(swap_pair(10, 25)) === JSON.stringify([25, 10]), "Swap failed");',
      },
      {
        id: 't3',
        label: 'Hidden: handles zero value (not confused with nullptr) and negatives',
        hidden: true,
        weight: 30,
        assertionCode: 'assert(safe_deref(0, 99) === 0 && JSON.stringify(swap_pair(-5, 0)) === JSON.stringify([0, -5]), "Zero vs null check failed");',
      },
    ],
  },
  11: {
    week: 11,
    title: 'Graded Lab 11: Encapsulated Student Class with Invariants',
    prompt: "Complete the `Student` class and its constructor `Student(name, score)`. Keep scores from 0 to 100 by replacing out-of-range values with the closest endpoint. Apply this rule when creating the object and in `set_score(s)`. Complete `get_name()`, `get_score()` and `passed()`. A student passes at 50 or above.",
    starterCode: `#include <iostream>
#include <string>

class Student {
public:
    std::string name;
    int score;

    Student(std::string n, int s) {
        // TODO: initialize this->name and clamp this->score into [0, 100]
        this->name = "";
        this->score = -1;
    }

    std::string get_name() { return this->name; }
    int get_score() { return this->score; }

    void set_score(int s) {
        // TODO: clamp s to [0, 100]
    }

    bool passed() {
        // TODO: return true iff this->score >= 50
        return false;
    }
};
`,
    referenceSolution: `#include <iostream>
#include <string>

class Student {
public:
    std::string name;
    int score;

    Student(std::string n, int s) {
        this->name = n;
        this->set_score(s);
    }

    std::string get_name() { return this->name; }
    int get_score() { return this->score; }

    void set_score(int s) {
        if (s < 0) this->score = 0;
        else if (s > 100) this->score = 100;
        else this->score = s;
    }

    bool passed() {
        return this->score >= 50;
    }
};
`,
    hints: [
      'Delegate clamping from the constructor to `this->set_score(s)` so the `[0, 100]` invariant lives in one place.',
      'In `set_score(int s)`: if `s < 0` set `0`, else if `s > 100` set `100`, else `s`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Constructs Student and enforces [0, 100] invariant',
        weight: 40,
        assertionCode:
          'const a = new Student("Ada", 88); const b = new Student("Bob", 140); assert(a.get_name()==="Ada" && a.get_score()===88 && b.get_score()===100, "Constructor invariant failed");',
      },
      {
        id: 't2',
        label: 'Enforces invariant in set_score and evaluates passed()',
        weight: 30,
        assertionCode:
          'const s = new Student("Chidi", 49); assert(s.passed()===false, "49 should not pass"); s.set_score(50); assert(s.passed()===true, "50 should pass");',
      },
      {
        id: 't3',
        label: 'Hidden: clamps negative scores to 0',
        hidden: true,
        weight: 30,
        assertionCode:
          'const s = new Student("Zara", -25); assert(s.get_score()===0 && s.passed()===false, "Negative clamp failed");',
      },
    ],
  },
  12: {
    week: 12,
    title: 'Graded Lab 12: File Persistence & Exception Handling',
    prompt: "In `parse_valid_score(raw)`, read an integer between 0 and 100. For any other input, throw `std::invalid_argument(\"Invalid score\")`. In `save_and_count_lines(rows)`, write the rows to `roster.txt` using `std::ofstream`, then use `std::ifstream` to count the lines.",
    starterCode: `#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

int parse_valid_score(std::string raw) {
    // TODO: parse integer; if invalid or outside [0, 100], throw std::invalid_argument("Invalid score")
    return -1;
}

int save_and_count_lines(std::vector<std::string> rows) {
    // TODO: write rows to "roster.txt" using ofstream, close, then read back and count lines with ifstream
    return 0;
}
`,
    referenceSolution: `#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

int parse_valid_score(std::string raw) {
    if (raw.length == 0) throw std::invalid_argument("Invalid score");
    for (int i = 0; i < raw.length; i++) {
        if (!std::isdigit(raw[i])) throw std::invalid_argument("Invalid score");
    }
    int val = Number(raw);
    if (val < 0 || val > 100) throw std::invalid_argument("Invalid score");
    return val;
}

int save_and_count_lines(std::vector<std::string> rows) {
    std::ofstream out("roster.txt");
    for (const auto& r : rows) {
        out << r << "\\n";
    }
    out.close();

    std::ifstream in("roster.txt");
    int count = 0;
    std::string line = "";
    while (std::getline(in, line)) {
        count++;
    }
    in.close();
    return count;
}
`,
    hints: [
      'Verify every character in `raw` is a digit (`std::isdigit(raw[i])`), convert to number, and throw `std::invalid_argument("Invalid score")` if `< 0 || > 100`.',
      'Write each row followed by `"\\n"` to `std::ofstream out("roster.txt");`, close it, then count lines using `while (std::getline(in, line))`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Parses valid scores and throws invalid_argument on malformed input',
        weight: 40,
        assertionCode:
          'assert(parse_valid_score("85")===85 && parse_valid_score("0")===0, "Valid parse failed"); let threw=false; try { parse_valid_score("abc"); } catch(e) { threw=true; } assert(threw, "Malformed string must throw");',
      },
      {
        id: 't2',
        label: 'Persists rows via ofstream and reloads exact count via ifstream',
        weight: 30,
        assertionCode:
          'assert(save_and_count_lines(__vec(["Ada,92", "Alan,88", "Grace,95"])) === 3, "Expected 3 persisted lines");',
      },
      {
        id: 't3',
        label: 'Hidden: rejects out-of-range 105 and handles empty file',
        hidden: true,
        weight: 30,
        assertionCode:
          'let threw=false; try { parse_valid_score("105"); } catch(e) { threw=true; } assert(threw && save_and_count_lines(__vec([]))===0, "Hidden validation failed");',
      },
    ],
  },
  13: {
    week: 13,
    title: 'Graded Lab 13: Polymorphic Shape Hierarchy (Rectangle & Circle)',
    prompt: "Give `Shape` a virtual `area()` method. In `Rectangle`, return `width * height`. In `Circle`, return `3.141592653589793 * radius * radius`. Use the supplied `total_area` signature in this browser exercise. In standard C++, use base references or pointers to preserve derived types, since storing derived objects by value in `std::vector<Shape>` slices them.",
    starterCode: `#include <iostream>
#include <vector>

class Shape {
public:
    virtual double area() { return 0.0; }
};

class Rectangle : public Shape {
public:
    double w;
    double h;
    Rectangle(double width, double height) {
        // TODO: store this->w and this->h
        this->w = 0.0;
        this->h = 0.0;
    }
    double area() override {
        // TODO: return this->w * this->h
        return 0.0;
    }
};

class Circle : public Shape {
public:
    double r;
    Circle(double radius) {
        // TODO: store this->r
        this->r = 0.0;
    }
    double area() override {
        // TODO: return 3.141592653589793 * this->r * this->r
        return 0.0;
    }
};

double total_area(std::vector<Shape> shapes) {
    // TODO: sum s.area() across all shapes polymorphically
    return 0.0;
}
`,
    referenceSolution: `#include <iostream>
#include <vector>

class Shape {
public:
    virtual double area() { return 0.0; }
};

class Rectangle : public Shape {
public:
    double w;
    double h;
    Rectangle(double width, double height) {
        this->w = width;
        this->h = height;
    }
    double area() override {
        return this->w * this->h;
    }
};

class Circle : public Shape {
public:
    double r;
    Circle(double radius) {
        this->r = radius;
    }
    double area() override {
        return 3.141592653589793 * this->r * this->r;
    }
};

double total_area(std::vector<Shape> shapes) {
    double sum = 0.0;
    for (const auto& s : shapes) {
        sum += s.area();
    }
    return sum;
}
`,
    hints: [
      'Initialize `this->w = width; this->h = height;` in `Rectangle` and `this->r = radius;` in `Circle`.',
      'In `total_area`, iterate with `for (const auto& s : shapes) sum += s.area();` so each derived class dispatches its own `area()`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Rectangle overrides area() accurately',
        weight: 35,
        assertionCode: 'const r = new Rectangle(4, 5); assert(Math.abs(r.area() - 20) < 1e-6, "Rectangle(4,5) area = 20");',
      },
      {
        id: 't2',
        label: 'Circle overrides area() accurately',
        weight: 35,
        assertionCode:
          'const c = new Circle(3); assert(Math.abs(c.area() - Math.PI * 9) < 1e-5, "Circle(3) area = 9*pi");',
      },
      {
        id: 't3',
        label: 'Hidden: polymorphic total_area sums mixed derived shapes',
        hidden: true,
        weight: 30,
        assertionCode:
          'const sum = total_area(__vec([new Rectangle(3, 4), new Circle(2)])); assert(Math.abs(sum - (12 + Math.PI * 4)) < 1e-4, "Polymorphic sum failed");',
      },
    ],
  },
  14: {
    week: 14,
    title: 'Graded Lab 14: Integrated Capstone — Course Gradebook Calculator',
    prompt: "In `weighted_course_score`, limit each input to 0–100. Apply weights of 12% for labs, 6% for the mid-course exam, 12% for the project and 70% for the final exam. In `award_standing(total)`, return `\"Distinction\"` from 70, `\"Credit\"` from 60, `\"Pass\"` from 50, and `\"Resit\"` below 50.",
    starterCode: `#include <iostream>
#include <string>

double weighted_course_score(double lab_pct, double mid_pct, double capstone_pct, double final_pct) {
    // TODO: clamp each score to [0,100] and compute 0.12*lab + 0.06*mid + 0.12*capstone + 0.70*final
    return 0.0;
}

std::string award_standing(double total) {
    // TODO: return "Distinction" (>=70), "Credit" (>=60), "Pass" (>=50), or "Resit" (<50)
    return "";
}
`,
    referenceSolution: `#include <iostream>
#include <string>

double clamp_pct(double v) {
    if (v < 0.0) return 0.0;
    if (v > 100.0) return 100.0;
    return v;
}

double weighted_course_score(double lab_pct, double mid_pct, double capstone_pct, double final_pct) {
    return 0.12 * clamp_pct(lab_pct) +
           0.06 * clamp_pct(mid_pct) +
           0.12 * clamp_pct(capstone_pct) +
           0.70 * clamp_pct(final_pct);
}

std::string award_standing(double total) {
    if (total >= 70.0) return "Distinction";
    if (total >= 60.0) return "Credit";
    if (total >= 50.0) return "Pass";
    return "Resit";
}
`,
    hints: [
      'Write a helper `clamp_pct(double v)` that returns `0.0` if `< 0` and `100.0` if `> 100`.',
      'Apply the exact weights: `0.12 * lab + 0.06 * mid + 0.12 * capstone + 0.70 * final`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Applies 12% / 6% / 12% / 70% syllabus weights accurately',
        weight: 40,
        assertionCode:
          'assert(Math.abs(weighted_course_score(100, 100, 100, 100) - 100) < 1e-6 && Math.abs(weighted_course_score(100, 50, 100, 70) - 76) < 1e-6, "Weighted score failed");',
      },
      {
        id: 't2',
        label: 'Classifies Distinction, Credit, Pass, and Resit standing',
        weight: 30,
        assertionCode:
          'assert(award_standing(70)==="Distinction" && award_standing(60)==="Credit" && award_standing(50)==="Pass" && award_standing(49.9)==="Resit", "Standing boundaries failed");',
      },
      {
        id: 't3',
        label: 'Hidden: clamps out-of-range component percentages safely',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(Math.abs(weighted_course_score(150, -10, 100, 80) - 80) < 1e-6, "Clamping failed");',
      },
    ],
  },
};
