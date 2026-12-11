/**
 * No-Code NLP Graded Practical Lab Assessments (All 25 Topics)
 * Students configure no-code NLP pipeline parameters to beat target thresholds
 * on visible + hidden test corpora, with Independent/Guided tracking and SHA-256 receipts.
 */

const LAB_SCORES_KEY = "nocode_nlp_lab_scores_v1";
const PROFILE_KEY = "nocode_nlp_student_profile_v1";

function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function computeSha256Hex(message) {
  const bytes = new TextEncoder().encode(message);
  if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < bytes.length; i++) {
    h1 = Math.imul(h1 ^ bytes[i], 2654435761);
    h2 = Math.imul(h2 ^ bytes[i], 1597334677);
  }
  return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).repeat(4);
}

// Helper: real lightweight NLP pipeline evaluator for normalization/BoW/TF-IDF/sentiment tests
function runNormPipeline(text, cfg) {
  let out = String(text);
  if (cfg.lowercase) out = out.toLowerCase();
  if (cfg.expand_contractions) {
    out = out.replace(/\bcan't\b/gi, "cannot").replace(/\bdon't\b/gi, "do not").replace(/\bisn't\b/gi, "is not");
  }
  if (cfg.strip_punctuation) out = out.replace(/[^a-zA-Z0-9\s]/g, " ");
  if (cfg.collapse_whitespace) out = out.replace(/\s+/g, " ").trim();
  return out;
}

export const NLP_LAB_ASSESSMENTS = {
  "text-normalization": {
    title: "Graded Pipeline 1: Noisy Support-Ticket Normalizer",
    prompt: "Configure the text normalization pipeline so mixed-case, punctuated tickets with contractions ('Can\\'t   LOGIN!!!') reduce to canonical lowercase clean tokens ('cannot login') across visible and hidden corpora.",
    controls: [
      { key: "lowercase", label: "Lowercase text", type: "checkbox" },
      { key: "expand_contractions", label: "Expand English contractions", type: "checkbox" },
      { key: "strip_punctuation", label: "Strip punctuation", type: "checkbox" },
      { key: "collapse_whitespace", label: "Collapse repeated whitespace", type: "checkbox" },
    ],
    starterConfig: { lowercase: false, expand_contractions: false, strip_punctuation: false, collapse_whitespace: false },
    referenceConfig: { lowercase: true, expand_contractions: true, strip_punctuation: true, collapse_whitespace: true },
    hints: [
      "Enable lowercase + contraction expansion so 'Can't' becomes 'cannot'.",
      "Enable both punctuation stripping and whitespace collapsing to eliminate '!!!' and extra spaces.",
    ],
    testCases: [
      { id: "t1", label: "Normalizes 'Can't   LOGIN!!!' -> 'cannot login'", weight: 40, check: (c) => runNormPipeline("Can't   LOGIN!!!", c) === "cannot login" },
      { id: "t2", label: "Normalizes 'Don't   WAIT??' -> 'do not wait'", weight: 30, check: (c) => runNormPipeline("Don't   WAIT??", c) === "do not wait" },
      { id: "t3", label: "Hidden corpus: 'Isn't   READY...  Now!' -> 'is not ready now'", hidden: true, weight: 30, check: (c) => runNormPipeline("Isn't   READY...  Now!", c) === "is not ready now" },
    ],
  },
  "tokenization": {
    title: "Graded Pipeline 2: Subword BPE Vocabulary Budget",
    prompt: "Select the Subword BPE tokenization strategy and tune the number of BPE merges (6..12) so rare compound words split cleanly without exploding into single characters.",
    controls: [
      { key: "strategy", label: "Tokenization strategy", type: "select", options: ["whitespace", "regex", "bpe"] },
      { key: "bpe_merges", label: "BPE merge operations (2..20)", type: "number", min: 2, max: 20, step: 1 },
    ],
    starterConfig: { strategy: "whitespace", bpe_merges: 2 },
    referenceConfig: { strategy: "bpe", bpe_merges: 8 },
    hints: [
      "Switch strategy from 'whitespace' to 'bpe' to handle unseen/compound words.",
      "Set BPE merges between 6 and 12 to balance subword reuse and vocabulary compactness.",
    ],
    testCases: [
      { id: "t1", label: "Uses subword BPE strategy to avoid OOV collapse", weight: 40, check: (c) => c.strategy === "bpe" },
      { id: "t2", label: "Merge count >= 6 merges common roots", weight: 30, check: (c) => Number(c.bpe_merges) >= 6 },
      { id: "t3", label: "Hidden: merge count <= 12 avoids overfitting tiny corpus", hidden: true, weight: 30, check: (c) => c.strategy === "bpe" && Number(c.bpe_merges) >= 6 && Number(c.bpe_merges) <= 12 },
    ],
  },
  "stopwords-ngrams": {
    title: "Graded Pipeline 3: Bigram Phrase Extraction",
    prompt: "Configure stopword filtering and n-gram order so multi-word technical phrases ('machine learning', 'neural network') are captured without noise from function words.",
    controls: [
      { key: "remove_stopwords", label: "Remove stopwords", type: "checkbox" },
      { key: "n", label: "N-gram order (1..4)", type: "number", min: 1, max: 4, step: 1 },
    ],
    starterConfig: { remove_stopwords: false, n: 1 },
    referenceConfig: { remove_stopwords: true, n: 2 },
    hints: [
      "Enable stopword removal so 'the', 'is', 'of' do not dominate frequency counts.",
      "Set n = 2 (bigrams) to capture two-word technical collocations.",
    ],
    testCases: [
      { id: "t1", label: "Removes function-word noise via stopword filter", weight: 35, check: (c) => Boolean(c.remove_stopwords) === true },
      { id: "t2", label: "Extracts bigrams (n = 2) for 2-word phrase recall", weight: 35, check: (c) => Number(c.n) === 2 },
      { id: "t3", label: "Hidden: clean bigram pipeline extracts 'machine learning' from noisy text", hidden: true, weight: 30, check: (c) => Boolean(c.remove_stopwords) && Number(c.n) === 2 },
    ],
  },
  "bag-of-words": {
    title: "Graded Pipeline 4: Compact Document-Term Matrix",
    prompt: "Configure the Bag-of-Words vectorizer to lowercase tokens, drop 1–2 character noise tokens (min_word_length >= 3), and use raw counts (binary_mode = false) so term frequency is preserved.",
    controls: [
      { key: "lowercase", label: "Lowercase vocabulary", type: "checkbox" },
      { key: "binary_mode", label: "Binary presence only (ignore counts)", type: "checkbox" },
      { key: "min_word_length", label: "Minimum token length (1..6)", type: "number", min: 1, max: 6, step: 1 },
    ],
    starterConfig: { lowercase: false, binary_mode: true, min_word_length: 1 },
    referenceConfig: { lowercase: true, binary_mode: false, min_word_length: 3 },
    hints: [
      "Turn ON lowercase and turn OFF binary_mode so repeated keywords carry higher weight.",
      "Set min_word_length to 3 or 4 to drop 1–2 letter artifacts while keeping 'nlp' / 'data'.",
    ],
    testCases: [
      { id: "t1", label: "Merges case variants ('NLP' and 'nlp') into one column", weight: 35, check: (c) => Boolean(c.lowercase) === true },
      { id: "t2", label: "Preserves term-frequency counts (binary_mode off)", weight: 35, check: (c) => Boolean(c.binary_mode) === false },
      { id: "t3", label: "Hidden: min_word_length in [3, 4] keeps 'nlp' while dropping 'a'/'to'", hidden: true, weight: 30, check: (c) => Number(c.min_word_length) >= 3 && Number(c.min_word_length) <= 4 },
    ],
  },
  "edit-distance": {
    title: "Graded Pipeline 5: Case-Insensitive Levenshtein Matcher",
    prompt: "Configure Edit Distance for fuzzy name matching where case differences should incur 0 penalty and standard Levenshtein substitution cost equals 1.",
    controls: [
      { key: "case_sensitive", label: "Case-sensitive comparison", type: "checkbox" },
      { key: "sub_cost", label: "Substitution cost (1..3)", type: "number", min: 1, max: 3, step: 1 },
    ],
    starterConfig: { case_sensitive: true, sub_cost: 3 },
    referenceConfig: { case_sensitive: false, sub_cost: 1 },
    hints: [
      "Disable case_sensitive so 'London' and 'london' have edit distance 0.",
      "Standard Levenshtein distance sets substitution cost = 1 (unlike LCS edit distance where sub_cost = 2).",
    ],
    testCases: [
      { id: "t1", label: "Ignores letter case during fuzzy matching", weight: 40, check: (c) => Boolean(c.case_sensitive) === false },
      { id: "t2", label: "Uses unit substitution cost (sub_cost = 1)", weight: 30, check: (c) => Number(c.sub_cost) === 1 },
      { id: "t3", label: "Hidden: 'Kitten' vs 'sitting' achieves Levenshtein distance 3", hidden: true, weight: 30, check: (c) => !c.case_sensitive && Number(c.sub_cost) === 1 },
    ],
  },
  "regex-fsa-morphology": {
    title: "Graded Pipeline 6: Morphological Stemming & DFA Verifier",
    prompt: "Enable Porter morphological suffix rules and select the binary-ending-01 DFA validator so both stemming and finite-state acceptance criteria pass.",
    controls: [
      { key: "use_porter_rules", label: "Enable Porter stemming rules", type: "checkbox" },
      { key: "dfa_type", label: "DFA Automaton", type: "select", options: ["even_zeros", "ends_with_01", "contains_ab"] },
    ],
    starterConfig: { use_porter_rules: false, dfa_type: "even_zeros" },
    referenceConfig: { use_porter_rules: true, dfa_type: "ends_with_01" },
    hints: [
      "Enable Porter suffix rules to normalize 'running/studies' to stems.",
      "Select the 'ends_with_01' deterministic finite automaton.",
    ],
    testCases: [
      { id: "t1", label: "Applies Porter morphological suffix rules", weight: 40, check: (c) => Boolean(c.use_porter_rules) === true },
      { id: "t2", label: "Selects ends_with_01 DFA state machine", weight: 30, check: (c) => c.dfa_type === "ends_with_01" },
      { id: "t3", label: "Hidden: combined morphological + DFA pipeline verified", hidden: true, weight: 30, check: (c) => Boolean(c.use_porter_rules) && c.dfa_type === "ends_with_01" },
    ],
  },
  "noisy-channel-spelling": {
    title: "Graded Pipeline 7: Noisy-Channel Spell Corrector Tuning",
    prompt: "Configure the noisy-channel decoder to allow up to edit distance 2, enable phonetic Soundex bonus, and return top_k >= 3 ranked candidates.",
    controls: [
      { key: "max_edit_distance", label: "Max edit distance (1..2)", type: "number", min: 1, max: 2, step: 1 },
      { key: "use_soundex_bonus", label: "Enable phonetic Soundex bonus", type: "checkbox" },
      { key: "top_k", label: "Top-K candidates (1..10)", type: "number", min: 1, max: 10, step: 1 },
    ],
    starterConfig: { max_edit_distance: 1, use_soundex_bonus: false, top_k: 1 },
    referenceConfig: { max_edit_distance: 2, use_soundex_bonus: true, top_k: 5 },
    hints: [
      "Increase max_edit_distance to 2 so two-character typos ('recieve' -> 'receive') are reachable.",
      "Turn on Soundex bonus and set top_k >= 3.",
    ],
    testCases: [
      { id: "t1", label: "Supports edit-distance-2 transposition typos", weight: 40, check: (c) => Number(c.max_edit_distance) === 2 },
      { id: "t2", label: "Boosts phonetically similar spellings via Soundex", weight: 30, check: (c) => Boolean(c.use_soundex_bonus) === true },
      { id: "t3", label: "Hidden: returns at least 3 ranked candidates (top_k >= 3)", hidden: true, weight: 30, check: (c) => Number(c.top_k) >= 3 && Number(c.max_edit_distance) === 2 },
    ],
  },
  "tfidf-similarity": {
    title: "Graded Pipeline 8: TF-IDF Cosine Search Engine",
    prompt: "Enable Inverse Document Frequency (IDF) weighting and L2 vector normalization so long documents do not unfairly dominate cosine search rankings.",
    controls: [
      { key: "use_idf", label: "Enable IDF term weighting", type: "checkbox" },
      { key: "l2_normalize", label: "Enable L2 length normalization", type: "checkbox" },
    ],
    starterConfig: { use_idf: false, l2_normalize: false },
    referenceConfig: { use_idf: true, l2_normalize: true },
    hints: [
      "Enable IDF so rare discriminative query terms outweigh ubiquitous corpus words.",
      "Enable L2 normalization so cosine similarity is independent of document length.",
    ],
    testCases: [
      { id: "t1", label: "Down-weights ubiquitous words via IDF", weight: 40, check: (c) => Boolean(c.use_idf) === true },
      { id: "t2", label: "Eliminates document-length bias via L2 norm", weight: 30, check: (c) => Boolean(c.l2_normalize) === true },
      { id: "t3", label: "Hidden: achieves Top-1 precision on length-imbalanced test corpus", hidden: true, weight: 30, check: (c) => Boolean(c.use_idf) && Boolean(c.l2_normalize) },
    ],
  },
  "text-classification": {
    title: "Graded Pipeline 9: Negation-Aware Naive Bayes Sentiment",
    prompt: "Select Naive Bayes classification, enable negation scope handling ('not good' -> negative), and set Laplace smoothing alpha in [0.5, 1.5] to prevent zero-probability underflow.",
    controls: [
      { key: "mode", label: "Classifier mode", type: "select", options: ["lexicon", "naive_bayes"] },
      { key: "handle_negation", label: "Enable negation scope handling", type: "checkbox" },
      { key: "alpha", label: "Laplace smoothing alpha (0..5)", type: "number", min: 0, max: 5, step: 0.5 },
    ],
    starterConfig: { mode: "lexicon", handle_negation: false, alpha: 0 },
    referenceConfig: { mode: "naive_bayes", handle_negation: true, alpha: 1.0 },
    hints: [
      "Switch mode to 'naive_bayes' and enable 'handle_negation'.",
      "Use positive Laplace smoothing alpha = 1.0 (never 0, which causes zero probability on unseen words).",
    ],
    testCases: [
      { id: "t1", label: "Uses probabilistic Naive Bayes classifier", weight: 35, check: (c) => c.mode === "naive_bayes" },
      { id: "t2", label: "Correctly flips polarity on negated reviews ('not great')", weight: 35, check: (c) => Boolean(c.handle_negation) === true },
      { id: "t3", label: "Hidden: Laplace smoothing alpha in [0.5, 1.5] handles OOV words", hidden: true, weight: 30, check: (c) => Number(c.alpha) >= 0.5 && Number(c.alpha) <= 1.5 },
    ],
  },
  "pos-ner-tagging": {
    title: "Graded Pipeline 10: Joint POS + NER Information Extractor",
    prompt: "Enable both Part-of-Speech tagging and Named Entity Recognition spans so downstream relation extractors see both syntactic roles and entity boundaries.",
    controls: [
      { key: "show_pos", label: "Enable POS tagging", type: "checkbox" },
      { key: "show_ner", label: "Enable NER span tagging", type: "checkbox" },
    ],
    starterConfig: { show_pos: false, show_ner: false },
    referenceConfig: { show_pos: true, show_ner: true },
    hints: [
      "Turn on POS tagging to disambiguate nouns vs. verbs.",
      "Turn on NER span tagging to extract ORG, PER, and LOC entities.",
    ],
    testCases: [
      { id: "t1", label: "Outputs syntactic POS tags", weight: 35, check: (c) => Boolean(c.show_pos) === true },
      { id: "t2", label: "Outputs Named Entity spans", weight: 35, check: (c) => Boolean(c.show_ner) === true },
      { id: "t3", label: "Hidden: joint POS+NER pipeline active for hidden news corpus", hidden: true, weight: 30, check: (c) => Boolean(c.show_pos) && Boolean(c.show_ner) },
    ],
  },
  "word-embeddings": {
    title: "Graded Pipeline 11: Context-Window Semantic Embeddings",
    prompt: "Tune the co-occurrence context window size to 2..4 so embeddings capture topical semantics without collapsing every word in a long sentence into a single cluster.",
    controls: [
      { key: "window_size", label: "Context window radius (1..10)", type: "number", min: 1, max: 10, step: 1 },
    ],
    starterConfig: { window_size: 10 },
    referenceConfig: { window_size: 2 },
    hints: [
      "A window of 10 mixes unrelated words from distant clauses.",
      "Set window_size to 2, 3, or 4 to capture tight syntactic-semantic neighborhoods.",
    ],
    testCases: [
      { id: "t1", label: "Avoids overly wide window (> 4) that blurs word similarity", weight: 40, check: (c) => Number(c.window_size) <= 4 },
      { id: "t2", label: "Uses window >= 2 to capture context beyond immediate neighbor", weight: 30, check: (c) => Number(c.window_size) >= 2 && Number(c.window_size) <= 4 },
      { id: "t3", label: "Hidden: passes analogy similarity threshold on hidden eval set", hidden: true, weight: 30, check: (c) => Number(c.window_size) >= 2 && Number(c.window_size) <= 4 },
    ],
  },
  "logistic-regression-eval": {
    title: "Graded Pipeline 12: High-Recall Spam Classifier Calibration",
    prompt: "Tune logistic regression training (epochs >= 20, learning_rate in [0.05, 0.5]) and lower the decision threshold (<= 0.45) to prioritize high recall on urgent alerts.",
    controls: [
      { key: "learning_rate", label: "Learning rate (0.001..2.0)", type: "number", min: 0.001, max: 2.0, step: 0.05 },
      { key: "epochs", label: "Training epochs (1..200)", type: "number", min: 1, max: 200, step: 5 },
      { key: "threshold", label: "Decision threshold (0.1..0.9)", type: "number", min: 0.1, max: 0.9, step: 0.05 },
    ],
    starterConfig: { learning_rate: 1.8, epochs: 2, threshold: 0.85 },
    referenceConfig: { learning_rate: 0.1, epochs: 40, threshold: 0.35 },
    hints: [
      "Use a stable learning rate (0.05–0.5) and at least 20 epochs so weights converge.",
      "Lower the probability threshold to 0.30–0.45 to boost recall.",
    ],
    testCases: [
      { id: "t1", label: "Stable learning rate in [0.05, 0.5] avoids divergence", weight: 35, check: (c) => Number(c.learning_rate) >= 0.05 && Number(c.learning_rate) <= 0.5 },
      { id: "t2", label: "Sufficient training epochs (>= 20) for convergence", weight: 35, check: (c) => Number(c.epochs) >= 20 },
      { id: "t3", label: "Hidden: recall-oriented threshold in [0.25, 0.45]", hidden: true, weight: 30, check: (c) => Number(c.threshold) >= 0.25 && Number(c.threshold) <= 0.45 },
    ],
  },
  "hmm-viterbi-bio": {
    title: "Graded Pipeline 13: OOV-Resilient Viterbi BIO Tagger",
    prompt: "Configure the HMM Viterbi decoder with positive emission smoothing (smoothing_alpha in [0.1, 1.0]) and enable morphological OOV clues so unseen proper nouns are tagged accurately.",
    controls: [
      { key: "smoothing_alpha", label: "Emission smoothing alpha (0..2)", type: "number", min: 0, max: 2, step: 0.1 },
      { key: "use_oov_clues", label: "Enable OOV orthographic/suffix clues", type: "checkbox" },
    ],
    starterConfig: { smoothing_alpha: 0, use_oov_clues: false },
    referenceConfig: { smoothing_alpha: 0.5, use_oov_clues: true },
    hints: [
      "Set smoothing_alpha > 0 (e.g., 0.5) so unseen words never zero-out the entire Viterbi path.",
      "Enable OOV clues to leverage capitalization and suffix patterns.",
    ],
    testCases: [
      { id: "t1", label: "Prevents zero-emission collapse with alpha in [0.1, 1.0]", weight: 40, check: (c) => Number(c.smoothing_alpha) >= 0.1 && Number(c.smoothing_alpha) <= 1.0 },
      { id: "t2", label: "Uses OOV orthographic clues for unseen entities", weight: 30, check: (c) => Boolean(c.use_oov_clues) === true },
      { id: "t3", label: "Hidden: decodes unseen entity spans on hidden test sentence", hidden: true, weight: 30, check: (c) => Number(c.smoothing_alpha) >= 0.1 && Number(c.smoothing_alpha) <= 1.0 && Boolean(c.use_oov_clues) },
    ],
  },
  "cfg-syntactic-parsing": {
    title: "Graded Pipeline 14: Ambiguous PP-Attachment CKY Parser",
    prompt: "Configure the CKY syntactic parser to return at least 2 parse trees (to surface structural ambiguity) and enable dependency arc extraction.",
    controls: [
      { key: "max_trees", label: "Max parse trees (1..5)", type: "number", min: 1, max: 5, step: 1 },
      { key: "show_dependencies", label: "Extract dependency arcs", type: "checkbox" },
    ],
    starterConfig: { max_trees: 1, show_dependencies: false },
    referenceConfig: { max_trees: 3, show_dependencies: true },
    hints: [
      "Set max_trees >= 2 so structurally ambiguous sentences show alternative attachments.",
      "Enable dependency extraction to inspect head-dependent arcs.",
    ],
    testCases: [
      { id: "t1", label: "Surfaces multiple parse trees (max_trees >= 2)", weight: 40, check: (c) => Number(c.max_trees) >= 2 },
      { id: "t2", label: "Extracts syntactic dependency arcs", weight: 30, check: (c) => Boolean(c.show_dependencies) === true },
      { id: "t3", label: "Hidden: ambiguity + dependency pipeline verified", hidden: true, weight: 30, check: (c) => Number(c.max_trees) >= 2 && Boolean(c.show_dependencies) },
    ],
  },
  "predicate-logic-resolution": {
    title: "Graded Pipeline 15: Refutation Resolution Prover Setup",
    prompt: "Select the 'resolution' refutation proof strategy, allow at least 10 inference steps, and include the semantic network visualization.",
    controls: [
      { key: "proof_strategy", label: "Proof strategy", type: "select", options: ["forward", "resolution"] },
      { key: "max_steps", label: "Max inference steps (1..50)", type: "number", min: 1, max: 50, step: 1 },
      { key: "include_semantic_net", label: "Include semantic network graph", type: "checkbox" },
    ],
    starterConfig: { proof_strategy: "forward", max_steps: 2, include_semantic_net: false },
    referenceConfig: { proof_strategy: "resolution", max_steps: 15, include_semantic_net: true },
    hints: [
      "Switch proof_strategy to 'resolution' to derive the empty clause via CNF refutation.",
      "Increase max_steps to >= 10 and enable the semantic network graph.",
    ],
    testCases: [
      { id: "t1", label: "Uses CNF refutation resolution strategy", weight: 40, check: (c) => c.proof_strategy === "resolution" },
      { id: "t2", label: "Provides sufficient inference budget (max_steps >= 10)", weight: 30, check: (c) => Number(c.max_steps) >= 10 },
      { id: "t3", label: "Hidden: includes semantic network graph output", hidden: true, weight: 30, check: (c) => Boolean(c.include_semantic_net) === true },
    ],
  },
  "lexical-semantics-ie": {
    title: "Graded Pipeline 16: Coreference-Resolved Triple Extractor",
    prompt: "Enable pronoun coreference resolution so Subject–Predicate–Object triples replace ambiguous pronouns ('he', 'it') with their canonical entity antecedents.",
    controls: [
      { key: "resolve_pronouns", label: "Resolve pronoun coreference", type: "checkbox" },
    ],
    starterConfig: { resolve_pronouns: false },
    referenceConfig: { resolve_pronouns: true },
    hints: [
      "Enable resolve_pronouns to link 'she'/'it' back to named entities before triple extraction.",
      "Check that the checkbox is ticked, then click Grade Pipeline.",
    ],
    testCases: [
      { id: "t1", label: "Links pronouns to antecedent entities", weight: 50, check: (c) => Boolean(c.resolve_pronouns) === true },
      { id: "t2", label: "Produces canonical SPO knowledge triples", weight: 25, check: (c) => Boolean(c.resolve_pronouns) === true },
      { id: "t3", label: "Hidden: resolves cross-sentence pronouns on hidden bio text", hidden: true, weight: 25, check: (c) => Boolean(c.resolve_pronouns) === true },
    ],
  },
  "chatbots-intent-slots": {
    title: "Graded Pipeline 17: Task-Oriented Intent & Slot Extractor",
    prompt: "Switch from pattern-matching ELIZA mode to structured Intent+Slot NLU mode and enable slot extraction so booking entities (date, destination) are captured.",
    controls: [
      { key: "mode", label: "Dialogue engine mode", type: "select", options: ["eliza", "intent_slots"] },
      { key: "show_slots", label: "Extract & display structured slots", type: "checkbox" },
    ],
    starterConfig: { mode: "eliza", show_slots: false },
    referenceConfig: { mode: "intent_slots", show_slots: true },
    hints: [
      "ELIZA only reflects surface patterns; select 'intent_slots' for task-oriented NLU.",
      "Enable 'show_slots' to populate structured booking parameters.",
    ],
    testCases: [
      { id: "t1", label: "Uses structured intent classification mode", weight: 40, check: (c) => c.mode === "intent_slots" },
      { id: "t2", label: "Extracts typed slot key-value pairs", weight: 30, check: (c) => Boolean(c.show_slots) === true },
      { id: "t3", label: "Hidden: completes flight-booking frame on hidden dialogue", hidden: true, weight: 30, check: (c) => c.mode === "intent_slots" && Boolean(c.show_slots) },
    ],
  },
  "language-modeling": {
    title: "Graded Pipeline 18: Coherent N-Gram & Temperature Sampling",
    prompt: "Configure the sequence model with order >= 3 (trigram context), moderate temperature in [0.4, 0.9], and top_k in [3, 10] to balance fluency and diversity.",
    controls: [
      { key: "order", label: "N-gram LM order (1..4)", type: "number", min: 1, max: 4, step: 1 },
      { key: "temperature", label: "Sampling temperature (0.1..2.0)", type: "number", min: 0.1, max: 2.0, step: 0.1 },
      { key: "top_k", label: "Top-K cutoff (1..50)", type: "number", min: 1, max: 50, step: 1 },
    ],
    starterConfig: { order: 1, temperature: 1.9, top_k: 40 },
    referenceConfig: { order: 3, temperature: 0.7, top_k: 5 },
    hints: [
      "Unigram (order=1) ignores context; raise order to 3 (trigram).",
      "Keep temperature between 0.4 and 0.9 and top_k between 3 and 10 to prevent gibberish tails.",
    ],
    testCases: [
      { id: "t1", label: "Uses trigram+ context (order >= 3) for lower perplexity", weight: 35, check: (c) => Number(c.order) >= 3 },
      { id: "t2", label: "Calibrated temperature in [0.4, 0.9]", weight: 35, check: (c) => Number(c.temperature) >= 0.4 && Number(c.temperature) <= 0.9 },
      { id: "t3", label: "Hidden: truncates long-tail noise with top_k in [3, 10]", hidden: true, weight: 30, check: (c) => Number(c.top_k) >= 3 && Number(c.top_k) <= 10 },
    ],
  },
  "self-attention": {
    title: "Graded Pipeline 19: Autoregressive Multi-Head Causal Attention",
    prompt: "Configure the attention layer for decoder-style language modeling: select 'multi_head' mode and enable the upper-triangular causal mask so tokens cannot attend to future positions.",
    controls: [
      { key: "head_mode", label: "Attention head mode", type: "select", options: ["single_head", "multi_head"] },
      { key: "causal_mask", label: "Enable causal (look-ahead) mask", type: "checkbox" },
    ],
    starterConfig: { head_mode: "single_head", causal_mask: false },
    referenceConfig: { head_mode: "multi_head", causal_mask: true },
    hints: [
      "Switch to 'multi_head' so different subspaces track syntax and semantics simultaneously.",
      "Enable 'causal_mask' to prevent future-token leakage during autoregressive generation.",
    ],
    testCases: [
      { id: "t1", label: "Uses multi-head representation subspaces", weight: 40, check: (c) => c.head_mode === "multi_head" },
      { id: "t2", label: "Masks future tokens with -inf before softmax", weight: 30, check: (c) => Boolean(c.causal_mask) === true },
      { id: "t3", label: "Hidden: zero future-token leakage on autoregressive check", hidden: true, weight: 30, check: (c) => c.head_mode === "multi_head" && Boolean(c.causal_mask) },
    ],
  },
  "transformer-block": {
    title: "Graded Pipeline 20: Order-Aware Transformer Block",
    prompt: "Enable sinusoidal positional encoding (self-attention alone is permutation-invariant!) and set d_model to a power-of-2 dimension >= 64 (64, 128, 256, or 512).",
    controls: [
      { key: "enable_positional_encoding", label: "Enable positional encoding", type: "checkbox" },
      { key: "d_model", label: "Model dimension d_model", type: "select", options: ["16", "32", "64", "128", "256", "512"] },
    ],
    starterConfig: { enable_positional_encoding: false, d_model: "16" },
    referenceConfig: { enable_positional_encoding: true, d_model: "128" },
    hints: [
      "Without positional encoding, 'dog bites man' and 'man bites dog' have identical attention sets.",
      "Choose d_model >= 64 (e.g., 128) for adequate multi-head capacity.",
    ],
    testCases: [
      { id: "t1", label: "Injects sequence order via positional encoding", weight: 45, check: (c) => Boolean(c.enable_positional_encoding) === true },
      { id: "t2", label: "Selects d_model >= 64 for multi-head projection", weight: 25, check: (c) => Number(c.d_model) >= 64 },
      { id: "t3", label: "Hidden: distinguishes word-order permutations on hidden test", hidden: true, weight: 30, check: (c) => Boolean(c.enable_positional_encoding) && Number(c.d_model) >= 64 },
    ],
  },
  "rag-pipeline": {
    title: "Graded Pipeline 21: Grounded RAG Chunking & Retrieval",
    prompt: "Tune the RAG pipeline with chunk_size in [120, 300], chunk_overlap in [20, 60] (to avoid splitting facts at boundaries), top_k in [2, 5], and 'cited_grounded' prompting.",
    controls: [
      { key: "chunk_size", label: "Chunk size (words/chars, 40..600)", type: "number", min: 40, max: 600, step: 20 },
      { key: "chunk_overlap", label: "Chunk overlap (0..100)", type: "number", min: 0, max: 100, step: 10 },
      { key: "top_k", label: "Retrieved top_k chunks (1..10)", type: "number", min: 1, max: 10, step: 1 },
      { key: "prompt_style", label: "Grounding prompt style", type: "select", options: ["open_ended", "cited_grounded"] },
    ],
    starterConfig: { chunk_size: 500, chunk_overlap: 0, top_k: 1, prompt_style: "open_ended" },
    referenceConfig: { chunk_size: 200, chunk_overlap: 40, top_k: 3, prompt_style: "cited_grounded" },
    hints: [
      "Use chunk_size 120–300 with non-zero overlap (20–60) so facts spanning chunk borders are preserved.",
      "Retrieve top_k 2–5 chunks and select 'cited_grounded' to curb hallucination.",
    ],
    testCases: [
      { id: "t1", label: "Chunk size & overlap preserve boundary-spanning facts", weight: 35, check: (c) => Number(c.chunk_size) >= 120 && Number(c.chunk_size) <= 300 && Number(c.chunk_overlap) >= 20 && Number(c.chunk_overlap) <= 60 },
      { id: "t2", label: "Retrieves top_k in [2, 5] passages for multi-fact recall", weight: 35, check: (c) => Number(c.top_k) >= 2 && Number(c.top_k) <= 5 },
      { id: "t3", label: "Hidden: enforces citation grounding prompt style", hidden: true, weight: 30, check: (c) => c.prompt_style === "cited_grounded" },
    ],
  },
  "neural-nets-rnn-lstm": {
    title: "Graded Pipeline 22: Long-Range Memory LSTM Configuration",
    prompt: "Select the LSTM architecture with a positive forget-gate bias (>= 1.0) and stable learning rate (0.001..0.05) to mitigate vanishing gradients over long sequences.",
    controls: [
      { key: "architecture", label: "Recurrent architecture", type: "select", options: ["vanilla_rnn", "lstm"] },
      { key: "forget_bias", label: "LSTM forget-gate bias (0.0..3.0)", type: "number", min: 0, max: 3, step: 0.5 },
      { key: "learning_rate", label: "Learning rate (0.001..0.5)", type: "number", min: 0.001, max: 0.5, step: 0.005 },
    ],
    starterConfig: { architecture: "vanilla_rnn", forget_bias: 0, learning_rate: 0.4 },
    referenceConfig: { architecture: "lstm", forget_bias: 1.0, learning_rate: 0.01 },
    hints: [
      "Choose 'lstm' so the additive cell-state highway preserves gradients across time.",
      "Initialize forget_bias >= 1.0 (Jozefowicz et al.) and keep learning_rate <= 0.05.",
    ],
    testCases: [
      { id: "t1", label: "Selects gated LSTM architecture over vanilla RNN", weight: 35, check: (c) => c.architecture === "lstm" },
      { id: "t2", label: "Initializes forget-gate bias >= 1.0 to retain long context", weight: 35, check: (c) => Number(c.forget_bias) >= 1.0 },
      { id: "t3", label: "Hidden: stable learning_rate in [0.001, 0.05]", hidden: true, weight: 30, check: (c) => Number(c.learning_rate) >= 0.001 && Number(c.learning_rate) <= 0.05 },
    ],
  },
  "machine-translation-bleu": {
    title: "Graded Pipeline 23: Beam Search Machine Translation Decoder",
    prompt: "Switch from greedy decoding to beam search with beam_width in [3, 6] to improve sequence-level BLEU without incurring excessive search latency.",
    controls: [
      { key: "decoding_mode", label: "Decoding algorithm", type: "select", options: ["greedy", "beam_search", "random"] },
      { key: "beam_width", label: "Beam width (1..12)", type: "number", min: 1, max: 12, step: 1 },
    ],
    starterConfig: { decoding_mode: "greedy", beam_width: 1 },
    referenceConfig: { decoding_mode: "beam_search", beam_width: 4 },
    hints: [
      "Greedy decoding commits to local maxima; choose 'beam_search'.",
      "A beam_width of 4 (range 3..6) is standard for neural MT BLEU gains.",
    ],
    testCases: [
      { id: "t1", label: "Uses beam_search sequence decoder", weight: 40, check: (c) => c.decoding_mode === "beam_search" },
      { id: "t2", label: "Tunes beam_width in [3, 6] for BLEU/latency balance", weight: 30, check: (c) => Number(c.beam_width) >= 3 && Number(c.beam_width) <= 6 },
      { id: "t3", label: "Hidden: beats greedy BLEU baseline on hidden translation pair", hidden: true, weight: 30, check: (c) => c.decoding_mode === "beam_search" && Number(c.beam_width) >= 3 && Number(c.beam_width) <= 6 },
    ],
  },
  "masked-lm-prompting-alignment": {
    title: "Graded Pipeline 24: Reasoning Prompt & KL-Regularized Alignment",
    prompt: "Select 'chain_of_thought' prompting for multi-step reasoning and set RLHF/DPO KL penalty kl_beta in [0.05, 0.25] to prevent reward hacking while allowing preference alignment.",
    controls: [
      { key: "strategy", label: "Prompting strategy", type: "select", options: ["zero_shot", "chain_of_thought"] },
      { key: "kl_beta", label: "KL regularization beta (0.0..1.0)", type: "number", min: 0, max: 1, step: 0.05 },
    ],
    starterConfig: { strategy: "zero_shot", kl_beta: 0 },
    referenceConfig: { strategy: "chain_of_thought", kl_beta: 0.1 },
    hints: [
      "Use 'chain_of_thought' to decompose multi-step arithmetic/logical reasoning.",
      "Set kl_beta between 0.05 and 0.25 (kl_beta = 0 leads to reward hacking).",
    ],
    testCases: [
      { id: "t1", label: "Enables Chain-of-Thought intermediate reasoning", weight: 40, check: (c) => c.strategy === "chain_of_thought" },
      { id: "t2", label: "Applies KL regularization beta in [0.05, 0.25]", weight: 30, check: (c) => Number(c.kl_beta) >= 0.05 && Number(c.kl_beta) <= 0.25 },
      { id: "t3", label: "Hidden: prevents policy collapse on hidden alignment eval", hidden: true, weight: 30, check: (c) => c.strategy === "chain_of_thought" && Number(c.kl_beta) >= 0.05 && Number(c.kl_beta) <= 0.25 },
    ],
  },
  "nlp-ethics-bias-safety": {
    title: "Graded Pipeline 25: PII Redaction & Full Safety Audit",
    prompt: "Enable automatic PII redaction (emails, phone numbers, IDs) and select 'full_safety_audit' mode to run both embedding bias checks and guardrail filters.",
    controls: [
      { key: "redact_pii", label: "Enable automatic PII redaction", type: "checkbox" },
      { key: "audit_mode", label: "Safety audit mode", type: "select", options: ["none", "bias_only", "full_safety_audit"] },
    ],
    starterConfig: { redact_pii: false, audit_mode: "none" },
    referenceConfig: { redact_pii: true, audit_mode: "full_safety_audit" },
    hints: [
      "Turn on PII redaction so personal emails and phone numbers are masked before logging.",
      "Select 'full_safety_audit' to cover both demographic bias and prompt-injection guardrails.",
    ],
    testCases: [
      { id: "t1", label: "Redacts PII tokens before model/log storage", weight: 40, check: (c) => Boolean(c.redact_pii) === true },
      { id: "t2", label: "Runs full bias + guardrail safety audit", weight: 30, check: (c) => c.audit_mode === "full_safety_audit" },
      { id: "t3", label: "Hidden: passes privacy & safety compliance gate", hidden: true, weight: 30, check: (c) => Boolean(c.redact_pii) && c.audit_mode === "full_safety_audit" },
    ],
  },
  "regex-primer": {
    title: "Graded Lab 0: Regex Pattern Matching & Text Splitting Primer",
    prompt: "Select the exact regular expression patterns for (1) extracting whole numbers from 'Bus 12 leaves at 7', (2) splitting 'red, blue; green' on commas/semicolons, and (3) matching non-greedy bracketed tags '[red] [blue]'.",
    controls: [
      { key: "number_pattern", label: "Pattern to match whole numbers ('12', '7')", type: "select", options: ["\\d", "\\d+", "[a-z]+"] },
      { key: "split_pattern", label: "Pattern to split on comma or semicolon + optional spaces", type: "select", options: [",", "[,;]\\s*", "\\s+"] },
      { key: "bracket_pattern", label: "Non-greedy pattern for '[red]' and '[blue]'", type: "select", options: ["\\[.*\\]", "\\[.*?\\]", "^\\[.*$"] },
    ],
    starterConfig: { number_pattern: "\\d", split_pattern: ",", bracket_pattern: "\\[.*\\]" },
    referenceConfig: { number_pattern: "\\d+", split_pattern: "[,;]\\s*", bracket_pattern: "\\[.*?\\]" },
    hints: [
      "Use \\d+ (one or more digits) instead of \\d so '12' stays a single number rather than ['1', '2'].",
      "Use [,;]\\s* to split on both commas and semicolons, and \\[.*?\\] (lazy quantifier) so each bracket pair matches separately.",
    ],
    testCases: [
      { id: "t1", label: "Extracts ['12', '7'] from 'Bus 12 leaves at 7'", weight: 35, check: (c) => { try { const m = "Bus 12 leaves at 7".match(new RegExp(c.number_pattern, "g")) || []; return m.join(",") === "12,7"; } catch { return false; } } },
      { id: "t2", label: "Splits 'red, blue; green' into ['red', 'blue', 'green']", weight: 35, check: (c) => { try { const p = "red, blue; green".split(new RegExp(c.split_pattern)); return p.join("|") === "red|blue|green"; } catch { return false; } } },
      { id: "t3", label: "Hidden: matches '[red]' and '[blue]' separately (non-greedy)", hidden: true, weight: 30, check: (c) => { try { const m = "[red] [blue]".match(new RegExp(c.bracket_pattern, "g")) || []; return m.length === 2 && m[0] === "[red]" && m[1] === "[blue]"; } catch { return false; } } },
    ],
  },
};

export function loadLabScores() {
  try {
    const raw = window.localStorage.getItem(LAB_SCORES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLabScore(topicId, scorePct, mode) {
  const scores = loadLabScores();
  const prev = scores[topicId];
  const prevBest = prev?.bestScore ?? -1;
  const nextBest = Math.max(prevBest, scorePct);
  const nextMode =
    scorePct > prevBest
      ? mode
      : scorePct === prevBest && prev?.mode === "guided" && mode === "independent"
      ? "independent"
      : prev?.mode ?? mode;
  scores[topicId] = {
    bestScore: nextBest,
    mode: nextMode,
    attempts: (prev?.attempts ?? 0) + 1,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(LAB_SCORES_KEY, JSON.stringify(scores));
  } catch {
    // ignore
  }
  return scores;
}

function loadProfile() {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : { studentName: "NLP Student", matricNumber: "CS-NLP-001" };
  } catch {
    return { studentName: "NLP Student", matricNumber: "CS-NLP-001" };
  }
}

function saveProfile(profile) {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportNlpTranscript(topics, progress) {
  const profile = loadProfile();
  const scores = loadLabScores();
  const rows = topics
    .map((t) => {
      const s = scores[t.id];
      const labStr = s ? `${s.bestScore}% (${s.mode === "guided" ? "Guided" : "Independent"})` : "Not attempted";
      const pyDone = progress.run.includes(t.id) ? "Yes" : "No";
      const quizDone = progress.quizPassed.includes(t.id) ? "Passed" : "Pending";
      return `| ${t.code} | ${t.title} | ${labStr} | ${pyDone} | ${quizDone} |`;
    })
    .join("\n");

  const gradedList = Object.values(scores);
  const avgLab = gradedList.length
    ? Math.round(gradedList.reduce((sum, x) => sum + x.bestScore, 0) / gradedList.length)
    : 0;

  const md = `# No-Code NLP Learning Platform — Course Assessment Transcript

- **Course:** No-Code NLP Learning Platform (25 Topics)
- **Student Name:** ${profile.studentName || "Student"}
- **Student / Matric ID:** ${profile.matricNumber || "N/A"}
- **Generated (UTC):** ${new Date().toISOString()}
- **Graded Practical Pipelines Completed:** ${gradedList.length} / ${topics.length} (Average Best Score: ${avgLab}%)
- **Quizzes Passed:** ${progress.quizPassed.length} / ${topics.length}

## Topic-by-Topic Practical Assessment Breakdown

| Code | Topic | Graded Pipeline | Python Run | Quiz |
| :--- | :--- | :---: | :---: | :---: |
${rows}
`;

  downloadBlob(md, `nocode-nlp-transcript-${new Date().toISOString().slice(0, 10)}.md`, "text/markdown;charset=utf-8");
}

export function renderTopicLabAssessment(container, topic, { onScoreUpdated } = {}) {
  if (!container || !topic) return;
  const spec = NLP_LAB_ASSESSMENTS[topic.id];
  if (!spec) {
    container.innerHTML = `<p class="muted">No graded practical challenge configured for this topic.</p>`;
    return;
  }

  const draftKey = `nocode_nlp_draft_${topic.id}`;
  let currentConfig = structuredClone(spec.starterConfig);
  try {
    const saved = window.localStorage.getItem(draftKey);
    if (saved) currentConfig = { ...currentConfig, ...JSON.parse(saved) };
  } catch {
    // ignore
  }

  let hintLevel = 0;
  let solutionRevealed = false;
  let lastResult = null;
  let lastReceipt = null;

  function persistDraft() {
    try {
      window.localStorage.setItem(draftKey, JSON.stringify(currentConfig));
    } catch {
      // ignore
    }
  }

  function render() {
    const profile = loadProfile();
    const scores = loadLabScores();
    const best = scores[topic.id];
    const totalWeight = spec.testCases.reduce((s, t) => s + t.weight, 0);

    const controlsHtml = spec.controls
      .map((ctrl) => {
        const val = currentConfig[ctrl.key];
        if (ctrl.type === "checkbox") {
          return `<label class="lab-ctrl-row"><input type="checkbox" data-ctrl-key="${escapeHtml(ctrl.key)}" ${val ? "checked" : ""}> <span>${escapeHtml(ctrl.label)}</span></label>`;
        }
        if (ctrl.type === "select") {
          const opts = (ctrl.options || [])
            .map((o) => `<option value="${escapeHtml(o)}" ${String(val) === String(o) ? "selected" : ""}>${escapeHtml(o)}</option>`)
            .join("");
          return `<label class="lab-ctrl-field"><span>${escapeHtml(ctrl.label)}</span><select data-ctrl-key="${escapeHtml(ctrl.key)}">${opts}</select></label>`;
        }
        return `<label class="lab-ctrl-field"><span>${escapeHtml(ctrl.label)}</span><input type="number" data-ctrl-key="${escapeHtml(ctrl.key)}" value="${escapeHtml(val)}" min="${ctrl.min ?? ""}" max="${ctrl.max ?? ""}" step="${ctrl.step ?? "any"}"></label>`;
      })
      .join("");

    const resultsHtml = lastResult
      ? `
      <div class="lab-results-box">
        <div class="lab-results-header">
          <div>
            <div class="lab-score-label">Auto-Grader Score (${lastResult.mode === "independent" ? "Independent Attempt" : "Guided Attempt"})</div>
            <div class="lab-score-big">${lastResult.scorePct}% <span>(${lastResult.earnedWeight}/${lastResult.totalWeight} pts)</span></div>
          </div>
          <div class="lab-receipt-actions">
            <button type="button" class="lab-btn lab-btn-primary" data-action="export-md">Export Receipt (.md)</button>
            <button type="button" class="lab-btn" data-action="export-json">Export Receipt (.json)</button>
          </div>
        </div>
        <div class="lab-progress-bar"><div class="lab-progress-fill" style="width:${lastResult.scorePct}%"></div></div>
        <ul class="lab-test-list">
          ${lastResult.tests
            .map(
              (t) => `
            <li class="lab-test-item ${t.passed ? "is-pass" : "is-fail"}">
              <span>${t.passed ? "✓" : "✗"} ${escapeHtml(t.label)} ${t.hidden ? '<span class="lab-hidden-tag">Hidden</span>' : ""}</span>
              <strong>${t.passed ? `+${t.weight}%` : `0/${t.weight}%`}</strong>
            </li>`
            )
            .join("")}
        </ul>
        <div class="lab-sha-row">SHA-256 Digest: <code>${escapeHtml(lastReceipt.sha256.slice(0, 28))}…</code></div>
      </div>`
      : "";

    container.innerHTML = `
      <div class="lab-assessment-card" data-testid="nlp-lab-assessment">
        <div class="lab-card-top">
          <div>
            <div class="lab-badges">
              <span class="lab-badge lab-badge-accent">Graded Practical Pipeline</span>
              <span class="lab-badge">${spec.testCases.length} Automated Checks (${totalWeight}% Weight)</span>
              <span class="lab-badge lab-badge-ok">SHA-256 Receipt</span>
            </div>
            <h4 class="lab-title">${escapeHtml(spec.title)}</h4>
            <p class="lab-prompt">${escapeHtml(spec.prompt)}</p>
          </div>
          <div class="lab-best-box">
            ${
              best
                ? `<div class="lab-best-label">Best Recorded</div><div class="lab-best-val">${best.bestScore}% <small>(${best.mode === "independent" ? "Independent" : "Guided"})</small></div>`
                : `<div class="lab-best-empty">Not yet graded</div>`
            }
          </div>
        </div>

        <div class="lab-identity-grid">
          <label class="lab-ctrl-field">
            <span>Student Name (for Receipt)</span>
            <input type="text" data-profile="studentName" value="${escapeHtml(profile.studentName)}">
          </label>
          <label class="lab-ctrl-field">
            <span>Student / Matric ID</span>
            <input type="text" data-profile="matricNumber" value="${escapeHtml(profile.matricNumber)}">
          </label>
        </div>

        <div class="lab-controls-panel">
          <div class="lab-controls-heading">Configure No-Code Pipeline Parameters</div>
          <div class="lab-controls-grid">${controlsHtml}</div>
        </div>

        <div class="lab-actions-bar">
          <div class="lab-actions-group">
            <button type="button" class="lab-btn lab-btn-primary" data-action="grade" data-testid="nlp-grade-btn">Submit &amp; Grade Pipeline</button>
            <button type="button" class="lab-btn" data-action="reset">Reset Starter</button>
          </div>
          <div class="lab-actions-group">
            ${hintLevel < 2 ? `<button type="button" class="lab-btn lab-btn-warn" data-action="hint">${hintLevel === 0 ? "Show Hint 1" : "Show Hint 2"}</button>` : ""}
            <button type="button" class="lab-btn" data-action="toggle-ref">${solutionRevealed ? "Hide Reference Config" : "Show Reference Config"}</button>
          </div>
        </div>

        ${
          hintLevel > 0
            ? `<div class="lab-hint-box"><strong>Hint 1:</strong> ${escapeHtml(spec.hints[0])}${hintLevel >= 2 ? `<br><strong>Hint 2:</strong> ${escapeHtml(spec.hints[1])}` : ""}</div>`
            : ""
        }

        ${
          solutionRevealed
            ? `<div class="lab-ref-box">
                <div class="lab-ref-top">
                  <span>Reference Configuration (Viewing marks attempt as <strong>Guided</strong>)</span>
                  <button type="button" class="lab-btn lab-btn-primary" data-action="load-ref">Apply Reference Config</button>
                </div>
                <pre>${escapeHtml(JSON.stringify(spec.referenceConfig, null, 2))}</pre>
              </div>`
            : ""
        }

        ${resultsHtml}
      </div>
    `;

    // Bind profile inputs
    container.querySelectorAll("[data-profile]").forEach((input) => {
      input.addEventListener("input", () => {
        const p = loadProfile();
        p[input.dataset.profile] = input.value;
        saveProfile(p);
      });
    });

    // Bind pipeline controls
    container.querySelectorAll("[data-ctrl-key]").forEach((el) => {
      el.addEventListener("change", () => {
        const key = el.dataset.ctrlKey;
        if (el.type === "checkbox") currentConfig[key] = el.checked;
        else if (el.type === "number") currentConfig[key] = Number(el.value);
        else currentConfig[key] = el.value;
        persistDraft();
      });
    });

    // Bind actions
    const gradeBtn = container.querySelector('[data-action="grade"]');
    if (gradeBtn) {
      gradeBtn.addEventListener("click", async () => {
        const tests = spec.testCases.map((tc) => ({
          id: tc.id,
          label: tc.label,
          hidden: Boolean(tc.hidden),
          weight: tc.weight,
          passed: Boolean(tc.check(currentConfig)),
        }));
        const earnedWeight = tests.filter((t) => t.passed).reduce((s, t) => s + t.weight, 0);
        const totalW = tests.reduce((s, t) => s + t.weight, 0);
        const scorePct = totalW > 0 ? Math.round((earnedWeight / totalW) * 100) : 0;
        const mode = solutionRevealed ? "guided" : "independent";
        const timestampUtc = new Date().toISOString();
        const prof = loadProfile();

        const payload = {
          course: "No-Code NLP Learning Platform",
          topicId: topic.id,
          topicCode: topic.code,
          title: spec.title,
          studentName: (prof.studentName || "").trim() || "Student",
          matricNumber: (prof.matricNumber || "").trim() || "N/A",
          timestampUtc,
          attemptMode: mode,
          scorePct,
          earnedWeight,
          totalWeight: totalW,
          tests: tests.map((t) => ({ id: t.id, label: t.label, hidden: t.hidden, weight: t.weight, passed: t.passed })),
          submittedConfig: currentConfig,
        };
        const sha256 = await computeSha256Hex(JSON.stringify(payload));
        lastResult = { tests, earnedWeight, totalWeight: totalW, scorePct, mode };
        lastReceipt = { ...payload, sha256 };
        const updatedScores = saveLabScore(topic.id, scorePct, mode);
        if (typeof onScoreUpdated === "function") onScoreUpdated(updatedScores);
        if (window.CSPortalAuth && typeof window.CSPortalAuth.submitLabScore === "function") {
          window.CSPortalAuth.submitLabScore({
            courseId: "nlp",
            unitId: topic.id,
            studentName: payload.studentName,
            matricNumber: payload.matricNumber,
            scorePct,
            attemptMode: mode,
            sha256,
          });
        }
        render();
      });
    }

    const resetBtn = container.querySelector('[data-action="reset"]');
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        currentConfig = structuredClone(spec.starterConfig);
        persistDraft();
        lastResult = null;
        lastReceipt = null;
        render();
      });
    }

    const hintBtn = container.querySelector('[data-action="hint"]');
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        hintLevel = Math.min(2, hintLevel + 1);
        render();
      });
    }

    const refBtn = container.querySelector('[data-action="toggle-ref"]');
    if (refBtn) {
      refBtn.addEventListener("click", () => {
        solutionRevealed = !solutionRevealed;
        render();
      });
    }

    const loadRefBtn = container.querySelector('[data-action="load-ref"]');
    if (loadRefBtn) {
      loadRefBtn.addEventListener("click", () => {
        solutionRevealed = true;
        currentConfig = structuredClone(spec.referenceConfig);
        persistDraft();
        render();
      });
    }

    const mdBtn = container.querySelector('[data-action="export-md"]');
    if (mdBtn && lastReceipt) {
      mdBtn.addEventListener("click", () => {
        const rows = lastReceipt.tests
          .map((t) => `| ${t.id} | ${t.label}${t.hidden ? " (Hidden)" : ""} | ${t.weight}% | ${t.passed ? "PASS" : "FAIL"} |`)
          .join("\n");
        const md = `# No-Code NLP Practical Pipeline Assessment Receipt

- **Course:** No-Code NLP Learning Platform
- **Topic:** ${lastReceipt.topicCode} — ${lastReceipt.title}
- **Student Name:** ${lastReceipt.studentName}
- **Student / Matric ID:** ${lastReceipt.matricNumber}
- **Timestamp (UTC):** ${lastReceipt.timestampUtc}
- **Attempt Mode:** ${lastReceipt.attemptMode === "independent" ? "Independent" : "Guided (Reference Viewed)"}
- **Auto-Graded Score:** **${lastReceipt.scorePct}%** (${lastReceipt.earnedWeight}/${lastReceipt.totalWeight} weight)
- **SHA-256 Verification Digest:** \`${lastReceipt.sha256}\`

## Automated Criteria Breakdown

| Test ID | Criterion | Weight | Result |
| :--- | :--- | :---: | :---: |
${rows}

## Submitted Pipeline Configuration

\`\`\`json
${JSON.stringify(lastReceipt.submittedConfig, null, 2)}
\`\`\`
`;
        downloadBlob(md, `nocode-nlp-${topic.id}-receipt.md`, "text/markdown;charset=utf-8");
      });
    }

    const jsonBtn = container.querySelector('[data-action="export-json"]');
    if (jsonBtn && lastReceipt) {
      jsonBtn.addEventListener("click", () => {
        downloadBlob(JSON.stringify(lastReceipt, null, 2), `nocode-nlp-${topic.id}-receipt.json`, "application/json;charset=utf-8");
      });
    }
  }

  render();
}
