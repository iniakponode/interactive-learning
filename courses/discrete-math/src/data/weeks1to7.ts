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
    summary:
      'Distinguish discrete and continuous models, interpret summation/product and floor/ceiling notation, and convert integers across binary, octal, decimal, and hexadecimal.',
    concepts: [
      {
        heading: 'Discrete vs. Continuous & Number Sets',
        body: 'Discrete mathematics studies countable, separate objects (bits, integers, packets, graph vertices), whereas continuous mathematics studies smooth quantities (real-valued signals, calculus). Core number sets are ℕ (natural numbers), ℤ (integers), ℚ (rationals), and ℝ (reals).',
        bullets: [
          'Floor ⌊x⌋: largest integer ≤ x (e.g., ⌊3.7⌋ = 3, ⌊−2.3⌋ = −3).',
          'Ceiling ⌈x⌉: smallest integer ≥ x (e.g., ⌈3.2⌉ = 4, ⌈−2.3⌉ = −2).',
          'Summation Σ_{i=1}^{n} i = n(n+1)/2 and Product Π_{i=1}^{n} i = n!.',
        ],
      },
      {
        heading: 'Positional Number Bases & Python Arithmetic',
        body: 'Computers store values in binary (base 2), grouped conveniently into octal (base 8, 3 bits) and hexadecimal (base 16, 4 bits). In Python, integer floor division `//` rounds toward −∞ (matching mathematical floor!), and `%` keeps the sign of the divisor.',
        callout:
          'Watch negative integers: in Python, -7 // 3 == -3 and -7 % 3 == 2 because (-3)*3 + 2 = -7.',
      },
    ],
    animationTitle: 'Repeated Division Decimal-to-Binary Conversion',
    animationSubtitle: 'Converting decimal 13₁₀ to binary 1101₂ via remainders read bottom-up.',
    animationSteps: [
      {
        label: '1. Divide 13 ÷ 2',
        nodes: ['13 ÷ 2 = 6', 'Rem = 1 (LSB)', 'Quotient = 6', 'Bits: ...1'],
        active: 0,
        detail: 'Divide 13 by 2: quotient is 6, remainder 1 becomes the least significant bit.',
        formula: '13 = 6 × 2 + 1',
      },
      {
        label: '2. Divide 6 ÷ 2',
        nodes: ['6 ÷ 2 = 3', 'Rem = 0', 'Quotient = 3', 'Bits: ...01'],
        active: 1,
        detail: 'Divide 6 by 2: quotient is 3, remainder is 0.',
        formula: '6 = 3 × 2 + 0',
      },
      {
        label: '3. Divide 3 ÷ 2',
        nodes: ['3 ÷ 2 = 1', 'Rem = 1', 'Quotient = 1', 'Bits: ...101'],
        active: 2,
        detail: 'Divide 3 by 2: quotient is 1, remainder is 1.',
        formula: '3 = 1 × 2 + 1',
      },
      {
        label: '4. Divide 1 ÷ 2 → Read Up',
        nodes: ['1 ÷ 2 = 0', 'Rem = 1 (MSB)', 'Stop (q = 0)', '13₁₀ = 1101₂ ✓'],
        active: 3,
        detail: 'Reading remainders from last to first gives 1101₂ = 8 + 4 + 0 + 1 = 13₁₀.',
        formula: '1·2³ + 1·2² + 0·2¹ + 1·2⁰ = 13',
      },
    ],
    labPrompt:
      'Convert integers between decimal, binary, octal, and hexadecimal; test floor/modulo on negative inputs; and verify the finite sum Σ_{i=1}^{100} i = 5050.',
    starterCode: `# Week 1 Lab: Base Conversions, Negative Floor/Mod & Finite Sums
import math

n = 255
print(f"Decimal {n} -> bin={bin(n)}, oct={oct(n)}, hex={hex(n)}")
print(f"Parse hex 0xFF -> {int('FF', 16)}")

# Negative floor division & remainder check
q, r = -7 // 3, -7 % 3
print(f"-7 // 3 = {q}, -7 % 3 = {r}, check: {q * 3 + r}")
print(f"floor(-2.3) = {math.floor(-2.3)}, ceil(-2.3) = {math.ceil(-2.3)}")

# Finite arithmetic sum
k = 100
loop_sum = sum(range(1, k + 1))
formula_sum = k * (k + 1) // 2
print(f"Sum 1..{k}: loop={loop_sum}, formula={formula_sum}, match={loop_sum == formula_sum}")
`,
    labChecks: [
      {
        id: 'dm1-bases',
        label: 'Convert 255 to binary (0b11111111), octal (0o377), and hex (0xff)',
        hint: 'Check bin(255), oct(255), and hex(255) output.',
        verify: (_c, out) => out.includes('0b11111111') && out.includes('0o377') && out.includes('0xff'),
      },
      {
        id: 'dm1-neg',
        label: 'Verify negative floor division (-7 // 3 = -3, -7 % 3 = 2)',
        hint: 'Python floor division rounds toward negative infinity.',
        verify: (_c, out) => out.includes('-7 // 3 = -3, -7 % 3 = 2'),
      },
      {
        id: 'dm1-sum',
        label: 'Confirm finite sum 1..100 equals 5050 via loop and closed form',
        hint: 'Check loop=5050, formula=5050, match=True.',
        verify: (_c, out) => out.includes('loop=5050, formula=5050, match=True'),
      },
    ],
    quizzes: [
      {
        id: 'dm1-q1',
        question: 'What is the value of ⌊−2.3⌋ (the floor of −2.3)?',
        options: ['−2', '−3', '2', '3'],
        correctIndex: 1,
        explanation: 'Floor returns the greatest integer ≤ x; since −3 ≤ −2.3 < −2, ⌊−2.3⌋ = −3.',
      },
      {
        id: 'dm1-q2',
        question: 'What is the hexadecimal representation of binary 1111 1111₂ (decimal 255)?',
        options: ['FE', 'FF', '100', 'F0'],
        correctIndex: 1,
        explanation: 'Each 4-bit nibble 1111₂ equals 15 = F₁₆, so 1111 1111₂ = FF₁₆.',
      },
      {
        id: 'dm1-q3',
        question: 'What is the closed-form value of Σ_{i=1}^{n} i?',
        options: ['n(n + 1) / 2', 'n²', '2^n − 1', 'n!'],
        correctIndex: 0,
        explanation: 'Gauss’s identity gives 1 + 2 + … + n = n(n + 1)/2.',
      },
    ],
    proofNote:
      'Testing n = 100 confirms the identity for one finite case; Week 7 proves Σ_{i=1}^{n} i = n(n+1)/2 for ALL n ∈ ℕ using Mathematical Induction.',
  },

  2: {
    week: 2,
    summary:
      'Master propositional connectives (¬, ∧, ∨, ⊕, →, ↔), truth tables, tautologies, De Morgan’s laws, contrapositives, and valid rules of inference.',
    concepts: [
      {
        heading: 'Connectives, Implication & Equivalence',
        body: 'A proposition is a declarative statement that is strictly True or False. Implication p → q is false ONLY when p is True and q is False; it is logically equivalent to ¬p ∨ q and to its contrapositive ¬q → ¬p.',
        bullets: [
          'Converse of p → q is q → p (NOT equivalent!).',
          'Inverse of p → q is ¬p → ¬q (NOT equivalent!).',
          'Contrapositive of p → q is ¬q → ¬p (ALWAYS logically equivalent!).',
        ],
      },
      {
        heading: 'De Morgan’s Laws & Rules of Inference',
        body: 'De Morgan’s laws negate compound expressions cleanly: ¬(p ∧ q) ≡ ¬p ∨ ¬q and ¬(p ∨ q) ≡ ¬p ∧ ¬q. Valid arguments (such as Modus Ponens: from p and p → q infer q; Modus Tollens: from ¬q and p → q infer ¬p) guarantee that whenever all premises are true, the conclusion must be true.',
        callout:
          'Beware the Fallacy of Affirming the Consequent: knowing p → q and q does NOT prove p!',
      },
    ],
    animationTitle: 'De Morgan’s Law & Truth-Table Equivalence Verification',
    animationSubtitle: 'Checking ¬(p ∧ q) ≡ (¬p ∨ ¬q) across all 2² = 4 truth assignments.',
    animationSteps: [
      {
        label: '1. Enumerate 2ⁿ Rows',
        nodes: ['(T, T)', '(T, F)', '(F, T)', '(F, F)'],
        active: 0,
        detail: 'With 2 propositional variables (p, q), there are exactly 2² = 4 possible truth rows.',
      },
      {
        label: '2. Evaluate LHS ¬(p ∧ q)',
        nodes: ['T∧T→F', 'T∧F→T', 'F∧T→T', 'F∧F→T'],
        active: 1,
        detail: 'Compute p ∧ q first, then negate each result to obtain [F, T, T, T].',
        formula: 'LHS = ¬(p ∧ q)',
      },
      {
        label: '3. Evaluate RHS ¬p ∨ ¬q',
        nodes: ['F∨F→F', 'F∨T→T', 'T∨F→T', 'T∨T→T'],
        active: 2,
        detail: 'Negate p and q separately, then take their disjunction to obtain [F, T, T, T].',
        formula: 'RHS = ¬p ∨ ¬q',
      },
      {
        label: '4. Tautology Confirmed',
        nodes: ['Row 1: F↔F ✓', 'Row 2: T↔T ✓', 'Row 3: T↔T ✓', 'Row 4: T↔T ✓'],
        active: 3,
        detail: 'Because LHS ↔ RHS is True in EVERY row, ¬(p ∧ q) ≡ ¬p ∨ ¬q is a proven tautology.',
      },
    ],
    labPrompt:
      'Use itertools.product to generate a truth table verifying De Morgan’s law and evaluate a boolean access-control policy.',
    starterCode: `# Week 2 Lab: Truth Tables, De Morgan & Access-Control Rule
from itertools import product

de_morgan_holds = True
print("p     q     | not(p and q) | (not p) or (not q)")
for p, q in product([True, False], repeat=2):
    lhs = not (p and q)
    rhs = (not p) or (not q)
    if lhs != rhs:
        de_morgan_holds = False
    print(f"{str(p):5} {str(q):5} | {str(lhs):12} | {str(rhs)}")

print("De Morgan tautology verified:", de_morgan_holds)

# Access control: allow if (is_admin) OR (is_verified AND NOT is_locked)
def can_access(is_admin, is_verified, is_locked):
    return is_admin or (is_verified and not is_locked)

allowed_cases = sum(1 for a, v, l in product([True, False], repeat=3) if can_access(a, v, l))
print(f"Access-control allowed states: {allowed_cases} / 8")
`,
    labChecks: [
      {
        id: 'dm2-demorgan',
        label: 'Verify De Morgan’s law across all 4 truth rows',
        hint: 'Ensure De Morgan tautology verified: True is printed.',
        verify: (_c, out) => out.includes('De Morgan tautology verified: True'),
      },
      {
        id: 'dm2-rows',
        label: 'Display all 4 truth-table rows cleanly',
        hint: 'Both True/True -> False and False/False -> True should appear.',
        verify: (_c, out) => out.includes('True  True') && out.includes('False False'),
      },
      {
        id: 'dm2-access',
        label: 'Count exact allowed states (5 / 8) for the access-control rule',
        hint: '4 admin states + 1 non-admin verified-unlocked state = 5 / 8.',
        verify: (_c, out) => out.includes('Access-control allowed states: 5 / 8'),
      },
    ],
    quizzes: [
      {
        id: 'dm2-q1',
        question: 'When is the conditional proposition p → q FALSE?',
        options: [
          'Only when p is True and q is False',
          'Whenever p is False',
          'Whenever p and q have the same truth value',
          'Only when both p and q are False',
        ],
        correctIndex: 0,
        explanation: 'An implication fails only when a true hypothesis leads to a false conclusion.',
      },
      {
        id: 'dm2-q2',
        question: 'Which statement is ALWAYS logically equivalent to p → q?',
        options: ['q → p (converse)', '¬p → ¬q (inverse)', '¬q → ¬p (contrapositive)', 'p ∧ ¬q'],
        correctIndex: 2,
        explanation: 'Every implication has the exact same truth table as its contrapositive ¬q → ¬p.',
      },
      {
        id: 'dm2-q3',
        question: 'By De Morgan’s Law, ¬(p ∨ q) is logically equivalent to:',
        options: ['¬p ∧ ¬q', '¬p ∨ ¬q', 'p ∧ q', 'p → ¬q'],
        correctIndex: 0,
        explanation: 'Negating an OR flips it to an AND of the negated operands: ¬(p ∨ q) ≡ ¬p ∧ ¬q.',
      },
    ],
    proofNote:
      'For propositional logic with n variables, exhaustive truth-table checking over all 2ⁿ rows IS a complete proof because the domain of truth assignments is finite!',
  },

  3: {
    week: 3,
    summary:
      'Translate statements using universal (∀) and existential (∃) quantifiers, negate nested quantifiers accurately, construct formal proofs, and disprove false conjectures with counterexamples.',
    concepts: [
      {
        heading: 'Predicates, Quantifiers & Negation',
        body: 'A predicate P(x) becomes a proposition when x is bound by a quantifier over domain D: ∀x P(x) ("for all x") and ∃x P(x) ("there exists at least one x"). Order matters in nested quantifiers: ∀x ∃y (y > x) is true on ℤ, while ∃y ∀x (y > x) is false!',
        bullets: [
          'Generalized De Morgan: ¬(∀x P(x)) ≡ ∃x ¬P(x) and ¬(∃x P(x)) ≡ ∀x ¬P(x).',
          'A single counterexample x₀ with ¬P(x₀) completely disproves ∀x P(x).',
        ],
      },
      {
        heading: 'Core Proof Strategies',
        body: 'Choose the cleanest proof method for the theorem structure:',
        bullets: [
          'Direct Proof: Assume p, derive q through valid definitions and algebra.',
          'Proof by Contrapositive: Prove ¬q → ¬p instead of p → q (often much simpler for parity!).',
          'Proof by Contradiction: Assume p ∧ ¬q and derive an impossible statement (e.g., irrationality of √2).',
        ],
        callout:
          'Crucial Distinction: Passing `all(P(x) for x in range(1000))` in Python NEVER proves ∀x ∈ ℕ P(x); it only rules out counterexamples below 1000.',
      },
    ],
    animationTitle: 'Proof Strategy Selection & Counterexample Refutation',
    animationSubtitle: 'How universal claims are proved formally vs. refuted by one counterexample.',
    animationSteps: [
      {
        label: '1. Formalize Claim',
        nodes: ['Conjecture ∀n P(n)', 'Check Small Cases', 'Search Counterexample', 'Choose Proof'],
        active: 0,
        detail: 'Express the claim precisely with domain and quantifiers (e.g., Euler’s n² + n + 41 prime conjecture).',
      },
      {
        label: '2. Finite Test ≠ Proof',
        nodes: ['n=0..39: Prime ✓', 'Looks True!', 'Still NOT Proved!', 'Keep Testing'],
        active: 1,
        detail: 'n² + n + 41 is prime for 40 consecutive integers (n = 0..39), yet the universal claim is FALSE!',
      },
      {
        label: '3. Counterexample Found',
        nodes: ['Test n = 40', '40²+40+41 = 1681', '1681 = 41 × 41', 'DISPROVED ✗'],
        active: 2,
        detail: 'A single counterexample (n = 40, composite 41²) completely refutes ∀n ∈ ℕ, is_prime(n² + n + 41).',
        formula: '¬(∀n P(n)) ≡ ∃n ¬P(n)',
      },
      {
        label: '4. Formal General Proof',
        nodes: ['Direct / Contrapos.', 'Arbitrary Element x', 'Valid Deductive Steps', 'Q.E.D. ✓'],
        active: 3,
        detail: 'To prove a true universal statement over an infinite domain, reason about an arbitrary element x.',
      },
    ],
    labPrompt:
      'Use Python `all()` and `any()` over finite domains, then find the smallest counterexample to the classic false conjecture "n² + n + 41 is prime for all n ≥ 0".',
    starterCode: `# Week 3 Lab: Finite Quantifiers & Counterexample Search
def is_prime(n):
    if n < 2:
        return False
    return all(n % d != 0 for d in range(2, int(n ** 0.5) + 1))

domain = [2, 4, 6, 8, 10]
print("All even in domain:", all(x % 2 == 0 for x in domain))
print("Exists > 8 in domain:", any(x > 8 for x in domain))

# Search for smallest counterexample to: For all n >= 0, n^2 + n + 41 is prime
counterexample = None
for n in range(100):
    val = n * n + n + 41
    if not is_prime(val):
        counterexample = (n, val)
        break

print(f"Counterexample found: n={counterexample[0]}, value={counterexample[1]}")
`,
    labChecks: [
      {
        id: 'dm3-all',
        label: 'Verify universal quantifier all() on finite even domain',
        hint: 'All elements of [2,4,6,8,10] are even.',
        verify: (_c, out) => out.includes('All even in domain: True'),
      },
      {
        id: 'dm3-any',
        label: 'Verify existential quantifier any() on finite domain',
        hint: '10 > 8 satisfies the existential predicate.',
        verify: (_c, out) => out.includes('Exists > 8 in domain: True'),
      },
      {
        id: 'dm3-ce',
        label: 'Find smallest counterexample n=40 (value=1681 = 41²)',
        hint: 'At n=40, 40² + 40 + 41 = 1681 is divisible by 41.',
        verify: (_c, out) => out.includes('Counterexample found: n=40, value=1681'),
      },
    ],
    quizzes: [
      {
        id: 'dm3-q1',
        question: 'What is the logical negation of ∀x ∈ D, P(x)?',
        options: ['∃x ∈ D, ¬P(x)', '∀x ∈ D, ¬P(x)', '∃x ∈ D, P(x)', '¬∃x ∈ D, P(x)'],
        correctIndex: 0,
        explanation: 'To deny that P holds for all x, it suffices that there exists at least one x where P is false.',
      },
      {
        id: 'dm3-q2',
        question: 'In a proof by contrapositive of "If n² is even, then n is even", what do you assume and prove?',
        options: [
          'Assume n is odd, and prove n² is odd',
          'Assume n is even, and prove n² is even',
          'Assume n² is odd, and prove n is even',
          'Test n = 2, 4, 6 in Python',
        ],
        correctIndex: 0,
        explanation: 'The contrapositive of (n² even → n even) is (n odd → n² odd), which is immediate from (2k+1)² = 2(2k²+2k)+1.',
      },
      {
        id: 'dm3-q3',
        question: 'Why does testing a conjecture for n = 1, 2, …, 1,000,000 in Python NOT constitute a proof for all n ∈ ℕ?',
        options: [
          'ℕ is infinite, so a counterexample could still exist beyond 1,000,000',
          'Python cannot loop to 1,000,000',
          'Counterexamples only occur for negative numbers',
          'Finite testing proves every statement',
        ],
        correctIndex: 0,
        explanation: 'Finite verification checks only a bounded subset; general proofs must cover every element of the infinite domain.',
      },
    ],
    proofNote:
      'Euler’s polynomial n² + n + 41 is the most famous reminder in discrete mathematics that 40 consecutive passing tests do not make a universal theorem!',
  },

  4: {
    week: 4,
    summary:
      'Perform set operations (∪, ∩, −, Δ), compute power sets and Cartesian products, verify Inclusion–Exclusion, and introduce countable vs. uncountable infinity.',
    concepts: [
      {
        heading: 'Set Operations, Power Sets & Cartesian Products',
        body: 'A set is an unordered collection of distinct elements. For finite sets A and B:',
        bullets: [
          'Power Set P(A): set of all subsets of A, with cardinality |P(A)| = 2^|A|.',
          'Cartesian Product A × B = {(a, b) | a ∈ A, b ∈ B}, with |A × B| = |A| · |B|.',
          'Symmetric Difference A Δ B = (A − B) ∪ (B − A) = elements in exactly one of A or B.',
        ],
      },
      {
        heading: 'Inclusion–Exclusion & Countability',
        body: 'Inclusion–Exclusion prevents double-counting overlapping sets: |A ∪ B| = |A| + |B| − |A ∩ B|. A set is countable if it is finite or in bijection with ℕ (e.g., ℤ and ℚ are countable, whereas ℝ is uncountable by Cantor’s diagonal argument).',
      },
    ],
    animationTitle: 'Power Set Growth & Inclusion–Exclusion Counting',
    animationSubtitle: 'Avoiding double-counting when merging overlapping course enrollments.',
    animationSteps: [
      {
        label: '1. Two Overlapping Sets',
        nodes: ['|A| = 4 (Math)', '|B| = 3 (Python)', '|A ∩ B| = 2', 'Naïve Sum = 7'],
        active: 0,
        detail: 'Adding |A| + |B| = 7 counts the 2 students taking BOTH courses twice.',
      },
      {
        label: '2. Subtract Overlap',
        nodes: ['|A| + |B| = 7', '− |A ∩ B| = -2', '|A ∪ B| = 5', 'Exact Count ✓'],
        active: 1,
        detail: 'Subtracting |A ∩ B| once corrects the double-count cleanly.',
        formula: '|A ∪ B| = |A| + |B| - |A ∩ B|',
      },
      {
        label: '3. Power Set 2^|S|',
        nodes: ['S = {a, b, c}', 'Each Elem: In/Out', '2 × 2 × 2', '|P(S)| = 8 Subsets'],
        active: 2,
        detail: 'Each element has 2 independent binary choices (included or excluded), giving 2^|S| subsets.',
      },
      {
        label: '4. Cartesian Product',
        nodes: ['|A| = 3 Roles', '|B| = 2 Rooms', 'Ordered Pairs (a,b)', '|A × B| = 6 ✓'],
        active: 3,
        detail: 'Cartesian products model relational database tables and state-action pairs.',
      },
    ],
    labPrompt:
      'Analyse fictional student course registrations with Python sets, verify Inclusion–Exclusion, and enumerate the power set of a 3-element set.',
    starterCode: `# Week 4 Lab: Set Operations, Inclusion-Exclusion & Power Set
from itertools import combinations, product

math_students = {"Ada", "Bola", "Chidi", "Dami"}
py_students = {"Chidi", "Dami", "Efe"}

union_set = math_students | py_students
inter_set = math_students & py_students
sym_diff = math_students ^ py_students

inc_exc = len(math_students) + len(py_students) - len(inter_set)
print(f"|A union B| = {len(union_set)}, Inclusion-Exclusion = {inc_exc}, match={len(union_set) == inc_exc}")
print("Symmetric difference:", sorted(sym_diff))

# Power set of {1, 2, 3}
S = [1, 2, 3]
power_set = [tuple(c) for r in range(len(S) + 1) for c in combinations(S, r)]
print(f"|P(S)| = {len(power_set)} (2^3 = {2**len(S)})")
print("Cartesian product size |{a,b} x {1,2,3}| =", len(list(product(["a", "b"], [1, 2, 3]))))
`,
    labChecks: [
      {
        id: 'dm4-incexc',
        label: 'Verify Inclusion–Exclusion |A ∪ B| = 5',
        hint: '4 + 3 - 2 = 5.',
        verify: (_c, out) => out.includes('|A union B| = 5, Inclusion-Exclusion = 5, match=True'),
      },
      {
        id: 'dm4-powerset',
        label: 'Enumerate all 8 subsets of {1, 2, 3}',
        hint: '|P(S)| should equal 8 (2³).',
        verify: (_c, out) => out.includes('|P(S)| = 8 (2^3 = 8)'),
      },
      {
        id: 'dm4-cart',
        label: 'Verify Cartesian product cardinality = 6',
        hint: '2 × 3 = 6 ordered pairs.',
        verify: (_c, out) => out.includes('Cartesian product size |{a,b} x {1,2,3}| = 6'),
      },
    ],
    quizzes: [
      {
        id: 'dm4-q1',
        question: 'If a finite set S has 5 elements, how many subsets are in its power set P(S)?',
        options: ['10', '25', '32', '120'],
        correctIndex: 2,
        explanation: '|P(S)| = 2⁵ = 32 (including both ∅ and S itself).',
      },
      {
        id: 'dm4-q2',
        question: 'If |A| = 12, |B| = 9, and |A ∩ B| = 4, what is |A ∪ B|?',
        options: ['17', '21', '25', '15'],
        correctIndex: 0,
        explanation: 'By Inclusion–Exclusion, |A ∪ B| = 12 + 9 − 4 = 17.',
      },
      {
        id: 'dm4-q3',
        question: 'Which of the following infinite sets is UNCOUNTABLE?',
        options: ['Natural numbers ℕ', 'Integers ℤ', 'Rational numbers ℚ', 'Real numbers ℝ'],
        correctIndex: 3,
        explanation: 'Cantor’s diagonal argument proves no bijection exists between ℕ and ℝ.',
      },
    ],
    proofNote:
      'Set identities (like A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)) are proved generally by double inclusion: show x ∈ LHS ⇒ x ∈ RHS and x ∈ RHS ⇒ x ∈ LHS.',
  },

  5: {
    week: 5,
    summary:
      'Classify binary relations (reflexive, symmetric, antisymmetric, transitive), construct equivalence classes and partial orders, and analyse injective, surjective, and bijective functions.',
    concepts: [
      {
        heading: 'Relations: Equivalence Relations vs. Partial Orders',
        body: 'A binary relation R on set A is a subset R ⊆ A × A. Its core properties define two foundational CS structures:',
        bullets: [
          'Equivalence Relation (Reflexive + Symmetric + Transitive): Partitions A into disjoint equivalence classes (e.g., congruence mod m).',
          'Partial Order / Poset (Reflexive + Antisymmetric + Transitive): Models hierarchies & dependency DAGs (e.g., ≤, ⊆, divisibility), visualized by Hasse diagrams.',
        ],
      },
      {
        heading: 'Functions: Injective, Surjective, Bijective & Inverses',
        body: 'A function f: A → B maps every a ∈ A to a unique b ∈ B.',
        bullets: [
          'Injective (one-to-one): Distinct inputs map to distinct outputs (f(a₁)=f(a₂) ⇒ a₁=a₂).',
          'Surjective (onto): Every b ∈ B is hit by at least one a ∈ A.',
          'Bijective (both): Has a unique inverse function f⁻¹: B → A (essential for lossless encoding & encryption).',
        ],
      },
    ],
    animationTitle: 'Transitive Closure & Relation Classification',
    animationSubtitle: 'Testing reflexivity, symmetry, and computing transitive closure R⁺.',
    animationSteps: [
      {
        label: '1. Represent Pairs',
        nodes: ['A = {1, 2, 3}', '(1, 2) ∈ R', '(2, 3) ∈ R', 'Digraph Edges'],
        active: 0,
        detail: 'Model a finite relation R ⊆ A × A as a set of directed edges (a, b).',
      },
      {
        label: '2. Check Properties',
        nodes: ['Reflexive? (a,a)', 'Symmetric? (b,a)', 'Antisymmetric?', 'Transitive?'],
        active: 1,
        detail: 'Check whether self-loops exist, edges are bidirectional, and 2-hop paths have shortcuts.',
      },
      {
        label: '3. Transitive Closure',
        nodes: ['(1,2) & (2,3)', 'Missing (1,3)!', 'Add (1,3)', 'Closure R⁺ ✓'],
        active: 2,
        detail: 'Warshall’s / fixed-point iteration adds every implied indirect reachability edge (a, c).',
        formula: '(a,b) ∈ R ∧ (b,c) ∈ R ⇒ (a,c) ∈ R⁺',
      },
      {
        label: '4. Bijections & Inverses',
        nodes: ['1-to-1 (Injective)', 'Onto (Surjective)', 'Bijective f', 'Inverse f⁻¹ Exists ✓'],
        active: 3,
        detail: 'A function has a well-defined two-sided inverse if and only if it is bijective.',
      },
    ],
    labPrompt:
      'Represent a finite relation as a set of ordered pairs in Python, test reflexivity/symmetry/transitivity, and compute its transitive closure.',
    starterCode: `# Week 5 Lab: Relation Property Checker & Transitive Closure
A = {1, 2, 3}
R = {(1, 1), (2, 2), (3, 3), (1, 2), (2, 3)}

is_reflexive = all((a, a) in R for a in A)
is_symmetric = all((b, a) in R for (a, b) in R)
is_antisymmetric = all(a == b for (a, b) in R if (b, a) in R)
is_transitive = all((a, c) in R for (a, b) in R for (b2, c) in R if b == b2)

print(f"Reflexive={is_reflexive}, Symmetric={is_symmetric}, Antisymmetric={is_antisymmetric}, Transitive={is_transitive}")

# Compute transitive closure by fixed-point iteration
closure = set(R)
while True:
    added = {(a, c) for (a, b) in closure for (b2, c) in closure if b == b2} - closure
    if not added:
        break
    closure |= added

print("Added edges for transitive closure:", sorted(closure - R))
print("Closure is transitive:", all((a, c) in closure for (a, b) in closure for (b2, c) in closure if b == b2))
`,
    labChecks: [
      {
        id: 'dm5-props',
        label: 'Classify R as Reflexive=True, Symmetric=False, Antisymmetric=True, Transitive=False',
        hint: 'R has (1,2) and (2,3) without (1,3).',
        verify: (_c, out) =>
          out.includes('Reflexive=True, Symmetric=False, Antisymmetric=True, Transitive=False'),
      },
      {
        id: 'dm5-closure',
        label: 'Compute transitive closure adding edge (1, 3)',
        hint: '(1,2) and (2,3) imply (1,3).',
        verify: (_c, out) => out.includes('Added edges for transitive closure: [(1, 3)]'),
      },
      {
        id: 'dm5-valid',
        label: 'Confirm resulting closure is transitive',
        hint: 'Closure is transitive: True.',
        verify: (_c, out) => out.includes('Closure is transitive: True'),
      },
    ],
    quizzes: [
      {
        id: 'dm5-q1',
        question: 'Which three properties define an Equivalence Relation on a set A?',
        options: [
          'Reflexive, Symmetric, and Transitive',
          'Reflexive, Antisymmetric, and Transitive',
          'Injective, Surjective, and Bijective',
          'Irreflexive, Symmetric, and Finite',
        ],
        correctIndex: 0,
        explanation: 'Equivalence relations are reflexive, symmetric, and transitive, partitioning A into equivalence classes.',
      },
      {
        id: 'dm5-q2',
        question: 'When does a function f: A → B have a two-sided inverse function f⁻¹: B → A?',
        options: [
          'If and only if f is bijective (both injective and surjective)',
          'Whenever A is finite',
          'Whenever f is injective only',
          'Whenever f is constant',
        ],
        correctIndex: 0,
        explanation: 'Bijectivity guarantees every b ∈ B maps back to a unique a ∈ A.',
      },
      {
        id: 'dm5-q3',
        question: 'The subset relation ⊆ on a power set P(S) is a classic example of a:',
        options: ['Partial order (poset)', 'Equivalence relation', 'Symmetric relation', 'Bijection'],
        correctIndex: 0,
        explanation: '⊆ is reflexive (A⊆A), antisymmetric (A⊆B ∧ B⊆A ⇒ A=B), and transitive.',
      },
    ],
    proofNote:
      'Every equivalence relation on A induces a unique partition of A into non-empty disjoint equivalence classes — a foundational theorem used in quotient structures and DFA minimization.',
  },

  6: {
    week: 6,
    summary:
      'Compute GCD/LCM with the Euclidean and Extended Euclidean algorithms, find modular inverses, apply Fermat’s Little Theorem, and understand the math and limitations of toy RSA.',
    concepts: [
      {
        heading: 'Divisibility, Primes & Extended Euclidean Algorithm',
        body: 'The Fundamental Theorem of Arithmetic states every integer n > 1 factors uniquely into primes. Euclid’s algorithm finds gcd(a, b) in O(log min(a, b)) steps using gcd(a, b) = gcd(b, a mod b). The Extended Euclidean Algorithm also finds Bézout integers x, y such that ax + by = gcd(a, b).',
        callout:
          'A modular inverse a⁻¹ (mod m) exists if and only if gcd(a, m) = 1!',
      },
      {
        heading: 'Congruences, Fermat’s Little Theorem & Toy RSA',
        body: 'a ≡ b (mod m) means m divides (a − b). If p is prime and p ∤ a, Fermat’s Little Theorem states a^(p−1) ≡ 1 (mod p). Textbook RSA chooses primes p, q, sets n = pq and φ(n) = (p−1)(q−1), picks e coprime to φ(n), computes d = e⁻¹ mod φ(n), encrypts c = m^e mod n, and decrypts m = c^d mod n.',
        callout:
          'Security Warning: Small textbook RSA examples are strictly educational — production cryptography requires large random primes (≥2048-bit) and OAEP padding.',
      },
    ],
    animationTitle: 'Euclidean GCD & Toy Modular Exponentiation Flow',
    animationSubtitle: 'Tracing gcd(48, 18) and modular inverse encryption/decryption.',
    animationSteps: [
      {
        label: '1. gcd(48, 18)',
        nodes: ['48 = 2·18 + 12', 'Replace (48,18)', '→ (18, 12)', 'Remainder = 12'],
        active: 0,
        detail: 'Divide 48 by 18 to get remainder 12; gcd(48, 18) = gcd(18, 12).',
        formula: 'gcd(a, b) = gcd(b, a mod b)',
      },
      {
        label: '2. gcd(18, 12)',
        nodes: ['18 = 1·12 + 6', 'Replace (18,12)', '→ (12, 6)', 'Remainder = 6'],
        active: 1,
        detail: 'Divide 18 by 12 to get remainder 6.',
      },
      {
        label: '3. gcd(12, 6) → 6',
        nodes: ['12 = 2·6 + 0', 'Rem = 0 → Stop', 'gcd = 6 ✓', 'lcm = 48·18/6 = 144'],
        active: 2,
        detail: 'When remainder hits 0, the last non-zero divisor (6) is the exact GCD.',
      },
      {
        label: '4. Toy RSA Round-Trip',
        nodes: ['n = 11·13 = 143', 'e=7, d=103', 'c = m^e mod n', 'm = c^d mod n ✓'],
        active: 3,
        detail: 'Because e·d ≡ 1 (mod φ(n)), raising ciphertext c to power d recovers m mod n.',
        formula: '(m^e)^d ≡ m (mod n)',
      },
    ],
    labPrompt:
      'Implement Euclid’s GCD, a Sieve of Eratosthenes prime finder, and a strictly educational toy RSA round-trip using Python’s built-in `pow(base, exp, mod)`.',
    starterCode: `# Week 6 Lab: Euclid GCD, Prime Sieve & Toy Modular Cipher (Educational Only)
def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def sieve(limit):
    is_p = [True] * (limit + 1)
    is_p[0] = is_p[1] = False
    for p in range(2, int(limit ** 0.5) + 1):
        if is_p[p]:
            for mult in range(p * p, limit + 1, p):
                is_p[mult] = False
    return [i for i, flag in enumerate(is_p) if flag]

print(f"gcd(48, 18) = {gcd(48, 18)}")
primes_30 = sieve(30)
print(f"Primes <= 30 ({len(primes_30)}): {primes_30}")

# Toy RSA (strictly educational, NEVER production security!)
p, q = 11, 13
n = p * q
phi = (p - 1) * (q - 1)
e = 7
d = pow(e, -1, phi)  # modular inverse
msg = 42
cipher = pow(msg, e, n)
decrypted = pow(cipher, d, n)
print(f"Toy RSA: n={n}, d={d}, msg={msg} -> cipher={cipher} -> decrypted={decrypted}")
`,
    labChecks: [
      {
        id: 'dm6-gcd',
        label: 'Compute gcd(48, 18) = 6 via Euclid’s algorithm',
        hint: 'Verify Euclid’s loop returns 6.',
        verify: (_c, out) => out.includes('gcd(48, 18) = 6'),
      },
      {
        id: 'dm6-sieve',
        label: 'Find all 10 primes ≤ 30 using Sieve of Eratosthenes',
        hint: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29].',
        verify: (_c, out) => out.includes('Primes <= 30 (10):'),
      },
      {
        id: 'dm6-rsa',
        label: 'Complete toy RSA encrypt/decrypt round-trip recovering msg=42',
        hint: 'd = 103 (since 7 * 103 = 721 ≡ 1 mod 120) and decrypted = 42.',
        verify: (_c, out) => out.includes('d=103') && out.includes('decrypted=42'),
      },
    ],
    quizzes: [
      {
        id: 'dm6-q1',
        question: 'When does an integer a have a multiplicative inverse modulo m?',
        options: ['If and only if gcd(a, m) = 1', 'Whenever a < m', 'Whenever m is even', 'For every integer a'],
        correctIndex: 0,
        explanation: 'By Bézout’s identity, ax + my = 1 has an integer solution iff gcd(a, m) = 1.',
      },
      {
        id: 'dm6-q2',
        question: 'By Fermat’s Little Theorem, for prime p = 7 and a = 3, what is 3⁶ mod 7?',
        options: ['0', '1', '3', '6'],
        correctIndex: 1,
        explanation: 'Since 7 is prime and 7 ∤ 3, 3^(7−1) = 3⁶ ≡ 1 (mod 7).',
      },
      {
        id: 'dm6-q3',
        question: 'Why is textbook toy RSA with small primes (like p = 11, q = 13) completely insecure in practice?',
        options: [
          'Small moduli n = pq can be factored instantly, and unpadded textbook RSA is deterministic',
          'Modular exponentiation does not work for large numbers',
          'gcd(e, φ(n)) cannot be computed',
          'Python pow() only supports base 2',
        ],
        correctIndex: 0,
        explanation: 'Real RSA requires large cryptographically random primes (≥2048 bits) and randomized padding (OAEP).',
      },
    ],
    proofNote:
      'Euclid’s algorithm terminates in O(log b) steps because the remainder strictly shrinks by at least half every two iterations (Lamé’s theorem).',
  },

  7: {
    week: 7,
    summary:
      'Master ordinary, strong, and structural induction, verify recursive termination, prove iterative correctness with loop invariants, and complete the Mid-Semester Assessment.',
    concepts: [
      {
        heading: 'Ordinary, Strong & Structural Induction',
        body: 'Mathematical induction proves ∀n ≥ n₀ P(n) in two mandatory steps: (1) Base Case: prove P(n₀); (2) Inductive Step: assume the Inductive Hypothesis P(k) (or all P(n₀)…P(k) for Strong Induction) and prove P(k + 1). Structural induction extends this directly to recursive data structures (lists, trees, expressions).',
        callout:
          'Never skip the base case! Without a valid base case, you can "prove" false statements like n = n + 1.',
      },
      {
        heading: 'Loop Invariants & Partial vs. Total Correctness',
        body: 'A loop invariant I is a logical predicate that holds (1) Initialization (before loop starts), (2) Maintenance (preserved by every iteration), and (3) Termination (combined with loop exit condition, implies the desired postcondition). Partial correctness + guaranteed termination = Total correctness.',
      },
    ],
    animationTitle: 'Mathematical Induction Domino Chain & Loop Invariant',
    animationSubtitle: 'Base case + inductive step guarantees truth for every n ≥ 1.',
    animationSteps: [
      {
        label: '1. Base Case P(1)',
        nodes: ['Test n = 1', 'LHS = 1', 'RHS = 1(2)/2 = 1', 'Base Case Holds ✓'],
        active: 0,
        detail: 'First anchor the chain by proving the smallest case P(1) directly.',
        formula: 'P(1): 1 = 1(1+1)/2',
      },
      {
        label: '2. Inductive Hypothesis',
        nodes: ['Assume P(k) True', 'Σ_{1..k} i = k(k+1)/2', 'Target: P(k+1)', 'Add (k+1)'],
        active: 1,
        detail: 'Assume P(k) holds for an arbitrary integer k ≥ 1.',
      },
      {
        label: '3. Inductive Step P(k+1)',
        nodes: ['k(k+1)/2 + (k+1)', '= (k+1)(k+2)/2', 'Matches Formula!', 'P(k) ⇒ P(k+1) ✓'],
        active: 2,
        detail: 'Algebraically derive P(k+1) from P(k), proving every domino knocks down the next.',
        formula: 'k(k+1)/2 + (k+1) = (k+1)(k+2)/2',
      },
      {
        label: '4. Loop Invariant',
        nodes: ['Init: acc=0, i=0', 'Maint: acc=Σ_{1..i}', 'Variant n-i ↓ 0', 'Total Correctness ✓'],
        active: 3,
        detail: 'Loop invariant + decreasing variant proves both correctness and termination.',
      },
    ],
    labPrompt:
      'Compare recursive and iterative summation, assert a loop invariant on every iteration, and verify boundary cases (n = 0, n = 1, n = 10).',
    starterCode: `# Week 7 Lab: Induction, Recursion & Loop Invariant Verification
def sum_recursive(n):
    if n == 0:
        return 0
    return n + sum_recursive(n - 1)

def sum_iterative_with_invariant(n):
    acc = 0
    for i in range(1, n + 1):
        acc += i
        # Loop invariant: acc == i * (i + 1) // 2 after each step i
        assert acc == i * (i + 1) // 2, f"Invariant failed at i={i}"
    return acc

for test_n in (0, 1, 10):
    r_val = sum_recursive(test_n)
    i_val = sum_iterative_with_invariant(test_n)
    print(f"n={test_n:2d} -> recursive={r_val}, iterative={i_val}, match={r_val == i_val}")

print("All loop invariants verified cleanly!")
`,
    labChecks: [
      {
        id: 'dm7-base',
        label: 'Handle boundary case n = 0 cleanly (returns 0)',
        hint: 'Check n= 0 -> recursive=0, iterative=0, match=True.',
        verify: (_c, out) => out.includes('n= 0 -> recursive=0, iterative=0, match=True'),
      },
      {
        id: 'dm7-n10',
        label: 'Match recursive and iterative sums for n = 10 (returns 55)',
        hint: '10 * 11 / 2 = 55.',
        verify: (_c, out) => out.includes('n=10 -> recursive=55, iterative=55, match=True'),
      },
      {
        id: 'dm7-inv',
        label: 'Verify loop invariant holds at every iteration',
        hint: 'Confirm no AssertionError occurs and final message prints.',
        verify: (_c, out) => out.includes('All loop invariants verified cleanly!'),
      },
    ],
    quizzes: [
      {
        id: 'dm7-q1',
        question: 'When is Strong Induction preferred over ordinary induction?',
        options: [
          'When proving P(k + 1) requires assuming P(j) for multiple earlier values j ≤ k (e.g., prime factorization or Fibonacci bounds)',
          'When there is no base case',
          'When the domain is the real numbers ℝ',
          'Only when writing Python loops',
        ],
        correctIndex: 0,
        explanation: 'Strong induction lets you invoke P(n₀), …, P(k) — ideal whenever a value splits into smaller pieces of arbitrary size.',
      },
      {
        id: 'dm7-q2',
        question: 'What distinguishes Total Correctness from Partial Correctness of an algorithm?',
        options: [
          'Total correctness proves BOTH that the output is right if it stops AND that the algorithm is guaranteed to terminate',
          'Partial correctness allows wrong outputs',
          'Total correctness only tests 10 inputs',
          'They are identical terms',
        ],
        correctIndex: 0,
        explanation: 'An infinite loop is vacuously partially correct; total correctness requires a termination proof (e.g., a strictly decreasing nonnegative variant).',
      },
      {
        id: 'dm7-q3',
        question: 'Which three obligations must a Loop Invariant satisfy?',
        options: [
          'Initialization, Maintenance, and Termination',
          'Reflexivity, Symmetry, and Transitivity',
          'Base, Exponent, and Modulus',
          'Union, Intersection, and Complement',
        ],
        correctIndex: 0,
        explanation: 'The invariant holds initially, is preserved by each loop body execution, and yields the postcondition upon exit.',
      },
    ],
    proofNote:
      'Runtime `assert` statements verify the loop invariant on executed inputs; formal proof of Initialization + Maintenance establishes correctness for ALL valid inputs.',
  },
};
