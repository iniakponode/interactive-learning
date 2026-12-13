import type { Diagram } from "../components/common/ConceptDiagram";

// The figures follow the concept card order for each week.
export const CONCEPT_DIAGRAMS: Record<number, [Diagram, Diagram]> = {
  1: [
    {
      title: "Countable values and continuous measurements",
      caption: "Discrete values are separated. A continuous model can represent any value in an interval.",
      headers: ["Quantity","Possible values","Model"],
      rows: [
        ["Students in a room","0, 1, 2, …","Discrete"],
        ["Marks rounded to whole points","0, 1, …, 100","Discrete"],
        ["Idealised elapsed time","Any real value at least zero","Continuous"],
      ],
    },
    {
      title: "Expand a binary number by place value",
      caption: "From right to left, the weights are powers of two. The total for binary 1011 is 11.",
      headers: ["Place weight","Digit","Contribution"],
      rows: [
        ["8","1","8"],
        ["4","0","0"],
        ["2","1","2"],
        ["1","1","1"],
      ],
    },
  ],
  2: [
    {
      title: "When is an implication false?",
      caption: "The implication fails when its premise is true and its conclusion is false.",
      headers: ["p, q","p ⇒ q"],
      rows: [
        ["True, True","True"],
        ["True, False","False"],
        ["False, True","True"],
        ["False, False","True"],
      ],
    },
    {
      title: "Check De Morgan’s law by rows",
      caption: "The middle and last columns match for every possible assignment.",
      headers: ["p, q","Not (p and q)","(not p) or (not q)"],
      rows: [
        ["True, True","False","False"],
        ["True, False","True","True"],
        ["False, True","True","True"],
        ["False, False","True","True"],
      ],
    },
  ],
  3: [
    {
      title: "Negating a quantified claim",
      caption: "Swap the quantifier and negate the condition. Look for a counterexample to an all-claim.",
      headers: ["Claim","Negation"],
      rows: [
        ["Every record has a valid ID","Some record lacks a valid ID."],
        ["Some path joins A to B","No path joins A to B."],
      ],
    },
    {
      title: "Use a contrapositive proof",
      caption: "For integers, it is enough to prove that odd n gives odd n² in order to prove that even n² implies even n.",
      steps: ["Assume n is odd","Write n = 2k + 1","Expand n² = 4k² + 4k + 1","Conclude n² is odd"],
    },
  ],
  4: [
    {
      title: "Compare set results for A={1,2} and B={2,3}",
      caption: "A union keeps distinct elements from both sets. An intersection keeps only shared elements.",
      headers: ["Operation","Result"],
      rows: [
        ["A ∪ B","{1, 2, 3}"],
        ["A ∩ B","{2}"],
        ["A minus B","{1}"],
        ["Power set of A","{∅, {1}, {2}, {1, 2}}"],
      ],
    },
    {
      title: "Count a shared group once",
      caption: "Add the two group counts and subtract membership counted twice.",
      headers: ["Group","Students","Contribution"],
      rows: [
        ["Studying Python","18","+18"],
        ["Studying C++","12","+12"],
        ["Studying both","5","−5"],
        ["Studying either","25","Total"],
      ],
    },
  ],
  5: [
    {
      title: "Compare equivalence with partial order",
      caption: "Both example relations are reflexive and transitive, but their remaining defining property differs.",
      headers: ["Relation","Extra property","Example"],
      rows: [
        ["Same remainder modulo 3","Symmetric","4 and 7 belong to the same class"],
        ["Divisibility on positive integers","Antisymmetric","2 divides 6, but 6 does not divide 2"],
      ],
    },
    {
      title: "Trace a function’s arrows",
      caption: "For f from {a,b,c} to {1,2,3}, no output is repeated and every target is used. The arrows can be reversed.",
      headers: ["Input","Mapped value","Inverse arrow"],
      rows: [
        ["a","2","2 → a"],
        ["b","3","3 → b"],
        ["c","1","1 → c"],
      ],
    },
  ],
  6: [
    {
      title: "Euclid reduces the pair at each step",
      caption: "Divide and carry the previous divisor and the new remainder forward. The last nonzero remainder is the greatest common divisor.",
      headers: ["Dividend","Divisor","Remainder"],
      rows: [
        ["48","18","12"],
        ["18","12","6"],
        ["12","6","0"],
      ],
    },
    {
      title: "Read congruence as equal remainder",
      caption: "These positive numbers are congruent modulo 5 because each leaves remainder 2.",
      headers: ["Value","Division by 5","Remainder"],
      rows: [
        ["2","0 remainder 2","2"],
        ["7","1 remainder 2","2"],
        ["12","2 remainder 2","2"],
      ],
    },
  ],
  7: [
    {
      title: "Induction extends a statement one step at a time",
      caption: "For the sum of the first n positive integers, the base case n=1 works. Adding k+1 converts k(k+1)/2 into (k+1)(k+2)/2.",
      steps: ["Prove the base case","Assume the formula for k","Add the next term k + 1","Derive the formula for k + 1"],
    },
    {
      title: "Prove a loop invariant at three points",
      caption: "Let total hold the sum of the first i items. Termination also requires progress toward the loop limit.",
      headers: ["Point","What to show"],
      rows: [
        ["Before the loop","i = 0 and total = 0"],
        ["After a pass","Adding one item updates total and i"],
        ["At exit","i equals the number of items, so total is the result"],
      ],
    },
  ],
  8: [
    {
      title: "Does order matter in the answer?",
      caption: "Choose two distinct items from A, B and C. The ordered selection treats AB and BA as different.",
      headers: ["Task","Examples","Count"],
      rows: [
        ["Choose a pair","AB, AC, BC","3"],
        ["Choose a first and second item","AB, AC, BA, BC, CA, CB","6"],
      ],
    },
    {
      title: "Find the pigeonhole guarantee",
      caption: "Every object is placed in one box. The argument guarantees a shared box without saying which one.",
      steps: ["Assign 13 students to birth months","There are 12 month categories","At least one category contains 2 or more students"],
    },
  ],
  9: [
    {
      title: "Build a recurrence one term at a time",
      caption: "Use a₀=1 and aₙ=2aₙ₋₁ for n ≥ 1. The characteristic multiplier here is 2.",
      headers: ["n","Rule used","aₙ"],
      rows: [
        ["0","Initial value","1"],
        ["1","2 × 1","2"],
        ["2","2 × 2","4"],
        ["3","2 × 4","8"],
      ],
    },
    {
      title: "Read a generating function by coefficients",
      caption: "The power of x stores the sequence index. For the all-ones sequence, the formal series is 1 + x + x² + … .",
      headers: ["Index n","Term in series","Coefficient"],
      rows: [
        ["0","1","1"],
        ["1","x","1"],
        ["2","x²","1"],
        ["3","x³","1"],
      ],
    },
  ],
  10: [
    {
      title: "See which inputs make an expression true",
      caption: "For F = A AND NOT B, only one row is 1. That row gives the product term A AND NOT B.",
      headers: ["A, B","NOT B","F"],
      rows: [
        ["0, 0","1","0"],
        ["0, 1","0","0"],
        ["1, 0","1","1"],
        ["1, 1","0","0"],
      ],
    },
    {
      title: "A half-adder produces sum and carry",
      caption: "The sum bit uses XOR. The carry bit uses AND.",
      headers: ["A, B","Sum","Carry"],
      rows: [
        ["0, 0","0","0"],
        ["0, 1","1","0"],
        ["1, 0","1","0"],
        ["1, 1","0","1"],
      ],
    },
  ],
  11: [
    {
      title: "The same edge contributes to two degrees",
      caption: "For the undirected path A–B–C, degrees sum to 4, equal to twice the number of edges.",
      headers: ["Vertex","Neighbours","Degree"],
      rows: [
        ["A","B","1"],
        ["B","A, C","2"],
        ["C","B","1"],
      ],
    },
    {
      title: "Tell edge and vertex trails apart",
      caption: "Use the constraint in the question to decide which path or colouring property to test.",
      headers: ["Term","What must be covered"],
      rows: [
        ["Euler trail","Use every edge exactly once"],
        ["Hamilton path","Visit every vertex exactly once"],
        ["Bipartite colouring","Assign each edge endpoints of different colours"],
      ],
    },
  ],
  12: [
    {
      title: "Three traversals of one expression tree",
      caption: "For (a + b) × c, multiplication is the root and addition is its left child.",
      headers: ["Traversal","Visit order","Notation"],
      rows: [
        ["Preorder","× + a b c","Prefix"],
        ["Inorder","(a + b) × c","Infix with grouping"],
        ["Postorder","a b + c ×","Postfix"],
      ],
    },
    {
      title: "Trace Kruskal’s algorithm on a triangle",
      caption: "Process edges from smallest weight upward. The selected edges connect all three vertices with total weight 3.",
      headers: ["Edge and weight","Decision","Reason"],
      rows: [
        ["A–B, 1","Keep","Connects two components"],
        ["B–C, 2","Keep","Connects remaining component"],
        ["A–C, 4","Skip","Would close a cycle"],
      ],
    },
  ],
  13: [
    {
      title: "Count equally likely outcomes for two fair coin flips",
      caption: "For the event exactly one head, sum the probabilities of HT and TH to obtain 1/2.",
      headers: ["Heads","Outcomes","Probability"],
      rows: [
        ["0","TT","1/4"],
        ["1","HT, TH","1/2"],
        ["2","HH","1/4"],
      ],
    },
    {
      title: "Trace a DFA that accepts even numbers of ones",
      caption: "Start in Even. Reading 0 leaves the parity unchanged. Reading 1 toggles it. The input 101 ends in an accepting state.",
      headers: ["Symbol just read","State afterward"],
      rows: [
        ["Start","Even"],
        ["First 1","Odd"],
        ["0","Odd"],
        ["Last 1","Even"],
      ],
    },
  ],
  14: [
    {
      title: "Match the representation to the evidence you need",
      caption: "A mathematical model makes an assumption explicit. Choose the representation that makes the operation or proof clearest.",
      headers: ["Problem","Model","Question to answer"],
      rows: [
        ["Routes between buildings","Graph","Is there a path?"],
        ["Prerequisites","Directed ordering","Which tasks come first?"],
        ["Binary strings with constraints","Finite automaton","Is the final state accepting?"],
      ],
    },
    {
      title: "Connect an argument with a program trace",
      caption: "A run illustrates an argument. An invariant or proof explains why it applies to all valid inputs.",
      steps: ["State the claim and assumptions","Give the proof or invariant","Trace the code on a normal and edge input","State a limitation of the model or test"],
    },
  ],
};
