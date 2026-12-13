import type { Diagram } from '../components/common/ConceptDiagram';

// Each week follows the order of its three concept cards.
export const CONCEPT_DIAGRAMS: Record<number, [Diagram, Diagram, Diagram]> = {
  1: [
    {
      title: "Three ways to express a marks task",
      caption: "The same Python program can use functions, objects and transformations where each fits.",
      headers: ["Approach","Example"],
      rows: [
        ["Procedural","Call average(marks)."],
        ["Object-oriented","Call student.average()."],
        ["Functional style","Use map(round, marks) to round each mark."],
      ],
    },
    {
      title: "What happens when CPython runs a file",
      caption: "Parsing checks the structure. Bytecode is the set of instructions the Python virtual machine runs.",
      steps: ["Read hello.py","Build a syntax tree","Compile to bytecode","Run the bytecode"],
    },
    {
      title: "Look for the stage where the problem appears",
      caption: "Indentation shows which instructions belong inside a block. Some errors appear only when the block is executed.",
      headers: ["Example","Problem","When you see it"],
      rows: [
        ["Missing colon after if","SyntaxError","Before execution"],
        ["Body of if is not indented","IndentationError","Before execution"],
        ["10 / 0","ZeroDivisionError","During execution"],
        ["Wrong total printed","Logic error","When you check the result"],
      ],
    },
  ],
  2: [
    {
      title: "Describe a task using inputs, processing and outputs",
      caption: "This example states what the program needs, what it does and what it should produce.",
      steps: ["Input: marks 60, 70 and 80","Process: add the marks and divide by 3","Output: average 70"],
    },
    {
      title: "Flowchart for validating a mark",
      caption: "Each decision outcome leads to an action. The program uses the mark only after it passes the check.",
      steps: ["Read the mark","Is it between 0 and 100?"],
      outcomes: [
        { condition: "Yes", result: "Store the mark" },
        { condition: "No", result: "Ask for a valid mark" },
      ],
    },
    {
      title: "Trace an average by hand",
      caption: "Update the count and total in separate columns. Divide the final total of 210 by the count of 3.",
      headers: ["Step","Count","Total"],
      rows: [
        ["Start","0","0"],
        ["Read 60","1","60"],
        ["Read 70","2","130"],
        ["Read 80","3","210"],
      ],
    },
  ],
  3: [
    {
      title: "A name can refer to a different object",
      caption: "The first object is a number and the second is text. The assignment changes which object score refers to.",
      steps: ["score = 70","score refers to an int","score = '70'","score refers to a str"],
    },
    {
      title: "Compare whole-number and decimal arithmetic",
      caption: "A float can approximate 0.1 and 0.2. Use Decimal created from strings when you need these decimal values exactly.",
      headers: ["Expression","Type","Example result"],
      rows: [
        ["7 + 2","int","9"],
        ["7 / 2","float","3.5"],
        ["0.1 + 0.2","float","0.30000000000000004"],
        ["Decimal('0.1') + Decimal('0.2')","Decimal","0.3"],
      ],
    },
    {
      title: "Follow the value through a conversion",
      caption: "Use None when a value is absent. It is its own type and carries no numeric value.",
      headers: ["Code","Value","Type"],
      rows: [
        ["'42'","Text 42","str"],
        ["int('42')","Number 42","int"],
        ["bool(0)","False","bool"],
        ["None","No value supplied","NoneType"],
      ],
    },
  ],
  4: [
    {
      title: "Parentheses change the order of evaluation",
      caption: "Both expressions use the same numbers and operators, but they group the operations differently.",
      headers: ["Expression","First calculation","Result"],
      rows: [
        ["2 + 3 * 4","3 * 4 = 12","14"],
        ["(2 + 3) * 4","2 + 3 = 5","20"],
        ["17 // 5","Round the quotient down","3"],
        ["17 % 5","17 minus 3 * 5","2"],
      ],
    },
    {
      title: "Check a divisor before dividing",
      caption: "In count > 0 and total / count >= 50, Python evaluates the first comparison before it can reach the division.",
      steps: ["Check count > 0"],
      outcomes: [
        { condition: "True", result: "Check whether the average is at least 50" },
        { condition: "False", result: "Skip the division" },
      ],
    },
    {
      title: "From typed text to formatted output",
      caption: "input() gives you a string. Convert it before using a numeric format such as .2f.",
      steps: ["User types 12.5","input() returns '12.5'","float(...) returns the number 12.5","f'{value:.2f}' shows 12.50"],
    },
  ],
  5: [
    {
      title: "How values behave in an if condition",
      caption: "Python works out whether a value counts as true or false before it chooses a branch.",
      headers: ["Value","Truth value","Does the if body run?"],
      rows: [
        ["0","False","No"],
        ["''","False","No"],
        ["[]","False","No"],
        ["[0]","True","Yes"],
        ["'0'","True","Yes"],
      ],
    },
    {
      title: "Test the exact edge of a grade band",
      caption: "With A starting at 70 and B at 60, compare the values just below and at those cutoffs.",
      headers: ["Mark","Grade or result","Reason"],
      rows: [
        ["59","C","Below the B threshold"],
        ["60","B","At the B threshold"],
        ["69","B","Below the A threshold"],
        ["70","A","At the A threshold"],
        ["101","Invalid","Outside 0–100"],
      ],
    },
    {
      title: "Match a menu choice to its action",
      caption: "Python uses case _ as the fallback if no earlier case matches.",
      headers: ["Choice received","Matched case","Action"],
      rows: [
        ["'1'","case '1'","Add a record"],
        ["'2'","case '2'","List records"],
        ["Other text","case _","Show the help message"],
      ],
    },
  ],
  6: [
    {
      title: "Which values does range produce?",
      caption: "The stop value is excluded. Use while when you need to repeat until a condition changes instead of stepping through known values.",
      headers: ["Loop expression","Values or behaviour"],
      rows: [
        ["for i in range(3)","0, 1, 2"],
        ["for i in range(1, 4)","1, 2, 3"],
        ["while n > 0","Recheck n > 0 before each pass"],
      ],
    },
    {
      title: "Stop when the sentinel appears",
      caption: "A sentinel is a special value that signals the end. The program does not count or add it.",
      headers: ["Value read","Count","Total"],
      rows: [
        ["5","1","5"],
        ["8","2","13"],
        ["-1","Stop at 2","Keep 13"],
        ["4","Not read","Keep 13"],
      ],
    },
    {
      title: "When does a loop’s else block run?",
      caption: "The example tests for a divisor of n. For n = 9, the loop stops at candidate 3.",
      steps: ["Try divisors from 2 through the square root of n"],
      outcomes: [
        { condition: "A divisor is found", result: "Use break; skip the else block" },
        { condition: "The loop ends without break", result: "Run the else block" },
      ],
    },
  ],
  7: [
    {
      title: "How a value moves through a function call",
      caption: "The caller passes an argument. The function binds it to a parameter and returns the result.",
      steps: ["Call square(4)","Bind parameter n to 4","Calculate n * n","Return 16"],
    },
    {
      title: "Two actions with a shared list",
      caption: "A caller’s name and a parameter can refer to the same list. These two calls each start with items = [1].",
      headers: ["Line in the function","Effect on parameter","Caller sees"],
      rows: [
        ["values.append(2)","Changes the shared list","[1, 2]"],
        ["values = [2]","Makes the parameter refer to a new list","[1]"],
      ],
    },
    {
      title: "Recursive calls and the base case",
      caption: "Once b is 0, the last call returns 6. That answer is then returned by each waiting call.",
      steps: ["gcd(48, 18)","gcd(18, 12)","gcd(12, 6)","gcd(6, 0)"],
    },
  ],
  8: [
    {
      title: "Read indices and slices",
      caption: "For the list [60, 70, 80, 90], the first index is 0 and the slice stops before its second index.",
      headers: ["Expression","What it selects","Result"],
      rows: [
        ["marks[0]","First item","60"],
        ["marks[-1]","Last item","90"],
        ["marks[1:3]","Positions 1 and 2","[70, 80]"],
      ],
    },
    {
      title: "Read a two-dimensional collection",
      caption: "With rows stored in a nested list, marks[1][0] goes to the second row and then its first item.",
      headers: ["Row index","Column 0","Column 1"],
      rows: [
        ["0","60","75"],
        ["1","55","80"],
      ],
    },
    {
      title: "Binary search narrows a sorted list",
      caption: "Search for 78 in [30, 50, 60, 78, 91]. The data must be sorted so that half can be ruled out.",
      steps: ["Read the middle value, 60","78 is higher","Keep [78, 91]","Find 78 at index 3"],
    },
  ],
  9: [
    {
      title: "Text becomes bytes through encoding",
      caption: "The word café contains four Unicode code points. The é uses two bytes in UTF-8.",
      steps: ["Text: café","Encode with UTF-8","Result: five bytes","Decode with UTF-8 to recover café"],
    },
    {
      title: "A string operation creates a new value",
      caption: "Begin each example with text = 'data'. Reading the original text still gives 'data'.",
      headers: ["Expression","Result","Why"],
      rows: [
        ["text[1:3]","'at'","A slice takes part of the string."],
        ["text.upper()","'DATA'","Uppercase is returned as a new string."],
        ["text + 'base'","'database'","Concatenation returns joined text."],
      ],
    },
    {
      title: "Clean and compare a phrase",
      caption: "For this example, ignore letter case and spaces. The cleaned phrase reads the same in both directions.",
      steps: ["Read \"Never odd or even\"","Split into words and join without spaces","Apply casefold()","Compare with the reversed string"],
    },
  ],
  10: [
    {
      title: "Count words by using them as dictionary keys",
      caption: "After reading red, blue, red, update only the entry for the word you just saw.",
      headers: ["Word read","Count for red","Count for blue"],
      rows: [
        ["First red","1","No entry"],
        ["blue","1","1"],
        ["Second red","2","1"],
      ],
    },
    {
      title: "Compare two groups with sets",
      caption: "Let A = {Ada, Bala} and B = {Bala, Chidi}. Membership checks whether one value is in a set.",
      headers: ["Operation","Question","Result"],
      rows: [
        ["A & B","Who is in both?","{Bala}"],
        ["A - B","Who is in A only?","{Ada}"],
        ["A ∪ B (union)","Who is in either?","{Ada, Bala, Chidi}"],
      ],
    },
    {
      title: "Compare assignment and copying",
      caption: "Let a = [[1]], b = a and c = a.copy(). Consider each action separately from this starting point.",
      headers: ["Action","What b sees","What c sees"],
      rows: [
        ["a.append([2])","[[1], [2]]","[[1]]"],
        ["a[0][0] = 9","[[9]]","[[9]]"],
      ],
    },
  ],
  11: [
    {
      title: "Three ways to represent a student",
      caption: "Each can store the same information. A class can also define the rules used when you update it.",
      headers: ["Representation","Where the name is stored"],
      rows: [
        ["Dictionary","record['name']"],
        ["Dataclass","student.name on the generated record"],
        ["Regular class","student.name populated in __init__"],
      ],
    },
    {
      title: "A property setter validates a mark",
      caption: "A setter checks values as they are assigned. An invalid assignment can raise ValueError before storing the value.",
      steps: ["Assign student.mark","Is the mark in 0–100?"],
      outcomes: [
        { condition: "Yes", result: "Store the new mark" },
        { condition: "No", result: "Raise ValueError" },
      ],
    },
    {
      title: "Search a list of student objects",
      caption: "Compare the ID field of each Student. Return None if the search finishes without a match.",
      steps: ["Search for S02","Inspect S01; continue","Inspect S02; match","Return that Student object"],
    },
  ],
  12: [
    {
      title: "Read a CSV file and close it safely",
      caption: "The with block closes the file when control leaves the block, including when an error is raised inside it.",
      steps: ["Open with with open(...)","Create a CSV reader","Read and check the rows","Leave the with block; close the file"],
    },
    {
      title: "Follow try and except during conversion",
      caption: "For this example, else runs if the try block completes successfully. A finally block can run cleanup on either path.",
      steps: ["Try int(text)"],
      outcomes: [
        { condition: "Text is '42'", result: "Conversion succeeds; continue with 42" },
        { condition: "Text is 'forty'", result: "ValueError is handled by except" },
      ],
    },
    {
      title: "Use test cases at the edges",
      caption: "For a valid mark range of 0–100, define what success and failure look like before running the tests.",
      headers: ["Input","Expected","Case type"],
      rows: [
        ["65","Accepted","Ordinary"],
        ["0","Accepted","Lower boundary"],
        ["100","Accepted","Upper boundary"],
        ["101","Rejected","Invalid"],
      ],
    },
  ],
  13: [
    {
      title: "Find a method in a simple class hierarchy",
      caption: "In this single-inheritance example, super() in Rectangle continues the lookup at Shape.",
      steps: ["Start with a Rectangle object","Look in Rectangle","Continue to Shape when needed","Continue to object at the end"],
    },
    {
      title: "One method name, two calculations",
      caption: "The caller uses area() on any object that supports that method. The object provides the implementation.",
      steps: ["Call shape.area()"],
      outcomes: [
        { condition: "Rectangle object", result: "Calculate width × height" },
        { condition: "Circle object", result: "Calculate π × radius²" },
      ],
    },
    {
      title: "Decide how two classes relate",
      caption: "Use inheritance for a kind-of relationship and composition when an object uses another object as a part.",
      headers: ["Example","Relationship","Model"],
      rows: [
        ["Rectangle and Shape","A Rectangle is a Shape","Inheritance"],
        ["ResultsManager and RecordStore","The manager has a store","Composition"],
      ],
    },
  ],
  14: [
    {
      title: "Follow a capstone request",
      caption: "Separating user input, rules and storage lets you test each part on its own.",
      steps: ["Read a menu choice","Validate and apply the rules","Update the records","Save and display the result"],
    },
    {
      title: "Show evidence that a change is safe",
      caption: "After improving the code structure, rerun the tests and compare the results with the expected behaviour.",
      headers: ["Requirement","Test action","Expected result"],
      rows: [
        ["Unique student IDs","Add the same ID twice","Second addition is rejected"],
        ["Save and reload","Reopen the CSV file","Saved records reappear"],
        ["Reject invalid marks","Enter 101","An error is reported"],
      ],
    },
    {
      title: "Trace an exam loop by hand",
      caption: "For total += value with the list [2, 4, 6], record the total after each pass.",
      headers: ["Step","value","total"],
      rows: [
        ["Before loop","—","0"],
        ["Pass 1","2","2"],
        ["Pass 2","4","6"],
        ["Pass 3","6","12"],
      ],
    },
  ],
};
