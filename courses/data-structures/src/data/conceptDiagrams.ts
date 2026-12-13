import type { Diagram } from "../components/common/ConceptDiagram";

// The figures follow the concept card order for each week.
export const CONCEPT_DIAGRAMS: Record<number, Diagram[]> = {
  1: [
    {
      title: "The same values can answer different questions",
      caption: "Choose a structure for the operations you need to perform.",
      headers: ["Question","Organisation","Example"],
      rows: [
        ["What was the third score?","Indexed list","scores[2]"],
        ["What belongs to student S02?","Keyed record","records['S02']"],
        ["How are topics connected?","Graph","Topics connected by prerequisite edges"],
      ],
    },
    {
      title: "Trace the maximum algorithm",
      caption: "Start with the first item after checking that the list is nonempty.",
      headers: ["Item read","Comparison","Best afterward"],
      rows: [
        ["65","Initial value","65"],
        ["82","82 > 65","82"],
        ["71","71 ≤ 82","82"],
      ],
    },
    {
      title: "One list or two?",
      caption: "After either assignment shown, append 30 to b. The two rows are independent examples.",
      headers: ["Assignment","a after append","b after append"],
      rows: [
        ["b = a","[10, 20, 30]","[10, 20, 30]"],
        ["b = a.copy()","[10, 20]","[10, 20, 30]"],
      ],
    },
  ],
  2: [
    {
      title: "One queue interface, different storage",
      caption: "The caller asks for the next item without needing to know the representation.",
      headers: ["Operation","Interface promise","Implementation example"],
      rows: [
        ["enqueue(B)","Add B at the rear","Append to a deque"],
        ["dequeue()","Remove the oldest item","Pop from the left"],
        ["peek()","Read the next item without removal","Read the front position"],
      ],
    },
    {
      title: "An object guards its own state",
      caption: "Clients go through the public method. len(stack) can delegate to the stack’s length method without exposing storage.",
      steps: ["Caller runs stack.push(7)","Stack checks its rules","Internal collection stores 7","len(stack) reports item count"],
    },
    {
      title: "Test behaviour at the boundary",
      caption: "Tests should check the documented result as well as changes to the structure.",
      headers: ["Starting stack","Operation","Expected result"],
      rows: [
        ["[4, 8]","pop()","Returns 8; leaves [4]"],
        ["[4]","pop()","Returns 4; leaves []"],
        ["[]","pop()","Raises the documented empty-stack error"],
      ],
    },
  ],
  3: [
    {
      title: "Relate a loop to its input size",
      caption: "For this example the loop visits every element and performs one comparison per element.",
      headers: ["Number of elements n","Comparisons","Growth"],
      rows: [
        ["4","4","Linear"],
        ["8","8","Linear"],
        ["16","16","Linear"],
      ],
    },
    {
      title: "One costly resize among cheap appends",
      caption: "A growing array may occasionally move items to larger storage. Doubling capacity gives constant amortised append cost over a sequence.",
      headers: ["Append situation","Work in that append"],
      rows: [
        ["Space remains","Store one item"],
        ["Capacity is full","Allocate and copy old items, then store new item"],
        ["Many appends","Spread copying cost over the whole sequence"],
      ],
    },
  ],
  4: [
    {
      title: "Find an array slot from its index",
      caption: "For an illustrative fixed-width array starting at address 100 with four bytes per element, index 2 is at 100 + 2 × 4.",
      headers: ["Index","Address","Value"],
      rows: [
        ["0","100","11"],
        ["1","104","22"],
        ["2","108","33"],
      ],
    },
    {
      title: "Nested data can still be shared",
      caption: "Start with a = [[1], [2]]. After the copy, set a[0][0] = 9.",
      headers: ["Operation","New outer list?","Copy reads at [0][0]"],
      rows: [
        ["b = a.copy()","Yes","9 (inner list shared)"],
        ["b = deepcopy(a)","Yes","1 (inner list copied)"],
      ],
    },
  ],
  5: [
    {
      title: "Follow next links from the head",
      caption: "The tail reference points to the final node. A missing next link marks the end.",
      steps: ["head refers to node A","A.next refers to node B","B.next refers to node C","C is tail and C.next is None"],
    },
    {
      title: "Insert after a node without losing the rest",
      caption: "Connect the new node to B before changing A’s link. The rest of the list remains reachable.",
      steps: ["Before: A points to B","Set X.next to B","Set A.next to X","After: A points to X, then B"],
    },
  ],
  6: [
    {
      title: "The last push controls the next pop",
      caption: "The right end is the top in this representation.",
      headers: ["Operation","Stack from bottom to top","Returned value"],
      rows: [
        ["push(A)","[A]","—"],
        ["push(B)","[A, B]","—"],
        ["pop()","[A]","B"],
      ],
    },
    {
      title: "Use the stack to evaluate postfix",
      caption: "When you read an operator, pop the right operand first, then the left operand.",
      headers: ["Read","Action","Stack"],
      rows: [
        ["8","Push 8","[8]"],
        ["3","Push 3","[8, 3]"],
        ["−","Calculate 8 − 3; push 5","[5]"],
      ],
    },
  ],
  7: [
    {
      title: "A circular queue wraps to the start",
      caption: "The buffer has four slots and uses a separate count. Dequeuing two elements from the initial state frees slots at the front.",
      headers: ["Action","Front index","Next write index"],
      rows: [
        ["Start empty","0","0"],
        ["Enqueue A, B and C","0","3"],
        ["Dequeue A and B","2","3"],
        ["Enqueue D","2","0"],
        ["Enqueue E","2","1"],
      ],
    },
    {
      title: "Choose the rule for what comes out next",
      caption: "A deque lets the caller choose an end. A priority queue uses item priority.",
      headers: ["Structure","Insert","Remove"],
      rows: [
        ["FIFO queue","Rear","Front"],
        ["Deque","Either end","Either end"],
        ["Priority queue","Supply priority","Highest-priority item under the chosen ordering"],
      ],
    },
  ],
  8: [
    {
      title: "Which recursive call provides the answer first?",
      caption: "The base case returns immediately. Then each waiting call resumes and multiplies the result.",
      steps: ["factorial(3) waits for factorial(2)","factorial(2) waits for factorial(1)","factorial(1) returns 1","Waiting calls return 2, then 6"],
    },
    {
      title: "Divide, solve and combine",
      caption: "Merge sort divides until each list has at most one entry. Merging combines already sorted lists.",
      steps: ["Start with [4, 1, 3, 2]","Split into [4, 1] and [3, 2]","Recursively sort to [1, 4] and [2, 3]","Merge to [1, 2, 3, 4]"],
    },
  ],
  9: [
    {
      title: "Compare two searches on the same sorted list",
      caption: "Both searches look for 8 in [2, 4, 6, 8, 10]. Binary search uses the sorted order to discard a range.",
      headers: ["Search","Values checked in order"],
      rows: [
        ["Linear","2, 4, 6, 8"],
        ["Binary","6, 8"],
      ],
    },
    {
      title: "Find the whole range of equal values",
      caption: "The list is [2, 4, 4, 4, 7]. Python slices include the left bound and exclude the right bound.",
      headers: ["Operation","Result","Meaning"],
      rows: [
        ["bisect_left(items, 4)","1","Start of equal values"],
        ["bisect_right(items, 4)","4","Position just after equal values"],
        ["items[1:4]","[4, 4, 4]","All matches"],
      ],
    },
  ],
  10: [
    {
      title: "What each simple sort does in its first pass",
      caption: "Each example starts from [3, 1, 2]. Algorithms can reach the same intermediate sequence through different actions.",
      headers: ["Sort","First action or pass","Resulting list"],
      rows: [
        ["Bubble","Swap adjacent out-of-order pairs across the pass","[1, 2, 3]"],
        ["Selection","Find the smallest value and swap into position 0","[1, 3, 2]"],
        ["Insertion","Take 1 and insert it before 3","[1, 3, 2]"],
      ],
    },
    {
      title: "How faster comparison sorts split the work",
      caption: "Keep the cost of the merge or partition in mind. Quicksort can be quadratic with consistently poor pivots.",
      headers: ["Algorithm","How it divides the work","How it completes"],
      rows: [
        ["Merge sort","Halve the index range","Merge sorted halves"],
        ["Quicksort","Partition around a pivot","Sort each partition"],
        ["Timsort","Identify ordered runs","Merge runs stably"],
      ],
    },
  ],
  11: [
    {
      title: "Different keys can enter the same bucket",
      caption: "This example uses h(k) = k mod 5. Keep both keys in bucket 2 when using separate chaining.",
      headers: ["Key k","h(k)","Bucket contents after insert"],
      rows: [
        ["7","2","[7]"],
        ["12","2","[7, 12]"],
        ["9","4","[9]"],
      ],
    },
    {
      title: "Recompute bucket positions after resizing",
      caption: "With h(k) = k mod capacity, changing the capacity changes the index calculation.",
      headers: ["Key","Bucket at capacity 5","Bucket at capacity 10"],
      rows: [
        ["7","2","7"],
        ["12","2","2"],
        ["9","4","9"],
      ],
    },
  ],
  12: [
    {
      title: "Trace a search in a binary search tree",
      caption: "Each comparison discards one subtree. This trace searches for 6.",
      steps: ["Visit root 8","6 < 8: go left to 4","6 > 4: go right to 6","Match found"],
    },
    {
      title: "Delete a BST node while keeping the order rule",
      caption: "In the two-child case, the successor is the smallest node in the right subtree.",
      headers: ["Node has","What takes its place"],
      rows: [
        ["0 children","Empty link"],
        ["1 child","Its only child"],
        ["2 children","Successor value; then remove the original successor node"],
      ],
    },
  ],
  13: [
    {
      title: "Insert into a min-heap and restore the rule",
      caption: "A min-heap keeps each parent no larger than its children. The whole array need not be sorted.",
      steps: ["Start [2, 5, 7]","Append 1 → [2, 5, 7, 1]","Swap with parent 5 → [2, 1, 7, 5]","Swap with parent 2 → [1, 2, 7, 5]"],
    },
    {
      title: "Choose the graph traversal by the problem",
      caption: "BFS finds shortest paths by edge count. Dijkstra uses nonnegative edge weights.",
      headers: ["Method","Next item is chosen by","Useful for"],
      rows: [
        ["BFS","Arrival order in a queue","Minimum number of edges"],
        ["DFS","Most recently discovered unfinished path","Explore a connected component"],
        ["Dijkstra","Smallest tentative distance","Minimum total nonnegative weight"],
      ],
    },
  ],
  14: [
    {
      title: "Choose by the operation you do most",
      caption: "Several structures can represent the same data. Compare the operations that dominate the workload.",
      headers: ["Required operation","Suitable choice"],
      rows: [
        ["Get an item by position","List"],
        ["Find a value by unique key","Dictionary"],
        ["Serve jobs in arrival order","Deque used as a queue"],
        ["Repeatedly take the smallest priority","Min-heap"],
      ],
    },
    {
      title: "Defend the structure using evidence",
      caption: "Show a trace, explain time and space costs, and test common and boundary inputs.",
      steps: ["Name the access pattern","Choose a candidate structure","Trace one operation","Compare with an alternative"],
    },
  ],
};
