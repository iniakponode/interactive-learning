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

export const DISCRETE_MATH_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {
  1: {
    week: 1,
    title: 'Graded Lab 01: Greeting Formatter & Error Taxonomy Classifier',
    prompt: "In `format_greeting(name)`, remove extra spaces and put the name in title case. Return exactly `\"Hello, <Name>! Welcome to COS 202.\"` and use `Guest` for an empty name. In `classify_error(symptom)`, compare in lowercase. Return `\"syntax\"` for text containing `\"missing colon\"` or `\"indentation\"`, `\"runtime\"` for `\"division by zero\"` or `\"nameerror\"`, and `\"logic\"` otherwise.",
    starterCode: `def format_greeting(name: str) -> str:
    # TODO: trim/collapse spaces, title-case, fallback to "Guest" if empty
    return ""

def classify_error(symptom: str) -> str:
    # TODO: return "syntax", "runtime", or "logic" based on symptom description
    return ""
`,
    referenceSolution: `def format_greeting(name: str) -> str:
    cleaned = " ".join(name.split()).title()
    if not cleaned:
        cleaned = "Guest"
    return f"Hello, {cleaned}! Welcome to COS 202."

def classify_error(symptom: str) -> str:
    s = symptom.lower()
    if "missing colon" in s or "indentation" in s:
        return "syntax"
    if "division by zero" in s or "nameerror" in s:
        return "runtime"
    return "logic"
`,
    hints: [
      'Use `" ".join(name.split()).title()` to normalize irregular spaces and capitalization in one line.',
      'Lowercase `symptom` once (`s = symptom.lower()`) before checking substring keywords for `"syntax"` and `"runtime"`.',
    ],
    testCases: [
      {
        id: 'w1-t1',
        label: 'Formats standard name cleanly',
        weight: 25,
        assertionCode: `assert format_greeting("  ada   lovelace ") == "Hello, Ada Lovelace! Welcome to COS 202."`,
      },
      {
        id: 'w1-t2',
        label: 'Classifies syntax and runtime error descriptions',
        weight: 25,
        assertionCode: `assert classify_error("Missing colon after if") == "syntax" and classify_error("Division by zero at line 9") == "runtime"`,
      },
      {
        id: 'w1-t3',
        label: 'Handles blank/whitespace-only name fallback',
        weight: 25,
        hidden: true,
        assertionCode: `assert format_greeting("   ") == "Hello, Guest! Welcome to COS 202."`,
      },
      {
        id: 'w1-t4',
        label: 'Classifies indentation error and logic error accurately',
        weight: 25,
        hidden: true,
        assertionCode: `assert classify_error("Bad INDENTATION block") == "syntax" and classify_error("Wrong triangle area formula") == "logic"`,
      },
    ],
  },

  2: {
    week: 2,
    title: 'Graded Lab 02: IPO Algorithms — Rectangle, Temperature & Trace Summary',
    prompt: "In `rectangle_metrics(length, width)`, return the area and perimeter as a tuple, rounded to two decimals. Raise `ValueError` if either dimension is negative. In `c_to_f(celsius)`, use `celsius * 9 / 5 + 32` and round to two decimals. In `trace_average(marks)`, return a dictionary with `count`, `total` and `average`. Round the total and average to two decimals and use `0.0` for the average of an empty list.",
    starterCode: `def rectangle_metrics(length: float, width: float) -> tuple[float, float]:
    # TODO: raise ValueError if negative; return (round(area, 2), round(perimeter, 2))
    return (0.0, 0.0)

def c_to_f(celsius: float) -> float:
    # TODO: convert Celsius to Fahrenheit rounded to 2 decimals
    return 0.0

def trace_average(marks: list[float]) -> dict:
    # TODO: return {"count": int, "total": float, "average": float} safely for empty list
    return {"count": 0, "total": 0.0, "average": 0.0}
`,
    referenceSolution: `def rectangle_metrics(length: float, width: float) -> tuple[float, float]:
    if length < 0 or width < 0:
        raise ValueError("Dimensions must be non-negative")
    return (round(length * width, 2), round(2 * (length + width), 2))

def c_to_f(celsius: float) -> float:
    return round((celsius * 9 / 5) + 32, 2)

def trace_average(marks: list[float]) -> dict:
    total = sum(marks)
    count = len(marks)
    avg = total / count if count > 0 else 0.0
    return {"count": count, "total": round(total, 2), "average": round(avg, 2)}
`,
    hints: [
      'Guard negative inputs with `if length < 0 or width < 0: raise ValueError(...)` before computing `length * width` and `2 * (length + width)`.',
      'In `trace_average`, guard `count == 0` so an empty list returns `0.0` instead of raising `ZeroDivisionError`.',
    ],
    testCases: [
      {
        id: 'w2-t1',
        label: 'Computes rectangle area and perimeter accurately',
        weight: 25,
        assertionCode: `assert rectangle_metrics(8, 5) == (40.0, 26.0)`,
      },
      {
        id: 'w2-t2',
        label: 'Converts freezing and boiling temperatures accurately',
        weight: 25,
        assertionCode: `assert c_to_f(0) == 32.0 and c_to_f(100) == 212.0 and c_to_f(-40) == -40.0`,
      },
      {
        id: 'w2-t3',
        label: 'Computes trace_average for normal and empty mark lists',
        weight: 25,
        hidden: true,
        assertionCode: `assert trace_average([72, 84, 90]) == {"count": 3, "total": 246.0, "average": 82.0} and trace_average([]) == {"count": 0, "total": 0.0, "average": 0.0}`,
      },
      {
        id: 'w2-t4',
        label: 'Raises ValueError on negative rectangle dimension',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    rectangle_metrics(-3, 4)
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  3: {
    week: 3,
    title: 'Graded Lab 03: Exact Simple Interest, Distance & Division Identity',
    prompt: "In `simple_interest(principal, rate_pct, years)`, convert the inputs through `str` to `Decimal`, calculate the interest and return it rounded to `Decimal(\"0.01\")`. In `euclidean_distance(p1, p2)`, find the straight-line distance between two `(x, y)` points and round to four decimals. In `div_breakdown(a, b)`, return `(a / b, a // b, a % b)`.",
    starterCode: `from decimal import Decimal, ROUND_HALF_UP
import math

def simple_interest(principal, rate_pct, years) -> Decimal:
    # TODO: compute (P * R * T) / 100 using Decimal(str(...)) and quantize to 0.01
    return Decimal("0.00")

def euclidean_distance(p1: tuple[float, float], p2: tuple[float, float]) -> float:
    # TODO: return Euclidean distance rounded to 4 decimals
    return 0.0

def div_breakdown(a: int, b: int) -> tuple[float, int, int]:
    # TODO: return (true_div, floor_div, modulo)
    return (0.0, 0, 0)
`,
    referenceSolution: `from decimal import Decimal, ROUND_HALF_UP
import math

def simple_interest(principal, rate_pct, years) -> Decimal:
    p = Decimal(str(principal))
    r = Decimal(str(rate_pct))
    t = Decimal(str(years))
    si = (p * r * t) / Decimal("100")
    return si.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

def euclidean_distance(p1: tuple[float, float], p2: tuple[float, float]) -> float:
    return round(math.hypot(p2[0] - p1[0], p2[1] - p1[1]), 4)

def div_breakdown(a: int, b: int) -> tuple[float, int, int]:
    return (a / b, a // b, a % b)
`,
    hints: [
      'Convert inputs via `Decimal(str(principal))` before multiplying, divide by `Decimal("100")`, and call `.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)`.',
      'Use `math.hypot(p2[0] - p1[0], p2[1] - p1[1])` for numerically stable 2D Euclidean distance.',
    ],
    testCases: [
      {
        id: 'w3-t1',
        label: 'Computes exact Decimal simple interest',
        weight: 25,
        assertionCode: `assert simple_interest(15000, 6.5, 3) == Decimal("2925.00")`,
      },
      {
        id: 'w3-t2',
        label: 'Computes 3-4-5 Euclidean distance',
        weight: 25,
        assertionCode: `assert euclidean_distance((1, 2), (4, 6)) == 5.0`,
      },
      {
        id: 'w3-t3',
        label: 'Verifies negative floor division and modulo identity',
        weight: 25,
        hidden: true,
        assertionCode: `assert div_breakdown(-7, 2) == (-3.5, -4, 1) and div_breakdown(7, 2) == (3.5, 3, 1)`,
      },
      {
        id: 'w3-t4',
        label: 'Preserves Decimal exactness on repeating binary fractions',
        weight: 25,
        hidden: true,
        assertionCode: `assert simple_interest("100.10", "10", "1") == Decimal("10.01") and euclidean_distance((0, 0), (1, 1)) == 1.4142`,
      },
    ],
  },

  4: {
    week: 4,
    title: 'Graded Lab 04: Defensive Numeric Parser & Invoice Calculator',
    prompt: "In `parse_positive_float(raw)`, return a positive `float` if conversion succeeds. Return `None` for invalid text, zero or negative values. In `compute_invoice(items, tax_rate=0.075)`, read each item as `(name, qty, unit_price)`. Skip non-positive quantities or negative prices. Return `subtotal`, `tax` and `total` in a dictionary, each rounded to two decimals.",
    starterCode: `def parse_positive_float(raw: str) -> float | None:
    # TODO: safely parse float via try/except ValueError; return None if <= 0 or invalid
    return None

def compute_invoice(items: list[tuple[str, int, float]], tax_rate: float = 0.075) -> dict[str, float]:
    # TODO: sum valid line items (qty > 0 and unit_price >= 0), compute tax and total rounded to 2 decimals
    return {"subtotal": 0.0, "tax": 0.0, "total": 0.0}
`,
    referenceSolution: `def parse_positive_float(raw: str) -> float | None:
    try:
        val = float(str(raw).strip())
    except ValueError:
        return None
    return val if val > 0 else None

def compute_invoice(items: list[tuple[str, int, float]], tax_rate: float = 0.075) -> dict[str, float]:
    subtotal = sum(qty * price for _, qty, price in items if qty > 0 and price >= 0)
    tax = subtotal * tax_rate
    total = subtotal + tax
    return {"subtotal": round(subtotal, 2), "tax": round(tax, 2), "total": round(total, 2)}
`,
    hints: [
      'Wrap `float(str(raw).strip())` in `try / except ValueError:` and check `val > 0`.',
      'Compute `tax = subtotal * tax_rate` and `total = subtotal + tax`, then round each field to 2 decimals.',
    ],
    testCases: [
      {
        id: 'w4-t1',
        label: 'Parses valid positive numbers and rejects non-numeric text',
        weight: 25,
        assertionCode: `assert parse_positive_float(" 42.5 ") == 42.5 and parse_positive_float("abc") is None`,
      },
      {
        id: 'w4-t2',
        label: 'Computes invoice subtotal, tax, and total accurately',
        weight: 25,
        assertionCode: `assert compute_invoice([("SSD", 2, 74.5), ("Hub", 3, 19.99)]) == {"subtotal": 208.97, "tax": 15.67, "total": 224.64}`,
      },
      {
        id: 'w4-t3',
        label: 'Rejects zero and negative values in parse_positive_float',
        weight: 25,
        hidden: true,
        assertionCode: `assert parse_positive_float("0") is None and parse_positive_float("-5.5") is None`,
      },
      {
        id: 'w4-t4',
        label: 'Skips invalid negative quantities/prices in compute_invoice',
        weight: 25,
        hidden: true,
        assertionCode: `assert compute_invoice([("Good", 2, 50.0), ("BadQty", -1, 20.0), ("BadPrice", 3, -5.0)], 0.1) == {"subtotal": 100.0, "tax": 10.0, "total": 110.0}`,
      },
    ],
  },

  5: {
    week: 5,
    title: 'Graded Lab 05: Boundary-Safe Grade Classifier & Safe Calculator',
    prompt: "In `classify_grade(score)`, return `\"INVALID\"` outside 0–100. For valid marks, check the bands in this order: `\"A\"` from 70, `\"B\"` from 60, `\"C\"` from 50, `\"D\"` from 45 and `\"F\"` below 45. In `safe_calc(a, op, b)`, support `+`, `-`, `*` and `/`. Round a number result to four decimals. Return `\"ERR_DIV0\"` when dividing by zero and `\"ERR_OP\"` for an unknown operator.",
    starterCode: `def classify_grade(score: float) -> str:
    # TODO: guard 0..100, then return A/B/C/D/F in descending threshold order
    return ""

def safe_calc(a: float, op: str, b: float) -> float | str:
    # TODO: handle +, -, *, / (with ERR_DIV0 guard) and unknown ops (ERR_OP)
    return "ERR_OP"
`,
    referenceSolution: `def classify_grade(score: float) -> str:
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

def safe_calc(a: float, op: str, b: float) -> float | str:
    match op:
        case "+":
            return round(a + b, 4)
        case "-":
            return round(a - b, 4)
        case "*":
            return round(a * b, 4)
        case "/" if b == 0:
            return "ERR_DIV0"
        case "/":
            return round(a / b, 4)
        case _:
            return "ERR_OP"
`,
    hints: [
      'Place `if not (0 <= score <= 100): return "INVALID"` first, then test `>= 70`, `>= 60`, `>= 50`, `>= 45`, else `"F"`.',
      'Use `match op:` with `case "/" if b == 0: return "ERR_DIV0"` before `case "/": return round(a / b, 4)`.',
    ],
    testCases: [
      {
        id: 'w5-t1',
        label: 'Classifies exact grade boundaries accurately',
        weight: 25,
        assertionCode: `assert [classify_grade(s) for s in [0, 44, 45, 50, 60, 70, 100]] == ["F", "F", "D", "C", "B", "A", "A"]`,
      },
      {
        id: 'w5-t2',
        label: 'Evaluates arithmetic operations cleanly',
        weight: 25,
        assertionCode: `assert safe_calc(10, "+", 5) == 15 and safe_calc(15, "/", 4) == 3.75`,
      },
      {
        id: 'w5-t3',
        label: 'Rejects out-of-range marks (<0 and >100)',
        weight: 25,
        hidden: true,
        assertionCode: `assert classify_grade(-0.1) == "INVALID" and classify_grade(100.1) == "INVALID"`,
      },
      {
        id: 'w5-t4',
        label: 'Guards division by zero and unknown operators',
        weight: 25,
        hidden: true,
        assertionCode: `assert safe_calc(9, "/", 0) == "ERR_DIV0" and safe_calc(9, "^", 2) == "ERR_OP"`,
      },
    ],
  },

  6: {
    week: 6,
    title: 'Graded Lab 06: Factorial, O(√n) Primes & Sentinel Accumulator',
    prompt: "In `factorial_iter(n)`, use a loop to multiply from 1 to `n` and raise `ValueError` for negative input. In `primes_up_to(limit)`, return all primes through `limit` in order, checking each candidate for divisors up to its square root. In `sum_until_sentinel(values, sentinel=-1)`, add values before the first sentinel and stop when you reach it.",
    starterCode: `import math

def factorial_iter(n: int) -> int:
    # TODO: raise ValueError if n < 0; compute n! iteratively
    return 0

def primes_up_to(limit: int) -> list[int]:
    # TODO: return all prime integers <= limit
    return []

def sum_until_sentinel(values: list[int], sentinel: int = -1) -> int:
    # TODO: accumulate values until sentinel is encountered (excluding sentinel)
    return 0
`,
    referenceSolution: `import math

def factorial_iter(n: int) -> int:
    if n < 0:
        raise ValueError("n must be non-negative")
    acc = 1
    for k in range(2, n + 1):
        acc *= k
    return acc

def primes_up_to(limit: int) -> list[int]:
    primes = []
    for x in range(2, limit + 1):
        for d in range(2, math.isqrt(x) + 1):
            if x % d == 0:
                break
        else:
            primes.append(x)
    return primes

def sum_until_sentinel(values: list[int], sentinel: int = -1) -> int:
    total = 0
    for v in values:
        if v == sentinel:
            break
        total += v
    return total
`,
    hints: [
      'Initialize `acc = 1` so `factorial_iter(0)` naturally returns `1` without special-casing.',
      'Use `for d in range(2, math.isqrt(x) + 1):` with a `for ... else:` clause to collect primes cleanly.',
    ],
    testCases: [
      {
        id: 'w6-t1',
        label: 'Computes 0! = 1 and 6! = 720',
        weight: 25,
        assertionCode: `assert factorial_iter(0) == 1 and factorial_iter(6) == 720`,
      },
      {
        id: 'w6-t2',
        label: 'Finds all primes up to 30 accurately',
        weight: 25,
        assertionCode: `assert primes_up_to(30) == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]`,
      },
      {
        id: 'w6-t3',
        label: 'Stops summing at sentinel and handles missing sentinel',
        weight: 25,
        hidden: true,
        assertionCode: `assert sum_until_sentinel([10, 20, -1, 50]) == 30 and sum_until_sentinel([4, 6], 0) == 10`,
      },
      {
        id: 'w6-t4',
        label: 'Raises ValueError on negative factorial and handles limit < 2',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    factorial_iter(-3)
except ValueError:
    raised = True
assert raised and primes_up_to(1) == []
`,
      },
    ],
  },

  7: {
    week: 7,
    title: 'Graded Lab 07: Recursive GCD, Safe Default Arguments & Modularity',
    prompt: "In `gcd_recursive(a, b)`, use recursive calls to find the non-negative greatest common divisor. In `power_fast(base, exp)`, halve the non-negative integer exponent at each recursive step. In `append_tag(tag, tags=None)`, append the tag and return the list. Start a fresh list when `tags` is `None`.",
    starterCode: `def gcd_recursive(a: int, b: int) -> int:
    # TODO: recursive Euclidean GCD handling negative inputs
    return 0

def power_fast(base: int, exp: int) -> int:
    # TODO: recursive exponentiation by squaring for exp >= 0
    return 0

def append_tag(tag: str, tags: list[str] | None = None) -> list[str]:
    # TODO: avoid mutable default trap; return list with tag appended
    return []
`,
    referenceSolution: `def gcd_recursive(a: int, b: int) -> int:
    a, b = abs(a), abs(b)
    if b == 0:
        return a
    return gcd_recursive(b, a % b)

def power_fast(base: int, exp: int) -> int:
    if exp < 0:
        raise ValueError("exp must be >= 0")
    if exp == 0:
        return 1
    half = power_fast(base, exp // 2)
    return half * half if exp % 2 == 0 else base * half * half

def append_tag(tag: str, tags: list[str] | None = None) -> list[str]:
    if tags is None:
        tags = []
    tags.append(tag)
    return tags
`,
    hints: [
      'Normalize `a, b = abs(a), abs(b)` at the start of `gcd_recursive`; base case is `if b == 0: return a`.',
      'For `power_fast`, compute `half = power_fast(base, exp // 2)` once and square it.',
    ],
    testCases: [
      {
        id: 'w7-t1',
        label: 'Computes recursive GCD on positive and negative integers',
        weight: 25,
        assertionCode: `assert gcd_recursive(48, 18) == 6 and gcd_recursive(-54, 24) == 6`,
      },
      {
        id: 'w7-t2',
        label: 'Computes recursive fast exponentiation accurately',
        weight: 25,
        assertionCode: `assert power_fast(2, 10) == 1024 and power_fast(7, 0) == 1`,
      },
      {
        id: 'w7-t3',
        label: 'Prevents mutable-default aliasing across repeated calls',
        weight: 25,
        hidden: true,
        assertionCode: `a = append_tag("py"); b = append_tag("cs"); assert a == ["py"] and b == ["cs"] and a is not b`,
      },
      {
        id: 'w7-t4',
        label: 'Handles gcd(0, 0), gcd(0, 9), and explicit list argument',
        weight: 25,
        hidden: true,
        assertionCode: `assert gcd_recursive(0, 9) == 9 and gcd_recursive(0, 0) == 0 and append_tag("b", ["a"]) == ["a", "b"]`,
      },
    ],
  },

  8: {
    week: 8,
    title: 'Graded Lab 08: Score Analytics, Insertion Sort & Binary Search',
    prompt: "In `score_stats(scores)`, return `min`, `max`, `mean` and `pop_std` in a dictionary, each rounded to two decimals. Raise `ValueError` if the list is empty. In `insertion_sort(values)`, return a new sorted list in ascending order and leave `values` as it was. In `binary_search(sorted_arr, target)`, return the found index or `-1`.",
    starterCode: `import math

def score_stats(scores: list[float]) -> dict[str, float]:
    # TODO: raise ValueError if empty; return min, max, mean, pop_std rounded to 2 decimals
    return {}

def insertion_sort(values: list[float]) -> list[float]:
    # TODO: return a new sorted list using insertion sort (do not mutate values)
    return []

def binary_search(sorted_arr: list[float], target: float) -> int:
    # TODO: O(log n) binary search returning index or -1
    return -1
`,
    referenceSolution: `import math

def score_stats(scores: list[float]) -> dict[str, float]:
    if not scores:
        raise ValueError("scores cannot be empty")
    n = len(scores)
    mean = sum(scores) / n
    var = sum((x - mean) ** 2 for x in scores) / n
    return {
        "min": round(float(min(scores)), 2),
        "max": round(float(max(scores)), 2),
        "mean": round(mean, 2),
        "pop_std": round(math.sqrt(var), 2),
    }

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
`,
    hints: [
      'Copy the input first (`arr = list(values)`) inside `insertion_sort` so the caller’s list is never mutated.',
      'In `binary_search`, loop `while lo <= hi:` and update `lo = mid + 1` or `hi = mid - 1`.',
    ],
    testCases: [
      {
        id: 'w8-t1',
        label: 'Computes score_stats accurately',
        weight: 25,
        assertionCode: `assert score_stats([78, 51, 91, 65, 42, 72, 58]) == {"min": 42.0, "max": 91.0, "mean": 65.29, "pop_std": 15.43}`,
      },
      {
        id: 'w8-t2',
        label: 'Sorts without mutating caller list',
        weight: 25,
        assertionCode: `orig = [5, 2, 9, 1]; res = insertion_sort(orig); assert res == [1, 2, 5, 9] and orig == [5, 2, 9, 1]`,
      },
      {
        id: 'w8-t3',
        label: 'Binary search locates existing and missing targets',
        weight: 25,
        hidden: true,
        assertionCode: `assert binary_search([10, 20, 30, 40, 50], 40) == 3 and binary_search([10, 20, 30], 25) == -1 and binary_search([], 5) == -1`,
      },
      {
        id: 'w8-t4',
        label: 'Raises ValueError on empty score_stats input',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    score_stats([])
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  9: {
    week: 9,
    title: 'Graded Lab 09: Unicode Text Normalizer, Vowel Counter & Palindrome Checker',
    prompt: "In `text_profile(text)`, return counts for `words`, `vowels`, `chars` and `utf8_bytes`. Count English vowels `aeiou` in either case. In `is_palindrome(text)`, keep letters and digits, use `casefold()`, and check whether the resulting text reads the same in both directions.",
    starterCode: `def text_profile(text: str) -> dict[str, int]:
    # TODO: return words, vowels, chars, and utf8_bytes counts
    return {"words": 0, "vowels": 0, "chars": 0, "utf8_bytes": 0}

def is_palindrome(text: str) -> bool:
    # TODO: ignore non-alphanumeric chars and case; return True iff palindrome
    return False
`,
    referenceSolution: `def text_profile(text: str) -> dict[str, int]:
    return {
        "words": len(text.split()),
        "vowels": sum(1 for ch in text.casefold() if ch in "aeiou"),
        "chars": len(text),
        "utf8_bytes": len(text.encode("utf-8")),
    }

def is_palindrome(text: str) -> bool:
    cleaned = "".join(ch.casefold() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]
`,
    hints: [
      'Use `len(text.split())` for word count and `len(text.encode("utf-8"))` for UTF-8 byte length.',
      'Build `cleaned = "".join(ch.casefold() for ch in text if ch.isalnum())` and check `cleaned == cleaned[::-1]`.',
    ],
    testCases: [
      {
        id: 'w9-t1',
        label: 'Counts words, vowels, chars, and UTF-8 bytes on ASCII text',
        weight: 25,
        assertionCode: `assert text_profile("Python 3 rocks") == {"words": 3, "vowels": 2, "chars": 14, "utf8_bytes": 14}`,
      },
      {
        id: 'w9-t2',
        label: 'Detects phrase palindrome ignoring punctuation and case',
        weight: 25,
        assertionCode: `assert is_palindrome("A man, a plan, a canal: Panama") is True and is_palindrome("Python") is False`,
      },
      {
        id: 'w9-t3',
        label: 'Distinguishes Unicode char count from UTF-8 byte length',
        weight: 25,
        hidden: true,
        assertionCode: `assert text_profile("₦500") == {"words": 1, "vowels": 0, "chars": 4, "utf8_bytes": 6}`,
      },
      {
        id: 'w9-t4',
        label: 'Handles empty and whitespace-only strings cleanly',
        weight: 25,
        hidden: true,
        assertionCode: `assert text_profile("   ") == {"words": 0, "vowels": 0, "chars": 3, "utf8_bytes": 3} and is_palindrome("   ") is True`,
      },
    ],
  },

  10: {
    week: 10,
    title: 'Graded Lab 10: Word Frequencies, Set Algebra & Deep-Copy Isolation',
    prompt: "In `word_frequencies(text)`, count lowercase words made of letters or digits. In `enrollment_summary(course_a, course_b)`, return sorted lists under `both`, `only_a` and `either`. In `clone_and_append(matrix, row_idx, val)`, make a deep copy of the matrix and add the value to the selected row in the copy.",
    starterCode: `import copy

def word_frequencies(text: str) -> dict[str, int]:
    # TODO: strip punctuation per token, casefold, count frequencies
    return {}

def enrollment_summary(course_a: list[str], course_b: list[str]) -> dict[str, list[str]]:
    # TODO: use sets to compute sorted lists for both, only_a, and either
    return {"both": [], "only_a": [], "either": []}

def clone_and_append(matrix: list[list[int]], row_idx: int, val: int) -> list[list[int]]:
    # TODO: deep-copy matrix, append val to copy[row_idx], leave original untouched
    return []
`,
    referenceSolution: `import copy

def word_frequencies(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for token in text.casefold().split():
        word = "".join(ch for ch in token if ch.isalnum())
        if word:
            counts[word] = counts.get(word, 0) + 1
    return counts

def enrollment_summary(course_a: list[str], course_b: list[str]) -> dict[str, list[str]]:
    sa, sb = set(course_a), set(course_b)
    return {
        "both": sorted(sa & sb),
        "only_a": sorted(sa - sb),
        "either": sorted(sa | sb),
    }

def clone_and_append(matrix: list[list[int]], row_idx: int, val: int) -> list[list[int]]:
    cloned = copy.deepcopy(matrix)
    cloned[row_idx].append(val)
    return cloned
`,
    hints: [
      'Use `counts[word] = counts.get(word, 0) + 1` after filtering non-alphanumeric characters from each token.',
      'Use `copy.deepcopy(matrix)` instead of `matrix.copy()` so mutating an inner row never leaks back to the caller.',
    ],
    testCases: [
      {
        id: 'w10-t1',
        label: 'Computes normalized word frequencies',
        weight: 25,
        assertionCode: `assert word_frequencies("Hash, hash! Dicts use hash.") == {"hash": 3, "dicts": 1, "use": 1}`,
      },
      {
        id: 'w10-t2',
        label: 'Computes set intersection, difference, and union accurately',
        weight: 25,
        assertionCode: `assert enrollment_summary(["S1", "S2", "S2"], ["S2", "S3"]) == {"both": ["S2"], "only_a": ["S1"], "either": ["S1", "S2", "S3"]}`,
      },
      {
        id: 'w10-t3',
        label: 'Guarantees deep-copy isolation of nested lists',
        weight: 25,
        hidden: true,
        assertionCode: `m = [[1, 2], [3, 4]]; c = clone_and_append(m, 0, 99); assert c == [[1, 2, 99], [3, 4]] and m == [[1, 2], [3, 4]]`,
      },
      {
        id: 'w10-t4',
        label: 'Handles empty inputs cleanly',
        weight: 25,
        hidden: true,
        assertionCode: `assert word_frequencies("!!!") == {} and enrollment_summary([], ["S9"]) == {"both": [], "only_a": [], "either": ["S9"]}`,
      },
    ],
  },

  11: {
    week: 11,
    title: 'Graded Lab 11: Encapsulated `Student` Class with `@property` Validation',
    prompt: "In `Student`, store the ID in uppercase and remove spaces at either end of the name. Use a `mark` property to accept only values from 0 to 100 and raise `ValueError` otherwise. Provide a read-only `grade` property using the thresholds A at 70, B at 60, C at 50, D at 45 and F below 45. In `find_by_id(roster, sid)`, return the matching object or `None`.",
    starterCode: `class Student:
    def __init__(self, student_id: str, name: str, mark: float) -> None:
        # TODO: normalize student_id/name and validate mark via property setter
        self.student_id = student_id
        self.name = name
        self._mark = 0.0

    @property
    def mark(self) -> float:
        return self._mark

    @mark.setter
    def mark(self, value: float) -> None:
        # TODO: validate 0 <= value <= 100 or raise ValueError
        pass

    @property
    def grade(self) -> str:
        # TODO: return A/B/C/D/F from self._mark
        return ""

def find_by_id(roster: list[Student], sid: str) -> Student | None:
    # TODO: case-insensitive search by student_id
    return None
`,
    referenceSolution: `class Student:
    def __init__(self, student_id: str, name: str, mark: float) -> None:
        self.student_id = student_id.strip().upper()
        self.name = " ".join(name.split())
        self.mark = mark

    @property
    def mark(self) -> float:
        return self._mark

    @mark.setter
    def mark(self, value: float) -> None:
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not (0 <= value <= 100):
            raise ValueError("Mark must be between 0 and 100")
        self._mark = float(value)

    @property
    def grade(self) -> str:
        if self._mark >= 70:
            return "A"
        if self._mark >= 60:
            return "B"
        if self._mark >= 50:
            return "C"
        if self._mark >= 45:
            return "D"
        return "F"

def find_by_id(roster: list[Student], sid: str) -> Student | None:
    target = sid.strip().upper()
    return next((s for s in roster if s.student_id == target), None)
`,
    hints: [
      'Assign `self.mark = mark` inside `__init__` so construction enforces the exact same validation as later updates.',
      'Check `isinstance(value, bool)` before `isinstance(value, (int, float))` because `bool` is a subclass of `int` in Python!',
    ],
    testCases: [
      {
        id: 'w11-t1',
        label: 'Constructs valid Student and derives grade dynamically',
        weight: 25,
        assertionCode: `s = Student(" s01 ", "Ada", 82); assert s.student_id == "S01" and s.grade == "A"; s.mark = 55; assert s.grade == "C"`,
      },
      {
        id: 'w11-t2',
        label: 'Finds student case-insensitively in roster',
        weight: 25,
        assertionCode: `r = [Student("S01", "Ada", 82), Student("S02", "Tunde", 61)]; assert find_by_id(r, "s02").name == "Tunde" and find_by_id(r, "S99") is None`,
      },
      {
        id: 'w11-t3',
        label: 'Rejects out-of-range mark on construction and mutation',
        weight: 25,
        hidden: true,
        assertionCode: `
ok1 = ok2 = False
try:
    Student("S03", "Bad", 105)
except ValueError:
    ok1 = True
s = Student("S04", "Good", 70)
try:
    s.mark = -5
except ValueError:
    ok2 = True
assert ok1 and ok2 and s.mark == 70.0
`,
      },
      {
        id: 'w11-t4',
        label: 'Rejects boolean mark and checks boundary grades D and F',
        weight: 25,
        hidden: true,
        assertionCode: `
ok = False
try:
    Student("S05", "Bool", True)
except ValueError:
    ok = True
assert ok and Student("S06", "D", 45).grade == "D" and Student("S07", "F", 44.9).grade == "F"
`,
      },
    ],
  },

  12: {
    week: 12,
    title: 'Graded Lab 12: CSV Persistence & Defensive Malformed-Row Recovery',
    prompt: "In `parse_csv_records(csv_text)`, read rows using `csv.DictReader` and `io.StringIO`. Keep each non-empty ID and mark from 0 to 100, with `id` as text and `mark` as a float. Return the valid rows under `records` and the number skipped under `skipped`. In `serialize_csv_records(records)`, use `csv.DictWriter` to return CSV text with the header `id,mark`.",
    starterCode: `import csv
import io

def parse_csv_records(csv_text: str) -> dict:
    # TODO: parse CSV via csv.DictReader, validate id and 0..100 float mark, count skipped rows
    return {"records": [], "skipped": 0}

def serialize_csv_records(records: list[dict]) -> str:
    # TODO: write id,mark CSV text using csv.DictWriter and io.StringIO
    return ""
`,
    referenceSolution: `import csv
import io

def parse_csv_records(csv_text: str) -> dict:
    records = []
    skipped = 0
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    for row in reader:
        try:
            sid = (row.get("id") or "").strip()
            score = float(row["mark"])
            if not sid or not (0 <= score <= 100):
                raise ValueError("invalid row")
            records.append({"id": sid, "mark": score})
        except (KeyError, ValueError, TypeError):
            skipped += 1
    return {"records": records, "skipped": skipped}

def serialize_csv_records(records: list[dict]) -> str:
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=["id", "mark"], lineterminator="\\n")
    writer.writeheader()
    for r in records:
        writer.writerow({"id": r["id"], "mark": r["mark"]})
    return buf.getvalue().strip()
`,
    hints: [
      'Wrap per-row parsing in `try / except (KeyError, ValueError, TypeError):` so one corrupt line increments `skipped` without losing valid rows.',
      'Pass `lineterminator="\\n"` to `csv.DictWriter` so serialized output is clean across platforms.',
    ],
    testCases: [
      {
        id: 'w12-t1',
        label: 'Parses valid rows and skips malformed / out-of-range rows',
        weight: 25,
        assertionCode: `res = parse_csv_records("id,mark\\nS01,88.5\\nS02,bad\\nS03,120\\nS04,60\\n"); assert res == {"records": [{"id": "S01", "mark": 88.5}, {"id": "S04", "mark": 60.0}], "skipped": 2}`,
      },
      {
        id: 'w12-t2',
        label: 'Serializes records to valid CSV with header',
        weight: 25,
        assertionCode: `out = serialize_csv_records([{"id": "S01", "mark": 88.5}]); assert out.splitlines() == ["id,mark", "S01,88.5"]`,
      },
      {
        id: 'w12-t3',
        label: 'Round-trips serialize -> parse with zero data loss',
        weight: 25,
        hidden: true,
        assertionCode: `orig = [{"id": "A1", "mark": 0.0}, {"id": "A2", "mark": 100.0}]; assert parse_csv_records(serialize_csv_records(orig)) == {"records": orig, "skipped": 0}`,
      },
      {
        id: 'w12-t4',
        label: 'Skips rows with blank IDs and handles header-only CSV',
        weight: 25,
        hidden: true,
        assertionCode: `assert parse_csv_records("id,mark\\n ,75\\n") == {"records": [], "skipped": 1} and parse_csv_records("id,mark\\n") == {"records": [], "skipped": 0}`,
      },
    ],
  },

  13: {
    week: 13,
    title: 'Graded Lab 13: Polymorphic `Shape` Hierarchy & Duck-Typed Aggregation',
    prompt: "Give `Shape(ABC)` an abstract `area()` method. Implement it in `Rectangle(width, height)` and `Circle(radius)`. Pass a label to `super().__init__` and raise `ValueError` if a dimension is zero or negative. In `total_area(shapes)`, add the areas and round the total to two decimal places.",
    starterCode: `from abc import ABC, abstractmethod
import math

class Shape(ABC):
    def __init__(self, label: str) -> None:
        self.label = label

    @abstractmethod
    def area(self) -> float:
        ...

class Rectangle(Shape):
    # TODO: validate width > 0 and height > 0, call super().__init__("Rectangle"), override area()
    pass

class Circle(Shape):
    # TODO: validate radius > 0, call super().__init__("Circle"), override area()
    pass

def total_area(shapes) -> float:
    # TODO: sum s.area() polymorphically rounded to 2 decimals
    return 0.0
`,
    referenceSolution: `from abc import ABC, abstractmethod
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
        self.width = float(width)
        self.height = float(height)

    def area(self) -> float:
        return self.width * self.height

class Circle(Shape):
    def __init__(self, radius: float) -> None:
        super().__init__("Circle")
        if radius <= 0:
            raise ValueError("Radius must be positive")
        self.radius = float(radius)

    def area(self) -> float:
        return math.pi * (self.radius ** 2)

def total_area(shapes) -> float:
    return round(sum(s.area() for s in shapes), 2)
`,
    hints: [
      'Call `super().__init__("Rectangle")` / `super().__init__("Circle")` inside each subclass constructor.',
      'Because `total_area(shapes)` only calls `s.area()`, it automatically works for both `Shape` subclasses and duck-typed custom objects!',
    ],
    testCases: [
      {
        id: 'w13-t1',
        label: 'Computes Rectangle and Circle areas polymorphically',
        weight: 25,
        assertionCode: `assert total_area([Rectangle(4, 5), Circle(3)]) == 48.27`,
      },
      {
        id: 'w13-t2',
        label: 'Enforces Shape as an abstract base class',
        weight: 25,
        assertionCode: `
raised = False
try:
    Shape("base")
except TypeError:
    raised = True
assert raised and issubclass(Rectangle, Shape) and issubclass(Circle, Shape)
`,
      },
      {
        id: 'w13-t3',
        label: 'Supports duck-typed objects implementing .area()',
        weight: 25,
        hidden: true,
        assertionCode: `
class DuckTile:
    def area(self):
        return 12.5
assert total_area([Rectangle(2, 3), DuckTile()]) == 18.5
`,
      },
      {
        id: 'w13-t4',
        label: 'Rejects non-positive dimensions with ValueError',
        weight: 25,
        hidden: true,
        assertionCode: `
ok1 = ok2 = False
try:
    Rectangle(0, 5)
except ValueError:
    ok1 = True
try:
    Circle(-2)
except ValueError:
    ok2 = True
assert ok1 and ok2
`,
      },
    ],
  },

  14: {
    week: 14,
    title: 'Graded Lab 14: Integrated Student Results Manager Capstone Kernel',
    prompt: "In `ResultsManager`, make `add(sid, name, mark)` uppercase the ID and put the name in title case. Raise `ValueError` for duplicate IDs or marks outside 0–100. Make `get(sid)` return the record with `sid`, `name`, `mark` and `grade`, or `None`. In `top_n(n)`, sort by highest mark first, then by ID. In `summary()`, return `count`, `mean` and `pass_rate_pct`. Count 45 or above as a pass. Round the mean and pass rate to two decimals, and use `0.0` for both when empty.",
    starterCode: `class ResultsManager:
    def __init__(self) -> None:
        self._records: dict[str, dict] = {}

    def add(self, sid: str, name: str, mark: float) -> dict:
        # TODO: validate mark (0..100) and unique normalized sid; store {"sid", "name", "mark", "grade"}
        return {}

    def get(self, sid: str) -> dict | None:
        # TODO: O(1) lookup by normalized sid
        return None

    def top_n(self, n: int) -> list[dict]:
        # TODO: return top n records sorted by (-mark, sid)
        return []

    def summary(self) -> dict:
        # TODO: return {"count": int, "mean": float, "pass_rate_pct": float}
        return {"count": 0, "mean": 0.0, "pass_rate_pct": 0.0}
`,
    referenceSolution: `class ResultsManager:
    def __init__(self) -> None:
        self._records: dict[str, dict] = {}

    @staticmethod
    def _grade(mark: float) -> str:
        if mark >= 70:
            return "A"
        if mark >= 60:
            return "B"
        if mark >= 50:
            return "C"
        if mark >= 45:
            return "D"
        return "F"

    def add(self, sid: str, name: str, mark: float) -> dict:
        key = sid.strip().upper()
        if not key:
            raise ValueError("sid cannot be empty")
        if key in self._records:
            raise ValueError(f"Duplicate sid: {key}")
        if isinstance(mark, bool) or not isinstance(mark, (int, float)) or not (0 <= mark <= 100):
            raise ValueError("mark must be in 0..100")
        rec = {
            "sid": key,
            "name": " ".join(name.split()).title(),
            "mark": float(mark),
            "grade": self._grade(float(mark)),
        }
        self._records[key] = rec
        return rec

    def get(self, sid: str) -> dict | None:
        return self._records.get(sid.strip().upper())

    def top_n(self, n: int) -> list[dict]:
        ranked = sorted(self._records.values(), key=lambda r: (-r["mark"], r["sid"]))
        return ranked[: max(0, n)]

    def summary(self) -> dict:
        n = len(self._records)
        if n == 0:
            return {"count": 0, "mean": 0.0, "pass_rate_pct": 0.0}
        mean = sum(r["mark"] for r in self._records.values()) / n
        passed = sum(1 for r in self._records.values() if r["mark"] >= 45)
        return {
            "count": n,
            "mean": round(mean, 2),
            "pass_rate_pct": round((passed / n) * 100, 2),
        }
`,
    hints: [
      'Store records in `self._records[key]` keyed by `sid.strip().upper()` for O(1) duplicate checks and lookups.',
      'Sort with `key=lambda r: (-r["mark"], r["sid"])` so ties break deterministically by ascending `sid`.',
    ],
    testCases: [
      {
        id: 'w14-t1',
        label: 'Adds normalized records, derives grades, and retrieves in O(1)',
        weight: 25,
        assertionCode: `m = ResultsManager(); m.add(" s01 ", "ada  lovelace", 88); assert m.get("S01") == {"sid": "S01", "name": "Ada Lovelace", "mark": 88.0, "grade": "A"}`,
      },
      {
        id: 'w14-t2',
        label: 'Ranks top_n with deterministic tie-breaking by sid',
        weight: 25,
        assertionCode: `m = ResultsManager(); m.add("S02", "B", 80); m.add("S01", "A", 80); m.add("S03", "C", 92); assert [r["sid"] for r in m.top_n(2)] == ["S03", "S01"]`,
      },
      {
        id: 'w14-t3',
        label: 'Computes summary statistics and empty-manager boundary safely',
        weight: 25,
        hidden: true,
        assertionCode: `m = ResultsManager(); assert m.summary() == {"count": 0, "mean": 0.0, "pass_rate_pct": 0.0}; m.add("S1", "A", 80); m.add("S2", "B", 40); assert m.summary() == {"count": 2, "mean": 60.0, "pass_rate_pct": 50.0}`,
      },
      {
        id: 'w14-t4',
        label: 'Rejects duplicate sid and out-of-range marks with ValueError',
        weight: 25,
        hidden: true,
        assertionCode: `
m = ResultsManager()
m.add("S1", "Ada", 70)
ok1 = ok2 = False
try:
    m.add("s1", "Dup", 80)
except ValueError:
    ok1 = True
try:
    m.add("S2", "Bad", 105)
except ValueError:
    ok2 = True
assert ok1 and ok2
`,
      },
    ],
  },
};
