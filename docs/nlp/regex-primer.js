import { createInlinePythonBlock } from "./components/python_runner.js";
import { renderTopicLabAssessment } from "./components/nlp_lab_assessments.js";

const lessons = [
  {
    title: "1. Find exact text",
    code: ['import re', 'text = "cat and catfish"', 'matches = re.findall(r"cat", text)', 'print(matches)'],
    notes: [
      'import re loads Python’s built-in regular expression tools. The name re lets you call those tools.',
      'Quotes mark a string. The equals sign stores that string under the name text.',
      'The dot selects findall from re. The parentheses call it. The comma separates the pattern from the text. findall returns a list of matches.',
      'print writes the list. Both matches are cat because the rule can also match inside catfish.',
    ],
    output: "['cat', 'cat']",
  },
  {
    title: "2. Use boundaries, character classes, and repetition",
    code: ['import re', 'text = "cat catfish cats Cat"', 'pattern = r"\\bcats?\\b"', 'print(re.findall(pattern, text, flags=re.IGNORECASE))', 'print(re.findall(r"[0-9]+", "Bus 12 leaves at 7"))'],
    notes: [
      'Load the regex tools.',
      'This string includes similar words to test where a match starts and stops.',
      'The r before the quote makes a raw string. It lets the regex engine read \\b as a word boundary. The question mark makes only the s optional.',
      'flags= passes a named argument. IGNORECASE lets cat match Cat. The result keeps the spelling from the input.',
      '[0-9] means one digit from zero to nine. The plus sign means one or more. Try replacing + with {2} to match exactly two digits.',
    ],
    output: "['cat', 'cats', 'Cat']\n['12', '7']",
  },
  {
    title: "3. Choose search or fullmatch",
    code: ['import re', 'pattern = r"[A-Z]{2}-\\d{3}"', 'text = "Ref: AB-123"', 'match = re.search(pattern, text)', 'if match is not None:', '    print(match.group(0))', 'print(re.fullmatch(pattern, text) is not None)'],
    notes: [
      'Load the regex tools.',
      '[A-Z]{2} expects two capital letters. The hyphen is literal. \\d{3} expects three digits.',
      'The text includes a prefix before the reference.',
      'search looks anywhere in the string. It returns a match object or None, Python’s value for an absent result.',
      'if checks the condition. The colon starts the block that runs when the condition is true.',
      'Indentation puts this line inside the if block. group(0) returns the entire match.',
      'The final line is outside the block. fullmatch checks the whole string. The extra prefix makes that check false.',
    ],
    output: 'AB-123\nFalse',
  },
  {
    title: "4. Capture parts and choose alternatives",
    code: ['import re', 'pattern = r"(cat|dog) (\\d+)"', 'pairs = re.findall(pattern, "cat 2, dog 12")', 'for animal, count in pairs:', '    print(animal, int(count) + 1)'],
    notes: [
      'Load the regex tools.',
      'Inside the pattern, parentheses capture parts of a match. The vertical bar means cat or dog. The second group captures one or more digits.',
      'With two groups, findall returns a list of pairs. The captured digits are still strings.',
      'for repeats the indented line for each pair. The two names receive the first and second items in that pair.',
      'int turns the digit string into a number. Python’s + then adds one. This + is arithmetic, unlike the + inside the regex.',
    ],
    output: 'cat 3\ndog 13',
  },
  {
    title: "5. Clean text and split it into pieces",
    code: ['import re', 'raw = "  Red,   BLUE; green  "', 'clean = re.sub(r"\\s+", " ", raw).strip().lower()', 'parts = re.split(r"[,;]\\s*", clean)', 'print(parts)', 'print(re.findall(r"\\w+|[^\\w\\s]", clean))'],
    notes: [
      'Load the regex tools.',
      'Notice the repeated spaces and mixed case.',
      'sub replaces each run of whitespace with a single space. strip removes spaces at the ends. lower changes letters to lowercase.',
      'split cuts at a comma or semicolon. \\s* consumes zero or more spaces after it. The separators are left out.',
      'This list holds the parts from split.',
      'This second approach finds word-like runs or single non-word, non-space characters. It keeps punctuation as separate tokens, as you will see in B2.',
    ],
    output: "['red', 'blue', 'green']\n['red', ',', 'blue', ';', 'green']",
  },
  {
    title: "6. Read a pattern one symbol at a time",
    code: ['import re', 'text = "price 3.50 and code X7"', 'print(re.findall(r"\\d+\\.\\d+", text))', 'print(re.findall(r"X.", text))', 'print(re.findall(r"^price|7$", text))'],
    notes: [
      'Load the regex tools.',
      'The string has a decimal, a short code, and words at different positions.',
      'A backslash before the dot makes it literal. Read this as digits, a decimal point, then more digits.',
      'An unescaped dot usually matches any single character except a newline. Here it matches 7 after X.',
      '^ checks the start and $ checks the end. The vertical bar separates two alternatives. To validate a whole field, fullmatch is often clearer.',
    ],
    output: "['3.50']\n['X7']\n['price', '7']",
  },
  {
    title: "7. Keep track of where each match occurs",
    code: ['import re', 'pattern = re.compile(r"\\w+")', 'text = "red blue"', 'for match in pattern.finditer(text):', '    start, end = match.span()', '    print(start, end, text[start:end])'],
    notes: [
      'Load the regex tools.',
      'compile prepares a pattern object that you can use on several strings.',
      'Python counts positions from zero. The first letter is at position 0.',
      'finditer yields match objects one at a time. Each object holds the matched text and its position.',
      'span gives two numbers. The end is the first position after the match.',
      'The slice text[start:end] includes start and leaves out end. NLP tools use these positions to highlight tokens in the source text.',
    ],
    output: '0 3 red\n4 8 blue',
  },
  {
    title: "8. Match within a delimiter",
    code: ['import re', 'text = "[red] [blue]"', 'print(re.findall(r"\\[.*\\]", text))', 'print(re.findall(r"\\[.*?\\]", text))', 'print(re.findall(r"\\[([^\\]]*)\\]", text))'],
    notes: [
      'Load the regex tools.',
      'There are two bracketed items in this string.',
      'The backslashes make the brackets literal. The greedy .* takes as much as it can while still leaving a closing bracket.',
      'Adding ? after * tells it to take as little as possible. Each match ends at the first closing bracket it can use.',
      'The class [^\\]] matches any character except a closing bracket. The capture group makes findall return only the text inside each pair.',
    ],
    output: "['[red] [blue]']\n['[red]', '[blue]']\n['red', 'blue']",
  },
];

const container = document.querySelector('#regex-lessons');
for (const [index, lesson] of lessons.entries()) {
  const section = document.createElement('section');
  section.className = 'stage';
  const heading = document.createElement('h2');
  heading.textContent = lesson.title;
  const explanation = document.createElement('ol');
  for (const [line, note] of lesson.notes.entries()) {
    const item = document.createElement('li');
    const code = document.createElement('code');
    code.textContent = lesson.code[line].trim();
    item.append(code, document.createTextNode(` — ${note}`));
    explanation.append(item);
  }
  const outputLabel = document.createElement('h3');
  outputLabel.textContent = 'Expected output';
  const output = document.createElement('pre');
  output.className = 'mono-box';
  output.textContent = lesson.output;
  section.append(heading, createInlinePythonBlock({
    title: 'Run the Python example', code: lesson.code.join('\n'),
    editable: true, defaultOpen: true,
    testIdPrefix: `regex-primer-${index + 1}`,
  }), explanation, outputLabel, output);
  container.append(section);
}

const regexLabEl = document.getElementById('regex-lab-assessment');
if (regexLabEl) {
  renderTopicLabAssessment(regexLabEl, { id: 'regex-primer', code: 'P0', title: 'Regex & Python Basics Primer' });
}
