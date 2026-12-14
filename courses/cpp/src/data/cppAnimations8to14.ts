import type { LessonAnimation } from '../../../../docs/lesson-animation.js';
import { trace } from './cppAnimationTrace';

export const CPP_ANIMATIONS_8_TO_14: Record<number, [LessonAnimation, LessonAnimation, LessonAnimation]> = {
  8: [
    trace(
      "Compare an array and a growing vector",
      "An array keeps its length. Adding to a vector can reallocate storage and invalidate references to its elements.",
      ["Initialise both containers", "std::array<int, 3> a{65, 72, 80};\nstd::vector<int> v{65, 72, 80};", "Both have three elements at the start.", "Array size=3|Vector size=3|Vector=65, 72, 80"],
      ["Read the second element", "a[1]; v[1];", "Indexing starts at zero, so index 1 reads 72 in both containers.", "Index=1|a[1]=72|v[1]=72"],
      ["Append to the vector", "v.push_back(90);", "The vector gains a fourth element. The array keeps its three elements.", "Array size=3|Vector size=4|Vector=65, 72, 80, 90"],
    ),
    trace(
      "Compare a copied element with a reference",
      "Use auto for an element copy, auto& to modify the collection, or const auto& to read without copying.",
      ["Loop over copies", "for (auto n : values) { ++n; }", "Incrementing the local copy of 2 leaves the original vector alone.", "First pass n=3|Vector=2, 4"],
      ["Loop over references", "for (auto& n : values) { ++n; }", "In a separate run, the first increment operates on values[0].", "First pass n=Refers to values[0]|Vector=3, 4"],
      ["Advance to the next reference", "++n; // second pass", "On the second pass the loop variable refers to values[1].", "Second pass n=Refers to values[1]|Vector=3, 5"],
    ),
    trace(
      "Search a list and insert into its sorted prefix",
      "Linear search reads successive positions. Insertion sort saves a key, shifts larger values and inserts the key.",
      ["Check index zero", "if (values[i] == target) return i; // i is 0", "The first value 8 does not match target 6.", "Index=0|Value=8|Match=No"],
      ["Find the target", "if (values[i] == target) return i; // i is 1", "6 matches, so the search returns index 1.", "Index=1|Value=6|Match=Yes; return 1"],
      ["Save the key for sorting", "int key = values[1];", "The first pass treats the prefix [8] as sorted and saves 6 before shifting 8.", "Vector=8, 6, 3|Key=6|Sorted prefix=8"],
      ["Shift and insert", "values[1] = values[0];\nvalues[0] = key;", "8 moves right and 6 is inserted before it. The next pass will insert 3.", "Vector=6, 8, 3|Key=6|Sorted prefix=6, 8"],
    ),
  ],
  9: [
    trace(
      "Compare characters with their encoded bytes",
      "Indexing a UTF-8 std::string selects a byte. A single displayed character can use several bytes.",
      ["Read a one-byte letter", "std::string ascii = u8\"A\";", "The UTF-8 encoding of A is a single byte, hexadecimal 41.", "Text=A|Bytes=41|size()=1"],
      ["Read a two-byte character", "std::string accented = u8\"é\"; // C++17", "The displayed é uses two UTF-8 bytes.", "Text=é|Bytes=C3 A9|size()=2"],
      ["Read the first byte", "accented[0]", "The value at index 0 is only the first byte of the encoded character.", "Text=é|Selected byte=C3|size()=2"],
    ),
    trace(
      "Read a line and extract a match",
      "getline keeps spaces. find returns a starting position or npos. Check that result before calling substr.",
      ["Keep the whole line", "std::getline(std::cin, line);", "The input includes a space. getline keeps it.", "Input=river bank|line=river bank"],
      ["Find a word", "auto pos = line.find(\"bank\");", "The five letters in river and one space put bank at index 6.", "line=river bank|pos=6"],
      ["Extract four letters", "if (pos != std::string::npos) word = line.substr(pos, 4);", "Starting at the match, take four characters.", "line=river bank|word=bank"],
    ),
    trace(
      "Watch a null terminator end a string",
      "The first null byte marks the end of a C-style string. Array slots can still exist beyond that point.",
      ["Create the array", "char word[] = \"cat\";", "The literal places three letters and one terminator in four slots.", "Slots=[0] c, [1] a, [2] t, [3] \\0|Storage=4 bytes"],
      ["Count the text", "std::strlen(word)", "The scan stops on the null byte at index 3.", "Stop position=3|Text length=3"],
      ["Place an earlier terminator", "word[1] = '\\0';", "The scan now stops at index 1. The storage beyond that byte still exists.", "Slots=[0] c, [1] \\0, [2] t, [3] \\0|Text length=1"],
    ),
  ],
  10: [
    trace(
      "Point to an object and assign through its address",
      "& obtains an address. * uses a valid pointer to access its target. Assigning through *p changes the target value.",
      ["Create the object", "int score = 10;", "A stands for the storage address of score in this example.", "score at A=10|p=Not declared"],
      ["Store the address", "int* p = &score;", "p now contains A, leaving the score unchanged.", "score at A=10|p=A, address of score"],
      ["Write through the pointer", "*p = 15;", "Dereferencing p selects score at A. The assignment stores 15 there.", "score at A=15|p=A, address of score"],
    ),
    trace(
      "Watch an object’s lifetime end",
      "A pointer is safe to dereference only while its target is valid. A pointer to a destroyed local variable is dangling.",
      ["Start without a target", "int* p = nullptr;", "p is declared outside the inner block.", "p=nullptr|temp=Not yet created"],
      ["Set the target inside the block", "{ int temp = 7; p = &temp; /* inside block */ }", "While the block runs, temp is a live object containing 7.", "p=Points to temp|temp=Live; value 7"],
      ["Leave the block", "// the closing brace has been reached", "The object has reached the end of its lifetime. Do not dereference p.", "p=Dangling|temp=Lifetime ended"],
      ["Clear the pointer", "p = nullptr;", "Set p to null without reading the old object.", "p=nullptr|temp=Lifetime ended"],
    ),
    trace(
      "Attach allocated memory to an owner",
      "std::unique_ptr releases its owned object automatically when the owner leaves scope.",
      ["Allocate an integer", "auto p = std::make_unique<int>(5);", "The new int holds 5 and p owns it.", "Owner=p|Allocated int=Live; 5"],
      ["Update the live object", "*p += 2;", "Dereferencing the owner gives access to the allocated integer.", "Owner=p|Allocated int=Live; 7"],
      ["Leave the owner’s scope", "} // p leaves scope", "The unique_ptr destructor releases the memory.", "Owner=Destroyed|Allocated int=Released"],
    ),
  ],
  11: [
    trace(
      "Group fields and use a named status",
      "A struct groups related fields. An enum class gives meaningful names to choices.",
      ["Define the choices", "enum class Status { Draft, Published };", "A status can be described by a name instead of a number.", "Type=Status|Choices=Draft, Published"],
      ["Create a record", "struct Record { int id; int score; Status status; };\nRecord r{7, 73, Status::Draft};", "The three values initialise the fields in declaration order.", "r.id=7|r.score=73|r.status=Draft"],
      ["Change one field", "r.status = Status::Published;", "The new status does not alter the stored ID or score.", "r.id=7|r.score=73|r.status=Published"],
    ),
    trace(
      "Let a public method protect private state",
      "A constructor sets a valid initial value. A public setter can check a rule before changing private data.",
      ["Construct a student", "Student::Student() : score(0) {}", "The object starts with a valid score of zero.", "Private score=0|Request=No request"],
      ["Accept 72", "student.setScore(72);", "The request is in the allowed range of 0 through 100.", "Private score=72|Request=72|Decision=Accept"],
      ["Reject 105", "student.setScore(105);", "The requested score exceeds the limit. This setter leaves the old value in place.", "Private score=72|Request=105|Decision=Reject"],
    ),
    trace(
      "Find a roster record by ID",
      "A linear search checks IDs in order. Handle the case where the whole roster was searched without a match.",
      ["Check the first record", "if (roster[i].id == target) return i; // i is 0", "7 does not match 9, so continue.", "Target=9|Current ID=7|Result=Continue"],
      ["Return the match", "if (roster[i].id == target) return i; // i is 1", "9 matches at index 1, so stop immediately.", "Target=9|Current ID=9|Result=Index 1"],
      ["Try a missing ID", "return -1; // after the loop finishes", "In a separate search for 11, none of the three records matches.", "Target=11|Checked IDs=7, 9, 12|Result=Not found"],
    ),
  ],
  12: [
    trace(
      "Write a line and read it back",
      "Check that the stream opened. Write and close the output before reading the record back with an input stream.",
      ["Open a file for writing", "std::ofstream out(\"marks.txt\");", "In this run the output stream opens successfully.", "Stream=Ready to write|File=No record written yet"],
      ["Write the record", "out << \"7,73\\n\";\nout.close();", "Closing flushes the output so the line is available to a later reader.", "Stream=Output closed|File=7,73 plus newline"],
      ["Read back the line", "std::ifstream in(\"marks.txt\");\nstd::getline(in, line);", "The fresh input stream reads the saved text into line.", "Stream=Input open|line=7,73"],
    ),
    trace(
      "Follow an exception to its handler",
      "A throw skips the rest of the try block. A matching catch clause handles the exception.",
      ["Try valid text", "int score = std::stoi(\"73\");", "Conversion returns 73 and the try block can continue.", "Input=73|Result=73|Control=Continues in try"],
      ["Try invalid text", "int score = std::stoi(\"bad\");", "Conversion cannot begin, so std::stoi throws std::invalid_argument.", "Input=bad|Result=No return value|Control=Leaves try"],
      ["Handle the exception", "catch (const std::invalid_argument&) { /* report bad input */ }", "The matching handler can report the input problem.", "Input=bad|Result=Invalid score reported|Control=In catch"],
    ),
    trace(
      "Debug a failing boundary test",
      "Compare the observed and expected results of an exact test case. Correct the faulty condition and rerun the checks.",
      ["State a passing boundary", "assert(passed(50) == true);", "The requirement says the first passing mark is 50.", "Input=50|Expected=true|Actual=Not run"],
      ["Find the wrong operator", "return score > 50;", "The strict comparison excludes 50, so this test fails.", "Input=50|Expected=true|Actual=false"],
      ["Correct the condition", "return score >= 50;", "The check now includes the boundary. Retest 49, 50 and 51.", "Input=50|Expected=true|Actual=true"],
    ),
  ],
  13: [
    trace(
      "Give a derived class shared behaviour",
      "A derived class can reuse public operations from its base and provide extra operations of its own.",
      ["Define a common operation", "struct Person { void printName() const; };", "Every Person has the name operation.", "Type=Person|Operations=printName()"],
      ["Add a specialised operation", "struct Student : Person { void printId() const; };", "Student inherits the name operation and defines its own ID operation.", "Type=Student|Operations=printName(), printId()"],
      ["Use both operations", "student.printName();\nstudent.printId();", "A Student instance can use both the base and the derived operation.", "Object=student|Called=Person::printName and Student::printId"],
    ),
    trace(
      "Dispatch a virtual call at runtime",
      "Calling a virtual method through a base reference uses the real object type to select the implementation.",
      ["Declare the interface", "struct Shape { virtual double area() const = 0; };", "Concrete shapes must supply their own area implementation.", "Reference type=const Shape&|Object=Not selected"],
      ["Measure a rectangle", "double measure(const Shape& s) { return s.area(); }\nmeasure(rectangle);", "The base reference refers to a rectangle. Its area is 3 × 4.", "Object=Rectangle|Implementation=Rectangle::area|Result=12"],
      ["Measure a circle with the same function", "measure(circle);", "Now the base reference refers to a circle of radius 2, so Circle::area runs.", "Object=Circle|Implementation=Circle::area|Result=Approximately 12.57"],
    ),
    trace(
      "Choose between has-a and is-a",
      "Composition stores a part as a member. Inheritance can let a derived type satisfy the base interface.",
      ["Give Student an Address member", "struct Student { Address home; };", "An address is something the student has.", "Relationship=Student has an Address|Model=Composition"],
      ["Implement the Shape interface", "class Rectangle : public Shape { /* defines area */ };", "A rectangle can act as a Shape where that interface is required.", "Relationship=Rectangle is a Shape|Model=Inheritance"],
      ["Compare how callers use both", "measure(rectangle);\nprintAddress(student.home);", "The first call uses the base interface. The second accesses a member.", "Measure uses=Shape interface|Mailing label uses=Address member"],
    ),
  ],
  14: [
    trace(
      "Split a project into input, validation and saving",
      "Separate responsibilities so one step can be tested or changed without rewriting the whole project.",
      ["Capture the proposed record", "Record proposed = readRecord();", "The input function captures the ID and mark. It does not yet update the roster.", "Proposed record=7, 73|Roster=Empty"],
      ["Validate before adding", "if (isValid(proposed)) roster.push_back(proposed);", "The valid record can enter the in-memory roster.", "Proposed record=7, 73|Roster=Record 7 with mark 73"],
      ["Save and report the result", "saveRoster(roster);", "The storage function writes the new roster. Report success after the write succeeds.", "Roster=Record 7 with mark 73|File=7,73"],
    ),
    trace(
      "Review behaviour and credit sources",
      "A review checks both test results and whether borrowed work is identified and used on acceptable terms.",
      ["Read the exact requirement", "bool valid(int n) { return n >= 0 && n <= 100; }", "The two endpoints are valid, while the neighbouring outside values are not.", "Cases=-1, 0, 100, 101|Expected=Reject, accept, accept, reject"],
      ["Run boundary checks", "assert(!valid(-1) && valid(0) && valid(100) && !valid(101));", "The assertions pass with the inclusive check.", "Cases=-1, 0, 100, 101|Actual=Reject, accept, accept, reject"],
      ["Record borrowed work", "// Adapted from the cited source; see acknowledgements.", "Note the source, reuse terms and changes made.", "Test result=Pass|Attribution=Source and adaptation recorded"],
    ),
    trace(
      "Trace a loop in an exam question",
      "Record the index, current value and running total after each pass, even when a condition is false.",
      ["Set the initial state", "int a[] = {3, 8, 6};\nint total = 0;", "The total starts at zero before the loop.", "Index=Not started|Value=None|total=0"],
      ["Check the first value", "if (a[i] > 5) total += a[i]; // i is 0", "3 is at most 5, so the total stays unchanged.", "Index=0|Value=3|total=0"],
      ["Add the second value", "if (a[i] > 5) total += a[i]; // i is 1", "8 passes and is added to 0.", "Index=1|Value=8|total=8", "What is total after processing the last element?"],
      ["Finish the loop", "if (a[i] > 5) total += a[i]; // i is 2", "6 also passes. Add it to the previous total of 8.", "Index=2|Value=6|total=14"],
    ),
  ],
};
