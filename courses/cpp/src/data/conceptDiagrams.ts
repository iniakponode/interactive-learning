import type { Diagram } from '../components/common/ConceptDiagram';

// Each week follows the order of its three concept cards.
export const CONCEPT_DIAGRAMS: Record<number, [Diagram, Diagram, Diagram]> = {
  1: [
    {
      title: "One task, different ways to organise code",
      caption: "Each approach can express the task of working with student marks. A program can combine approaches.",
      headers: ["Approach","How it expresses the task"],
      rows: [
        ["Procedural","Call a function to calculate the average."],
        ["Object-oriented","Ask a Student object to return its average."],
        ["Functional","Apply a function to each mark and combine the results."],
        ["Declarative","Ask a database for the average using SQL."],
      ],
    },
    {
      title: "From source file to running program",
      caption: "If the compiler or linker reports an error, fix it before trying to run the program.",
      steps: ["main.cpp","#include directives are processed","Compile to object code","Link the program","Run main()"],
    },
    {
      title: "Where to look when a program fails",
      caption: "Start with the first diagnostic message. For a wrong answer, compare actual and expected output.",
      headers: ["What you see","Error type"],
      rows: [
        ["Missing semicolon","Compile error"],
        ["Unresolved function name","Linker error"],
        ["vector.at() throws","Runtime error"],
        ["Area prints 7; expected 12","Logic error"],
      ],
    },
  ],
  2: [
    {
      title: "Input, processing and output",
      caption: "Write these three parts down before choosing variable names or writing code.",
      steps: ["Input: width 4 and height 3","Process: calculate 4 × 3","Output: area 12"],
    },
    {
      title: "Flowchart for rectangle area",
      caption: "A decision sends control along one of two paths.",
      steps: ["Read width and height","Are both values positive?"],
      outcomes: [
        { condition: "Yes", result: "Calculate and display the area" },
        { condition: "No", result: "Report invalid input" },
      ],
    },
    {
      title: "Manual trace of a running total",
      caption: "Each row records the total after one action. Three marks with a total of 210 give an average of 70.",
      headers: ["After this action","Value of total"],
      rows: [
        ["Initialise total","0"],
        ["Add 60","60"],
        ["Add 70","130"],
        ["Add 80","210"],
      ],
    },
  ],
  3: [
    {
      title: "Choose a type for a value",
      caption: "Give each variable a starting value of a suitable type.",
      headers: ["Value","Suitable type","Example"],
      rows: [
        ["Count","int","int count = 3;"],
        ["Price","double","double price = 12.5;"],
        ["Grade letter","char","char grade = 'B';"],
        ["Pass result","bool","bool passed = true;"],
      ],
    },
    {
      title: "Where a local name can be used",
      caption: "The braces mark the block that owns the local name. Initialising a const value does not extend its scope.",
      steps: ["Enter an if block","Declare const int bonus = 5;","Use bonus inside the block","After the closing brace, bonus is out of scope"],
    },
    {
      title: "The type changes the division result",
      caption: "To get a fractional answer, convert an operand before the division.",
      headers: ["Expression","Grouping","Result"],
      rows: [
        ["7 / 2","Integer division","3"],
        ["static_cast<double>(7 / 2)","Divide, then convert","3.0"],
        ["static_cast<double>(7) / 2","Convert, then divide","3.5"],
      ],
    },
  ],
  4: [
    {
      title: "Watch a total change",
      caption: "Apply each statement to the result from the previous row. % means integer remainder.",
      headers: ["Statement","value afterward"],
      rows: [
        ["int value = 9;","9"],
        ["value += 4;","13"],
        ["++value;","14"],
        ["value %= 5;","4"],
      ],
    },
    {
      title: "When C++ skips the right condition",
      caption: "Multiplication also groups before addition in an expression such as 2 + 3 * 4. Here the example shows how && controls whether the right condition runs.",
      steps: ["Evaluate count > 0 in count > 0 && total / count >= 50"],
      outcomes: [
        { condition: "True", result: "Evaluate total / count >= 50" },
        { condition: "False", result: "Skip the division and return false" },
      ],
    },
    {
      title: "Validate input before formatting the result",
      caption: "Use the value after the read succeeds. Formatting with fixed and setprecision(2) changes what the reader sees.",
      steps: ["Read a number using std::cin","Did the read succeed?"],
      outcomes: [
        { condition: "Yes", result: "Calculate and display the answer" },
        { condition: "No", result: "Report invalid input" },
      ],
    },
  ],
  5: [
    {
      title: "Follow an if–else if chain",
      caption: "With a mark of 65, the first condition is false. The next condition is true and the chain selects B.",
      steps: ["Read mark: 65","65 >= 70 → false","65 >= 60 → true","Choose B and leave the chain"],
    },
    {
      title: "One switch, several menu choices",
      caption: "A break leaves the switch. Without a break or another control transfer, execution can continue into the next case.",
      headers: ["Value of choice","Case selected","Action"],
      rows: [
        ["1","case 1","Add a record, then break."],
        ["2","case 2","List the records, then break."],
        ["Other","default","Show an invalid-choice message."],
      ],
    },
    {
      title: "Test both sides of a threshold",
      caption: "Use neighbouring values to check that each threshold belongs to the correct grade band.",
      headers: ["Input","Expected result","What it checks"],
      rows: [
        ["-1","Invalid","Below valid range"],
        ["69","B","Just below 70"],
        ["70","A","At 70"],
        ["101","Invalid","Above valid range"],
      ],
    },
  ],
  6: [
    {
      title: "Choose a loop by when it checks",
      caption: "Use for for a clear count, while for a condition that may already be false, and do-while for work that must run once.",
      headers: ["Loop","When the test runs","Example"],
      rows: [
        ["for","Before each pass","Print numbers from 1 to 5"],
        ["while","Before each pass","Read while the input is valid"],
        ["do-while","After each pass","Show a menu at least once"],
      ],
    },
    {
      title: "Count and accumulate in the same loop",
      caption: "A counter tells you how many values you used. A total tells you their sum.",
      headers: ["Value read","Count","Total"],
      rows: [
        ["Before the loop","0","0"],
        ["4","1","4"],
        ["7","2","11"],
        ["9","3","20"],
      ],
    },
    {
      title: "Check the final boundary of a loop",
      caption: "Starting at 1, the loop prints 1, 2 and 3. At 4 the condition becomes false.",
      steps: ["Set i = 1","Check i <= 3"],
      outcomes: [
        { condition: "True", result: "Print i, add 1, then check again" },
        { condition: "False", result: "Leave the loop" },
      ],
    },
  ],
  7: [
    {
      title: "From declaration to return value",
      caption: "The declaration tells the compiler the signature. The definition supplies the steps, and the call receives the returned result.",
      steps: ["Declare int square(int n);","Define square to return n * n","Call square(4)","Receive 16"],
    },
    {
      title: "What the caller sees after a function call",
      caption: "A reference parameter is another name for the caller’s object. A value parameter gets its own copy.",
      headers: ["Parameter","What changing the parameter does"],
      rows: [
        ["int n","Changes only the local copy"],
        ["int& n","Changes the caller’s value"],
        ["const int& n","The function cannot change it through n"],
      ],
    },
    {
      title: "Recursive calls for the greatest common divisor",
      caption: "The base case returns 6. The waiting calls then return that same result, one at a time.",
      steps: ["gcd(48, 18)","gcd(18, 12)","gcd(12, 6)","gcd(6, 0)"],
    },
  ],
  8: [
    {
      title: "Fixed-size and resizable collections",
      caption: "Size counts the elements currently present. Capacity counts the space a vector has reserved for elements.",
      headers: ["Declaration","Length","Can it grow?"],
      rows: [
        ["int marks[3]","3","No"],
        ["std::array<int, 3>","3","No"],
        ["std::vector<int>{60, 70, 80}","3 initially","Yes"],
      ],
    },
    {
      title: "Read a cell in a two-dimensional table",
      caption: "Use table[row][column]. For example, table[1][0] gives 55.",
      headers: ["Row index","Column 0","Column 1"],
      rows: [
        ["0","60","75"],
        ["1","55","80"],
      ],
    },
    {
      title: "Insertion sort grows a sorted prefix",
      caption: "The vertical boundary is shown by the two columns. The left column stays in ascending order after each insertion.",
      headers: ["Sorted portion","Still to process"],
      rows: [
        ["[7]","[3, 5]"],
        ["[3, 7]","[5]"],
        ["[3, 5, 7]","Empty"],
      ],
    },
  ],
  9: [
    {
      title: "Inspect characters before changing case",
      caption: "In these ASCII examples a char is one byte and the letter checks recognise the two letters.",
      headers: ["Input","Is it a letter?","Lowercase form"],
      rows: [
        ["'A'","Yes","'a'"],
        ["'z'","Yes","'z'"],
        ["'7'","No","'7'"],
      ],
    },
    {
      title: "Read the line, find a word, take a slice",
      caption: "Indexing starts at 0. Always check whether find returned std::string::npos before using the position.",
      steps: ["Read \"good code\" using getline","find(\"code\") returns index 5","substr(5, 4) returns \"code\""],
    },
    {
      title: "Characters in a null-terminated array",
      caption: "The null character marks the end of the C-style string. std::string tracks its length separately.",
      headers: ["Index","Stored byte","Meaning"],
      rows: [
        ["0","'H'","First letter"],
        ["1","'i'","Second letter"],
        ["2","'\\0'","End of the string"],
      ],
    },
  ],
  10: [
    {
      title: "Follow a pointer to a live value",
      caption: "p stores an address. Writing through *p updates the object at that address.",
      steps: ["Create int score = 60","Set p = &score","Assign *p = 75","score now holds 75"],
    },
    {
      title: "Compare two ways to refer to an object",
      caption: "A dangling pointer can still contain an old address. Access the object only while its lifetime is active.",
      headers: ["Feature","Pointer","Reference"],
      rows: [
        ["Access to value","Use *p","Use the reference name"],
        ["Refer to a different object later","Assign a new address","A reference remains bound"],
        ["No object selected","Can hold nullptr","Must refer to a valid object when bound"],
      ],
    },
    {
      title: "How a local vector manages its memory",
      caption: "This is an example of Resource Acquisition Is Initialization (RAII). The vector manages the memory it owns.",
      steps: ["Enter function","Create a local vector","Add and use elements","Leave function; vector releases its memory"],
    },
  ],
  11: [
    {
      title: "Fields describe a student record",
      caption: "The struct groups information about one student. The enum class gives a set of permitted status names.",
      headers: ["Field","Type","Example value"],
      rows: [
        ["id","std::string","NDU001"],
        ["score","int","72"],
        ["status","Status enum class","Status::Active"],
      ],
    },
    {
      title: "A Student object checks a new score",
      caption: "The public setter applies one rule consistently. In this example, out-of-range values are rejected.",
      steps: ["Call the public setter","Is the score between 0 and 100?"],
      outcomes: [
        { condition: "Yes", result: "Update the private score" },
        { condition: "No", result: "Report an invalid score" },
      ],
    },
    {
      title: "Find a student by identifier",
      caption: "Check the identifier on each object. After a match, you can use the matching record.",
      steps: ["Target ID: S02","Compare S01 → no match","Compare S02 → match","Use the S02 record"],
    },
  ],
  12: [
    {
      title: "From records to file and back",
      caption: "Check that the file opens before reading or writing. Separate file access from record validation.",
      steps: ["Write records with ofstream","Close the output file","Open with ifstream","Read and check each line"],
    },
    {
      title: "Handle a failure at the point of use",
      caption: "The catch block runs only when a matching exception is thrown.",
      steps: ["Try to parse a score from the line"],
      outcomes: [
        { condition: "Valid integer in range", result: "Use the score" },
        { condition: "Invalid input", result: "Throw invalid_argument and handle it in catch" },
      ],
    },
    {
      title: "Compare expected and actual results",
      caption: "For a valid score range of 0–100, choose cases that cover ordinary, boundary and invalid values.",
      headers: ["Input","Expected behaviour","Test type"],
      rows: [
        ["65","Accept","Ordinary"],
        ["0","Accept","Lower boundary"],
        ["100","Accept","Upper boundary"],
        ["101","Reject","Invalid"],
      ],
    },
  ],
  13: [
    {
      title: "Give a subclass its own implementation",
      caption: "The override keyword lets the compiler check that the derived method matches the base declaration.",
      steps: ["Shape declares virtual area()","Rectangle derives from Shape","Rectangle defines area() with override"],
    },
    {
      title: "One call, two possible implementations",
      caption: "When area() is virtual, a call through a Shape reference uses the actual object’s method.",
      steps: ["Call area() through a Shape reference","Identify the object’s type at runtime"],
      outcomes: [
        { condition: "Rectangle", result: "Calculate width × height" },
        { condition: "Circle", result: "Calculate π × radius²" },
      ],
    },
    {
      title: "Choose inheritance or composition",
      caption: "Ask whether the object is a kind of another type or contains it as a part.",
      headers: ["Example","Relationship","Model"],
      rows: [
        ["Rectangle and Shape","A Rectangle is a Shape","Inheritance"],
        ["Student and Address","A Student has an Address","Composition"],
      ],
    },
  ],
  14: [
    {
      title: "Follow a request through a small project",
      caption: "Start by defining what the user needs. Give each part of the program one clear job.",
      steps: ["Read a menu choice","Validate the input","Update the records","Save and report the result"],
    },
    {
      title: "Turn review comments into checks",
      caption: "Record the test input, expected result and actual result. Record the source when you use somebody else’s work.",
      headers: ["Review question","Evidence to show"],
      rows: [
        ["Are invalid marks rejected?","Test a mark of 101."],
        ["Do records survive restart?","Save, reopen and compare the data."],
        ["Are borrowed examples credited?","Include citation or attribution."],
      ],
    },
    {
      title: "Trace an exam loop on paper",
      caption: "For total += i with i taking values 1, 2 and 3, track the two variables separately.",
      headers: ["Step","i","total"],
      rows: [
        ["Start","—","0"],
        ["First pass","1","1"],
        ["Second pass","2","3"],
        ["Third pass","3","6"],
      ],
    },
  ],
  15: [
    {
      title: "Event-driven GUI execution cycle",
      caption: "Unlike console programs, a desktop window stays alive inside app.exec() reacting to user events.",
      steps: ["Show QWidget window", "Wait inside app.exec()", "User clicks QPushButton", "Run connected C++ slot"],
    },
    {
      title: "Signals and slots wiring",
      caption: "QObject::connect links a widget signal cleanly to a C++ calculation slot.",
      headers: ["Component", "Role in Qt 6 GUI"],
      rows: [
        ["QPushButton::clicked", "Signal emitted when user clicks button"],
        ["QObject::connect", "Wires signal to slot safely at compile time"],
        ["Lambda / Slot function", "Validates input, computes VAT, updates QLabel"],
      ],
    },
    {
      title: "Choosing a responsive layout manager",
      caption: "Layout managers keep windows crisp across every screen resolution.",
      headers: ["Layout Class", "Arrangement"],
      rows: [
        ["QVBoxLayout", "Stacks widgets top to bottom"],
        ["QHBoxLayout", "Lines widgets up side by side"],
        ["QFormLayout", "Aligns label and input field pairs"],
      ],
    },
  ],
  16: [
    {
      title: "Four-layer desktop GUI reuse",
      caption: "Swap only Layer 1 while reusing Layers 2, 3, and 4 untouched from Chapter 14.",
      steps: ["Layer 1: Qt 6 Widgets", "Layer 2: Valuation Services", "Layer 3: Product Class", "Layer 4: CSV Persistence"],
    },
    {
      title: "Click-to-disk safety pipeline",
      caption: "Every table button action validates selection, updates the model, redraws UI, and saves CSV.",
      headers: ["Step", "Guard / Action"],
      rows: [
        ["1. Selection check", "Reject row < 0 (no row highlighted)"],
        ["2. Model invariant", "stock[row].sell(1) prevents negative stock"],
        ["3. UI sync", "refresh_ui() redraws table and Naira totals"],
        ["4. Persistence", "save_inventory() writes inventory_gui.csv"],
      ],
    },
    {
      title: "Desktop deployment toolchain",
      caption: "Package your native C++ executable so end users can run it offline without installing Qt.",
      steps: ["CMakeLists.txt (WIN32)", "Release build", "windeployqt DLL bundle", "Ship standalone folder"],
    },
  ],
};
