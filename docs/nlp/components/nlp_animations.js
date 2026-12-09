/**
 * Animated SVG Concept Walkthroughs for all 25 No-Code NLP topics (B1-B7, I1-I10, A1-A8).
 * Provides Play / Pause / Prev / Next / Reset controls, animated SVG data-flow pulses,
 * active-node highlights, and step-by-step plain-English narration.
 */

export const TOPIC_ANIMATIONS = {
  "text-normalization": {
    title: "Text Normalization Pipeline Animation",
    steps: [
      { label: "1. Raw Input", nodes: ["  \"Students' AI-Lab!!\"  ", "Lowercase", "Clean Punct", "Canonical"], active: 0, detail: "Raw text contains mixed case, extra whitespace, punctuation, and contractions." },
      { label: "2. Case Folding & Trim", nodes: ["\"students' ai-lab!!\"", "Lowercase ✓", "Clean Punct", "Canonical"], active: 1, detail: "Lowercasing and trimming ensure 'AI' and 'ai' map to the same token." },
      { label: "3. Punctuation & Contractions", nodes: ["students ai lab", "Lowercase ✓", "Clean Punct ✓", "Canonical"], active: 2, detail: "Stripping noisy punctuation and expanding contractions reduces surface variants." },
      { label: "4. Lemmatization", nodes: ["['student', 'ai', 'lab']", "Lowercase ✓", "Clean Punct ✓", "Canonical ✓"], active: 3, detail: "Lemmatization reduces inflected forms ('students' → 'student') to dictionary lemmas." },
    ],
  },
  "tokenization": {
    title: "Subword BPE Tokenization Merge Animation",
    steps: [
      { label: "1. Character Split", nodes: ["l o w _", "l o w e r _", "Freq Pairs", "BPE Vocab"], active: 0, detail: "Start by splitting every word into individual characters plus an end-of-word marker." },
      { label: "2. Count Adjacent Pairs", nodes: ["(l,o): 2", "(o,w): 2", "Top Pair = (l,o)", "BPE Vocab"], active: 1, detail: "Count every adjacent pair of symbols across the training corpus." },
      { label: "3. Merge Highest Pair", nodes: ["lo + w _", "lo + w e r _", "Merge (lo,w)→low", "BPE Vocab"], active: 2, detail: "Greedily merge the most frequent pair into a single new subword symbol." },
      { label: "4. Unseen Word Ready", nodes: ["'lowest' →", "['low', 'est']", "Zero OOV!", "BPE Vocab ✓"], active: 3, detail: "Unseen words like 'lowest' split cleanly into known subword pieces with zero out-of-vocabulary failures." },
    ],
  },
  "stopwords-ngrams": {
    title: "Stopword Filtering & Sliding N-Gram Window",
    steps: [
      { label: "1. Token Sequence", nodes: ["the", "model", "is", "not", "good"], active: 0, detail: "Start with the full tokenized sentence including function words." },
      { label: "2. Negation-Aware Filter", nodes: ["[the ✗]", "model ✓", "[is ✗]", "not ✓", "good ✓"], active: 2, detail: "Remove filler stopwords ('the', 'is') while preserving polarity-critical negation ('not')." },
      { label: "3. Slide Bigram Window 1", nodes: ["[model, not]", "good", "Window n=2", "Emit Bigram 1"], active: 0, detail: "Slide a width-2 window across consecutive tokens to capture local word pairs." },
      { label: "4. Slide Bigram Window 2", nodes: ["model", "[not, good]", "Negation Kept!", "2 Bigrams ✓"], active: 1, detail: "The bigram ('not', 'good') preserves negative sentiment that unigrams alone lose." },
    ],
  },
  "bag-of-words": {
    title: "Vocabulary Indexing & Sparse BoW Vectorization",
    steps: [
      { label: "1. Collect Corpus Docs", nodes: ["Doc1: ai lab", "Doc2: nlp lab", "Build Vocab V", "Count Vector"], active: 0, detail: "Gather tokenized documents into a corpus for vocabulary discovery." },
      { label: "2. Sort Unique Vocabulary", nodes: ["0: ai", "1: lab", "2: nlp", "|V| = 3"], active: 1, detail: "Assign every unique term a fixed column index in vocabulary V." },
      { label: "3. Tally Frequencies", nodes: ["Doc1 → [1, 1, 0]", "Doc2 → [0, 1, 1]", "Order Ignored", "Count Matrix"], active: 2, detail: "Count how many times each vocabulary word appears in each document." },
      { label: "4. Sparse Vector Output", nodes: ["[1, 1, 0]", "[0, 1, 1]", "High-Dim Sparse", "ML Ready ✓"], active: 3, detail: "In real corpora, most entries are 0, creating a sparse numeric feature matrix." },
    ],
  },
  "edit-distance": {
    title: "Levenshtein Dynamic Programming & WER",
    steps: [
      { label: "1. Initialize Base Borders", nodes: ["dp[i][0] = i", "dp[0][j] = j", "Empty Prefix", "DP Table"], active: 0, detail: "Transforming a string of length i to empty takes i deletions (and vice versa for insertions)." },
      { label: "2. Compare Characters", nodes: ["a[i] == b[j]?", "Match: cost 0", "Diff: sub +1", "Min(D,I,S)"], active: 1, detail: "For each cell (i,j), matching characters carry cost 0; mismatches cost +1 substitution." },
      { label: "3. Fill DP Recurrence", nodes: ["Del: dp[i-1][j]+1", "Ins: dp[i][j-1]+1", "Sub: dp[i-1][j-1]+c", "Take Min"], active: 2, detail: "Each cell picks the cheapest path from top (delete), left (insert), or diagonal (substitute)." },
      { label: "4. Backtrack & WER", nodes: ["Bottom-Right Cell", "Min Edits = d", "WER = (S+D+I)/N", "Aligned ✓"], active: 3, detail: "The bottom-right cell gives exact edit distance; applying it to words gives Speech WER." },
    ],
  },
  "regex-fsa-morphology": {
    title: "Finite-State Automaton (DFA) & Soundex Flow",
    steps: [
      { label: "1. Start State q0", nodes: ["→ (q0) Start", "Read 'c'", "(q1)", "((q2)) Accept"], active: 0, detail: "A Finite-State Automaton begins in start state q0 before consuming any characters." },
      { label: "2. Transition on Input", nodes: ["(q0)", "Edge 'a' →", "(q1) Active", "((q2)) Accept"], active: 2, detail: "Each input character moves the automaton deterministically along its matching transition edge." },
      { label: "3. Reaching Accept State", nodes: ["(q0)", "(q1)", "Edge 't' →", "((q2)) MATCH ✓"], active: 3, detail: "Ending in a double-circled accepting state means the regex/DFA accepts the string." },
      { label: "4. Soundex & Morphology", nodes: ["Robert / Rupert", "Drop Vowels", "Code → R163", "Phonetic Match ✓"], active: 3, detail: "Soundex collapses phonetic consonant groups so similar-sounding names share one code." },
    ],
  },
  "noisy-channel-spelling": {
    title: "Noisy-Channel Probabilistic Spelling Decoder",
    steps: [
      { label: "1. Observed Typo x", nodes: ["Typo: 'acress'", "Generate Edits", "Score P(x|w)P(w)", "Best Fix"], active: 0, detail: "A user types an out-of-vocabulary word x ('acress') through a noisy typing channel." },
      { label: "2. Candidate Generation", nodes: ["actress (d=1)", "across (d=1)", "acres (d=1)", "All Edit-1"], active: 1, detail: "Enumerate valid dictionary words within edit distance 1 (or 2) of the typo." },
      { label: "3. Bayes' Rule Scoring", nodes: ["Prior P(w)", "× Channel P(x|w)", "Error Likelihood", "Posterior"], active: 2, detail: "Combine corpus frequency P(w) with how probable that specific typo is P(x|w)." },
      { label: "4. Argmax Correction", nodes: ["across: high P(w)", "actress: high P(x|w)", "Rank Candidates", "Winner ✓"], active: 3, detail: "Select the candidate maximizing P(x|w)·P(w), breaking edit-distance ties intelligently." },
    ],
  },
  "tfidf-similarity": {
    title: "TF-IDF Weighting & Cosine Search Ranking",
    steps: [
      { label: "1. Term Frequency (TF)", nodes: ["Query: 'python'", "Count in Doc", "TF(t, d)", "Local Weight"], active: 0, detail: "Measure how often each query term appears inside a candidate document." },
      { label: "2. Inverse Doc Freq (IDF)", nodes: ["Common: low IDF", "Rare: high IDF", "log(N / df)", "TF × IDF"], active: 1, detail: "Multiply by IDF so rare, informative words outweigh ubiquitous filler terms." },
      { label: "3. Vector Angle", nodes: ["Query Vec q", "Doc Vec d", "Dot Product q·d", "Divide ‖q‖‖d‖"], active: 2, detail: "Cosine similarity measures the angle between vectors, normalizing away document length." },
      { label: "4. Ranked Results & BM25", nodes: ["Doc A: 0.91", "Doc B: 0.64", "Doc C: 0.12", "Top-K Ranked ✓"], active: 3, detail: "Documents are sorted by similarity (or BM25 saturation score) and evaluated with Precision@K / MRR." },
    ],
  },
  "text-classification": {
    title: "Multinomial Naive Bayes Classification Flow",
    steps: [
      { label: "1. Compute Class Priors", nodes: ["P(Pos) = 0.50", "P(Neg) = 0.50", "Training Corpus", "Prior Odds"], active: 0, detail: "Estimate baseline class probabilities from training document counts." },
      { label: "2. Smoothed Likelihoods", nodes: ["count(w,c) + 1", "÷ (N_c + |V|)", "Laplace Add-1", "No Zero Prob"], active: 1, detail: "Add-1 smoothing guarantees an unseen word never multiplies the class probability to zero." },
      { label: "3. Sum Log-Probabilities", nodes: ["log P(c)", "+ Σ log P(w_i|c)", "Avoid Underflow", "Class Scores"], active: 2, detail: "Adding log-probabilities avoids floating-point underflow on long documents." },
      { label: "4. Predict Argmax Class", nodes: ["Score(Pos): -4.1", "Score(Neg): -6.8", "Pick Highest", "Predicted: POS ✓"], active: 3, detail: "The class with the highest posterior log-score wins the classification." },
    ],
  },
  "pos-ner-tagging": {
    title: "POS Grammatical Tagging & NER Span Extraction",
    steps: [
      { label: "1. Input Sentence", nodes: ["Dr. Ada", "teaches", "at", "Oxford"], active: 0, detail: "Read the raw token sequence preserving capitalization cues." },
      { label: "2. POS Role Assignment", nodes: ["PROPN", "VERB", "ADP", "PROPN"], active: 1, detail: "Assign each token its grammatical Part-of-Speech tag using lexical and context cues." },
      { label: "3. Span Boundary Detection", nodes: ["[Dr. Ada]", "teaches", "at", "[Oxford]"], active: 2, detail: "Group contiguous proper-noun tokens into named entity spans." },
      { label: "4. Entity Classification", nodes: ["Dr. Ada → PER", "teaches (O)", "at (O)", "Oxford → ORG ✓"], active: 3, detail: "Label each entity span (PER, ORG, LOC, DATE) for downstream information extraction." },
    ],
  },
  "word-embeddings": {
    title: "Distributional Context & Dense Vector Space",
    steps: [
      { label: "1. Slide Context Window", nodes: ["...the [king]", "rules the", "kingdom...", "Window ±2"], active: 0, detail: "Words appearing in similar surrounding contexts share statistical co-occurrence patterns." },
      { label: "2. Co-Occurrence / PPMI", nodes: ["Count(w, c)", "Compute PMI", "Clip max(0, PMI)", "PPMI Matrix"], active: 1, detail: "Positive Pointwise Mutual Information highlights informative context pairings." },
      { label: "3. Dense Embedding Space", nodes: ["vec(king)", "vec(queen)", "vec(man)", "vec(woman)"], active: 2, detail: "Skip-gram / SVD compresses sparse counts into compact dense meaning vectors." },
      { label: "4. Semantic Analogies", nodes: ["king - man", "+ woman", "cos ≈ 0.94", "≈ queen ✓"], active: 3, detail: "Linear vector offsets capture semantic relationships like gender, tense, and capitals." },
    ],
  },
  "logistic-regression-eval": {
    title: "Logistic Regression, Sigmoid & Confusion Matrix",
    steps: [
      { label: "1. Linear Feature Score", nodes: ["Features x", "Weights w", "z = w·x + b", "Log-Odds"], active: 0, detail: "Multiply text features by learned weights and add bias b to get score z." },
      { label: "2. Sigmoid Probability", nodes: ["z = +1.8", "σ(z) = 1/(1+e^-z)", "P(y=1|x) = 0.86", "Decision ≥ 0.5"], active: 1, detail: "The sigmoid function smoothly squashes any real score into a probability in (0, 1)." },
      { label: "3. Confusion Matrix", nodes: ["TP (Hit)", "FP (False Alarm)", "FN (Miss)", "TN (Correct 0)"], active: 2, detail: "Compare predicted labels against gold labels across all four outcome quadrants." },
      { label: "4. Precision, Recall, F1", nodes: ["P = TP/(TP+FP)", "R = TP/(TP+FN)", "F1 = 2PR/(P+R)", "Balanced Metric ✓"], active: 3, detail: "F1 harmonically balances Precision and Recall, exposing minority-class errors hidden by accuracy." },
    ],
  },
  "hmm-viterbi-bio": {
    title: "HMM Viterbi Trellis & BIO Sequence Decoding",
    steps: [
      { label: "1. Initialize t = 0", nodes: ["Start π(tag)", "× Emit P(w0|tag)", "Column t=0", "Viterbi Table"], active: 0, detail: "Score every possible starting tag using initial probability times word emission probability." },
      { label: "2. Transition Step t", nodes: ["Prev State s'", "× Trans P(s|s')", "× Emit P(wt|s)", "Max + Backptr"], active: 1, detail: "For each state at time t, keep only the highest-scoring incoming path and save its backpointer." },
      { label: "3. Backtrack Best Path", nodes: ["Argmax Final", "Follow Backptrs", "Global Optimum", "O(T·S²)"], active: 2, detail: "Trace backpointers from the end to recover the single globally most probable tag sequence." },
      { label: "4. BIO Span Output", nodes: ["B-ORG", "I-ORG", "O", "B-LOC ✓"], active: 3, detail: "BIO prefixes cleanly separate adjacent multi-word entities without ambiguity." },
    ],
  },
  "cfg-syntactic-parsing": {
    title: "CKY Bottom-Up Chart & Constituency Parsing",
    steps: [
      { label: "1. Lexical Diagonal", nodes: ["[0,1] Det", "[1,2] N", "[2,3] V", "[3,4] N"], active: 0, detail: "Fill the base diagonal of the CKY triangular chart with POS tags for each word." },
      { label: "2. Span Length 2", nodes: ["NP → Det N", "[0,2] = NP", "VP → V N", "[2,4] = VP"], active: 1, detail: "Combine adjacent spans matching binary Chomsky Normal Form rules (A → B C)." },
      { label: "3. Root Span [0, N]", nodes: ["S → NP VP", "Merge [0,2]+[2,4]", "Chart Top = S", "Valid Parse ✓"], active: 2, detail: "If the start symbol S appears in the top cell [0, N], the sentence is grammatical." },
      { label: "4. Ambiguity & Dependencies", nodes: ["Tree 1 (Verb PP)", "Tree 2 (Noun PP)", "Head → Dep Arcs", "Parsed ✓"], active: 3, detail: "Multiple derivations in the same cell reveal structural ambiguity; dependency arcs link heads to modifiers." },
    ],
  },
  "predicate-logic-resolution": {
    title: "English → FOL → CNF → Resolution Refutation",
    steps: [
      { label: "1. English to FOL", nodes: ["All humans mortal", "∀x Human(x)→Mortal(x)", "Human(Socrates)", "Query: Mortal(S)"], active: 0, detail: "Translate English facts and rules into First-Order Predicate Logic formulas." },
      { label: "2. Convert to CNF", nodes: ["¬Human(x) ∨ Mortal(x)", "Human(Socrates)", "Negate Query:", "¬Mortal(Socrates)"], active: 1, detail: "Rewrite implications as disjunctions (CNF) and add the negated query ¬Q." },
      { label: "3. Unify & Resolve", nodes: ["{x / Socrates}", "Cancel Mortal", "Derive ¬Human(S)", "Cancel Human"], active: 2, detail: "Unify variables and cancel complementary literals (P and ¬P) across clause pairs." },
      { label: "4. Empty Clause ⊥", nodes: ["Human(S) + ¬Human(S)", "⇒ Empty Clause ⊥", "Contradiction!", "Query PROVED ✓"], active: 3, detail: "Deriving the empty clause proves KB ∧ ¬Q is impossible, so KB entails Q." },
    ],
  },
  "lexical-semantics-ie": {
    title: "Word Sense Disambiguation, Triples & Coreference",
    steps: [
      { label: "1. Ambiguous Word", nodes: ["'bank' in river", "Sense 1: Finance", "Sense 2: River", "Lesk Overlap"], active: 0, detail: "Polysemous words have multiple senses that must be resolved from surrounding context." },
      { label: "2. Lesk Disambiguation", nodes: ["Context: {river,water}", "Gloss 2 Overlap: 2", "Sense = RiverBank", "WSD Resolved ✓"], active: 1, detail: "Lesk picks the dictionary gloss with the greatest word overlap against the sentence." },
      { label: "3. Relation Triple IE", nodes: ["Subject: Ada", "Relation: founded", "Object: AI Lab", "(S, R, O) Triple"], active: 2, detail: "Information Extraction distills unstructured text into structured knowledge-graph triples." },
      { label: "4. Coreference Linking", nodes: ["'Ada' ← 'She'", "Nearest Antecedent", "Unified Entity", "KG Linked ✓"], active: 3, detail: "Coreference links pronouns back to their referring entity so facts merge cleanly." },
    ],
  },
  "chatbots-intent-slots": {
    title: "Dialogue State Tracking: Intent & Slot Filling",
    steps: [
      { label: "1. User Utterance", nodes: ["\"Book bus to Lagos\"", "ELIZA / NLU", "Slot Memory", "Bot Reply"], active: 0, detail: "A user sends a natural-language turn to the dialogue system." },
      { label: "2. Intent Detection", nodes: ["Intent: book_trip", "Confidence: 0.96", "Required Slots:", "{dest, date}"], active: 1, detail: "Classify the user's goal to determine which required slots must be collected." },
      { label: "3. Slot Filling & State", nodes: ["dest = 'Lagos' ✓", "date = MISSING", "Retain State", "Ask Follow-Up"], active: 2, detail: "Extract mentioned slots and persist them across turns while prompting for missing ones." },
      { label: "4. Grounded Response", nodes: ["dest = 'Lagos' ✓", "date = 'Friday' ✓", "All Slots Ready", "Confirm Summary ✓"], active: 3, detail: "Once required slots are filled, the dialogue manager generates a structured confirmation." },
    ],
  },
  "language-modeling": {
    title: "N-Gram Smoothing, Nucleus Sampling & Perplexity",
    steps: [
      { label: "1. Context Prefix", nodes: ["Prefix: 'deep'", "Count Bigrams", "Raw MLE Dist", "Zero-Prob Risk"], active: 0, detail: "Condition next-word probabilities on the preceding n-1 context tokens." },
      { label: "2. Add-k & Interpolation", nodes: ["Add-k Smooth", "λ·P(w|h) + (1-λ)P(w)", "No Zero Prob", "Valid Dist"], active: 1, detail: "Smoothing and interpolation redistribute mass so unseen n-grams remain scorable." },
      { label: "3. Temp & Top-p Filter", nodes: ["Scale by 1/T", "Sort Probs Desc", "Keep CumSum ≤ p", "Sample Token"], active: 2, detail: "Temperature reshapes sharpness; Top-p (Nucleus) dynamically trims the low-probability tail." },
      { label: "4. Perplexity Score", nodes: ["PPL = exp(-1/N Σ log P)", "Lower = Better", "Less Surprise", "Evaluated ✓"], active: 3, detail: "Perplexity measures effective branching factor; lower PPL means better next-token prediction." },
    ],
  },
  "self-attention": {
    title: "Scaled Dot-Product & Multi-Head Self-Attention",
    steps: [
      { label: "1. Project Q, K, V", nodes: ["Token X", "Query Q = XWq", "Key K = XWk", "Value V = XWv"], active: 0, detail: "Each token embedding is projected into Query (what I seek), Key (what I offer), and Value." },
      { label: "2. Scaled Dot-Product", nodes: ["Scores = Q·Kᵀ", "Divide by √d_k", "Stable Variance", "Optional Mask"], active: 1, detail: "Scaling by 1/√d_k prevents large dot products from saturating softmax gradients." },
      { label: "3. Softmax Weights", nodes: ["α = softmax(S)", "Rows Sum to 1.0", "Attention Map", "Focus Links"], active: 2, detail: "Softmax turns raw compatibility scores into normalized probability weights over all tokens." },
      { label: "4. Context Mix & Heads", nodes: ["Out = Σ α_ij V_j", "Concat h Heads", "Project Wo", "Contextualized ✓"], active: 3, detail: "Multiple parallel heads capture syntax, coreference, and semantics simultaneously." },
    ],
  },
  "transformer-block": {
    title: "Positional Encoding & Transformer Block Flow",
    steps: [
      { label: "1. Embed + Position", nodes: ["Token Emb E", "+ Sinusoidal PE", "Order Preserved", "Block Input"], active: 0, detail: "Adding positional encodings injects token order into permutation-invariant self-attention." },
      { label: "2. Attention + Add&Norm", nodes: ["Multi-Head Attn", "+ Residual Skip", "LayerNorm", "Stable Gradients"], active: 1, detail: "Residual skip connections and LayerNorm let deep stacks of blocks train stably." },
      { label: "3. FFN + Add&Norm", nodes: ["Position-wise FFN", "Non-Linearity", "+ Residual Skip", "LayerNorm"], active: 2, detail: "Each token passes independently through a 2-layer feed-forward network for feature mixing." },
      { label: "4. Encoder vs Decoder", nodes: ["BERT: Bidirectional", "GPT: Causal Mask", "T5: Enc-Dec Cross", "Architecture ✓"], active: 3, detail: "Masking choice defines whether the Transformer reads full context (Encoder) or generates left-to-right (Decoder)." },
    ],
  },
  "rag-pipeline": {
    title: "Retrieval-Augmented Generation (RAG) Pipeline",
    steps: [
      { label: "1. Chunk & Index Docs", nodes: ["Knowledge Docs", "Overlap Chunks", "TF-IDF / Vec Index", "Vector Store"], active: 0, detail: "Split source documents into overlapping chunks and index them for fast retrieval." },
      { label: "2. Retrieve Top-K", nodes: ["User Query", "Score Chunks", "Top-K Evidence", "Grounded Facts"], active: 1, detail: "Match the user's question against the index to fetch the most relevant evidence passages." },
      { label: "3. Augment Prompt", nodes: ["System Guard", "+ Retrieved Chunks", "+ User Query", "Grounded Prompt"], active: 2, detail: "Assemble the prompt with explicit retrieved context and instructions to cite only evidence." },
      { label: "4. Grounded Answer", nodes: ["LLM Synthesis", "Inline Citations", "Zero Fabrication", "Verified Answer ✓"], active: 3, detail: "Grounding answers in retrieved passages sharply reduces hallucinations and stale knowledge." },
    ],
  },
  "neural-nets-rnn-lstm": {
    title: "Backpropagation & LSTM Gated Memory Flow",
    steps: [
      { label: "1. Forward Pass", nodes: ["Input x_t", "Hidden h_t", "Output ŷ_t", "Loss L(ŷ, y)"], active: 0, detail: "Compute activations layer-by-layer (or time-step-by-time-step) to measure prediction loss." },
      { label: "2. Backprop Chain Rule", nodes: ["∂L/∂ŷ", "→ ∂L/∂h_t", "→ ∂L/∂W", "Finite-Diff Check"], active: 1, detail: "Propagate error gradients backward using the chain rule and verify with finite differences." },
      { label: "3. LSTM Gate Control", nodes: ["Forget Gate f_t", "Input Gate i_t", "Cell Highway C_t", "Output Gate o_t"], active: 2, detail: "LSTM gates decide what to erase, write, and expose on the additive cell-state highway." },
      { label: "4. Long-Range Memory", nodes: ["No Vanishing Grad", "C_t = f_t⊙C_{t-1}+i_t⊙g_t", "Weight Update", "Trained ✓"], active: 3, detail: "The additive cell path preserves gradients across long sequences where vanilla RNNs fade." },
    ],
  },
  "machine-translation-bleu": {
    title: "Alignment, Beam Search & BLEU Evaluation",
    steps: [
      { label: "1. Source Encoding", nodes: ["Src: 'bon matin'", "Encoder States", "Cross-Attention", "Align Phrases"], active: 0, detail: "The encoder builds contextual representations of every source-language token." },
      { label: "2. Beam Search (k=2)", nodes: ["Beam 1: 'good'", "Beam 2: 'nice'", "Expand Next", "Prune to Top-k"], active: 1, detail: "Beam Search tracks the top-k highest-scoring partial translations rather than greedy single steps." },
      { label: "3. Clipped N-Gram Precision", nodes: ["1-gram Match", "2-gram Match", "Clip by Ref Max", "Geom Mean"], active: 2, detail: "BLEU clips n-gram matches by reference counts so repeated words cannot game precision." },
      { label: "4. Brevity Penalty & BLEU", nodes: ["BP = exp(1 - r/c)", "Penalize Too Short", "BLEU = BP × GM", "Scored ✓"], active: 3, detail: "Multiplying geometric n-gram precision by the Brevity Penalty yields the final BLEU score." },
    ],
  },
  "masked-lm-prompting-alignment": {
    title: "Pretraining, Chain-of-Thought & RLHF/DPO Alignment",
    steps: [
      { label: "1. Pretraining Objective", nodes: ["BERT: [MASK] Fill", "GPT: Next Token", "Base LLM", "Broad Knowledge"], active: 0, detail: "Self-supervised pretraining teaches broad linguistic and world patterns from unlabeled text." },
      { label: "2. Prompting & CoT", nodes: ["Zero / Few-Shot", "Step-by-Step CoT", "Intermediate Logic", "Higher Accuracy"], active: 1, detail: "Chain-of-Thought prompting elicits intermediate reasoning steps before the final answer." },
      { label: "3. Preference Ranking", nodes: ["Prompt x", "Chosen y_w ✓", "Rejected y_l ✗", "Human Feedback"], active: 2, detail: "Human evaluators rank helpful, honest, and safe responses above unhelpful or unsafe ones." },
      { label: "4. RLHF / DPO + KL", nodes: ["Boost P(y_w|x)", "Lower P(y_l|x)", "KL Penalty β", "Aligned Policy ✓"], active: 3, detail: "RLHF and DPO align model behavior with human preferences while KL regularization prevents drift." },
    ],
  },
  "nlp-ethics-bias-safety": {
    title: "Responsible NLP: Bias Audit, PII Redaction & Guardrails",
    steps: [
      { label: "1. Bias Audit (WEAT)", nodes: ["Target Groups", "Attribute Words", "Effect Size d", "Flag Skew"], active: 0, detail: "Measure differential cosine associations in embeddings to detect social or occupational bias." },
      { label: "2. PII Detection", nodes: ["'ada@example.edu'", "'555-019-9421'", "Regex + NER Scan", "Sensitive Spans"], active: 1, detail: "Identify emails, phone numbers, IDs, and personal names before logging or model calls." },
      { label: "3. Redaction & Guardrails", nodes: ["[EMAIL]", "[PHONE]", "Block Injection", "Policy Filter"], active: 2, detail: "Mask sensitive PII spans and block prompt-injection or unsafe instruction overrides." },
      { label: "4. Safe Output", nodes: ["Privacy Preserved", "Bias Mitigated", "Policy Compliant", "Safe Delivery ✓"], active: 3, detail: "Defense-in-depth combines auditing, redaction, and guardrails for trustworthy NLP." },
    ],
  },
};

let activeTimer = null;

export function stopActiveAnimation() {
  if (activeTimer !== null) {
    window.clearInterval(activeTimer);
    activeTimer = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function renderTopicAnimation(containerEl, topicId) {
  stopActiveAnimation();
  if (!containerEl) return;
  const spec = TOPIC_ANIMATIONS[topicId];
  if (!spec) {
    containerEl.innerHTML = `<p class="muted">No animation defined for this topic.</p>`;
    return;
  }

  let stepIdx = 0;
  let playing = false;
  let speed = 1;
  let voiceOn = false;
  let predictMode = false;
  let pendingNext = null;
  let predictFeedback = "";
  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  function speakCurrent() {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    if (!voiceOn) return;
    const s = spec.steps[stepIdx];
    if (!s) return;
    const utter = new SpeechSynthesisUtterance(`${s.label}. ${s.detail}`);
    utter.rate = speed === 0.5 ? 0.85 : speed === 1.5 ? 1.18 : 1.0;
    window.speechSynthesis.speak(utter);
  }

  function renderFrame() {
    const step = spec.steps[stepIdx];
    const nodeCount = step.nodes.length;
    const width = 760;
    const height = 164;
    const marginX = 24;
    const gap = 28;
    const boxW = Math.floor((width - marginX * 2 - gap * (nodeCount - 1)) / nodeCount);
    const boxH = 62;
    const boxY = 60;

    const svgArrows = [];
    const svgNodes = [];

    step.nodes.forEach((label, idx) => {
      const x = marginX + idx * (boxW + gap);
      const isActive = idx === step.active;
      const isPast = idx < step.active;
      const stroke = isActive ? "#4f46e5" : isPast ? "#059669" : "#94a3b8";
      const fill = isActive ? "var(--anim-active-bg)" : isPast ? "var(--anim-done-bg)" : "var(--surface)";
      const textFill = isActive ? "var(--anim-active-fg)" : "var(--text)";

      if (idx < nodeCount - 1) {
        const x1 = x + boxW;
        const x2 = x + boxW + gap - 4;
        const yMid = boxY + boxH / 2;
        const isFlowing = idx === step.active || idx === step.active - 1;
        svgArrows.push(`
          <line
            x1="${x1}" y1="${yMid}" x2="${x2}" y2="${yMid}"
            stroke="${isFlowing ? "#4f46e5" : "#94a3b8"}"
            stroke-width="${isFlowing ? 3 : 2}"
            stroke-dasharray="${isFlowing ? "6 4" : "none"}"
            class="${isFlowing ? "nlp-flow-line" : ""}"
          />
          <polygon
            points="${x2 + 4},${yMid} ${x2 - 3},${yMid - 4} ${x2 - 3},${yMid + 4}"
            fill="${isFlowing ? "#4f46e5" : "#94a3b8"}"
          />
        `);
      }

      const callout = isActive
        ? `<rect x="${x + 6}" y="12" width="${boxW - 12}" height="22" rx="11" fill="#4f46e5" />
           <text x="${x + boxW / 2}" y="27" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">▼ FOCUS: STEP ${stepIdx + 1}</text>`
        : "";

      svgNodes.push(`
        <g class="${isActive ? "nlp-node-active" : ""}">
          ${callout}
          <rect
            x="${x}" y="${boxY}" width="${boxW}" height="${boxH}" rx="11"
            fill="${fill}" stroke="${stroke}" stroke-width="${isActive ? 2.5 : 1.5}"
          />
          <text
            x="${x + boxW / 2}" y="${boxY + boxH / 2 + 4}"
            text-anchor="middle"
            font-size="12"
            font-weight="${isActive ? "700" : "600"}"
            fill="${textFill}"
          >${escapeSvg(label)}</text>
          <text
            x="${x + boxW / 2}" y="${boxY - 8}"
            text-anchor="middle"
            font-size="10"
            font-weight="700"
            fill="${isActive ? "#4f46e5" : "#64748b"}"
          >STAGE ${idx + 1}</text>
        </g>
      `);
    });

    const predictPromptHtml =
      pendingNext !== null
        ? `<div class="anim-predict-box">
             <p class="anim-predict-q"><strong>Predict Step ${pendingNext + 1}:</strong> Which step happens right after "${escapeSvg(step.label)}"?</p>
             <div class="anim-predict-opts">
               ${spec.steps
                 .map((c, idx) =>
                   idx === stepIdx
                     ? ""
                     : `<button type="button" class="anim-btn" data-predict-idx="${idx}">${escapeSvg(c.label)}</button>`
                 )
                 .join("")}
             </div>
           </div>`
        : "";

    const feedbackHtml = predictFeedback
      ? `<p class="anim-predict-feedback">${escapeSvg(predictFeedback)}</p>`
      : "";

    containerEl.innerHTML = `
      <div class="anim-box">
        <div class="anim-header">
          <div>
            <strong class="anim-title">${escapeSvg(spec.title)}</strong>
            <span class="anim-step-badge">${escapeSvg(step.label)} (${stepIdx + 1}/${spec.steps.length})</span>
          </div>
          <div class="anim-controls">
            <button type="button" class="anim-btn" id="anim-prev-btn" aria-label="Previous step">← Prev</button>
            <button type="button" class="anim-btn primary" id="anim-play-btn">${playing ? "⏸ Pause" : "▶ Play"}</button>
            <button type="button" class="anim-btn" id="anim-next-btn" aria-label="Next step">Next →</button>
            <button type="button" class="anim-btn" id="anim-reset-btn">Reset</button>
            <select id="anim-speed-select" class="anim-speed-select" aria-label="Playback speed">
              <option value="0.5" ${speed === 0.5 ? "selected" : ""}>0.5×</option>
              <option value="1" ${speed === 1 ? "selected" : ""}>1×</option>
              <option value="1.5" ${speed === 1.5 ? "selected" : ""}>1.5×</option>
            </select>
            <button type="button" class="anim-btn ${predictMode ? "primary" : ""}" id="anim-predict-btn" aria-pressed="${predictMode ? "true" : "false"}">🧠 Predict</button>
            ${
              speechSupported
                ? `<button type="button" class="anim-btn ${voiceOn ? "primary" : ""}" id="anim-voice-btn" aria-pressed="${voiceOn ? "true" : "false"}">${voiceOn ? "🔊 Narrating" : "🔇 Narrate"}</button>`
                : ""
            }
          </div>
        </div>
        <div class="anim-timeline-track" aria-hidden="true">
          <div class="anim-timeline-fill" style="width:${Math.round(((stepIdx + 1) / spec.steps.length) * 100)}%"></div>
        </div>
        ${predictPromptHtml}
        ${feedbackHtml}
        <div class="anim-svg-wrap">
          <svg viewBox="0 0 ${width} ${height}" class="anim-svg" role="img" aria-label="${escapeSvg(spec.title)} — ${escapeSvg(step.label)}">
            ${svgArrows.join("")}
            ${svgNodes.join("")}
          </svg>
        </div>
        <div class="anim-notes-grid">
          <div class="anim-note-card">
            <span class="anim-note-label">1. Action (What Changed)</span>
            <p><strong>${escapeSvg(step.label)}:</strong> <code>${escapeSvg(step.nodes[step.active])}</code></p>
          </div>
          <div class="anim-note-card">
            <span class="anim-note-label">2. Why It Matters (Mental Model)</span>
            <p>${escapeSvg(step.detail)}</p>
          </div>
          <div class="anim-note-card">
            <span class="anim-note-label">3. State Snapshot</span>
            <p><code>${escapeSvg(step.nodes.join(" → "))}</code></p>
          </div>
        </div>
        <div class="anim-dots" role="tablist" aria-label="Synchronized step trace">
          ${spec.steps
            .map(
              (s, i) => `
                <button
                  type="button"
                  class="anim-dot-btn ${i === stepIdx ? "is-active" : ""}"
                  data-step-idx="${i}"
                  aria-current="${i === stepIdx ? "step" : "false"}"
                >${i === stepIdx ? "▶ " : "• "}${escapeSvg(s.label)}</button>
              `
            )
            .join("")}
        </div>
      </div>
    `;

    containerEl.querySelector("#anim-prev-btn")?.addEventListener("click", () => {
      stopPlaying();
      pendingNext = null;
      predictFeedback = "";
      stepIdx = (stepIdx - 1 + spec.steps.length) % spec.steps.length;
      renderFrame();
      speakCurrent();
    });

    containerEl.querySelector("#anim-next-btn")?.addEventListener("click", () => {
      stopPlaying();
      const next = (stepIdx + 1) % spec.steps.length;
      if (predictMode && next > stepIdx) {
        pendingNext = next;
        predictFeedback = "";
        renderFrame();
        return;
      }
      pendingNext = null;
      predictFeedback = "";
      stepIdx = next;
      renderFrame();
      speakCurrent();
    });

    containerEl.querySelector("#anim-reset-btn")?.addEventListener("click", () => {
      stopPlaying();
      pendingNext = null;
      predictFeedback = "";
      stepIdx = 0;
      renderFrame();
      speakCurrent();
    });

    containerEl.querySelector("#anim-predict-btn")?.addEventListener("click", () => {
      predictMode = !predictMode;
      pendingNext = null;
      predictFeedback = "";
      renderFrame();
    });

    containerEl.querySelector("#anim-voice-btn")?.addEventListener("click", () => {
      voiceOn = !voiceOn;
      renderFrame();
      speakCurrent();
    });

    containerEl.querySelectorAll("[data-predict-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (pendingNext === null) return;
        const picked = Number(btn.dataset.predictIdx);
        const target = spec.steps[pendingNext];
        predictFeedback =
          picked === pendingNext
            ? `Correct! Next is "${target.label}" — advancing animation.`
            : `Close! The next step is "${target.label}" — review the mental-model note below.`;
        stepIdx = pendingNext;
        pendingNext = null;
        renderFrame();
        speakCurrent();
      });
    });

    containerEl.querySelector("#anim-speed-select")?.addEventListener("change", (e) => {
      speed = Number(e.target.value) || 1;
      if (playing) {
        stopActiveAnimation();
        activeTimer = window.setInterval(() => {
          stepIdx = (stepIdx + 1) % spec.steps.length;
          renderFrame();
          speakCurrent();
        }, Math.round(2400 / speed));
      }
    });

    containerEl.querySelector("#anim-play-btn")?.addEventListener("click", () => {
      if (playing) {
        stopPlaying();
        renderFrame();
      } else {
        playing = true;
        pendingNext = null;
        renderFrame();
        speakCurrent();
        activeTimer = window.setInterval(() => {
          stepIdx = (stepIdx + 1) % spec.steps.length;
          renderFrame();
          speakCurrent();
        }, Math.round(2400 / speed));
      }
    });

    containerEl.querySelectorAll("[data-step-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopPlaying();
        pendingNext = null;
        predictFeedback = "";
        stepIdx = Number(btn.dataset.stepIdx);
        renderFrame();
        speakCurrent();
      });
    });
  }

  function stopPlaying() {
    playing = false;
    stopActiveAnimation();
  }

  renderFrame();
}

function escapeSvg(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
