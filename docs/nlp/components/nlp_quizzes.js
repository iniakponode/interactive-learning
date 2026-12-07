/**
 * Syllabus-aligned Knowledge Check Quizzes for all 25 No-Code NLP topics (B1-B7, I1-I10, A1-A8).
 * Aligned with NUC CCMAS (CSC 309 / CSC 335 / CSC 402), Jurafsky & Martin (3rd Ed.),
 * CMU 11-411, and Stanford CS224N.
 */

export const TOPIC_QUIZZES = {
  "text-normalization": [
    {
      q: "Why do NLP pipelines normalize text (lowercasing, removing extra spaces, expanding contractions) before counting words?",
      options: [
        "So 'Apple' and 'apple' are treated as the same token rather than splitting counts across duplicates",
        "Because Python strings cannot store uppercase letters",
        "To increase the vocabulary size as much as possible",
        "To permanently encrypt user text",
      ],
      answer: 0,
      explain: "Normalization reduces surface variation so identical words with different casing or punctuation map to the same canonical token.",
    },
    {
      q: "What is the key difference between stemming and lemmatization?",
      options: [
        "Stemming chops suffixes using rules (which may produce non-words like 'studi'), while lemmatization returns a valid dictionary base form (lemma) like 'study'",
        "Lemmatization only removes digits",
        "Stemming requires a GPU while lemmatization does not",
        "They are identical operations with different names",
      ],
      answer: 0,
      explain: "Stemmers apply heuristic suffix stripping; lemmatizers use morphological analysis and vocabulary lookup to produce valid dictionary lemmas.",
    },
  ],
  "tokenization": [
    {
      q: "Why do modern Large Language Models prefer subword tokenization (like Byte-Pair Encoding, BPE) over pure word-level tokenization?",
      options: [
        "Subword tokenization handles rare and unseen words by splitting them into known pieces without exploding the vocabulary size",
        "Pure word tokenization cannot split on spaces",
        "BPE always produces exactly one token per sentence",
        "Subword tokenization removes all punctuation automatically",
      ],
      answer: 0,
      explain: "BPE iteratively merges the most frequent adjacent symbol pairs, balancing vocabulary size and zero out-of-vocabulary failures.",
    },
    {
      q: "In Byte-Pair Encoding (BPE) training, which pair of adjacent symbols is merged next?",
      options: [
        "The most frequent adjacent symbol pair in the corpus",
        "The alphabetically first pair",
        "The least frequent pair",
        "A random pair chosen at each step",
      ],
      answer: 0,
      explain: "BPE greedily merges the highest-frequency adjacent pair at each iteration until the target number of merges or vocabulary size is reached.",
    },
  ],
  "stopwords-ngrams": [
    {
      q: "Why can removing stopwords hurt sentiment analysis on a review like 'This phone is not good'?",
      options: [
        "Removing negation words such as 'not' flips the meaning from negative to positive",
        "Removing stopwords doubles the number of tokens",
        "Stopwords are always proper nouns",
        "Stopword removal breaks UTF-8 encoding",
      ],
      answer: 0,
      explain: "Function words like 'not', 'no', and 'never' carry critical polarity information; blind stopword removal can invert sentiment.",
    },
    {
      q: "How many bigrams (2-grams) are extracted from a 5-token sequence?",
      options: ["4", "5", "6", "10"],
      answer: 0,
      explain: "A sequence of length N yields N - n + 1 contiguous n-grams; for N = 5 and n = 2, that is 5 - 2 + 1 = 4 bigrams.",
    },
  ],
  "bag-of-words": [
    {
      q: "What information does a standard unigram Bag-of-Words (BoW) representation discard?",
      options: [
        "Word order and grammatical structure",
        "Word frequency counts",
        "Vocabulary membership",
        "Document length",
      ],
      answer: 0,
      explain: "BoW counts how often each vocabulary word appears in a document, ignoring the order in which words occurred.",
    },
    {
      q: "If a corpus has 5,000 unique vocabulary words and a short message has 8 words, what property describes its BoW vector?",
      options: [
        "It is high-dimensional and sparse (mostly zeros)",
        "It has only 8 dimensions",
        "Every entry is equal to 1.0",
        "It is always a 2x2 matrix",
      ],
      answer: 0,
      explain: "Each document vector has length |V| = 5,000, with at most 8 non-zero entries and over 99.8% zeros.",
    },
  ],
  "edit-distance": [
    {
      q: "What are the three single-character edit operations counted in standard Levenshtein edit distance?",
      options: [
        "Insertion, deletion, and substitution",
        "Tokenization, stemming, and lemmatization",
        "Sorting, hashing, and indexing",
        "Concatenation, slicing, and splitting",
      ],
      answer: 0,
      explain: "Levenshtein distance computes the minimum number of insertions, deletions, and substitutions needed to transform one string into another.",
    },
    {
      q: "How is Word Error Rate (WER) computed for evaluating speech or OCR transcripts?",
      options: [
        "(Substitutions + Deletions + Insertions) divided by the number of words in the reference transcript",
        "Exact character count divided by 100",
        "Number of matching words multiplied by sentence length",
        "Cosine similarity between two word vectors",
      ],
      answer: 0,
      explain: "WER applies word-level Levenshtein distance between hypothesis and reference, normalized by reference word count.",
    },
  ],
  "regex-fsa-morphology": [
    {
      q: "How do regular expressions relate to Finite-State Automata (DFA / NFA) in formal language theory?",
      options: [
        "They recognize the exact same class of languages: the regular languages",
        "Regular expressions can parse arbitrary nested parentheses without limits, unlike DFAs",
        "DFAs only work on binary numbers, not text",
        "Regular expressions are strictly weaker than DFAs",
      ],
      answer: 0,
      explain: "By Kleene's theorem, regular expressions, NFAs, and DFAs are equivalent in expressive power and define regular languages.",
    },
    {
      q: "What is the purpose of the Soundex algorithm?",
      options: [
        "Encoding words by their English pronunciation so homophones or similarly sounding names share the same code",
        "Compressing MP3 audio waveforms",
        "Translating English into French",
        "Computing TF-IDF weights",
      ],
      answer: 0,
      explain: "Soundex maps consonant sounds to digits (keeping the initial letter) to match phonetically similar names despite spelling differences.",
    },
  ],
  "noisy-channel-spelling": [
    {
      q: "In the noisy-channel model for spelling correction, which two probabilities are multiplied to rank candidate correction w given typo x?",
      options: [
        "The language model prior P(w) and the error channel likelihood P(x | w)",
        "Only the length of w and the length of x",
        "The TF-IDF score and the BLEU score",
        "Precision and Recall",
      ],
      answer: 0,
      explain: "By Bayes' rule, argmax_w P(w | x) = argmax_w P(x | w) * P(w), balancing how common word w is with how likely typo x is from w.",
    },
    {
      q: "Why does adding a prior P(w) improve over pure minimum edit distance alone?",
      options: [
        "When two candidate words have the same edit distance from a typo, P(w) prefers the more common real-world word",
        "It eliminates the need to compute edit distance",
        "It guarantees zero false positives",
        "It converts all words to lowercase",
      ],
      answer: 0,
      explain: "Edit distance often produces ties; combining it with corpus word frequency breaks ties toward plausible words.",
    },
  ],
  "tfidf-similarity": [
    {
      q: "In TF-IDF, why does a word that appears in almost every document receive a low IDF weight?",
      options: [
        "Because common words carry little discriminative power for distinguishing one document from another",
        "Because IDF rewards the most frequent words globally",
        "Because TF-IDF only scores capitalized words",
        "Because cosine similarity ignores IDF",
      ],
      answer: 0,
      explain: "Inverse Document Frequency decreases as document frequency approaches total corpus size N, down-weighting ubiquitous terms.",
    },
    {
      q: "Why is cosine similarity preferred over raw Euclidean distance when comparing TF-IDF document vectors?",
      options: [
        "Cosine similarity measures the angle between vectors, making it invariant to document length",
        "Cosine similarity can only return integers",
        "Euclidean distance cannot be computed on positive numbers",
        "Cosine similarity requires neural embeddings",
      ],
      answer: 0,
      explain: "Normalizing by vector lengths prevents long documents from dominating similarity purely due to higher raw word counts.",
    },
  ],
  "text-classification": [
    {
      q: "What 'naive' assumption does Multinomial Naive Bayes make about words in a document?",
      options: [
        "Words are conditionally independent given the class label",
        "Every document has exactly one word",
        "All classes have equal probability 0.5",
        "Word order is modeled with a 5-gram Markov chain",
      ],
      answer: 0,
      explain: "Naive Bayes assumes P(w_1, ..., w_n | c) = product of P(w_i | c), which is simple, fast, and effective for text classification.",
    },
    {
      q: "Why is Laplace (add-1) smoothing used in Naive Bayes word likelihoods?",
      options: [
        "To prevent a single unseen word from multiplying the entire class probability to zero",
        "To remove stopwords automatically",
        "To sort vocabulary alphabetically",
        "To double the training dataset size",
      ],
      answer: 0,
      explain: "Without smoothing, any word absent from a class in training gives P(w | c) = 0, zeroing out the entire product.",
    },
  ],
  "pos-ner-tagging": [
    {
      q: "What is the main difference between Part-of-Speech (POS) tagging and Named Entity Recognition (NER)?",
      options: [
        "POS assigns grammatical roles (Noun, Verb, Adj) to every token, while NER locates and classifies named spans (Person, Org, Location)",
        "POS only works on numbers while NER works on punctuation",
        "NER assigns grammatical roles while POS translates sentences",
        "They produce the exact same tag set",
      ],
      answer: 0,
      explain: "POS tagging labels syntactic categories per token; NER identifies multi-token entity spans such as people, organizations, and places.",
    },
    {
      q: "Why can the word 'book' require context to assign the correct POS tag?",
      options: [
        "Because 'book' is lexically ambiguous — it can be a Noun ('read a book') or a Verb ('book a flight')",
        "Because 'book' is a stopword",
        "Because 'book' has two consecutive vowels",
        "Because English has no verbs",
      ],
      answer: 0,
      explain: "POS ambiguity means surrounding words and syntactic patterns are needed to disambiguate a token's grammatical role.",
    },
  ],
  "word-embeddings": [
    {
      q: "What is the Distributional Hypothesis behind word embeddings?",
      options: [
        "Words that appear in similar surrounding contexts tend to have similar meanings",
        "Longer words always have more positive sentiment",
        "Words with the same starting letter have identical vectors",
        "Every word vector must be strictly binary (0 or 1)",
      ],
      answer: 0,
      explain: "Firth's distributional insight ('you shall know a word by the company it keeps') underpins co-occurrence PPMI and Word2Vec embeddings.",
    },
    {
      q: "In Word2Vec Skip-gram, what is the training objective?",
      options: [
        "Given a center target word, predict its surrounding context words within a window",
        "Sort all words by alphabetical order",
        "Predict the file size of the corpus",
        "Replace every word with its Soundex code",
      ],
      answer: 0,
      explain: "Skip-gram trains dense vector representations by maximizing the probability of nearby context words given each center word.",
    },
  ],
  "logistic-regression-eval": [
    {
      q: "What does the sigmoid function σ(z) = 1 / (1 + e^(-z)) do in binary logistic regression?",
      options: [
        "Maps any real-valued linear score z into a valid probability between 0 and 1",
        "Rounds every feature to the nearest integer",
        "Computes the edit distance between strings",
        "Counts the number of layers in a Transformer",
      ],
      answer: 0,
      explain: "The sigmoid squashes (-∞, +∞) smoothly into (0, 1), allowing the model output to be interpreted as P(y = 1 | x).",
    },
    {
      q: "Why can Accuracy be misleading on an imbalanced dataset (e.g., 98% non-spam, 2% spam)?",
      options: [
        "A trivial classifier that predicts 'non-spam' for everything gets 98% accuracy while achieving 0% recall on spam",
        "Accuracy cannot be calculated when classes are unequal",
        "Accuracy is always smaller than F1 score",
        "Precision is always 100% on imbalanced data",
      ],
      answer: 0,
      explain: "Precision, Recall, and F1 score expose minority-class failure that raw accuracy hides.",
    },
  ],
  "hmm-viterbi-bio": [
    {
      q: "What does the Viterbi algorithm find for a Hidden Markov Model (HMM)?",
      options: [
        "The single most probable sequence of hidden tags for an observed token sequence using dynamic programming",
        "The alphabetical order of vocabulary words",
        "The cosine similarity between two documents",
        "A random sample of sentences",
      ],
      answer: 0,
      explain: "Viterbi avoids exponential brute-force search over all tag paths by storing the best path probability and backpointer at each state/time step.",
    },
    {
      q: "In BIO sequence tagging, what do the prefixes B-, I-, and O stand for?",
      options: [
        "Beginning of an entity span, Inside (continuation of) an entity span, and Outside any entity",
        "Binary, Integer, and Object",
        "Bigram, Interpolation, and Output",
        "Backprop, Input, and Optimizer",
      ],
      answer: 0,
      explain: "BIO encoding lets token-level taggers cleanly separate adjacent multi-word entities of the same type.",
    },
  ],
  "cfg-syntactic-parsing": [
    {
      q: "What form must a Context-Free Grammar (CFG) be in for standard CKY chart parsing?",
      options: [
        "Chomsky Normal Form (CNF), where every rule is either A → B C or A → terminal",
        "Only regular expressions",
        "SQL table schema",
        "JSON key-value pairs",
      ],
      answer: 0,
      explain: "CKY fills a triangular dynamic-programming chart bottom-up by combining adjacent spans using binary CNF productions.",
    },
    {
      q: "What is syntactic (structural) ambiguity in a sentence like 'I saw the student with a telescope'?",
      options: [
        "The same sequence of words has more than one valid parse tree corresponding to different meanings",
        "The sentence contains a misspelled word",
        "The sentence has no nouns",
        "The sentence cannot be tokenized",
      ],
      answer: 0,
      explain: "Prepositional-phrase attachment ambiguity allows 'with a telescope' to modify either the verb 'saw' or the noun 'student'.",
    },
  ],
  "predicate-logic-resolution": [
    {
      q: "In NUC CCMAS CSC 309, how does Resolution prove that a query Q follows from a knowledge base KB?",
      options: [
        "Convert KB and the negation of Q (¬Q) into Conjunctive Normal Form (CNF) clauses and derive the empty clause (contradiction)",
        "Compute the TF-IDF score of Q against KB",
        "Count how many times Q appears in KB",
        "Run BPE merges until one token remains",
      ],
      answer: 0,
      explain: "Resolution is proof by refutation: if KB ∧ ¬Q derives the empty clause ⊥, then KB entails Q.",
    },
    {
      q: "What relationship enables property inheritance in a Semantic Network?",
      options: [
        "The 'is-a' (subtype/subclass) hierarchy connecting specific concepts to more general classes",
        "Cosine similarity between random vectors",
        "Regex character classes",
        "Word Error Rate",
      ],
      answer: 0,
      explain: "Following 'is-a' links lets a child concept inherit default attributes defined on its ancestor classes.",
    },
  ],
  "lexical-semantics-ie": [
    {
      q: "What task does the Lesk algorithm solve?",
      options: [
        "Word Sense Disambiguation (WSD) by comparing overlap between a word's context and candidate dictionary glosses",
        "Audio speech synthesis",
        "Gradient descent optimization",
        "Byte-Pair Encoding",
      ],
      answer: 0,
      explain: "Lesk selects the word sense whose definition (gloss) shares the highest vocabulary overlap with the surrounding sentence context.",
    },
    {
      q: "What is coreference resolution?",
      options: [
        "Linking mentions (such as pronouns like 'she' or 'it') to the real-world entity they refer to in text",
        "Removing duplicate spaces from a string",
        "Computing perplexity of a bigram model",
        "Converting text to Soundex codes",
      ],
      answer: 0,
      explain: "Coreference resolution groups all expressions referring to the same entity, essential for accurate Information Extraction.",
    },
  ],
  "chatbots-intent-slots": [
    {
      q: "In a task-oriented dialogue system (e.g., booking a trip), what is the difference between an Intent and a Slot?",
      options: [
        "Intent is the user's overall goal (e.g., book_flight), while Slots are the specific parameters needed to fulfill it (e.g., origin, destination, date)",
        "Intent is always a number while Slots are always verbs",
        "Slots are only used in ELIZA",
        "Intent and Slot mean the same thing",
      ],
      answer: 0,
      explain: "Dialogue managers track the detected intent and fill required slots across turns until the task can be completed.",
    },
    {
      q: "How did the classic 1966 ELIZA chatbot generate responses?",
      options: [
        "Using deterministic pattern-matching rules and pronoun reflection templates without true understanding",
        "Using a 100-billion-parameter Transformer",
        "Using Viterbi HMM decoding",
        "Using live internet search",
      ],
      answer: 0,
      explain: "ELIZA matched input patterns and reflected pronouns ('I feel X' → 'Why do you feel X?'), illustrating the illusion of understanding.",
    },
  ],
  "language-modeling": [
    {
      q: "What does a lower perplexity score indicate on a held-out test set?",
      options: [
        "The language model assigns higher probability to the actual test tokens (less surprise / better fit)",
        "The model is worse at predicting the next word",
        "The vocabulary has fewer than 10 words",
        "Temperature is set to infinity",
      ],
      answer: 0,
      explain: "Perplexity is the exponentiated average negative log-likelihood; lower perplexity means the model is less 'perplexed' by unseen text.",
    },
    {
      q: "How does Top-p (Nucleus) sampling differ from Top-K sampling during text generation?",
      options: [
        "Top-p selects the smallest set of top tokens whose cumulative probability reaches p, adapting dynamically to distribution sharpness",
        "Top-p always picks the single highest-probability token",
        "Top-p ignores token probabilities completely",
        "Top-K always selects 100% of the vocabulary",
      ],
      answer: 0,
      explain: "Nucleus sampling narrows candidates when the model is confident and widens them when the distribution is flat.",
    },
  ],
  "self-attention": [
    {
      q: "In Scaled Dot-Product Attention, why is QK^T divided by √d_k before applying softmax?",
      options: [
        "To keep dot products from growing too large in magnitude, which would push softmax into tiny-gradient saturation regions",
        "To convert floating-point numbers into integers",
        "To remove the need for Value vectors V",
        "To make attention strictly O(1) in sequence length",
      ],
      answer: 0,
      explain: "Scaling by 1/√d_k stabilizes variance so softmax gradients remain healthy during training.",
    },
    {
      q: "Why do Transformers use Multi-Head Attention instead of a single attention head?",
      options: [
        "Different heads can simultaneously attend to different relationships (e.g., syntax, coreference, local vs. long-range context)",
        "A single head cannot process more than 2 tokens",
        "Multi-head attention eliminates all matrix multiplications",
        "It replaces positional encoding",
      ],
      answer: 0,
      explain: "Multiple parallel heads project Q, K, V into distinct subspaces so the layer captures diverse linguistic dependencies at once.",
    },
  ],
  "transformer-block": [
    {
      q: "Why do Transformers require Positional Encodings?",
      options: [
        "Self-attention processes all tokens in parallel and is otherwise permutation-invariant (it has no built-in sense of token order)",
        "Because Python lists are unordered",
        "To compress token embeddings into 1 dimension",
        "To replace Layer Normalization",
      ],
      answer: 0,
      explain: "Without positional signals (sinusoidal, learned, or rotary), 'dog bites man' and 'man bites dog' would produce identical attention outputs.",
    },
    {
      q: "How does a Decoder-only Transformer (like GPT) differ from an Encoder-only Transformer (like BERT)?",
      options: [
        "Decoder-only uses causal masking so each token attends only to past/current tokens for generation; Encoder-only uses bidirectional attention",
        "Encoder-only models cannot read English",
        "Decoder-only models do not use self-attention",
        "BERT has no feed-forward network",
      ],
      answer: 0,
      explain: "Causal masking prevents future-token leakage during autoregressive next-token generation, whereas bidirectional encoders see full context.",
    },
  ],
  "rag-pipeline": [
    {
      q: "What core problem does Retrieval-Augmented Generation (RAG) help mitigate in LLMs?",
      options: [
        "Hallucinations and stale knowledge, by retrieving relevant external passages and grounding the prompt in real evidence",
        "Slow keyboard typing speed",
        "Missing CSS stylesheets",
        "Lack of punctuation in UTF-8",
      ],
      answer: 0,
      explain: "RAG couples a retriever (BM25/vector search) with a generator so answers are anchored to up-to-date, verifiable source chunks.",
    },
    {
      q: "Why are long documents split into overlapping chunks before indexing in a RAG pipeline?",
      options: [
        "To fit relevant passages inside the context window while preserving sentence continuity across chunk boundaries",
        "Because RAG cannot index more than one document",
        "To randomly shuffle every word",
        "To delete all headings",
      ],
      answer: 0,
      explain: "Chunk overlap prevents key facts or answers from being severed awkwardly at a hard chunk boundary.",
    },
  ],
  "neural-nets-rnn-lstm": [
    {
      q: "What training problem in vanilla Recurrent Neural Networks (RNNs) were LSTM gates specifically designed to address?",
      options: [
        "Vanishing gradients over long sequences, using a gated cell-state highway (forget, input, output gates)",
        "Division by zero in tokenization",
        "Excessive disk usage by JSON files",
        "Missing HTML tags",
      ],
      answer: 0,
      explain: "The LSTM additive cell-state path lets gradients flow across many time steps without decaying exponentially.",
    },
    {
      q: "How can you verify that a hand-written backpropagation gradient implementation is mathematically correct?",
      options: [
        "Compare the analytical gradient against a numerical finite-difference gradient check",
        "Check whether the loss is always exactly 1.0",
        "Count the number of lines of Python code",
        "Print only the first weight",
      ],
      answer: 0,
      explain: "Finite-difference checking compares (f(w + ε) - f(w - ε)) / (2ε) with backprop's ∂f/∂w to catch sign or chain-rule bugs.",
    },
  ],
  "machine-translation-bleu": [
    {
      q: "Why does BLEU include a Brevity Penalty (BP)?",
      options: [
        "To prevent a translator from cheating n-gram precision by outputting only one or two ultra-short safe words",
        "To reward longer translations even if they are gibberish",
        "To measure inference latency in milliseconds",
        "To penalize capital letters",
      ],
      answer: 0,
      explain: "Precision alone favors very short outputs; the brevity penalty discounts candidates shorter than the reference length.",
    },
    {
      q: "How does Beam Search improve over greedy decoding in sequence-to-sequence translation?",
      options: [
        "It keeps the top-k highest-scoring partial hypotheses at each step instead of committing irrevocably to the single locally best token",
        "It always runs in O(1) time regardless of sentence length",
        "It translates words in reverse alphabetical order",
        "It removes the need for a decoder",
      ],
      answer: 0,
      explain: "Maintaining k beams allows a slightly lower-probability early choice to win if it leads to a much stronger overall sequence.",
    },
  ],
  "masked-lm-prompting-alignment": [
    {
      q: "What is Chain-of-Thought (CoT) prompting?",
      options: [
        "Encouraging a language model to generate intermediate step-by-step reasoning before producing its final answer",
        "Deleting all examples from a prompt",
        "Masking 15% of tokens during inference",
        "Running K-means clustering on embeddings",
      ],
      answer: 0,
      explain: "Explicit intermediate reasoning steps significantly improve accuracy on multi-step arithmetic, logic, and symbolic tasks.",
    },
    {
      q: "What is the goal of preference alignment methods like RLHF and DPO?",
      options: [
        "Steering a pretrained model toward responses humans judge as helpful, honest, and harmless while staying close to a reference policy",
        "Replacing tokenization with ASCII codes",
        "Increasing perplexity on test sets",
        "Removing all attention layers",
      ],
      answer: 0,
      explain: "Both RLHF and Direct Preference Optimization (DPO) optimize preferred over dispreferred outputs with a KL regularizer against reward hacking.",
    },
  ],
  "nlp-ethics-bias-safety": [
    {
      q: "Why can word embeddings trained on large real-world corpora exhibit social or occupational stereotypes?",
      options: [
        "Because distributional models encode statistical associations already present in historical human text",
        "Because Python's math module introduces random bias",
        "Because UTF-8 favors certain professions",
        "Because cosine similarity only works on biased vectors",
      ],
      answer: 0,
      explain: "Embeddings reflect the co-occurrence patterns of their training corpora, making bias auditing (such as WEAT-style tests) essential.",
    },
    {
      q: "What is the purpose of PII redaction before sending user text to an external model or storing logs?",
      options: [
        "To detect and mask Personally Identifiable Information (emails, phone numbers, IDs, names) to protect user privacy and legal compliance",
        "To translate the text into another language",
        "To increase the token count",
        "To disable HTTPS encryption",
      ],
      answer: 0,
      explain: "Redacting PII minimizes privacy leakage and aligns with data-protection principles taught in NUC CCMAS CSC 402.",
    },
  ],
};

export function renderTopicQuiz(containerEl, topicId, { isPassed, onPass }) {
  if (!containerEl) return;
  const questions = TOPIC_QUIZZES[topicId] || [];
  if (!questions.length) {
    containerEl.innerHTML = `<p class="muted">No quiz questions configured for this topic.</p>`;
    return;
  }

  let selected = new Array(questions.length).fill(null);
  let submitted = false;

  function draw() {
    let score = 0;
    if (submitted) {
      questions.forEach((item, idx) => {
        if (selected[idx] === item.answer) score += 1;
      });
    }

    containerEl.innerHTML = `
      <div class="quiz-list">
        ${questions
          .map((item, qIdx) => {
            const picked = selected[qIdx];
            const isCorrect = submitted && picked === item.answer;
            return `
              <div class="quiz-card">
                <p class="quiz-question"><strong>Q${qIdx + 1}.</strong> ${escapeHtml(item.q)}</p>
                <div class="quiz-options" role="radiogroup" aria-label="Question ${qIdx + 1}">
                  ${item.options
                    .map((opt, oIdx) => {
                      const checked = picked === oIdx;
                      let stateClass = "";
                      if (submitted) {
                        if (oIdx === item.answer) stateClass = "is-correct";
                        else if (checked && oIdx !== item.answer) stateClass = "is-wrong";
                      }
                      return `
                        <label class="quiz-option ${checked ? "is-selected" : ""} ${stateClass}">
                          <input type="radio" name="nlp-q-${topicId}-${qIdx}" value="${oIdx}" ${checked ? "checked" : ""} ${submitted ? "disabled" : ""}>
                          <span>${escapeHtml(opt)}</span>
                        </label>
                      `;
                    })
                    .join("")}
                </div>
                ${
                  submitted
                    ? `<p class="quiz-feedback ${isCorrect ? "is-ok" : "is-err"}">
                        <strong>${isCorrect ? "Correct:" : "Review:"}</strong> ${escapeHtml(item.explain)}
                      </p>`
                    : ""
                }
              </div>
            `;
          })
          .join("")}
      </div>
      <div class="quiz-actions">
        ${
          !submitted
            ? `<button type="button" class="primary" id="quiz-submit-btn">Check Answers</button>`
            : `<button type="button" id="quiz-retry-btn">Retry Quiz</button>
               <span class="quiz-score-pill ${score === questions.length ? "is-ok" : ""}">
                 Score: ${score} / ${questions.length} ${score === questions.length ? "· Mastery Verified ✓" : ""}
               </span>`
        }
        ${isPassed && !submitted ? `<span class="quiz-score-pill is-ok">Previously Mastered ✓</span>` : ""}
      </div>
    `;

    containerEl.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.addEventListener("change", () => {
        const parts = input.name.split("-");
        const qIdx = Number(parts[parts.length - 1]);
        selected[qIdx] = Number(input.value);
        draw();
      });
    });

    const submitBtn = containerEl.querySelector("#quiz-submit-btn");
    if (submitBtn) {
      submitBtn.addEventListener("click", () => {
        if (selected.some((v) => v === null)) {
          alert("Please answer all questions before checking.");
          return;
        }
        submitted = true;
        const correctCount = questions.filter((q, idx) => selected[idx] === q.answer).length;
        if (correctCount === questions.length && typeof onPass === "function") {
          onPass(topicId);
        }
        draw();
      });
    }

    const retryBtn = containerEl.querySelector("#quiz-retry-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        selected = new Array(questions.length).fill(null);
        submitted = false;
        draw();
      });
    }
  }

  draw();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
