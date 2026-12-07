import { beginnerPythonNotes } from './beginner_python_notes.js';

const topicNotes = {
  B1: 'Follow the text through each cleaning step. The order matters because each step receives the previous step’s result.',
  B2: 'Follow the chosen splitting rule. Compare whole words, punctuation, characters, and learned word pieces.',
  B3: 'Filter the tokens first, then group neighbouring items. Removing a word can bring two previously separated words together.',
  B4: 'Use the same vocabulary order for every document so that each vector column always refers to the same word.',
  B5: 'A table cell compares two prefixes. A neighbouring cell supplies the earlier cost, and the chosen operation adds its own cost.',
  B6: 'A regex finds text that fits a pattern. A state machine instead follows a transition for each character. Neither format check verifies a real-world record.',
  B7: 'Compare the prior from word counts with the likelihood from edit costs. A high score ranks a candidate among the choices considered.',
  I1: 'Build word counts before scoring documents. TF-IDF uses document frequency, while BM25 also adjusts for length and repeated terms.',
  I2: 'Trace word evidence into a label. The lexicon uses fixed scores, while Naive Bayes learns class and word probabilities from examples.',
  I3: 'Keep token or entity offsets while processing text. A rule match depends on the patterns and example names supplied.',
  I4: 'Count nearby words before comparing vectors. Changing the corpus or window changes those counts, which can change neighbours and analogies.',
  I5: 'Separate training, prediction, and evaluation. The cutoff changes the label assigned to a probability. It does not retrain the weights.',
  I6: 'Viterbi stores the best path ending at each tag. Follow the stored links backward to recover the complete tag sequence.',
  I7: 'The parser joins smaller spans using grammar rules. A missing parse may indicate that a rule or word is absent from the teaching grammar.',
  I8: 'The proof starts from the rules and the opposite of the query. The empty clause shows a contradiction. Reaching a step limit does not disprove a query.',
  I9: 'Cue counts help choose a sense. The relation and pronoun rules handle selected forms, so valid sentences can still remain unresolved.',
  I10: 'A rule first classifies each message. The travel bot remembers details in slots and uses them to assemble a draft reply.',
  A1: 'Context counts drive next-token probabilities. Smoothing changes the distribution, while sampling controls change how generation picks from it.',
  A2: 'Queries and keys produce scores. Softmax turns allowed scores into weights for combining value vectors. The teaching heads are constructed examples.',
  A3: 'Position signals and masks affect different parts of the computation. The small block illustrates the data flow of a Transformer.',
  A4: 'Chunk scoring selects the evidence for the prompt. The examples illustrate retrieval and prompt assembly. They do not run a generator.',
  A5: 'The forward calculation produces a loss. Backpropagation differentiates it. Finite differences provide a separate numerical check at the tested weights.',
  A6: 'Alignment links tokens, beam search tracks candidate sequences, and BLEU measures reference overlap. These calculations answer different questions about a translation.',
  A7: 'Masked and causal prediction use different context. Prompt templates and preference scores are small examples of separate stages in language-model development.',
  A8: 'Association scores, redaction patterns, and guardrail rules check different risks. Their results depend on the chosen words, patterns, and rules.',
};

const functionNotes = {
  train_bpe: 'Counts adjacent pairs, picks a frequent pair, and repeats after merging it. Later passes see the pieces created earlier.',
  normalize_pipeline: 'Applies enabled cleaning steps in order. Each step receives the previous step’s text.',
  levenshtein_with_alignment: 'Builds the cost table and traces a cheapest path backward to recover the edit operations.',
  osa_distance: 'Adds a candidate cost for swapping adjacent letters, alongside insertion, deletion, and replacement.',
  vectorize: 'Uses one shared vocabulary to turn text into a vector that can be compared with the others.',
  classify_lexicon: 'Looks up word scores and can change their sign after negation. The sum drives the label.',
  train_and_predict_nb: 'Estimates class and word probabilities from the labelled examples. It adds log scores to compare classes.',
  extract_ner: 'Finds named spans using rules and gazetteer entries. The offsets identify where a match came from.',
  compute_2d_points: 'Projects vectors into two dimensions for display. The projected distances can differ from the original distances.',
  train_logistic_regression: 'Uses the current prediction error to compute weight updates. The learning rate controls the size of each update.',
  run_hmm: 'Combines tag transitions with word emissions and keeps a backpointer for each best partial path.',
  cky_parse: 'Fills shorter spans first, then looks for two neighbouring spans that a rule can join.',
  run_logic: 'Adds the opposite of the query to the clauses and checks whether resolution reaches the empty clause.',
  lexical_analysis: 'Checks evidence for word senses and applies simple relation and pronoun rules. Inspect the examples as demonstrations of these rules.',
  dialogue_analysis: 'Reads messages in order and updates the remembered travel details as it processes each turn.',
  next_token_probs_with_level: 'Looks up context counts and builds a probability distribution over the next token. The level tells you which context length was used.',
  compute_attention: 'Converts query and key comparisons to weights, then uses those weights to combine values.',
  softmax: 'Normalizes scores to weights that sum to one. Higher scores contribute more to the weighted result.',
  run_block: 'Passes embeddings through the attention and feed-forward stages, with residual connections and normalization.',
  chunk_documents: 'Walks through each document in windows. The overlap decides how far the window moves each time.',
  rank_chunks: 'Scores the query and chunks in the same vector space, then orders chunks by similarity.',
  mlp_forward: 'Computes hidden values and the final prediction from the current weights. This result is used to calculate loss.',
  clipped_precision: 'Limits the matches for each sequence to the count supported by the reference.',
  softmax_top: 'Turns candidate scores into a ranked list. The inputs in this demo determine which context is represented.',
  scan_pii: 'Returns spans that match the demo’s patterns. A span indicates a match, not proof of someone’s identity.',
};

const linePatterns = [
  [/^(?:from\s+\w+\s+)?import\s+/, 'Loads tools so the snippet can call them by name.'],
  [/^def\s+(\w+)\(/, 'Defines a function. The names in parentheses receive inputs when it is called.'],
  [/^for\s+.+\s+in\s+.+:/, 'Repeats the indented steps once for each item. The names before in receive the current item.'],
  [/^(?:if|elif)\s+.+:/, 'Tests a condition before running the indented block.'],
  [/^else:/, 'Runs this block when the preceding conditions did not match.'],
  [/^while\s+.+:/, 'Repeats the indented block while the condition stays true.'],
  [/^return(?:\s|$)/, 'Sends the result back to the code that called the function.'],
  [/\bre\.findall\(/, 'Collects matches in a list. If the pattern has capture groups, the list holds those groups.'],
  [/\bre\.sub\(/, 'Returns a new string after replacing the parts that match the pattern.'],
  [/\bre\.fullmatch\(/, 'Checks whether the pattern covers the whole string. A missing match produces None.'],
  [/\bCounter\(/, 'Counts how often each item occurs. Unseen keys return a count of zero.'],
  [/\bzip\(/, 'Pairs items in the same position. It stops when the shortest input ends.'],
  [/\benumerate\(/, 'Provides each item with its index. The first index is zero unless a start value is given.'],
  [/\[[^\n]*\sfor\s/, 'Builds a list by evaluating the expression before for once per selected item.'],
  [/^print\(/, 'Writes a value to the output so you can check the result.'],
  [/^[\w]+\s*=(?!=)/, 'Calculates the value on the right and stores it under the name on the left.'],
];

export function explainPython(topic, code, { conceptIndex, glossary, section } = {}) {
  const lines = code.split(/\r?\n/).map((source, index) => ({ source: source.trim(), line: index + 1 }));
  const mappings = new Map((topic.code_mappings ?? []).map(item => [item.python_symbol, item]));
  const inputs = [];
  const steps = [];
  const algorithmSteps = [];
  const beginner = topic.tier === 'beginner';
  const synced = code.includes('# === Synced Playground Inputs ===');
  for (const { source, line } of lines) {
    const assignment = /^(\w+)\s*=(?!=)/.exec(source);
    const mapping = synced && assignment && mappings.get(assignment[1]);
    if (mapping) {
      inputs.push({ line, source, note: `${mapping.explanation} Change ${mapping.control} in the playground to update this value.` });
      mappings.delete(assignment[1]);
      continue;
    }
    const functionName = /^def\s+(\w+)\(/.exec(source)?.[1];
    const functionNote = functionName && Object.hasOwn(functionNotes, functionName) && functionNotes[functionName];
    if (functionNote && !beginner) {
      algorithmSteps.push({ line, source, note: functionNote });
      continue;
    }
    const rule = linePatterns.find(([pattern]) => pattern.test(source));
    if (!rule) continue;
    if (!beginner && !/^(?:def\s|print\(|return\s)/.test(source)) continue;
    steps.push({ line, source, note: rule[1] });
  }
  const concept = beginnerPythonNotes[topic.code]?.[conceptIndex];
  const purpose = glossary ? `${glossary.term}. ${glossary.definition}` : section?.description;
  const notes = [purpose, concept, topicNotes[topic.code]].filter(Boolean);
  const selected = beginner ? steps : [...algorithmSteps, ...steps.slice(0, 8)].sort((a, b) => a.line - b.line);
  return { notes, inputs, steps: selected };
}

export function createPythonExplanation(topic, code, scope) {
  const guide = document.createElement('details');
  guide.className = 'python-explanation';
  const summary = document.createElement('summary');
  summary.textContent = 'Read the Python';
  guide.append(summary);
  // Explanations are built on demand, since topic and playground snippets can be long.
  guide.addEventListener('toggle', () => {
    if (!guide.open || guide.children.length > 1) return;
    const { notes, inputs, steps } = explainPython(topic, code, scope);
    for (const note of notes) {
      const paragraph = document.createElement('p');
      paragraph.textContent = note;
      guide.append(paragraph);
    }
    for (const [title, rows] of [['Playground inputs in the code', inputs], ['Follow the code', steps]]) {
      if (!rows.length) continue;
      const heading = document.createElement('h5');
      heading.textContent = title;
      const list = document.createElement('ul');
      for (const row of rows) {
        const item = document.createElement('li');
        const excerpt = document.createElement('code');
        excerpt.textContent = `Line ${row.line}: ${row.source}`;
        item.append(excerpt, document.createTextNode(` — ${row.note}`));
        list.append(item);
      }
      guide.append(heading, list);
    }
  });
  return guide;
}
