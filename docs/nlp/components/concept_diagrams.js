export const DIAGRAMS = {
  "text-normalization": {
    what_it_is: {
      title: "Apply normalization in a fixed order",
      caption: "Choose rules for the task. Keep the original input if you need to audit or display it.",
      steps: ["Raw:  Cats  ARE  running!","Trim and collapse whitespace","Lowercase where case is not needed","Result: cats are running!"],
    },
    real_world_example: {
      title: "Stemming and lemmatization can differ",
      caption: "A lemma depends on the word’s role in context.",
      headers: ["Input","Method","Example output"],
      rows: [
        ["running (verb)","Lemmatize as a verb","run"],
        ["studies (noun)","Lemmatize as a noun","study"],
        ["studies","Porter-style stemming","studi"],
      ],
    },
  },
  "tokenization": {
    what_it_is: {
      title: "Compare three token boundaries",
      caption: "Subword pieces depend on the vocabulary learned by the particular tokenizer.",
      headers: ["Approach","Example input","Possible tokens"],
      rows: [
        ["Whitespace","river, bank","river, • bank"],
        ["Word and punctuation regex","river, bank","river • , • bank"],
        ["Subword vocabulary","riverside","river • side"],
      ],
    },
    real_world_example: {
      title: "A BPE merge replaces a frequent pair",
      caption: "This miniature example assumes the pair 'r i' was selected. Apply the learned merge order at inference.",
      steps: ["Start with r · i · v · e · r","Find adjacent r and i","Combine them into ri","Read pieces: ri · v · e · r"],
    },
  },
  "stopwords-ngrams": {
    what_it_is: {
      title: "Slide a bigram window one token at a time",
      caption: "The window advances by one position so neighbouring bigrams overlap.",
      headers: ["Window position","Input tokens","Bigram"],
      rows: [
        ["0","data, science","data science"],
        ["1","science, uses","science uses"],
        ["2","uses, context","uses context"],
      ],
    },
    real_world_example: {
      title: "Stopword removal changes neighbour pairs",
      caption: "Use a stopword list with care. For example, removing a negation can invert sentiment.",
      headers: ["Pipeline","Tokens","Bigrams"],
      rows: [
        ["Original","flood in town","flood in; in town"],
        ["Remove in","flood town","flood town"],
      ],
    },
  },
  "bag-of-words": {
    what_it_is: {
      title: "Build a vocabulary, then count within each document",
      caption: "Use the same vocabulary and feature order for training and later inputs.",
      steps: ["Tokenize the training documents","Choose vocabulary: rain, river","Count terms in each document","Store one document per row"],
    },
    real_world_example: {
      title: "Read a document-term matrix",
      caption: "Columns are features. Documents with widely different word order can have identical count vectors.",
      headers: ["Document","rain","river"],
      rows: [
        ["rain rain river","2","1"],
        ["river","0","1"],
      ],
    },
  },
  "edit-distance": {
    what_it_is: {
      title: "A single substitution has cost one",
      caption: "Replacing a token is one of the operations. The minimum edit distance is the cheapest sequence of edits.",
      headers: ["Step","String","Operation"],
      rows: [
        ["Input","cat","None"],
        ["Result","cut","Substitute a with u"],
      ],
    },
    real_world_example: {
      title: "Count word edits for WER",
      caption: "Reference has four words. Hypothesis has one substitution and one deletion, so WER is 2/4.",
      headers: ["Reference slot","Hypothesis","Edit"],
      rows: [
        ["we","we","Match"],
        ["met","saw","Substitution"],
        ["at","—","Deletion"],
        ["noon","noon","Match"],
      ],
    },
  },
  "regex-fsa-morphology": {
    what_it_is: {
      title: "Read a pattern as constraints",
      caption: "For the pattern ^[A-Z][0-9]{2}$, ensure the input begins with one uppercase ASCII letter and ends after two ASCII digits.",
      headers: ["Input","Matches?","Reason"],
      rows: [
        ["A12","Yes","Letter and exactly two digits"],
        ["A123","No","One digit too many"],
        ["a12","No","Lowercase letter"],
      ],
    },
    real_world_example: {
      title: "Trace an automaton for a short identifier",
      caption: "Each arrow consumes one character. The accept state is valid only when no input remains.",
      steps: ["Start","Read A → letter seen","Read 1 → first digit seen","Read 2 → accept"],
    },
  },
  "noisy-channel-spelling": {
    what_it_is: {
      title: "Score both plausibility and the observed typo",
      caption: "These example numbers are illustrative. The model ranks by prior × likelihood.",
      headers: ["Candidate","Prior","Likelihood of typo","Score"],
      rows: [
        ["the","0.10","0.04","0.0040"],
        ["ten","0.02","0.08","0.0016"],
      ],
    },
    real_world_example: {
      title: "Decode a misspelled token",
      caption: "Frequency alone does not select a correction. Consider which candidate could plausibly produce the observed form.",
      steps: ["Observe teh","Propose words such as the and ten","Combine prior and edit likelihood","Rank the candidates"],
    },
  },
  "tfidf-similarity": {
    what_it_is: {
      title: "Why rare terms can carry more weight",
      caption: "In a corpus of 100 documents, a word used everywhere gives little evidence for distinguishing documents.",
      headers: ["Term","Documents containing term","Relative IDF"],
      rows: [
        ["the","100","Lower"],
        ["mangrove","5","Higher"],
      ],
    },
    real_world_example: {
      title: "From query words to a ranked list",
      caption: "Vector position must refer to the same term in every document. The ranking method can also account for document length.",
      steps: ["Tokenize query: mangrove habitat","Use the index and term weights","Calculate query–document similarity","Return documents in score order"],
    },
  },
  "text-classification": {
    what_it_is: {
      title: "From a message to a class score",
      caption: "Check the class scores on unseen messages. Rules and learned models can both fail on unfamiliar language.",
      steps: ["Read a message","Extract words or features","Score the possible classes","Choose the class or flag uncertainty"],
    },
    real_world_example: {
      title: "Negation reverses local evidence",
      caption: "A word-only lexicon may miss how a neighbouring word changes the interpretation.",
      headers: ["Text","Word cue","Context-aware reading"],
      rows: [
        ["helpful","Positive word","Positive"],
        ["not helpful","Positive word with negation","Negative or less positive"],
      ],
    },
  },
  "pos-ner-tagging": {
    what_it_is: {
      title: "Compare a word’s grammatical role and entity status",
      caption: "Part-of-speech tags mark a grammatical category. A named entity can include several words.",
      headers: ["Text span","POS tags","Named entity"],
      rows: [
        ["Ada","Proper noun","PERSON"],
        ["visited","Verb","None"],
        ["Port Harcourt","Two proper nouns","LOCATION"],
      ],
    },
    real_world_example: {
      title: "Track entity spans by character position",
      caption: "For Ada left, the PERSON span starts at 0 and ends before index 3.",
      headers: ["Segment","Start (inclusive)","End (exclusive)"],
      rows: [
        ["Ada","0","3"],
        ["left","4","8"],
      ],
    },
  },
  "word-embeddings": {
    what_it_is: {
      title: "Learn from neighbouring words",
      caption: "Words that often appear in similar contexts can acquire similar vector representations.",
      steps: ["Collect text windows","Count contexts or train a prediction task","Represent each word as a vector","Compare vectors by cosine similarity"],
    },
    real_world_example: {
      title: "Choose neighbours from one example vector",
      caption: "Compare cosine similarities to river. These example scores are illustrative.",
      headers: ["Candidate","Cosine similarity","Rank"],
      rows: [
        ["stream","0.82","1"],
        ["creek","0.76","2"],
        ["keyboard","0.05","3"],
      ],
    },
  },
  "logistic-regression-eval": {
    what_it_is: {
      title: "Turn a score into a classification",
      caption: "The threshold can be changed to trade false positives against false negatives.",
      steps: ["Combine word features into a logit","Apply the sigmoid","Compare the probability with the threshold","Assign a label"],
    },
    real_world_example: {
      title: "Read the confusion matrix for a spam filter",
      caption: "Precision is 8 / (8 + 2) = 0.80. Recall is 8 / (8 + 2) = 0.80 in this example.",
      headers: ["Actual label","Predicted spam","Predicted not spam"],
      rows: [
        ["Spam","8","2"],
        ["Not spam","2","18"],
      ],
    },
  },
  "hmm-viterbi-bio": {
    what_it_is: {
      title: "Find the most likely sequence of tags",
      caption: "Viterbi keeps the best path that ends at each tag. Follow saved backpointers to recover the final sequence.",
      steps: ["Score the first word under each tag","Score transitions and emissions for the next word","Keep best predecessor for each tag","Backtrack from the highest final score"],
    },
    real_world_example: {
      title: "Read an entity span encoded with BIO tags",
      caption: "B starts a span, I continues it and O is outside any span.",
      headers: ["Token","Tag","Meaning"],
      rows: [
        ["Port","B-LOC","Start of location"],
        ["Harcourt","I-LOC","Continue location"],
        ["today","O","Outside an entity"],
      ],
    },
  },
  "cfg-syntactic-parsing": {
    what_it_is: {
      title: "Build a constituency parse from shorter spans",
      caption: "CKY combines adjacent spans using compatible grammar rules. A cell can contain several possible categories.",
      steps: ["Tag individual words with lexical rules","Combine adjacent words into phrases","Combine phrases into longer spans","Check whether the full span contains S"],
    },
    real_world_example: {
      title: "See how one sentence can have two parses",
      caption: "In I saw the bird with binoculars, the final phrase can modify the action or the bird.",
      headers: ["Attachment","Reading"],
      rows: [
        ["With binoculars attaches to saw","I used binoculars."],
        ["With binoculars attaches to bird","The bird is described as having binoculars."],
      ],
    },
  },
  "predicate-logic-resolution": {
    what_it_is: {
      title: "Move from a statement to clauses",
      caption: "Resolution checks whether adding the negated goal leads to a contradiction. In first-order logic it can require unification.",
      steps: ["Write facts and the rule as logical statements","Translate into clauses","Add the negated goal","Resolve compatible literals"],
    },
    real_world_example: {
      title: "Follow a small inference",
      caption: "Every student has an ID. If Ada is a student, the rule yields an ID-existence claim for Ada.",
      headers: ["Step","Statement"],
      rows: [
        ["Fact","student(Ada)"],
        ["Rule","For every x, student(x) implies hasID(x)"],
        ["Conclusion","hasID(Ada)"],
      ],
    },
  },
  "lexical-semantics-ie": {
    what_it_is: {
      title: "Use nearby words to choose a sense",
      caption: "The word form can be identical even though the meaning differs.",
      headers: ["Context","Likely sense of bank"],
      rows: [
        ["Sat on the bank by the river","Land beside water"],
        ["Opened an account at the bank","Financial institution"],
      ],
    },
    real_world_example: {
      title: "Keep the relation and arguments visible",
      caption: "A triple stores a compact fact. Linking the pronoun requires its previous context.",
      headers: ["Text","Intermediate result"],
      rows: [
        ["Ada visited the museum.","(Ada, visited, museum)"],
        ["She bought a ticket.","She refers to Ada; (Ada, bought, ticket)"],
      ],
    },
  },
  "chatbots-intent-slots": {
    what_it_is: {
      title: "Fill missing information in a dialogue",
      caption: "The intent says what the user wants to do. Slots hold the details needed to perform it.",
      steps: ["User asks to book a room","Extract booking intent","Check required date and room type","Ask for any missing slot"],
    },
    real_world_example: {
      title: "Track what the dialogue has learned",
      caption: "Keep the state across turns so the user does not have to repeat known details.",
      headers: ["Turn","Date","Room type"],
      rows: [
        ["Book a study room","Missing","Study"],
        ["For Tuesday","Tuesday","Study"],
      ],
    },
  },
  "language-modeling": {
    what_it_is: {
      title: "Generate one token and update the context",
      caption: "The next distribution depends on the newly generated token as well as earlier tokens.",
      steps: ["Read the prompt tokens","Score possible next tokens","Select one under the decoding rule","Extend the context and repeat"],
    },
    real_world_example: {
      title: "How nucleus sampling selects candidates",
      caption: "For top-p = 0.80, sorted probabilities 0.55 and 0.25 reach the cutoff. Sampling is restricted to that smallest prefix.",
      headers: ["Ranked token","Probability","Cumulative"],
      rows: [
        ["river","0.55","0.55"],
        ["road","0.25","0.80"],
        ["bridge","0.20","1.00"],
      ],
    },
  },
  "self-attention": {
    what_it_is: {
      title: "Use a query to build a context-aware output",
      caption: "The mask excludes unavailable positions in causal attention. The values are averaged using the resulting weights.",
      steps: ["Compare query with allowed keys","Scale scores and apply any mask","Apply softmax to get weights","Combine value vectors with those weights"],
    },
    real_world_example: {
      title: "Interpret one attention row",
      caption: "In causal attention at position 2, future positions are masked. Numerical weights are illustrative.",
      headers: ["Key position","Weight","Can be used?"],
      rows: [
        ["1","0.25","Yes"],
        ["2","0.75","Yes"],
        ["3","0","No, future position"],
      ],
    },
  },
  "transformer-block": {
    what_it_is: {
      title: "Follow a pre-normalized Transformer block",
      caption: "A residual route adds the sublayer output to its input. The feed-forward stage acts at each position separately.",
      steps: ["Normalize input and run attention","Add attention output to original input","Normalize again and run feed-forward stage","Add the feed-forward output by a residual connection"],
    },
    real_world_example: {
      title: "What context does an architecture use?",
      caption: "Architectures differ by which tokens each attention operation can access.",
      headers: ["Design","Context","Example task"],
      rows: [
        ["Encoder","Can attend bidirectionally","Classify text"],
        ["Causal decoder","Can attend to previous and current tokens","Generate a continuation"],
        ["Encoder–decoder","Decoder conditions on source representations","Translate a sentence"],
      ],
    },
  },
  "rag-pipeline": {
    what_it_is: {
      title: "Retrieve evidence before composing an answer",
      caption: "Keep source information with the retrieved text. Flag questions when the evidence is missing.",
      steps: ["Split and index documents","Retrieve relevant passages for a question","Provide passages and question to the generator","Check that answer claims are supported"],
    },
    real_world_example: {
      title: "Use a source check in a policy assistant",
      caption: "A retrieved passage is evidence to inspect. Score alone does not establish that a claim is supported.",
      headers: ["Retrieved content","Action"],
      rows: [
        ["Rule directly answers the question","Answer with the relevant reference"],
        ["Document mentions the topic but lacks the rule","Say what is missing or search again"],
      ],
    },
  },
  "neural-nets-rnn-lstm": {
    what_it_is: {
      title: "Pass state from one token to the next",
      caption: "A recurrent model uses the prior state and the current input. LSTM gates regulate which information is retained, updated and exposed.",
      steps: ["Read first token and initial state","Compute the first hidden state","Combine that state with next token","Produce the next state and output"],
    },
    real_world_example: {
      title: "Trace three gates in an LSTM cell",
      caption: "Gate values are learned. A gate near zero limits the information flowing through its associated path.",
      headers: ["Gate","What it controls"],
      rows: [
        ["Forget","How much of the existing cell state to keep"],
        ["Input","How much new candidate information to add"],
        ["Output","How much cell information to expose in the hidden state"],
      ],
    },
  },
  "machine-translation-bleu": {
    what_it_is: {
      title: "Keep several possible translations during decoding",
      caption: "Beam search retains a fixed number of candidate continuations at each step and expands them. Greedy search retains only one.",
      steps: ["Encode the source sentence","Score first target tokens","Keep the best partial candidates","Expand until an end condition"],
    },
    real_world_example: {
      title: "A short candidate can have high precision",
      caption: "BLEU clips matches to reference counts and penalizes candidates that are shorter than the reference.",
      headers: ["Candidate for the reference the red bicycle","Matching unigrams","Relative length"],
      rows: [
        ["the red bicycle","3 of 3","Same"],
        ["red bicycle","2 of 2","Shorter, with brevity penalty"],
      ],
    },
  },
  "masked-lm-prompting-alignment": {
    what_it_is: {
      title: "Predict the same word with different context",
      caption: "A masked language model can use words on both sides. A causal language model predicts from its prefix.",
      headers: ["Mode","Given text","Where context comes from"],
      rows: [
        ["Masked","The [MASK] barked loudly.","Before and after the gap"],
        ["Causal","The","Only tokens already seen"],
      ],
    },
    real_world_example: {
      title: "From ranked answers to preference data",
      caption: "A preference pair comprises alternatives for the same prompt and a judgement from a specified policy. Evaluate side effects on held-out tasks.",
      steps: ["Start from a prompt","Collect two candidate replies","Record the preferred reply under a rubric","Use preference pairs during training and evaluate"],
    },
  },
  "nlp-ethics-bias-safety": {
    what_it_is: {
      title: "Match a risk to an evaluation or safeguard",
      caption: "Use multiple checks. A pattern-based filter alone will miss some sensitive text.",
      headers: ["Risk","Illustrative check"],
      rows: [
        ["Unequal performance","Compare error rates across relevant groups"],
        ["Personal information in logs","Review and redact, then test for missed identifiers"],
        ["Untrusted document instructions","Keep document text separate from trusted system instructions"],
      ],
    },
    real_world_example: {
      title: "Check data before sharing a model output",
      caption: "Use an appropriate review and redaction policy. Consider sensitive combinations of fields as well as direct identifiers.",
      steps: ["Identify data that needs protection","Remove or mask direct identifiers","Review what still could identify someone","Share only the necessary fields"],
    },
  },
};

export function createConceptDiagram(topicId, cardKey) {
  const diagram = DIAGRAMS[topicId]?.[cardKey];
  if (!diagram) return null;

  const figure = document.createElement("figure");
  figure.className = "concept-diagram";
  const heading = document.createElement("figcaption");
  heading.textContent = diagram.title;
  const caption = document.createElement("p");
  caption.textContent = diagram.caption;
  figure.append(heading, caption);

  if (diagram.steps) {
    const steps = document.createElement("ol");
    steps.className = "concept-diagram-flow";
    diagram.steps.forEach((step, index) => {
      const item = document.createElement("li");
      if (index > 0) {
        const arrow = document.createElement("span");
        arrow.className = "concept-diagram-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↓";
        item.append(arrow);
      }
      const label = document.createElement("span");
      label.className = "concept-diagram-step";
      label.textContent = step;
      item.append(label);
      steps.append(item);
    });
    figure.append(steps);
  } else {
    const wrapper = document.createElement("div");
    wrapper.className = "concept-diagram-scroll";
    const table = document.createElement("table");
    table.setAttribute("aria-label", diagram.title);
    const header = table.createTHead().insertRow();
    diagram.headers.forEach((text) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = text;
      header.append(cell);
    });
    const body = table.createTBody();
    diagram.rows.forEach(([name, ...values]) => {
      const row = body.insertRow();
      const label = document.createElement("th");
      label.scope = "row";
      label.textContent = name;
      row.append(label);
      values.forEach((value) => {
        row.insertCell().textContent = value;
      });
    });
    wrapper.append(table);
    figure.append(wrapper);
  }

  return figure;
}
