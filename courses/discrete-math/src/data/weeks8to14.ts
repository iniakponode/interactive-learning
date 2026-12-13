import { WeekLessonContent } from './weeks1to7';

export const WEEKS_8_TO_14: Record<number, WeekLessonContent> = {
  8: {
    week: 8,
    summary:
      'Solve constrained counting problems with Addition/Multiplication rules, Permutations, Combinations, the Binomial Theorem, Pascal’s Identity, and the Pigeonhole Principle.',
    concepts: [
      {
        heading: 'Permutations, Combinations & Binomial Theorem',
        body: 'Ask two questions before picking a counting formula: Does order matter? Is repetition allowed?',
        bullets: [
          'Permutations (order matters, no repetition): P(n, r) = n! / (n − r)!.',
          'Combinations (order ignored, no repetition): C(n, r) = n! / (r!(n − r)!).',
          'Pascal’s Identity: C(n, r) = C(n − 1, r − 1) + C(n − 1, r).',
          'Binomial Theorem: (x + y)ⁿ = Σ_{k=0}^{n} C(n, k) x^{n−k} y^k.',
        ],
      },
      {
        heading: 'Pigeonhole Principle & Multi-Set Inclusion–Exclusion',
        body: 'If N > k items are placed into k boxes, at least one box contains ≥ ⌈N / k⌉ items. In computing, the Pigeonhole Principle proves lossless compression cannot shrink EVERY file and guarantees hash collisions when |Keys| > |Buckets|.',
      },
    ],
    animationTitle: 'Counting Decision Tree & Pigeonhole Guarantee',
    animationSubtitle: 'Choosing between P(n, r), C(n, r), and Pigeonhole bounds.',
    animationSteps: [
      {
        label: '1. Order Matters?',
        nodes: ['Choose r from n', 'Order Matters?', 'Yes → P(n,r)', 'No → C(n,r)'],
        active: 0,
        detail: 'First decide whether swapping two chosen items creates a different outcome (e.g., PIN vs. committee).',
      },
      {
        label: '2. Divide by r! Overcount',
        nodes: ['P(5, 3) = 60', 'Each 3-Set Has', '3! = 6 Orders', 'C(5, 3) = 60/6 = 10 ✓'],
        active: 1,
        detail: 'Combinations divide permutations by r! to collapse identical unordered subsets.',
        formula: 'C(n, r) = P(n, r) / r!',
      },
      {
        label: '3. Pascal’s Identity',
        nodes: ['Pick 3 from 5', 'Include Elem #5: C(4,2)', 'Exclude Elem #5: C(4,3)', '6 + 4 = 10 ✓'],
        active: 2,
        detail: 'Every subset either contains or excludes a distinguished element, yielding Pascal’s triangle.',
      },
      {
        label: '4. Pigeonhole Collision',
        nodes: ['13 Students', '12 Birth Months', '⌈13 / 12⌉ = 2', 'Guaranteed Match ✓'],
        active: 3,
        detail: 'More items than buckets guarantees at least one collision — no probability required!',
      },
    ],
    labPrompt:
      'Compare Python `math.comb` and `math.perm` against explicit `itertools` enumeration, and verify Pascal’s Identity and the Binomial Theorem.',
    starterCode: `# Week 8 Lab: Formula Counting vs. Exhaustive Enumeration
import math
from itertools import combinations, permutations

items = ["A", "B", "C", "D", "E"]
c_formula = math.comb(5, 3)
c_enum = len(list(combinations(items, 3)))
p_formula = math.perm(5, 3)
p_enum = len(list(permutations(items, 3)))

print(f"C(5, 3): formula={c_formula}, enum={c_enum}, match={c_formula == c_enum}")
print(f"P(5, 3): formula={p_formula}, enum={p_enum}, match={p_formula == p_enum}")

# Verify Pascal's Identity: C(n, r) == C(n-1, r-1) + C(n-1, r)
pascal_ok = math.comb(10, 4) == math.comb(9, 3) + math.comb(9, 4)
# Verify Binomial sum: sum C(n, k) == 2^n
binom_sum = sum(math.comb(6, k) for k in range(7))
print(f"Pascal identity C(10,4): {pascal_ok} | Binomial sum n=6: {binom_sum} (2^6={2**6})")
`,
    labChecks: [
      {
        id: 'dm8-comb',
        label: 'Verify C(5, 3) = 10 via both formula and enumeration',
        hint: 'Check C(5, 3): formula=10, enum=10, match=True.',
        verify: (_c, out) => out.includes('C(5, 3): formula=10, enum=10, match=True'),
      },
      {
        id: 'dm8-perm',
        label: 'Verify P(5, 3) = 60 via both formula and enumeration',
        hint: '5 × 4 × 3 = 60.',
        verify: (_c, out) => out.includes('P(5, 3): formula=60, enum=60, match=True'),
      },
      {
        id: 'dm8-pascal',
        label: 'Confirm Pascal’s identity and Binomial sum 2⁶ = 64',
        hint: 'Check Pascal identity: True and Binomial sum n=6: 64.',
        verify: (_c, out) => out.includes('Pascal identity C(10,4): True') && out.includes('Binomial sum n=6: 64'),
      },
    ],
    quizzes: [
      {
        id: 'dm8-q1',
        question: 'How many 3-person committees (order does not matter) can be chosen from 6 students?',
        options: ['18', '20', '120', '216'],
        correctIndex: 1,
        explanation: 'C(6, 3) = 6! / (3! 3!) = (6 × 5 × 4) / 6 = 20.',
      },
      {
        id: 'dm8-q2',
        question: 'By the Generalized Pigeonhole Principle, if 25 files are hashed into 6 buckets, at least one bucket must hold at least:',
        options: ['4 files', '5 files', '6 files', '19 files'],
        correctIndex: 1,
        explanation: '⌈25 / 6⌉ = ⌈4.17⌉ = 5 files.',
      },
      {
        id: 'dm8-q3',
        question: 'What is the sum of row n of Pascal’s triangle: Σ_{k=0}^{n} C(n, k)?',
        options: ['n!', 'n²', '2^n', 'n(n+1)/2'],
        correctIndex: 2,
        explanation: 'Setting x = 1, y = 1 in the Binomial Theorem gives (1 + 1)ⁿ = 2ⁿ.',
      },
    ],
    proofNote:
      'Enumeration verifies small n, while combinatorial formulas scale to huge inputs (e.g., C(100, 50) ≈ 10²⁹) where enumeration would take longer than the age of the universe.',
  },

  9: {
    week: 9,
    summary:
      'Formulate and solve linear recurrence relations using iteration and characteristic roots, compare naive vs. memoised Fibonacci, and interpret ordinary generating functions.',
    concepts: [
      {
        heading: 'Linear Recurrences & Characteristic Roots',
        body: 'A recurrence defines a_n from earlier terms plus initial conditions (e.g., Fibonacci F_n = F_{n−1} + F_{n−2}, F_0 = 0, F_1 = 1). For a homogeneous linear recurrence a_n = c_1 a_{n−1} + c_2 a_{n−2}, substituting a_n = r^n yields the characteristic equation r² − c_1 r − c_2 = 0.',
        bullets: [
          'Distinct roots r₁, r₂ give closed form a_n = A·r₁ⁿ + B·r₂ⁿ (solve A, B from initial conditions).',
          'Divide-and-conquer recurrences like T(n) = 2T(n/2) + n model Merge Sort’s Θ(n log n) cost.',
        ],
      },
      {
        heading: 'Ordinary Generating Functions (OGFs)',
        body: 'An OGF encodes an infinite sequence (a_0, a_1, a_2, …) as coefficients of a formal power series G(x) = Σ_{n≥0} a_n xⁿ. For example, 1 / (1 − x) = 1 + x + x² + x³ + … encodes the all-ones sequence, turning discrete counting and recurrences into algebra!',
      },
    ],
    animationTitle: 'Naive Exponential Recursion vs. Memoised Recurrence',
    animationSubtitle: 'Why caching repeated subproblems turns O(φⁿ) Fibonacci into O(n).',
    animationSteps: [
      {
        label: '1. Recurrence Definition',
        nodes: ['a_n = 3a_{n-1} - 2a_{n-2}', 'a₀ = 1, a₁ = 3', 'Char Eq: r²-3r+2=0', 'Roots r=1, 2'],
        active: 0,
        detail: 'Factor the characteristic polynomial (r − 1)(r − 2) = 0 to find roots r₁ = 1 and r₂ = 2.',
        formula: 'r² - 3r + 2 = (r - 1)(r - 2) = 0',
      },
      {
        label: '2. Solve Initial Conditions',
        nodes: ['a_n = A·1ⁿ + B·2ⁿ', 'A + B = 1', 'A + 2B = 3', 'A = -1, B = 2'],
        active: 1,
        detail: 'Match a₀ = 1 and a₁ = 3 to obtain the exact closed form a_n = 2^{n+1} − 1.',
        formula: 'a_n = 2^(n+1) - 1',
      },
      {
        label: '3. Naive Fib Explosion',
        nodes: ['fib(5)', 'fib(4) + fib(3)', 'Recomputes fib(2)', 'O(1.618ⁿ) Calls!'],
        active: 2,
        detail: 'Naive recursion recomputes overlapping subproblems exponentially many times.',
      },
      {
        label: '4. Memoisation → O(n)',
        nodes: ['Cache fib(k)', 'Each k Computed Once', 'O(n) Time', 'Instant Exact ✓'],
        active: 3,
        detail: 'Memoisation (top-down DP) stores each solved subproblem once, slashing work to linear time.',
      },
    ],
    labPrompt:
      'Compare call counts of naive vs. memoised Fibonacci, and verify the closed-form solution a_n = 2^{n+1} − 1 for the recurrence a_n = 3a_{n−1} − 2a_{n−2}.',
    starterCode: `# Week 9 Lab: Naive vs. Memoised Fibonacci & Closed-Form Recurrence
from functools import lru_cache

naive_calls = 0
def fib_naive(n):
    global naive_calls
    naive_calls += 1
    return n if n <= 1 else fib_naive(n - 1) + fib_naive(n - 2)

memo_calls = 0
@lru_cache(maxsize=None)
def fib_memo(n):
    global memo_calls
    memo_calls += 1
    return n if n <= 1 else fib_memo(n - 1) + fib_memo(n - 2)

v1, v2 = fib_naive(15), fib_memo(15)
print(f"fib(15) = {v1} (match={v1 == v2}) | naive_calls={naive_calls}, memo_calls={memo_calls}")

# Verify recurrence a_n = 3*a_{n-1} - 2*a_{n-2}, a_0=1, a_1=3 vs. closed form 2^(n+1) - 1
a = [1, 3]
for _ in range(2, 10):
    a.append(3 * a[-1] - 2 * a[-2])
closed = [2 ** (n + 1) - 1 for n in range(10)]
print("Recurrence matches closed form for n=0..9:", a == closed)
print("a_9 =", a[9])
`,
    labChecks: [
      {
        id: 'dm9-fib',
        label: 'Compute fib(15) = 610 with matching naive and memoised values',
        hint: 'Check fib(15) = 610 (match=True).',
        verify: (_c, out) => out.includes('fib(15) = 610 (match=True)'),
      },
      {
        id: 'dm9-calls',
        label: 'Observe exponential naive calls (1973) vs. linear memo calls (16)',
        hint: 'Memoisation computes each state 0..15 exactly once.',
        verify: (_c, out) => out.includes('naive_calls=1973, memo_calls=16'),
      },
      {
        id: 'dm9-closed',
        label: 'Verify closed form a_n = 2^(n+1) − 1 for n = 0..9 (a_9 = 1023)',
        hint: 'Both recurrence list and closed-form list match exactly.',
        verify: (_c, out) => out.includes('Recurrence matches closed form for n=0..9: True') && out.includes('a_9 = 1023'),
      },
    ],
    quizzes: [
      {
        id: 'dm9-q1',
        question: 'What is the characteristic equation for the recurrence a_n = 5a_{n−1} − 6a_{n−2}?',
        options: ['r² − 5r + 6 = 0', 'r² + 5r − 6 = 0', '5r − 6 = 0', 'r³ − 5r + 6 = 0'],
        correctIndex: 0,
        explanation: 'Rewriting a_n − 5a_{n−1} + 6a_{n−2} = 0 gives r² − 5r + 6 = (r − 2)(r − 3) = 0.',
      },
      {
        id: 'dm9-q2',
        question: 'Which sequence is encoded by the ordinary generating function G(x) = 1 / (1 − 2x)?',
        options: ['1, 2, 4, 8, 16, … (2ⁿ)', '1, 1, 1, 1, …', '0, 1, 2, 3, 4, …', '1, 2, 6, 24, … (n!)'],
        correctIndex: 0,
        explanation: 'Geometric series expansion gives 1 / (1 − 2x) = Σ_{n≥0} (2x)ⁿ = Σ_{n≥0} 2ⁿ xⁿ.',
      },
      {
        id: 'dm9-q3',
        question: 'Why is naive recursive Fibonacci fib(n) = fib(n−1) + fib(n−2) inefficient for n = 40?',
        options: [
          'It recomputes identical subproblems an exponential number of times',
          'Python cannot add large integers',
          'Fibonacci numbers are irrational',
          'It uses O(n²) memory',
        ],
        correctIndex: 0,
        explanation: 'Memoisation or bottom-up iteration eliminates redundant subproblem calls, reducing time to O(n).',
      },
    ],
    proofNote:
      'Once a candidate closed form is derived via characteristic roots, Strong Induction formally proves it holds for all n ≥ 0.',
  },

  10: {
    week: 10,
    summary:
      'Simplify Boolean functions using algebraic laws and Karnaugh maps, build combinational circuits (Half-Adder and Full-Adder), and distinguish Python logical vs. bitwise operators.',
    concepts: [
      {
        heading: 'Boolean Algebra Laws, SOP/POS & Karnaugh Maps',
        body: 'Boolean algebra operates on {0, 1} with AND (·), OR (+), and NOT (′). Key laws include Idempotence (x + x = x), Absorption (x + x·y = x), Complement (x + x′ = 1, x·x′ = 0), and Duality. Every Boolean function can be written canonically as a Sum of Products (SOP of minterms) or simplified visually using Karnaugh maps (grouping adjacent 1s in powers of 2).',
      },
      {
        heading: 'Combinational Circuits: Half-Adder & Full-Adder',
        body: 'Digital arithmetic is built directly from logic gates:',
        bullets: [
          'Half-Adder (inputs A, B): Sum = A ⊕ B, Carry = A · B.',
          'Full-Adder (inputs A, B, C_in): Sum = A ⊕ B ⊕ C_in, C_out = (A · B) + (C_in · (A ⊕ B)).',
          'Python Bitwise vs. Logical: `&`, `|`, `^`, `~` act bit-by-bit on integers; `and`, `or`, `not` perform short-circuit boolean logic.',
        ],
      },
    ],
    animationTitle: 'Full-Adder Combinational Logic Circuit Flow',
    animationSubtitle: 'Adding three 1-bit inputs (A=1, B=1, C_in=1) → Sum=1, C_out=1.',
    animationSteps: [
      {
        label: '1. Input Bits',
        nodes: ['A = 1', 'B = 1', 'C_in = 1', 'Target: 1+1+1=3 (11₂)'],
        active: 0,
        detail: 'Feed three single-bit operands (A, B, carry-in) into the combinational circuit.',
      },
      {
        label: '2. First Half-Adder',
        nodes: ['A ⊕ B = 0', 'A · B = 1', 'Partial Sum = 0', 'Carry₁ = 1'],
        active: 1,
        detail: 'XOR produces partial sum 1 ⊕ 1 = 0 while AND detects carry 1 · 1 = 1.',
        formula: 'S₁ = A ⊕ B, C₁ = A · B',
      },
      {
        label: '3. Combine with C_in',
        nodes: ['Sum = S₁ ⊕ C_in = 1', 'C₂ = S₁ · C_in = 0', 'OR Carries', 'C_out = C₁ | C₂ = 1'],
        active: 2,
        detail: 'Second XOR adds C_in to get final Sum = 1; OR combines carries to get C_out = 1.',
        formula: 'Sum = A ⊕ B ⊕ C_in',
      },
      {
        label: '4. Exhaustive Verification',
        nodes: ['All 2³ = 8 Cases', '(C_out<<1)+Sum', 'Equals A+B+C_in', 'Circuit Verified ✓'],
        active: 3,
        detail: 'Checking all 8 input triples proves the Full-Adder matches integer addition everywhere.',
      },
    ],
    labPrompt:
      'Simulate Half-Adder and Full-Adder circuits in Python, exhaustively verify all 8 Full-Adder truth-table rows against integer addition, and compare bitwise vs. logical operators.',
    starterCode: `# Week 10 Lab: Half-Adder, Full-Adder & Bitwise vs. Logical Operators
from itertools import product

def half_adder(a, b):
    return a ^ b, a & b  # (sum_bit, carry_bit)

def full_adder(a, b, cin):
    s1, c1 = half_adder(a, b)
    s_out, c2 = half_adder(s1, cin)
    return s_out, c1 | c2

all_ok = True
for a, b, cin in product([0, 1], repeat=3):
    s, cout = full_adder(a, b, cin)
    if (cout * 2 + s) != (a + b + cin):
        all_ok = False

print("Full-Adder verified on all 8 combinations:", all_ok)
print("Full-Adder(1, 1, 1) -> (sum, cout) =", full_adder(1, 1, 1))

# Bitwise (&) vs. Logical (and) on integers 6 (0b110) and 3 (0b011)
print(f"Bitwise 6 & 3 = {6 & 3} (0b{6 & 3:03b}) | Logical 6 and 3 = {6 and 3}")
`,
    labChecks: [
      {
        id: 'dm10-fa',
        label: 'Exhaustively verify Full-Adder on all 8 binary triples',
        hint: 'Check Full-Adder verified on all 8 combinations: True.',
        verify: (_c, out) => out.includes('Full-Adder verified on all 8 combinations: True'),
      },
      {
        id: 'dm10-111',
        label: 'Confirm Full-Adder(1, 1, 1) outputs (sum=1, cout=1)',
        hint: '1 + 1 + 1 = 3 = 11₂.',
        verify: (_c, out) => out.includes('Full-Adder(1, 1, 1) -> (sum, cout) = (1, 1)'),
      },
      {
        id: 'dm10-bit',
        label: 'Distinguish bitwise 6 & 3 (= 2) from logical 6 and 3 (= 3)',
        hint: 'Bitwise AND operates on bits (110 & 011 = 010 = 2).',
        verify: (_c, out) => out.includes('Bitwise 6 & 3 = 2') && out.includes('Logical 6 and 3 = 3'),
      },
    ],
    quizzes: [
      {
        id: 'dm10-q1',
        question: 'By the Absorption Law of Boolean Algebra, x + (x · y) simplifies to:',
        options: ['x', 'y', 'x · y', '1'],
        correctIndex: 0,
        explanation: 'x + xy = x(1 + y) = x · 1 = x.',
      },
      {
        id: 'dm10-q2',
        question: 'Which gate computes the Sum bit of a Half-Adder for inputs A and B?',
        options: ['XOR (A ⊕ B)', 'AND (A · B)', 'OR (A + B)', 'NAND'],
        correctIndex: 0,
        explanation: '1 + 1 produces Sum = 0 (with Carry = 1), matching XOR rather than OR.',
      },
      {
        id: 'dm10-q3',
        question: 'What is the result of the Python bitwise expression `5 ^ 3` (binary 101 XOR 011)?',
        options: ['1', '6', '7', '15'],
        correctIndex: 1,
        explanation: '101₂ XOR 011₂ = 110₂ = 6.',
      },
    ],
    proofNote:
      'Because Boolean domains are finite ({0, 1}ⁿ), exhaustive truth-table checking IS a valid mathematical proof of circuit equivalence.',
  },

  11: {
    week: 11,
    summary:
      'Model networks as graphs, verify the Handshaking Lemma, run BFS/DFS and nonnegative shortest paths, and distinguish Euler paths from Hamilton paths and graph colouring.',
    concepts: [
      {
        heading: 'Degrees, Handshaking Lemma & Traversals',
        body: 'A graph G = (V, E) consists of vertices V and edges E. The Handshaking Lemma proves Σ_{v ∈ V} deg(v) = 2|E| (every undirected edge touches 2 endpoints), immediately implying every graph has an even number of odd-degree vertices.',
        bullets: [
          'BFS (Queue): Explores layer by layer; finds unweighted shortest paths in O(|V| + |E|).',
          'DFS (Stack/Recursion): Explores deep branches first; detects cycles and connected components.',
          'Dijkstra’s Algorithm (Min-Heap): Finds shortest paths when all edge weights are nonnegative (≥ 0).',
        ],
      },
      {
        heading: 'Euler vs. Hamilton Paths & Bipartite Colouring',
        body: 'An Euler circuit visits every EDGE once (exists in a connected graph iff every vertex has even degree — easy to check in O(|V| + |E|)!). A Hamilton cycle visits every VERTEX once (NP-complete in general!). A graph is 2-colourable (bipartite) iff it contains no odd-length cycle.',
      },
    ],
    animationTitle: 'Graph Handshaking, BFS Layers & Euler vs. Hamilton',
    animationSubtitle: 'Exploring unweighted shortest paths and structural graph theorems.',
    animationSteps: [
      {
        label: '1. Handshaking Lemma',
        nodes: ['|V| = 5 Nodes', '|E| = 6 Edges', 'Σ deg(v) = 12', '12 == 2 × 6 ✓'],
        active: 0,
        detail: 'Summing all vertex degrees always equals exactly twice the number of undirected edges.',
        formula: 'Σ_{v ∈ V} deg(v) = 2|E|',
      },
      {
        label: '2. BFS Layer 0 → 1',
        nodes: ['Queue: [Gate]', 'Visit Hub (d=1)', 'Visit Lab (d=1)', 'Shortest Hops'],
        active: 1,
        detail: 'BFS discovers all 1-hop neighbours before any 2-hop neighbour.',
      },
      {
        label: '3. Dijkstra Nonnegative',
        nodes: ['Pop Min Dist u', 'Relax u → v', 'd[u]+w < d[v]?', 'Update Heap ✓'],
        active: 2,
        detail: 'With nonnegative weights, once a vertex is popped from the min-heap, its shortest distance is final.',
      },
      {
        label: '4. Euler vs. Hamilton',
        nodes: ['Euler: Every Edge', 'Check Even Degrees', 'Hamilton: Every Vertex', '2-Color: No Odd Cycle'],
        active: 3,
        detail: 'Degree parity solves Eulerian traversal instantly, whereas Hamiltonian cycles remain computationally hard.',
      },
    ],
    labPrompt:
      'Model a weighted campus network in Python, verify the Handshaking Lemma, run BFS for minimum hops, and run Dijkstra for shortest weighted distance.',
    starterCode: `# Week 11 Lab: Campus Graph — Handshaking Lemma, BFS & Dijkstra
import heapq
from collections import deque

graph = {
    "Gate": [("Library", 4), ("Lab", 2)],
    "Library": [("Gate", 4), ("Lab", 1), ("Hall", 5)],
    "Lab": [("Gate", 2), ("Library", 1), ("Hall", 8)],
    "Hall": [("Library", 5), ("Lab", 8)],
}

# 1. Verify Handshaking Lemma: sum(deg) == 2 * |E|
deg_sum = sum(len(nbrs) for nbrs in graph.values())
num_edges = deg_sum // 2
print(f"Handshaking check: sum(deg)={deg_sum}, 2*|E|={2 * num_edges}, match={deg_sum == 2 * num_edges}")

# 2. Unweighted BFS shortest hops from Gate
dist_hops = {"Gate": 0}
q = deque(["Gate"])
while q:
    u = q.popleft()
    for v, _ in graph[u]:
        if v not in dist_hops:
            dist_hops[v] = dist_hops[u] + 1
            q.append(v)
print("BFS hops Gate -> Hall:", dist_hops["Hall"])

# 3. Dijkstra nonnegative shortest path from Gate
dist = {u: float("inf") for u in graph}
dist["Gate"] = 0
pq = [(0, "Gate")]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        continue
    for v, w in graph[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))
print("Dijkstra shortest weight Gate -> Hall:", dist["Hall"])
`,
    labChecks: [
      {
        id: 'dm11-handshake',
        label: 'Verify Handshaking Lemma (sum(deg) = 10 == 2 × 5 edges)',
        hint: '5 undirected edges have total degree sum 10.',
        verify: (_c, out) => out.includes('sum(deg)=10, 2*|E|=10, match=True'),
      },
      {
        id: 'dm11-bfs',
        label: 'Compute minimum unweighted hops Gate → Hall (= 2)',
        hint: 'Gate -> Library -> Hall takes 2 hops.',
        verify: (_c, out) => out.includes('BFS hops Gate -> Hall: 2'),
      },
      {
        id: 'dm11-dijk',
        label: 'Compute shortest weighted path Gate → Lab → Library → Hall (= 8)',
        hint: '2 + 1 + 5 = 8 beats 4 + 5 = 9 and 2 + 8 = 10!',
        verify: (_c, out) => out.includes('Dijkstra shortest weight Gate -> Hall: 8'),
      },
    ],
    quizzes: [
      {
        id: 'dm11-q1',
        question: 'By the Handshaking Lemma, can a simple undirected graph have 5 vertices with degrees [3, 3, 2, 2, 1]?',
        options: [
          'No, because the sum of degrees is 11 (odd), which is impossible since Σ deg(v) = 2|E| must be even',
          'Yes, with 5 edges',
          'Yes, with 11 edges',
          'Only if the graph is weighted',
        ],
        correctIndex: 0,
        explanation: 'Degree sum must be even; 3+3+2+2+1 = 11 is odd, so no such graph exists.',
      },
      {
        id: 'dm11-q2',
        question: 'When does a connected undirected graph have an Euler circuit (visiting every edge once and returning to start)?',
        options: [
          'If and only if every vertex has even degree',
          'If and only if it has no cycles',
          'Whenever |V| is prime',
          'Whenever all weights are equal',
        ],
        correctIndex: 0,
        explanation: 'Euler’s theorem guarantees an Euler circuit iff the graph is connected and every vertex has even degree.',
      },
      {
        id: 'dm11-q3',
        question: 'A graph is bipartite (2-colourable) if and only if:',
        options: [
          'It contains no cycle of odd length',
          'Every vertex has degree 2',
          'It is a complete graph K_n',
          'It has weighted edges',
        ],
        correctIndex: 0,
        explanation: 'Odd cycles (like a triangle K_3) require at least 3 colours; all graphs without odd cycles are 2-colourable.',
      },
    ],
    proofNote:
      'Notice how Gate → Lab → Library → Hall uses 3 hops (weight 8) while Gate → Library → Hall uses 2 hops (weight 9) — proving BFS optimizes hop count while Dijkstra optimizes total weight!',
  },

  12: {
    week: 12,
    summary:
      'Prove equivalent tree properties (|E| = |V| − 1), traverse binary expression trees (preorder, inorder, postorder), and construct Minimum Spanning Trees with Kruskal’s algorithm.',
    concepts: [
      {
        heading: 'Trees & Expression Tree Traversals',
        body: 'A tree is a connected acyclic undirected graph. Any two of (connected, acyclic, |E| = |V| − 1) automatically imply the third! Rooted binary trees represent arithmetic expressions where leaves are operands and internal nodes are operators:',
        bullets: [
          'Preorder (Root, Left, Right): Prefix notation (+ * 2 3 4).',
          'Inorder (Left, Root, Right): Infix notation ((2 * 3) + 4).',
          'Postorder (Left, Right, Root): Postfix / RPN notation (2 3 * 4 +) — ideal for stack evaluation.',
        ],
      },
      {
        heading: 'Spanning Trees & Kruskal’s MST Algorithm',
        body: 'A spanning tree connects all |V| vertices of a connected graph using exactly |V| − 1 edges with zero cycles. Kruskal’s greedy algorithm sorts all edges by weight ascending and adds an edge whenever it connects two different components (checked cleanly with Union-Find / Disjoint Sets) until |V| − 1 edges are chosen.',
      },
    ],
    animationTitle: 'Kruskal’s Greedy Minimum Spanning Tree Construction',
    animationSubtitle: 'Sorting edges by weight and skipping any edge that forms a cycle.',
    animationSteps: [
      {
        label: '1. Sort Edges Ascending',
        nodes: ['(B,C): 1', '(A,B): 2', '(A,C): 3', '(C,D): 4'],
        active: 0,
        detail: 'Sort all weighted edges from lightest to heaviest; each vertex starts in its own component.',
      },
      {
        label: '2. Add (B,C) & (A,B)',
        nodes: ['Add (B,C) w=1 ✓', 'Add (A,B) w=2 ✓', 'No Cycle!', 'Edges: 2 / 3'],
        active: 1,
        detail: 'Both edges connect separate components, merging {A, B, C} with total weight 3.',
      },
      {
        label: '3. Reject Cycle Edge (A,C)',
        nodes: ['Test (A,C) w=3', 'find(A) == find(C)', 'Forms Cycle! ✗', 'Skip Edge'],
        active: 2,
        detail: 'Union-Find immediately detects A and C are already connected, preventing a cycle.',
      },
      {
        label: '4. Add (C,D) → MST Done',
        nodes: ['Add (C,D) w=4 ✓', '|E| = |V| - 1 = 3', 'Total Weight = 7', 'Optimal MST ✓'],
        active: 3,
        detail: 'Stopping at |V| − 1 = 3 edges yields a guaranteed Minimum Spanning Tree of weight 1 + 2 + 4 = 7.',
        formula: '|E_MST| = |V| - 1',
      },
    ],
    labPrompt:
      'Traverse a binary expression tree for `(2 * 3) + 4` in preorder, inorder, and postorder, and implement Kruskal’s MST algorithm with Union-Find.',
    starterCode: `# Week 12 Lab: Binary Expression Tree & Kruskal's MST
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

# Expression tree for (2 * 3) + 4
root = Node("+", Node("*", Node("2"), Node("3")), Node("4"))

def preorder(n):  return [] if not n else [n.val] + preorder(n.left) + preorder(n.right)
def inorder(n):   return [] if not n else inorder(n.left) + [n.val] + inorder(n.right)
def postorder(n): return [] if not n else postorder(n.left) + postorder(n.right) + [n.val]

print("Preorder :", " ".join(preorder(root)))
print("Inorder  :", " ".join(inorder(root)))
print("Postorder:", " ".join(postorder(root)))

# Kruskal's MST on 4 vertices (A, B, C, D)
edges = [(1, "B", "C"), (2, "A", "B"), (3, "A", "C"), (4, "C", "D"), (6, "B", "D")]
parent = {v: v for v in "ABCD"}
def find(x):
    while parent[x] != x:
        x = parent[x]
    return x

mst, total_w = [], 0
for w, u, v in sorted(edges):
    ru, rv = find(u), find(v)
    if ru != rv:
        parent[ru] = rv
        mst.append((u, v, w))
        total_w += w

print(f"MST edges ({len(mst)}): {mst} | Total weight: {total_w}")
`,
    labChecks: [
      {
        id: 'dm12-post',
        label: 'Output correct Postorder traversal: 2 3 * 4 +',
        hint: 'Postorder visits Left, Right, Root.',
        verify: (_c, out) => out.includes('Postorder: 2 3 * 4 +'),
      },
      {
        id: 'dm12-mst-count',
        label: 'Verify MST has exactly |V| − 1 = 3 edges',
        hint: '4 vertices require 3 edges for a spanning tree.',
        verify: (_c, out) => out.includes('MST edges (3):'),
      },
      {
        id: 'dm12-mst-w',
        label: 'Compute minimum total spanning weight = 7',
        hint: 'Edges (B,C)=1, (A,B)=2, (C,D)=4 sum to 7 (skipping cycle edge (A,C)=3).',
        verify: (_c, out) => out.includes('Total weight: 7'),
      },
    ],
    quizzes: [
      {
        id: 'dm12-q1',
        question: 'Every tree with n ≥ 1 vertices has exactly how many edges?',
        options: ['n', 'n − 1', 'n + 1', 'n(n − 1) / 2'],
        correctIndex: 1,
        explanation: 'A connected acyclic graph on n vertices always has exactly n − 1 edges (proved by induction on n).',
      },
      {
        id: 'dm12-q2',
        question: 'Which traversal of a binary expression tree outputs Reverse Polish (Postfix) notation?',
        options: ['Preorder', 'Inorder', 'Postorder', 'Level-order'],
        correctIndex: 2,
        explanation: 'Postorder visits both operand subtrees before outputting the operator.',
      },
      {
        id: 'dm12-q3',
        question: 'In Kruskal’s algorithm, why is a candidate edge (u, v) skipped if find(u) == find(v)?',
        options: [
          'Adding it would create a cycle, violating the tree property',
          'Its weight is negative',
          'The graph is disconnected',
          'u and v have odd degrees',
        ],
        correctIndex: 0,
        explanation: 'Vertices in the same Union-Find component already have a path between them, so adding (u, v) closes a cycle.',
      },
    ],
    proofNote:
      'The Cut Property formally proves why Kruskal’s greedy choice (always picking the lightest edge crossing a cut) is guaranteed to belong to a Minimum Spanning Tree.',
  },

  13: {
    week: 13,
    summary:
      'Apply probability axioms, Bayes’ theorem, expectation/variance, and the Binomial distribution, and design Deterministic Finite Automata (DFAs) that recognize regular string patterns.',
    concepts: [
      {
        heading: 'Discrete Probability, Bayes & Binomial Distribution',
        body: 'Kolmogorov’s axioms require P(E) ∈ [0, 1], P(S) = 1, and P(A ∪ B) = P(A) + P(B) for disjoint events. Two events are independent iff P(A ∩ B) = P(A)P(B) — completely different from mutually exclusive (where P(A ∩ B) = 0)!',
        bullets: [
          'Binomial(n, p): P(X = k) = C(n, k) p^k (1 − p)^{n−k}, with E[X] = np and Var(X) = np(1 − p).',
          'Bayes’ Theorem: P(A|B) = P(B|A)P(A) / P(B).',
        ],
      },
      {
        heading: 'Deterministic Finite Automata (DFAs)',
        body: 'A DFA is a 5-tuple (Q, Σ, δ, q₀, F): finite states Q, alphabet Σ, deterministic transition function δ: Q × Σ → Q, start state q₀, and accepting states F. A string is accepted iff reading all its symbols ends in F.',
      },
    ],
    animationTitle: 'DFA Accepting Binary Strings Ending in "01"',
    animationSubtitle: 'Tracing input "1001" through states q₀ → q₁ (saw 0) → q₂ (saw 01, ACCEPT).',
    animationSteps: [
      {
        label: '1. Start at q₀, Read "1"',
        nodes: ['(q₀) Start', 'Read "1" → q₀', '(q₁) Saw 0', '((q₂)) Saw 01'],
        active: 0,
        detail: 'On input "1" from q₀, we have not seen a "0" yet, so the DFA stays in q₀.',
      },
      {
        label: '2. Read "0" → Enter q₁',
        nodes: ['(q₀)', 'Read "0" →', '(q₁) Active', '((q₂)) Accept'],
        active: 2,
        detail: 'Seeing "0" moves to q₁, remembering that the most recent symbol is 0.',
      },
      {
        label: '3. Read "0" → Stay in q₁',
        nodes: ['(q₀)', 'Self-loop "0"', '(q₁) Still Saw 0', '((q₂)) Accept'],
        active: 2,
        detail: 'Another "0" keeps the last symbol as 0, so the automaton loops back to q₁.',
      },
      {
        label: '4. Read "1" → Accept ((q₂))',
        nodes: ['(q₀)', '(q₁)', 'Read "1" →', '((q₂)) ACCEPTED ✓'],
        active: 3,
        detail: 'Input ends in accepting state q₂, proving "1001" ends in "01"!',
        formula: 'δ*(q₀, "1001") = q₂ ∈ F',
      },
    ],
    labPrompt:
      'Compare exact Binomial(n=10, p=0.5) probabilities against a seeded Monte Carlo simulation, and implement a DFA accepting binary strings ending in "01".',
    starterCode: `# Week 13 Lab: Binomial Probability vs. Simulation & Ends-with-01 DFA
import math, random

# 1. Exact Binomial(n=10, p=0.5) for k=5 vs. seeded simulation
n, p, k = 10, 0.5, 5
exact_p = math.comb(n, k) * (p ** k) * ((1 - p) ** (n - k))

random.seed(42)
trials = 10000
hits = sum(1 for _ in range(trials) if sum(1 for _ in range(n) if random.random() < p) == k)
sim_p = hits / trials
print(f"Binomial(10, 0.5) P(X=5): exact={exact_p:.4f}, simulated={sim_p:.4f}")

# 2. Deterministic Finite Automaton accepting binary strings ending in "01"
delta = {
    "q0": {"0": "q1", "1": "q0"},
    "q1": {"0": "q1", "1": "q2"},
    "q2": {"0": "q1", "1": "q0"},
}
def dfa_accepts(bits):
    state = "q0"
    for ch in bits:
        state = delta[state][ch]
    return state == "q2"

for s in ("1001", "01", "1010", "000"):
    print(f"DFA('{s}') -> {dfa_accepts(s)}")
`,
    labChecks: [
      {
        id: 'dm13-binom',
        label: 'Compute exact Binomial P(X=5) = 0.2461 and close simulated estimate',
        hint: 'C(10,5) / 2¹⁰ = 252 / 1024 = 0.2461.',
        verify: (_c, out) => out.includes('exact=0.2461'),
      },
      {
        id: 'dm13-accept',
        label: 'Accept binary strings ending in "01" ("1001", "01")',
        hint: 'Both DFA("1001") and DFA("01") return True.',
        verify: (_c, out) => out.includes("DFA('1001') -> True") && out.includes("DFA('01') -> True"),
      },
      {
        id: 'dm13-reject',
        label: 'Reject strings not ending in "01" ("1010", "000")',
        hint: 'Both DFA("1010") and DFA("000") return False.',
        verify: (_c, out) => out.includes("DFA('1010') -> False") && out.includes("DFA('000') -> False"),
      },
    ],
    quizzes: [
      {
        id: 'dm13-q1',
        question: 'Can two events A and B with P(A) > 0 and P(B) > 0 be BOTH mutually exclusive AND independent?',
        options: [
          'No — mutually exclusive means P(A ∩ B) = 0, whereas independence requires P(A ∩ B) = P(A)P(B) > 0',
          'Yes, always',
          'Yes, whenever P(A) = P(B)',
          'Only in Binomial distributions',
        ],
        correctIndex: 0,
        explanation: 'If A and B cannot happen together, knowing A occurred forces P(B|A) = 0 ≠ P(B), so they are strongly dependent!',
      },
      {
        id: 'dm13-q2',
        question: 'For a Binomial random variable X ~ Binomial(n = 20, p = 0.3), what is its expected value E[X]?',
        options: ['3', '6', '14', '20'],
        correctIndex: 1,
        explanation: 'E[X] = n · p = 20 × 0.3 = 6.',
      },
      {
        id: 'dm13-q3',
        question: 'In a Deterministic Finite Automaton (DFA), how many outgoing transitions exist from each state for each alphabet symbol?',
        options: ['Exactly one', 'Zero or more', 'At least two', 'Depends on string length'],
        correctIndex: 0,
        explanation: 'Determinism means δ: Q × Σ → Q is a total single-valued function.',
      },
    ],
    proofNote:
      'Seeded simulation illustrates the Law of Large Numbers empirically; exact combinatorial probability C(n,k)p^k(1-p)^(n-k) provides the analytical ground truth.',
  },

  14: {
    week: 14,
    summary:
      'Integrate logic, sets, relations, counting, graphs, trees, and probability into a cohesive discrete mathematical model, complete the Integrated Project Studio, and take the Final Mock Exam.',
    concepts: [
      {
        heading: 'Selecting the Right Discrete Structure',
        body: 'Real computing systems combine multiple discrete structures seamlessly:',
        bullets: [
          'Timetable Scheduling: Graph vertices = exams, edges = student conflicts → Graph Colouring bounds minimum time slots.',
          'Network Reliability: Weighted graph + Spanning Trees (MST) + Independent edge-failure probabilities.',
          'Access Control & Protocol Verification: Propositional/Predicate Logic + Sets/Relations + DFA state machines.',
        ],
      },
      {
        heading: 'Consolidating Proofs, Code & Limitations',
        body: 'In your Week 14 Integrated Project Studio (10%) and 70% Final Mock Examination, always state explicit assumptions, supply manual derivations alongside Python verification, test boundary cases, and explain what your model simplifies.',
      },
    ],
    animationTitle: 'Integrated Discrete Modelling & Verification Workflow',
    animationSubtitle: 'Connecting mathematical formulation, manual derivation, and Python testing.',
    animationSteps: [
      {
        label: '1. Formalize Objects',
        nodes: ['Real Problem', 'Define Sets/Graph', 'State Assumptions', 'Formal Model'],
        active: 0,
        detail: 'Translate the domain problem (e.g., exam conflicts) into precise mathematical objects.',
      },
      {
        label: '2. Manual Derivations',
        nodes: ['Derive ≥2 Results', 'Chromatic Bound', 'Proof / Formula', 'General Truth ✓'],
        active: 1,
        detail: 'Prove or derive key bounds manually — establishing general validity beyond finite tests.',
      },
      {
        label: '3. Python Verification',
        nodes: ['Implement Model', 'Normal Cases', 'Boundary / Edge', 'Reproducible ✓'],
        active: 2,
        detail: 'Run clean Python 3 code to compute concrete instances and stress-test edge cases.',
      },
      {
        label: '4. Report & Defend',
        nodes: ['Export Report', 'State Limitations', '70% Final Exam', 'Mastery Ready ✓'],
        active: 3,
        detail: 'Present derivations, code evidence, and honest limitations in your technical report.',
      },
    ],
    labPrompt:
      'Model a 4-course exam timetable conflict graph in Python, compute its maximum degree, and find a valid greedy graph colouring (minimum exam time slots).',
    starterCode: `# Week 14 Lab: Exam Timetable Conflict Graph & Greedy Colouring
# Edge (u, v) means at least one student takes both courses u and v
conflicts = {
    "Math": ["Python", "Logic"],
    "Python": ["Math", "Logic", "Graphs"],
    "Logic": ["Math", "Python"],
    "Graphs": ["Python"],
}

# Greedy graph colouring to assign conflict-free exam slots
slot_of = {}
for course in sorted(conflicts, key=lambda c: -len(conflicts[c])):
    used = {slot_of[nbr] for nbr in conflicts[course] if nbr in slot_of}
    slot = 1
    while slot in used:
        slot += 1
    slot_of[course] = slot

# Verify no two conflicting courses share a slot
valid = all(slot_of[u] != slot_of[v] for u, nbrs in conflicts.items() for v in nbrs)
print("Assigned exam slots:", slot_of)
print(f"Minimum slots used: {max(slot_of.values())} | Conflict-free: {valid}")
`,
    labChecks: [
      {
        id: 'dm14-valid',
        label: 'Verify assigned timetable has zero student conflicts',
        hint: 'Conflict-free: True must hold across every edge.',
        verify: (_c, out) => out.includes('Conflict-free: True'),
      },
      {
        id: 'dm14-k3',
        label: 'Match chromatic number χ(G) = 3 (forced by triangle Math-Python-Logic)',
        hint: 'A 3-clique requires at least 3 distinct slots.',
        verify: (_c, out) => out.includes('Minimum slots used: 3'),
      },
      {
        id: 'dm14-all',
        label: 'Assign a slot to all 4 courses cleanly',
        hint: 'Math, Python, Logic, and Graphs should all appear in slot_of.',
        verify: (_c, out) =>
          out.includes('Math') && out.includes('Python') && out.includes('Logic') && out.includes('Graphs'),
      },
    ],
    quizzes: [
      {
        id: 'dm14-q1',
        question: 'In a timetable conflict graph containing a triangle (3 mutually conflicting courses), what is a guaranteed lower bound on the number of exam time slots?',
        options: ['1 slot', '2 slots', 'At least 3 slots (clique number ω(G) = 3)', '6 slots'],
        correctIndex: 2,
        explanation: 'The chromatic number χ(G) is always ≥ the clique number ω(G); 3 mutually conflicting courses need 3 distinct slots.',
      },
      {
        id: 'dm14-q2',
        question: 'Which statement best captures the relationship between Python testing and mathematical proof?',
        options: [
          'Python testing explores finite examples and catches counterexamples, while formal proof establishes truth for all valid cases',
          'Python testing replaces all mathematical proofs',
          'Proofs are unnecessary if 100 unit tests pass',
          'Python cannot be used in discrete mathematics',
        ],
        correctIndex: 0,
        explanation: 'Computation and formal proof are complementary: code checks finite cases; proofs guarantee universal validity.',
      },
      {
        id: 'dm14-q3',
        question: 'In the Integrated Project rubric, what combined weight do Mathematical Formulation (30%) and Formal Reasoning (30%) carry?',
        options: ['30%', '50%', '60%', '85%'],
        correctIndex: 2,
        explanation: 'Mathematical formulation (30%) + manual reasoning (30%) = 60% of the project grade.',
      },
    ],
    proofNote:
      'Because {Math, Python, Logic} forms a 3-clique K₃, we have a manual proof that χ(G) ≥ 3; our Python colouring exhibits a valid 3-colouring, proving χ(G) = 3 exactly!',
  },
};
