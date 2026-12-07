// In order: concept, why it matters, and real-world example.
export const beginnerPythonNotes = {
  B1: [
    'raw.lower() returns lowercase text. re.sub(pattern, replacement, text) returns new text, so each assignment stores the next cleaning step. split() makes a list of words and " ".join(...) puts one space between them.',
    'for word in messy_words runs the indented steps once for each item. if and elif choose which ending to trim. w[:-3] keeps everything except the last three characters. Counter counts how often each cleaned form occurs.',
    'def normalize(text): defines a reusable function with one input. return sends the cleaned string back to the caller. Passing query and page separately applies the same steps to both.',
  ],
  B2: [
    'text.split() cuts at whitespace. In the regex, \\w+ collects a run of word characters. The | offers a second choice, [^\\w\\s], for one character that is neither a word character nor whitespace.',
    'The braces with key: value pairs make a dictionary. vocab[piece] retrieves one number. The bracketed for expression repeats that lookup and builds the token ID list in order.',
    'len(tokens) counts the items returned by findall. The <= operator checks whether that count is at most the context limit. Python prints True or False.',
  ],
  B3: [
    'The braces here make a set. if t not in stopwords keeps only allowed tokens. kept[i:i + 2] takes two neighbours, and tuple makes each pair fit for counting later.',
    'tokens[i:i + 2] takes two words starting at position i. join combines them into a string. The membership check looks for the exact pair "not good" among those strings.',
    'Counter counts repeated groups of three. gram[:2] takes the first two words, and == compares them with the prefix. The lambda gives sorted a rule for putting larger counts first.',
  ],
  B4: [
    'The set comprehension collects each distinct word. sorted puts the vocabulary in a fixed order. The nested list comprehensions build one row per document and one count per vocabulary word.',
    'zip pairs counts from the same column. a * b multiplies each pair, and sum adds the products. A zero in either document gives that column no contribution.',
    'Lowercase and split prepare the email words. Counter provides one count per vocabulary item. vec[0], vec[1], and vec[4] select the three columns used in this teaching score.',
  ],
  B5: [
    'dp[i][j] is a cell in a table of edit costs. The first row and column handle empty strings. The nested loops fill each cell. min chooses the cheapest insertion, deletion, or match or replacement.',
    'This version reuses one row. prev stores the diagonal value before it is overwritten. The final result gives a cost that can be used to compare spelling candidates.',
    'The inputs contain words instead of letters. Indexing now selects a whole word. The same edit table counts changes, and the word error rate relates that count to the reference length.',
  ],
  B6: [
    'The regex puts identifier and date patterns on opposite sides of |. In the state machine, for visits each character. if and elif choose the next state using the current state and character.',
    'The dictionary maps letters to digit strings. table.get(letter, "") supplies an empty string when a letter has no matching code. The loop uses prev to track the previous code.',
    'fullmatch checks the whole input. bool converts the result to True or False for a format check. In the lemma example, the dictionary supplies irregular forms and the ending rule supplies a default.',
  ],
  B7: [
    'distances.items() gives a word and its edit count for each loop. / divides its frequency by the total. ** raises the error rate to the edit count, and * combines the two scoring clues.',
    'Both candidates use the same likelihood. Looking up corpus[cand] gives them different priors. In the f-string, :.4f prints four digits after the decimal point.',
    'The edit table compares shorter prefixes first. The extra condition checks whether two adjacent letters are swapped. That extra step can distinguish this distance from plain Levenshtein distance.',
  ],
};
