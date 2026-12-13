export interface LabTestCase {
  id: string;
  label: string;
  hidden?: boolean;
  weight: number;
  assertionCode: string; // Python snippet executed after user code; raises AssertionError on failure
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
    title: 'Graded Lab 1: Base-k Conversion & Finite Sum',
    prompt:
      'Implement `to_base(n, base)` that converts a non-negative integer `n` into its uppercase string representation in any `base` from `2` to `16` (raise `ValueError` for invalid base or negative `n`), without calling `bin`/`oct`/`hex`.',
    starterCode: `def to_base(n, base):
    # TODO: Raise ValueError if n < 0 or base not in 2..16
    # TODO: Return uppercase string representation of n in the given base
    pass
`,
    referenceSolution: `def to_base(n, base):
    if n < 0 or base < 2 or base > 16:
        raise ValueError("Invalid input")
    if n == 0:
        return "0"
    digits = "0123456789ABCDEF"
    out = []
    while n > 0:
        out.append(digits[n % base])
        n //= base
    return "".join(reversed(out))
`,
    hints: [
      'Validate `n < 0 or base < 2 or base > 16` first, and return `"0"` immediately when `n == 0`.',
      'Repeatedly append `digits[n % base]` while `n > 0` with `n //= base`, then reverse and join.',
    ],
    testCases: [
      { id: 't1', label: 'Converts decimal to binary and octal', weight: 35, assertionCode: 'assert to_base(42, 2) == "101010" and to_base(64, 8) == "100"' },
      { id: 't2', label: 'Converts decimal to hexadecimal with uppercase digits', weight: 35, assertionCode: 'assert to_base(255, 16) == "FF" and to_base(0, 2) == "0"' },
      { id: 't3', label: 'Hidden: validates invalid bases and negative n', hidden: true, weight: 30, assertionCode: 'assert to_base(26, 16) == "1A"\nok1=False\ntry:\n to_base(-5, 2)\nexcept ValueError:\n ok1=True\nok2=False\ntry:\n to_base(10, 17)\nexcept ValueError:\n ok2=True\nassert ok1 and ok2' },
    ],
  },
  2: {
    week: 2,
    title: 'Graded Lab 2: Propositional Logic & Equivalence Verifier',
    prompt:
      'Implement `implies(p, q)` and `is_tautology(expr_fn, num_vars)` that tests a Boolean function `expr_fn` over all `2**num_vars` truth assignments and returns `True` iff every assignment evaluates to `True`.',
    starterCode: `def implies(p, q):
    # TODO: Return truth value of p -> q
    pass

def is_tautology(expr_fn, num_vars):
    # TODO: Evaluate expr_fn(*bits) across all 2**num_vars Boolean tuples
    pass
`,
    referenceSolution: `from itertools import product

def implies(p, q):
    return (not p) or bool(q)

def is_tautology(expr_fn, num_vars):
    for assignment in product([False, True], repeat=num_vars):
        if not expr_fn(*assignment):
            return False
    return True
`,
    hints: [
      'Material implication `p -> q` is logically equivalent to `(not p) or bool(q)`.',
      'Use `itertools.product([False, True], repeat=num_vars)` to iterate through every truth-table row.',
    ],
    testCases: [
      { id: 't1', label: 'implies(p, q) matches all 4 truth-table rows', weight: 30, assertionCode: 'assert implies(True, True) is True and implies(True, False) is False and implies(False, True) is True and implies(False, False) is True' },
      { id: 't2', label: 'Identifies Modus Ponens & contrapositive as tautologies', weight: 40, assertionCode: 'assert is_tautology(lambda p, q: implies(p and implies(p, q), q), 2) is True\nassert is_tautology(lambda p, q: implies(p, q) == implies(not q, not p), 2) is True' },
      { id: 't3', label: 'Hidden: rejects contingencies & contradictions', hidden: true, weight: 30, assertionCode: 'assert is_tautology(lambda p, q: implies(p, q), 2) is False\nassert is_tautology(lambda p: p and (not p), 1) is False' },
    ],
  },
  3: {
    week: 3,
    title: 'Graded Lab 3: Finite-Domain Quantifiers & Counterexample Search',
    prompt:
      'Implement `universal_check(domain, pred)` returning `(True, None)` if `pred(x)` holds for every `x` in `domain`, or `(False, first_counterexample)` for the first `x` where `pred(x)` is falsy.',
    starterCode: `def universal_check(domain, pred):
    # TODO: Return (True, None) if all x satisfy pred(x), else (False, first failing x)
    pass
`,
    referenceSolution: `def universal_check(domain, pred):
    for x in domain:
        if not pred(x):
            return (False, x)
    return (True, None)
`,
    hints: [
      'Iterate over `domain` in order and check `if not pred(x): return (False, x)`.',
      'If the loop finishes without finding a counterexample (including for an empty domain, which is vacuously true), return `(True, None)`.',
    ],
    testCases: [
      { id: 't1', label: 'Returns (True, None) when predicate holds for all elements', weight: 35, assertionCode: 'assert universal_check([2, 4, 6, 8], lambda x: x % 2 == 0) == (True, None)' },
      { id: 't2', label: 'Finds the first counterexample when universal claim fails', weight: 35, assertionCode: 'assert universal_check([2, 3, 5, 9, 11], lambda n: n == 2 or n % 2 == 1) == (True, None)\nassert universal_check([1, 2, 3, 4], lambda x: x * x < 10) == (False, 4)' },
      { id: 't3', label: 'Hidden: vacuous truth on empty domain & prime-formula counterexample', hidden: true, weight: 30, assertionCode: 'assert universal_check([], lambda x: False) == (True, None)\nassert universal_check(range(0, 45), lambda n: all((n*n + n + 41) % d != 0 for d in range(2, int((n*n+n+41)**0.5)+1))) == (False, 40)' },
    ],
  },
  4: {
    week: 4,
    title: 'Graded Lab 4: Set Operations, Power Set Size & 3-Set Inclusion–Exclusion',
    prompt:
      'Implement `analyze_three_sets(a, b, c)` returning a dict with keys `"union_size"`, `"only_a_size"`, `"all_three_size"`, and `"power_set_union_size"` (`2 ** |A ∪ B ∪ C|`).',
    starterCode: `def analyze_three_sets(a, b, c):
    # TODO: Convert inputs to sets and compute union_size, only_a_size, all_three_size, power_set_union_size
    pass
`,
    referenceSolution: `def analyze_three_sets(a, b, c):
    sa, sb, sc = set(a), set(b), set(c)
    u = sa | sb | sc
    return {
        "union_size": len(u),
        "only_a_size": len(sa - sb - sc),
        "all_three_size": len(sa & sb & sc),
        "power_set_union_size": 2 ** len(u),
    }
`,
    hints: [
      'Convert `a`, `b`, `c` with `set(...)` so lists or tuples work cleanly.',
      'Use `sa | sb | sc`, `sa - sb - sc`, `sa & sb & sc`, and `2 ** len(u)` for the power-set cardinality.',
    ],
    testCases: [
      { id: 't1', label: 'Computes union, only-A, and intersection sizes accurately', weight: 40, assertionCode: 'res = analyze_three_sets([1, 2, 3], [2, 3, 4], [3, 4, 5])\nassert res["union_size"] == 5 and res["only_a_size"] == 1 and res["all_three_size"] == 1' },
      { id: 't2', label: 'Computes power-set cardinality 2^|Union|', weight: 30, assertionCode: 'res = analyze_three_sets({"x", "y"}, {"y"}, {"z"})\nassert res["power_set_union_size"] == 8' },
      { id: 't3', label: 'Hidden: handles empty sets & disjoint sets', hidden: true, weight: 30, assertionCode: 'assert analyze_three_sets([], [], []) == {"union_size": 0, "only_a_size": 0, "all_three_size": 0, "power_set_union_size": 1}\nassert analyze_three_sets([1], [2], [3])["all_three_size"] == 0' },
    ],
  },
  5: {
    week: 5,
    title: 'Graded Lab 5: Binary Relation Property Classifier',
    prompt:
      'Implement `classify_relation(domain, pairs)` where `pairs` is an iterable of `(x, y)` tuples on `domain`. Return a dict with booleans `"reflexive"`, `"symmetric"`, `"antisymmetric"`, `"transitive"`, and `"equivalence"`.',
    starterCode: `def classify_relation(domain, pairs):
    # TODO: Check reflexive, symmetric, antisymmetric, transitive, and equivalence properties
    pass
`,
    referenceSolution: `def classify_relation(domain, pairs):
    d = set(domain)
    r = set(pairs)
    reflexive = all((x, x) in r for x in d)
    symmetric = all((y, x) in r for (x, y) in r)
    antisymmetric = all(x == y for (x, y) in r if (y, x) in r)
    transitive = all((x, z) in r for (x, y) in r for (y2, z) in r if y == y2)
    return {
        "reflexive": reflexive,
        "symmetric": symmetric,
        "antisymmetric": antisymmetric,
        "transitive": transitive,
        "equivalence": reflexive and symmetric and transitive,
    }
`,
    hints: [
      'Convert `pairs` to a `set` for O(1) membership lookups.',
      'Antisymmetry fails only if there exist `x != y` with both `(x, y)` and `(y, x)` in `r`. Equivalence holds iff reflexive, symmetric, and transitive.',
    ],
    testCases: [
      { id: 't1', label: 'Detects equivalence relation (mod 2 on {0,1,2,3})', weight: 40, assertionCode: 'd={0,1,2,3}; r={(x,y) for x in d for y in d if (x-y)%2==0}\nres=classify_relation(d, r)\nassert res["reflexive"] and res["symmetric"] and res["transitive"] and res["equivalence"] and not res["antisymmetric"]' },
      { id: 't2', label: 'Detects partial order (<= on {1,2,3})', weight: 30, assertionCode: 'd={1,2,3}; r={(x,y) for x in d for y in d if x<=y}\nres=classify_relation(d, r)\nassert res["reflexive"] and res["antisymmetric"] and res["transitive"] and not res["symmetric"] and not res["equivalence"]' },
      { id: 't3', label: 'Hidden: catches non-transitive relation', hidden: true, weight: 30, assertionCode: 'res=classify_relation({1,2,3}, [(1,1),(2,2),(3,3),(1,2),(2,3)])\nassert res["reflexive"] and not res["transitive"] and not res["equivalence"]' },
    ],
  },
  6: {
    week: 6,
    title: 'Graded Lab 6: Extended Euclidean Algorithm & Modular Inverse',
    prompt:
      'Implement `mod_inverse(a, m)` using the Extended Euclidean Algorithm (not `pow(a, -1, m)`). Return the unique `x` in `0..m-1` such that `(a * x) % m == 1`, or raise `ValueError` if `gcd(a, m) != 1` or `m <= 1`.',
    starterCode: `def mod_inverse(a, m):
    # TODO: Use Extended Euclidean Algorithm to find x with (a * x) % m == 1
    # TODO: Raise ValueError if m <= 1 or gcd(a, m) != 1
    pass
`,
    referenceSolution: `def mod_inverse(a, m):
    if m <= 1:
        raise ValueError("Modulus must be > 1")
    old_r, r = a % m, m
    old_s, s = 1, 0
    while r != 0:
        q = old_r // r
        old_r, r = r, old_r - q * r
        old_s, s = s, old_s - q * s
    if old_r != 1:
        raise ValueError("Modular inverse does not exist")
    return old_s % m
`,
    hints: [
      'Track remainders `(old_r, r)` starting at `(a % m, m)` and Bézout coefficients `(old_s, s)` starting at `(1, 0)`.',
      'When `r == 0`, `old_r` is `gcd(a, m)`. If `old_r != 1`, raise `ValueError`; otherwise return `old_s % m`.',
    ],
    testCases: [
      { id: 't1', label: 'Computes modular inverses for coprime pairs', weight: 40, assertionCode: 'assert mod_inverse(3, 11) == 4 and (3 * 4) % 11 == 1\nassert mod_inverse(7, 26) == 15' },
      { id: 't2', label: 'Handles negative inputs modulo m', weight: 30, assertionCode: 'x = mod_inverse(-3, 11)\nassert 0 <= x < 11 and ((-3) * x) % 11 == 1' },
      { id: 't3', label: 'Hidden: raises ValueError when gcd(a, m) != 1 or m <= 1', hidden: true, weight: 30, assertionCode: 'ok1=False\ntry:\n mod_inverse(6, 9)\nexcept ValueError:\n ok1=True\nok2=False\ntry:\n mod_inverse(2, 1)\nexcept ValueError:\n ok2=True\nassert ok1 and ok2' },
    ],
  },
  7: {
    week: 7,
    title: 'Graded Lab 7: Inductive Fast Exponentiation (Binary Powering)',
    prompt:
      'Implement `fast_pow(base, exp)` for integer `exp >= 0` using repeated squaring in O(log exp) multiplications (do not use `**` or `pow`). Raise `ValueError` if `exp < 0`.',
    starterCode: `def fast_pow(base, exp):
    # TODO: Compute base^exp via O(log exp) repeated squaring (raise ValueError if exp < 0)
    pass
`,
    referenceSolution: `def fast_pow(base, exp):
    if exp < 0:
        raise ValueError("Exponent must be non-negative")
    result = 1
    b = base
    e = exp
    while e > 0:
        if e % 2 == 1:
            result *= b
        b *= b
        e //= 2
    return result
`,
    hints: [
      'Maintain loop invariant `result * (b ** e) == base ** exp`. Start with `result = 1, b = base, e = exp`.',
      'Whenever `e` is odd, multiply `result *= b`; then square `b *= b` and halve `e //= 2`.',
    ],
    testCases: [
      { id: 't1', label: 'Computes base cases exp=0 and exp=1', weight: 30, assertionCode: 'assert fast_pow(5, 0) == 1 and fast_pow(7, 1) == 7 and fast_pow(0, 0) == 1' },
      { id: 't2', label: 'Computes even and odd powers accurately', weight: 40, assertionCode: 'assert fast_pow(2, 10) == 1024 and fast_pow(3, 7) == 2187 and fast_pow(-2, 5) == -32' },
      { id: 't3', label: 'Hidden: handles large exponents & rejects negative exp', hidden: true, weight: 30, assertionCode: 'assert fast_pow(2, 50) == 1125899906842624\nok=False\ntry:\n fast_pow(2, -1)\nexcept ValueError:\n ok=True\nassert ok' },
    ],
  },
  8: {
    week: 8,
    title: 'Graded Lab 8: Combinatorics & Pigeonhole Principle',
    prompt:
      'Implement `binomial_coeff(n, k)` (return `0` if `k < 0` or `k > n`) and `pigeonhole_min_per_box(items, boxes)` returning `ceil(items / boxes)` (raise `ValueError` if `boxes <= 0` or `items < 0`).',
    starterCode: `def binomial_coeff(n, k):
    # TODO: Return C(n, k) without floating-point overflow (0 if k < 0 or k > n)
    pass

def pigeonhole_min_per_box(items, boxes):
    # TODO: Return guaranteed minimum items in the fullest box (raise ValueError if invalid)
    pass
`,
    referenceSolution: `def binomial_coeff(n, k):
    if k < 0 or k > n:
        return 0
    k = min(k, n - k)
    res = 1
    for i in range(1, k + 1):
        res = res * (n - k + i) // i
    return res

def pigeonhole_min_per_box(items, boxes):
    if boxes <= 0 or items < 0:
        raise ValueError("Invalid items or boxes")
    return (items + boxes - 1) // boxes
`,
    hints: [
      'Use symmetry `k = min(k, n - k)` and iterative integer multiplication/division `res = res * (n - k + i) // i`.',
      'Integer ceiling division for non-negative `items` and positive `boxes` is `(items + boxes - 1) // boxes`.',
    ],
    testCases: [
      { id: 't1', label: 'Computes Pascal triangle values & boundary cases', weight: 35, assertionCode: 'assert binomial_coeff(5, 2) == 10 and binomial_coeff(10, 0) == 1 and binomial_coeff(5, 7) == 0' },
      { id: 't2', label: 'Computes generalised pigeonhole bound', weight: 35, assertionCode: 'assert pigeonhole_min_per_box(100, 12) == 9 and pigeonhole_min_per_box(24, 12) == 2 and pigeonhole_min_per_box(0, 5) == 0' },
      { id: 't3', label: 'Hidden: Pascal identity & invalid box validation', hidden: true, weight: 30, assertionCode: 'assert binomial_coeff(20, 10) == binomial_coeff(19, 9) + binomial_coeff(19, 10)\nok=False\ntry:\n pigeonhole_min_per_box(10, 0)\nexcept ValueError:\n ok=True\nassert ok' },
    ],
  },
  9: {
    week: 9,
    title: 'Graded Lab 9: Second-Order Linear Recurrence Solver',
    prompt:
      'Implement `linear_recurrence(a0, a1, c1, c2, n)` that computes `a_n` for `a_n = c1 * a_{n-1} + c2 * a_{n-2}` in O(n) time and O(1) space for any integer `n >= 0`.',
    starterCode: `def linear_recurrence(a0, a1, c1, c2, n):
    # TODO: Compute a_n iteratively in O(n) time and O(1) space
    pass
`,
    referenceSolution: `def linear_recurrence(a0, a1, c1, c2, n):
    if n < 0:
        raise ValueError("n must be >= 0")
    if n == 0:
        return a0
    if n == 1:
        return a1
    prev2, prev1 = a0, a1
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, c1 * prev1 + c2 * prev2
    return prev1
`,
    hints: [
      'Handle `n == 0` and `n == 1` directly, then loop `for _ in range(2, n + 1)` updating `prev2, prev1`.',
      'Update simultaneously with tuple unpacking: `prev2, prev1 = prev1, c1 * prev1 + c2 * prev2`.',
    ],
    testCases: [
      { id: 't1', label: 'Reproduces Fibonacci sequence (a0=0, a1=1, c1=1, c2=1)', weight: 40, assertionCode: 'assert [linear_recurrence(0, 1, 1, 1, k) for k in range(8)] == [0, 1, 1, 2, 3, 5, 8, 13]' },
      { id: 't2', label: 'Solves general recurrence a_n = 2*a_{n-1} + 3*a_{n-2}', weight: 30, assertionCode: 'assert linear_recurrence(1, 2, 2, 3, 4) == 61' },
      { id: 't3', label: 'Hidden: fast on n=60 (would time out if naive recursion)', hidden: true, weight: 30, assertionCode: 'assert linear_recurrence(0, 1, 1, 1, 60) == 1548008755920' },
    ],
  },
  10: {
    week: 10,
    title: 'Graded Lab 10: Combinational Logic — Full Adder & Ripple Carry',
    prompt:
      'Implement `full_adder(a, b, cin)` returning `(sum_bit, cout)` using only Boolean/bitwise logic (`0`/`1`), and `add_4bit(a_bits, b_bits)` adding two 4-bit MSB-first lists `[b3, b2, b1, b0]` and returning `(sum_4bits, carry_out)`.',
    starterCode: `def full_adder(a, b, cin):
    # TODO: Return (sum_bit, cout) as integers 0 or 1
    pass

def add_4bit(a_bits, b_bits):
    # TODO: Chain 4 full_adders from LSB (index 3) to MSB (index 0)
    # Return ([s3, s2, s1, s0], carry_out)
    pass
`,
    referenceSolution: `def full_adder(a, b, cin):
    s = (a ^ b) ^ cin
    cout = (a & b) | (cin & (a ^ b))
    return (s, cout)

def add_4bit(a_bits, b_bits):
    carry = 0
    out = [0, 0, 0, 0]
    for i in range(3, -1, -1):
        out[i], carry = full_adder(a_bits[i], b_bits[i], carry)
    return (out, carry)
`,
    hints: [
      'For a 1-bit full adder: `s = (a ^ b) ^ cin` and `cout = (a & b) | (cin & (a ^ b))`.',
      'In `add_4bit`, iterate `i` from `3` down to `0`, feeding `carry` into the next stage.',
    ],
    testCases: [
      { id: 't1', label: 'full_adder matches all 8 input combinations', weight: 35, assertionCode: 'for a in (0,1):\n for b in (0,1):\n  for c in (0,1):\n   s, co = full_adder(a, b, c)\n   assert s + 2*co == a + b + c' },
      { id: 't2', label: 'add_4bit adds 5 (0101) + 6 (0110) = 11 (1011, carry 0)', weight: 35, assertionCode: 'assert add_4bit([0,1,0,1], [0,1,1,0]) == ([1,0,1,1], 0)' },
      { id: 't3', label: 'Hidden: detects 4-bit overflow carry (15 + 1 = 0000, carry 1)', hidden: true, weight: 30, assertionCode: 'assert add_4bit([1,1,1,1], [0,0,0,1]) == ([0,0,0,0], 1)\nassert add_4bit([1,0,1,0], [0,1,1,1]) == ([0,0,0,1], 1)' },
    ],
  },
  11: {
    week: 11,
    title: 'Graded Lab 11: Handshaking Lemma & Unweighted BFS Distance',
    prompt:
      'Implement `undirected_graph_report(adj, start, goal)` where `adj` maps each vertex to its list of neighbours. Return `{"edge_count": int, "shortest_hops": int}` where `edge_count == sum(deg)//2` and `shortest_hops` is the BFS distance (`-1` if unreachable).',
    starterCode: `def undirected_graph_report(adj, start, goal):
    # TODO: Compute edge_count via Handshaking Lemma and shortest_hops via BFS
    pass
`,
    referenceSolution: `from collections import deque

def undirected_graph_report(adj, start, goal):
    edge_count = sum(len(nbrs) for nbrs in adj.values()) // 2
    if start not in adj or goal not in adj:
        return {"edge_count": edge_count, "shortest_hops": -1}
    if start == goal:
        return {"edge_count": edge_count, "shortest_hops": 0}
    q = deque([(start, 0)])
    visited = {start}
    while q:
        u, d = q.popleft()
        for v in adj.get(u, []):
            if v == goal:
                return {"edge_count": edge_count, "shortest_hops": d + 1}
            if v not in visited:
                visited.add(v)
                q.append((v, d + 1))
    return {"edge_count": edge_count, "shortest_hops": -1}
`,
    hints: [
      'By the Handshaking Lemma, `sum(len(nbrs) for nbrs in adj.values()) // 2` gives `|E|` for a simple undirected graph.',
      'Use `collections.deque([(start, 0)])` and a `visited` set for O(V+E) BFS shortest hop count.',
    ],
    testCases: [
      { id: 't1', label: 'Counts edges via Handshaking Lemma & finds BFS shortest path', weight: 40, assertionCode: 'g={"A":["B","C"],"B":["A","D"],"C":["A","D"],"D":["B","C","E"],"E":["D"]}\nassert undirected_graph_report(g, "A", "E") == {"edge_count": 5, "shortest_hops": 3}' },
      { id: 't2', label: 'Handles start == goal (0 hops)', weight: 30, assertionCode: 'g={"A":["B"],"B":["A"]}\nassert undirected_graph_report(g, "A", "A") == {"edge_count": 1, "shortest_hops": 0}' },
      { id: 't3', label: 'Hidden: returns -1 for disconnected components', hidden: true, weight: 30, assertionCode: 'g={"A":["B"],"B":["A"],"C":["D"],"D":["C"]}\nassert undirected_graph_report(g, "A", "D") == {"edge_count": 2, "shortest_hops": -1}' },
    ],
  },
  12: {
    week: 12,
    title: 'Graded Lab 12: Kruskal Minimum Spanning Tree Weight',
    prompt:
      'Implement `kruskal_mst_weight(num_nodes, edges)` where nodes are `0..num_nodes-1` and `edges` is a list of `(weight, u, v)`. Return the total MST weight, or `None` if the graph is disconnected.',
    starterCode: `def kruskal_mst_weight(num_nodes, edges):
    # TODO: Sort edges by weight and use Union-Find to build MST
    # TODO: Return total MST weight, or None if fewer than num_nodes - 1 edges are chosen
    pass
`,
    referenceSolution: `def kruskal_mst_weight(num_nodes, edges):
    if num_nodes <= 1:
        return 0
    parent = list(range(num_nodes))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    chosen = 0
    for w, u, v in sorted(edges):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
            chosen += 1
            if chosen == num_nodes - 1:
                return total
    return None
`,
    hints: [
      'Sort `edges` ascending by weight and maintain a Disjoint-Set (Union-Find) array `parent = list(range(num_nodes))`.',
      'Accept an edge `(w, u, v)` only when `find(u) != find(v)`. Stop once `num_nodes - 1` edges are chosen; return `None` if fewer.',
    ],
    testCases: [
      { id: 't1', label: 'Finds exact MST weight on connected weighted graph', weight: 45, assertionCode: 'edges=[(4,0,1),(1,0,2),(2,2,1),(5,1,3),(3,2,3)]\nassert kruskal_mst_weight(4, edges) == 6' },
      { id: 't2', label: 'Skips cycle-forming edges correctly', weight: 25, assertionCode: 'edges=[(1,0,1),(1,1,2),(1,0,2)]\nassert kruskal_mst_weight(3, edges) == 2' },
      { id: 't3', label: 'Hidden: returns None on disconnected graph & 0 for 1 node', hidden: true, weight: 30, assertionCode: 'assert kruskal_mst_weight(4, [(2,0,1),(3,2,3)]) is None\nassert kruskal_mst_weight(1, []) == 0' },
    ],
  },
  13: {
    week: 13,
    title: 'Graded Lab 13: Bayes’ Theorem & Ends-With-01 DFA Simulator',
    prompt:
      'Implement `bayes_posterior(prior, sensitivity, specificity)` returning `P(Disease | Positive)` rounded to 4 decimals, and `dfa_ends_with_01(bitstring)` returning `True` iff a binary string ends in `"01"` using explicit DFA state transitions (`q0`, `q1`, `q2`).',
    starterCode: `def bayes_posterior(prior, sensitivity, specificity):
    # TODO: Compute P(D | +) = (sens * prior) / (sens * prior + (1 - spec) * (1 - prior))
    # Return round(val, 4)
    pass

def dfa_ends_with_01(bitstring):
    # TODO: Simulate 3-state DFA accepting binary strings ending in "01"
    pass
`,
    referenceSolution: `def bayes_posterior(prior, sensitivity, specificity):
    tp = sensitivity * prior
    fp = (1.0 - specificity) * (1.0 - prior)
    return round(tp / (tp + fp), 4)

def dfa_ends_with_01(bitstring):
    state = "q0"
    for ch in bitstring:
        if ch not in ("0", "1"):
            return False
        if state == "q0":
            state = "q1" if ch == "0" else "q0"
        elif state == "q1":
            state = "q1" if ch == "0" else "q2"
        else:
            state = "q1" if ch == "0" else "q0"
    return state == "q2"
`,
    hints: [
      'Bayes denominator is `P(+) = sensitivity * prior + (1 - specificity) * (1 - prior)`.',
      'DFA states: `q0` (start), `q1` (last char was `0`), `q2` (accept: last two chars were `01`). On `0`, every state transitions to `q1`.',
    ],
    testCases: [
      { id: 't1', label: 'Computes rare-disease Bayes posterior accurately', weight: 35, assertionCode: 'assert bayes_posterior(0.01, 0.99, 0.95) == 0.1667' },
      { id: 't2', label: 'DFA accepts strings ending in "01"', weight: 35, assertionCode: 'assert dfa_ends_with_01("01") is True and dfa_ends_with_01("11001") is True' },
      { id: 't3', label: 'Hidden: DFA rejects non-matching & empty strings', hidden: true, weight: 30, assertionCode: 'assert dfa_ends_with_01("") is False and dfa_ends_with_01("010") is False and dfa_ends_with_01("111") is False' },
    ],
  },
  14: {
    week: 14,
    title: 'Graded Lab 14: Integrated Capstone — Greedy Graph Colouring',
    prompt:
      'Implement `greedy_coloring(adj)` for a timetable-conflict graph `adj` (dict of vertex -> neighbours). Process vertices in sorted order, assigning each the smallest non-negative integer colour not used by its already-coloured neighbours. Return `{vertex: color}`.',
    starterCode: `def greedy_coloring(adj):
    # TODO: Assign smallest available colour (0, 1, 2, ...) to each vertex in sorted(adj) order
    pass
`,
    referenceSolution: `def greedy_coloring(adj):
    colors = {}
    for u in sorted(adj):
        used = {colors[v] for v in adj[u] if v in colors}
        c = 0
        while c in used:
            c += 1
        colors[u] = c
    return colors
`,
    hints: [
      'Iterate `for u in sorted(adj):` and collect `used = {colors[v] for v in adj[u] if v in colors}`.',
      'Increment `c = 0` while `c in used`, then set `colors[u] = c`.',
    ],
    testCases: [
      { id: 't1', label: 'Colours a triangle K3 using 3 distinct colours with no adjacent conflicts', weight: 40, assertionCode: 'g={"A":["B","C"],"B":["A","C"],"C":["A","B"]}\nc=greedy_coloring(g)\nassert len(set(c.values())) == 3 and all(c[u] != c[v] for u in g for v in g[u])' },
      { id: 't2', label: 'Colours a bipartite cycle C4 using 2 colours', weight: 30, assertionCode: 'g={0:[1,3],1:[0,2],2:[1,3],3:[0,2]}\nc=greedy_coloring(g)\nassert len(set(c.values())) == 2 and all(c[u] != c[v] for u in g for v in g[u])' },
      { id: 't3', label: 'Hidden: deterministic sorted-order colouring & empty graph', hidden: true, weight: 30, assertionCode: 'assert greedy_coloring({}) == {}\ng={"A":["B"],"B":["A","C"],"C":["B"]}\nassert greedy_coloring(g) == {"A": 0, "B": 1, "C": 0}' },
    ],
  },
};
