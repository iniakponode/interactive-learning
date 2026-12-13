import type { Diagram } from "../components/common/ConceptDiagram";

// The figures follow the concept card order for each week.
export const CONCEPT_DIAGRAMS: Record<number, [Diagram, Diagram]> = {
  1: [
    {
      title: "How deep learning sits inside machine learning and AI",
      caption: "The scopes are nested. An AI system can also combine rules and learned components.",
      headers: ["Scope","Example","Relationship"],
      rows: [
        ["Artificial intelligence","Rule-based planning system","Broad field"],
        ["Machine learning","Decision tree trained on records","Part of AI"],
        ["Deep learning","Multilayer image classifier","Part of machine learning"],
      ],
    },
    {
      title: "Follow one feature row from training to prediction",
      caption: "During training the model sees features and the label. A new row supplies features at inference time.",
      steps: ["Training row: study hours 4, attendance 85%","Known label: passed","Fit the model on many labelled rows","Predict for a new student using features only"],
    },
  ],
  2: [
    {
      title: "Represent samples as rows of a feature matrix",
      caption: "For these two sample vectors, the Euclidean distance is √((3−0)² + (4−0)²) = 5.",
      headers: ["Sample","Feature 1","Feature 2"],
      rows: [
        ["A","0","0"],
        ["B","3","4"],
      ],
    },
    {
      title: "Work through two mathematical tools",
      caption: "Bayes updates an event probability after evidence. A gradient step changes a model parameter to reduce loss.",
      headers: ["Tool","Worked step"],
      rows: [
        ["Bayes’ rule","If P(A)=0.2, P(B given A)=0.5 and P(B)=0.25, then P(A given B)=0.4."],
        ["Gradient descent","With weight 4, gradient 6 and rate 0.1, the next weight is 3.4."],
      ],
    },
  ],
  3: [
    {
      title: "Keep evaluation data outside the fitting boundary",
      caption: "With temporal data, train on earlier observations and validate on later observations when that matches deployment.",
      steps: ["Split training and evaluation observations","Fit preprocessing on training rows","Apply trained preprocessing to evaluation rows","Score held-out predictions"],
    },
    {
      title: "Transform inputs using training statistics",
      caption: "The mean of the training values is 20. Here we show centring only. Standardization also divides by the training standard deviation.",
      headers: ["Row source","Original value","Centred using training mean"],
      rows: [
        ["Training A","10","−10"],
        ["Training B","30","10"],
        ["Validation A","40","20"],
      ],
    },
  ],
  4: [
    {
      title: "How a polynomial feature changes the fit",
      caption: "A quadratic regression is still linear in its coefficients. Adding a squared feature lets the prediction curve as x changes.",
      headers: ["x","x²","Prediction for y = 1 + 2x²"],
      rows: [
        ["0","0","1"],
        ["1","1","3"],
        ["2","4","9"],
      ],
    },
    {
      title: "Compare two coefficient penalties",
      caption: "With coefficients 3 and −2 and penalty weight 1, the penalty amounts differ. Training balances the penalty against the data loss.",
      headers: ["Regularizer","Penalty calculation","Amount"],
      rows: [
        ["Lasso (L1)","|3| + |−2|","5"],
        ["Ridge (L2)","3² + (−2)²","13"],
      ],
    },
  ],
  5: [
    {
      title: "See how cross-entropy treats confidence",
      caption: "For a true label of 1 the loss is −log(p). A confident but wrong prediction receives a larger penalty.",
      headers: ["Logit","Predicted p(1)","Loss (approx.)"],
      rows: [
        ["2.20","0.90","0.11"],
        ["0","0.50","0.69"],
        ["−2.20","0.10","2.30"],
      ],
    },
    {
      title: "How two classifiers decide",
      caption: "One uses nearby training rows. The other combines class and feature probabilities under its conditional independence assumption.",
      headers: ["Model","Evidence for a new row","Example"],
      rows: [
        ["k-NN","Labels of nearby observations","Two of three neighbours vote A"],
        ["Naive Bayes","Prior and class-conditional feature probabilities","Compare class scores, then choose the higher"],
      ],
    },
  ],
  6: [
    {
      title: "Check how a tree split changes node purity",
      caption: "With two observations per class the parent Gini impurity is 0.5. If the split separates the classes perfectly, both children have impurity 0.",
      steps: ["Parent: two A and two B","Split at x ≤ 5"],
      outcomes: [
        { condition: "x ≤ 5", result: "Two A, zero B" },
        { condition: "x > 5", result: "Zero A, two B" },
      ],
    },
    {
      title: "Locate a boundary between two classes",
      caption: "In this one-feature example, the closest points from opposite classes determine a wide margin around the boundary.",
      headers: ["Location on x-axis","Role"],
      rows: [
        ["x = 2","Closest training point from class A"],
        ["x = 3","Example decision boundary"],
        ["x = 4","Closest training point from class B"],
      ],
    },
  ],
  7: [
    {
      title: "Combine independently trained trees",
      caption: "Each tree sees a bootstrap sample. Random forests also sample candidate features at splits, which can reduce similarity among trees.",
      steps: ["Draw bootstrap samples","Train one tree per sample","Collect predictions for the same input","Vote or average the predictions"],
    },
    {
      title: "Fit a correction to the current model",
      caption: "For squared-error boosting, residuals act as targets for the next small model. Here a learning rate of 0.5 adds half the predicted correction.",
      steps: ["Current prediction: 6","Observed value: 10","Next learner predicts residual 4","Add 0.5 × 4 to get prediction 8"],
    },
  ],
  8: [
    {
      title: "Match a clustering method to the data shape",
      caption: "Scaling and the distance measure can change the result. Check the cluster quality on the actual task.",
      headers: ["Data pattern","Method to try","Reason"],
      rows: [
        ["Compact groups around centres","k-means","Uses distances to cluster centroids"],
        ["Irregular dense groups with noise","DBSCAN","Uses neighbourhood density"],
        ["Nested groups at several levels","Hierarchical clustering","Shows a sequence of joins"],
      ],
    },
    {
      title: "Project a dataset to fewer directions",
      caption: "PCA retains directions of large variation, not class labels. A silhouette score can separately assess separation for assigned clusters.",
      steps: ["Centre the feature columns","Find the direction of largest variance","Project each row onto that direction","Use one coordinate per row"],
    },
  ],
  9: [
    {
      title: "What a hidden layer adds",
      caption: "A stack of linear transforms alone is equivalent to a single linear transform. Nonlinear activations let the network represent more complex patterns.",
      steps: ["Input features","Weighted sums in hidden layer","Apply nonlinear activation","Produce output scores"],
    },
    {
      title: "One neural network training step",
      caption: "The forward pass makes a prediction. Backpropagation computes gradients. The optimizer then changes the weights.",
      steps: ["Predict on a training batch","Calculate loss from its labels","Backpropagate gradients","Update weights and repeat"],
    },
  ],
  10: [
    {
      title: "Trace one reinforcement learning transition",
      caption: "A policy selects an action given the state. The environment returns a reward and a new state.",
      steps: ["Agent observes state s","Agent selects action a","Environment returns reward r","Agent observes next state s′"],
    },
    {
      title: "Work one tabular Q-learning update",
      caption: "For rate 0.5, discount 0.9 and reward 2, the updated estimate is 1 + 0.5 × (4.7−1) = 2.85.",
      headers: ["Update quantity","Value"],
      rows: [
        ["Current Q(s,a)","1"],
        ["Best next-state Q","3"],
        ["Target, r + γ max Q","4.7"],
        ["New Q(s,a)","2.85"],
      ],
    },
  ],
  11: [
    {
      title: "Distinguish measured loss from deployment risk",
      caption: "Validation data approximates future observations only if its collection and split suit the deployment setting.",
      headers: ["Quantity","What data it uses"],
      rows: [
        ["Empirical training risk","Average loss on the training rows"],
        ["Validation loss","Average loss on held-out observations"],
        ["Expected risk","Average loss over the target population"],
      ],
    },
    {
      title: "Read training and validation curves together",
      caption: "Check the pattern as the amount of training data increases. These are diagnostic clues, not proofs.",
      headers: ["Pattern","What to investigate"],
      rows: [
        ["Training and validation errors both high","Possible underfitting or limited features"],
        ["Training low but validation high","Possible overfitting or shift"],
        ["Errors approach each other as data grows","Training sample size may matter"],
      ],
    },
  ],
  12: [
    {
      title: "Choose a split that matches the prediction problem",
      caption: "Put related observations on the same side of a split when they would otherwise leak information.",
      headers: ["Prediction situation","Split"],
      rows: [
        ["Independent rows with an uncommon label","Stratified folds"],
        ["Several records per student","Group by student"],
        ["Predict future observations","Train before the validation period"],
      ],
    },
    {
      title: "Watch what a threshold changes",
      caption: "For probabilities 0.90 and 0.60 on two cases, a threshold determines which cases are flagged. Choose it on validation data. ROC and precision–recall curves summarise behaviour across thresholds.",
      headers: ["Threshold","Cases flagged"],
      rows: [
        ["0.50","Both cases"],
        ["0.80","Only the 0.90 case"],
        ["0.95","Neither case"],
      ],
    },
  ],
  13: [
    {
      title: "Compare subgroup outcomes with denominators",
      caption: "The overall rate can hide subgroup gaps. Choose the metric for the application, record sample sizes and consider uncertainty.",
      headers: ["Group","Actual positives","Correctly detected","Recall"],
      rows: [
        ["A","40","32","80%"],
        ["B","20","10","50%"],
      ],
    },
    {
      title: "Link a monitored change to an investigation",
      caption: "A feature importance score alone cannot establish causality. Keep the pipeline version, data window and explanation method with each comparison.",
      steps: ["Record a reference window","Compare current input and output patterns","Review performance when labels arrive","Investigate using diagnostics and versioned evidence"],
    },
  ],
  14: [
    {
      title: "Shortlist candidates before comparing scores",
      caption: "Apply the same split, metric and resource constraints to each candidate before choosing.",
      headers: ["Need","Baseline to consider"],
      rows: [
        ["Readable binary decision rule","Logistic regression"],
        ["Nonlinear tabular model","Shallow tree or tree ensemble"],
        ["Group unlabelled observations","Clustering baseline"],
      ],
    },
    {
      title: "Defend an algorithm choice with traceable evidence",
      caption: "State how the evaluation reflects deployment. Include the comparison, uncertainty and a condition that could change the decision.",
      steps: ["Define the task and target metric","Document split and leakage controls","Compare against a credible baseline","Explain limits and trade-offs"],
    },
  ],
};
