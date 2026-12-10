/**
 * Spoken-style Lecturer Lesson Notes for all 25 No-Code NLP Topics
 * Rendered as a foldable <details> drawer inside Section 1 (Concept & Terminology).
 */

export const NLP_LESSON_NOTES = {
  "text-normalization": [
    "Real-world text is messy: uppercase shouting, inconsistent contractions, stray punctuation, and repeated whitespace make identical words look completely unrelated to a computer.",
    "Text normalization canonicalizes raw strings into a consistent form before any statistical model sees them—collapsing 'Can\\'t   LOGIN!!!' into 'cannot login' so vocabulary size shrinks and signal strengthens. Always match your normalization to the task: lowercasing helps topic search, while preserving case matters for Named Entity Recognition.",
  ],
  "tokenization": [
    "Tokenization splits raw text into discrete units called tokens. Naive whitespace splitting breaks on punctuation and fails completely on compound or unseen words—producing Out-of-Vocabulary (OOV) tokens.",
    "Modern language models solve this with Subword Tokenization like Byte Pair Encoding (BPE): frequent words stay intact while rare words split cleanly into reusable morphological pieces, balancing compact vocabulary size with zero OOV failures.",
  ],
  "stopwords-ngrams": [
    "High-frequency function words like 'the', 'of', and 'is' dominate raw word counts without distinguishing document topics—so search and topic pipelines often filter stopwords.",
    "However, unigrams alone discard word order: 'not good' and 'good' share the word 'good', and 'machine learning' loses its meaning if split. Extracting n-grams (bigrams and trigrams) preserves local phrase context at the cost of a larger, sparser vocabulary.",
  ],
  "bag-of-words": [
    "Machine learning models operate on numbers, not raw strings. Bag-of-Words (BoW) builds a fixed vocabulary across a corpus and represents every document as a numeric vector counting how often each word appears.",
    "Notice the trade-off: BoW is simple, interpretable, and surprisingly strong for baseline text classification, but it discards grammar and word order—treating 'dog bites man' and 'man bites dog' as identical vectors.",
  ],
  "edit-distance": [
    "Levenshtein Edit Distance measures the minimum number of single-character insertions, deletions, or substitutions required to transform one string into another—computed exactly in O(m × n) time via Dynamic Programming.",
    "Beyond spell checkers and fuzzy search, the exact same dynamic programming recurrence at the word level computes Word Error Rate (WER), the standard benchmark for Automatic Speech Recognition systems.",
  ],
  "regex-fsa-morphology": [
    "Regular expressions are not just ad-hoc search shortcuts—mathematically, every classical regular expression compiles to a Finite-State Automaton (FSA) that scans text in strictly linear O(n) time.",
    "Pairing regex rules with morphological stemmers like Porter’s algorithm maps inflectional variants ('running', 'runs', 'ran') toward shared roots, while Soundex encodes phonetic similarity for name matching.",
  ],
  "noisy-channel-spelling": [
    "Spell correction is a classic application of Bayes’ Theorem called the Noisy-Channel Model: given a typo w, we want the intended word c maximizing P(c | w) ∝ P(w | c) · P(c).",
    "Here P(w | c) is the channel error model (how likely a typist turns c into w—e.g., 1 or 2 edits away), and P(c) is the language model prior (how common word c is in real text). Combining both beats pure edit distance every time.",
  ],
  "tfidf-similarity": [
    "Raw term counts reward words that appear everywhere in a corpus. TF-IDF multiplies local Term Frequency by Inverse Document Frequency—amplifying rare, discriminative terms while down-weighting ubiquitous ones.",
    "Comparing documents with L2-normalized Cosine Similarity measures the angle between vectors rather than raw magnitude, ensuring long documents do not unfairly outrank concise, focused matches.",
  ],
  "text-classification": [
    "Sentiment analysis and spam filtering map variable-length text into discrete categories. Lexicon methods sum hand-curated polarity scores—transparent but brittle on domain slang and sarcasm.",
    "Multinomial Naive Bayes learns word likelihoods directly from labelled data using Laplace smoothing (α > 0) to prevent unseen words from zeroing out probabilities, and adding negation-scope tagging ('not_great') fixes the classic polarity-flip failure mode.",
  ],
  "pos-ner-tagging": [
    "Understanding a sentence requires knowing both syntactic roles and real-world references. Part-of-Speech (POS) tagging labels each token as noun, verb, adjective, or preposition—disambiguating 'book a flight' from 'read a book'.",
    "Named Entity Recognition (NER) locates multi-token spans representing People, Organizations, Locations, and Dates—turning unstructured prose into structured records ready for databases and knowledge graphs.",
  ],
  "word-embeddings": [
    "One-hot and BoW vectors treat 'king' and 'monarch' as completely orthogonal—zero similarity! Word embeddings follow the Distributional Hypothesis: words appearing in similar contexts share similar meanings.",
    "By compressing co-occurrence or Skip-gram context predictions into dense low-dimensional vectors, embeddings place synonyms close together in vector space and even capture linear analogies like king − man + woman ≈ queen.",
  ],
  "logistic-regression-eval": [
    "Discriminative classifiers like Logistic Regression learn exact feature weights optimizing cross-entropy loss directly—handling correlated n-gram features more gracefully than Naive Bayes.",
    "Never evaluate imbalanced text classifiers on accuracy alone: inspect the confusion matrix, Precision, Recall, and F1, and calibrate the decision threshold to match whether false positives or missed detections cost more.",
  ],
  "hmm-viterbi-bio": [
    "Sequence labelling tasks like POS tagging and BIO entity chunking cannot classify each word in isolation because adjacent tags depend strongly on one another.",
    "Hidden Markov Models (HMMs) combine transition probabilities P(tag_i | tag_{i-1}) with emission probabilities P(word_i | tag_i), and the Viterbi dynamic programming algorithm finds the globally optimal tag sequence in O(T · K²) time rather than searching K^T exponential paths.",
  ],
  "cfg-syntactic-parsing": [
    "Human language is hierarchical, not flat: phrases nest inside phrases. Context-Free Grammars (CFGs) capture this constituency structure via rewrite rules, and the CKY dynamic programming chart parser finds valid parse trees in O(n³) time.",
    "Natural language is inherently structurally ambiguous—like prepositional phrase attachment ('saw the man with the telescope')—so inspecting multiple parse trees and dependency arcs reveals how syntax governs meaning.",
  ],
  "predicate-logic-resolution": [
    "Translating natural language assertions into First-Order Predicate Logic enables exact symbolic inference—distinguishing universal rules from existential facts.",
    "Converting knowledge bases into Conjunctive Normal Form (CNF) and applying Refutation Resolution proves whether a query logically follows by showing that negating the query derives the empty contradiction clause.",
  ],
  "lexical-semantics-ie": [
    "Information Extraction turns raw articles into structured Subject–Predicate–Object triples for knowledge graphs.",
    "Without coreference resolution, sentences like 'Ada wrote the paper. She published it in 1843.' yield broken pronoun triples. Resolving pronouns back to their named antecedents unlocks clean, linkable facts across entire documents.",
  ],
  "chatbots-intent-slots": [
    "Early chatbots like ELIZA relied on brittle surface pattern matching—reflecting user phrasing without actually understanding the request.",
    "Task-oriented dialogue systems separate Natural Language Understanding into Intent Classification (what action the user wants, such as book_flight) and Slot Filling (extracting structured parameters like destination and date) so backend APIs can execute reliably.",
  ],
  "language-modeling": [
    "A Language Model assigns probabilities to token sequences—equivalently predicting the next token given prior context—evaluated intrinsically by Perplexity (lower perplexity means less surprise on held-out text).",
    "During generation, decoding hyperparameters control the fluency-diversity trade-off: lower temperature sharpens high-probability choices, while top-k and nucleus (top-p) sampling truncate noisy low-probability tails.",
  ],
  "self-attention": [
    "Self-Attention lets every token in a sequence attend directly to every other token in a single parallel step—eliminating the long-range sequential bottleneck of recurrent networks.",
    "Each token projects into Query, Key, and Value vectors; scaled dot products QKᵀ / √d_k determine attention weights, Multi-Head Attention tracks multiple linguistic relationships simultaneously, and an upper-triangular causal mask prevents autoregressive decoders from peeking at future tokens.",
  ],
  "transformer-block": [
    "Because Self-Attention treats inputs as an unordered set, Transformers inject Positional Encoding (sinusoidal or learned/rotary) so word order is preserved.",
    "A complete Transformer block pairs Multi-Head Attention with a position-wise Feed-Forward Network, residual skip connections, and Layer Normalization—forming the scalable building block behind encoder models (BERT), decoder models (GPT), and encoder-decoder translators.",
  ],
  "rag-pipeline": [
    "Large Language Models freeze world knowledge at training time and can hallucinate plausible-sounding falsehoods when asked about private or recent documents.",
    "Retrieval-Augmented Generation (RAG) grounds generation by chunking a knowledge base with overlap (preserving facts across chunk borders), retrieving the top-k most relevant passages at query time, and instructing the model to answer strictly with citations from that retrieved evidence.",
  ],
  "neural-nets-rnn-lstm": [
    "Recurrent Neural Networks (RNNs) process text step by step through a shared hidden state, but multiplying gradients across long sequences causes vanishing or exploding gradients—forgetting earlier context.",
    "Long Short-Term Memory (LSTM) networks solve this with an additive cell-state highway regulated by forget, input, and output gates—allowing gradients and long-range dependencies to flow intact across dozens of tokens.",
  ],
  "machine-translation-bleu": [
    "Neural Machine Translation maps a source sentence into a target language sequence. Greedy decoding picks the single highest-probability token at each step, often missing globally better translations.",
    "Beam Search tracks the top-B partial hypotheses simultaneously for higher sequence-level fluency, evaluated automatically against human references using BLEU (modified n-gram precision with a brevity penalty).",
  ],
  "masked-lm-prompting-alignment": [
    "Pretraining objectives shape model strengths: Masked Language Models (BERT) learn bidirectional representations for classification and extraction, while causal models excel at generation and Chain-of-Thought step-by-step reasoning.",
    "To align pretrained models with human helpfulness and safety, RLHF and Direct Preference Optimization (DPO) optimize human preference rankings while a KL-divergence penalty (β) prevents the policy from drifting into reward hacking.",
  ],
  "nlp-ethics-bias-safety": [
    "NLP models learn directly from human text—which means they inherit and can amplify societal stereotypes, memorize Personal Identifiable Information (PII), and fall prey to prompt injection.",
    "Responsible NLP engineering builds safety directly into the pipeline: redacting PII before logging or training, auditing embedding and subgroup bias quantitatively, and enforcing input/output guardrails before deployment.",
  ],
};
