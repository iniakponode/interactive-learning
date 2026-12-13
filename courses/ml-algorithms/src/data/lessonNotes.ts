// Spoken-style MSc Lecturer Lesson Notes for Introduction to Machine Learning Algorithms (Weeks 1–14, 28 cards)

export const ML_LESSON_NOTES: Record<number, string[][]> = {
  1: [
    [
      'Keep the hierarchy of modern AI crisp: Artificial Intelligence is the broad umbrella of systems that act intelligently; Machine Learning is the subset that learns predictive rules from data rather than hand-coded if-statements; and Deep Learning is the subset of ML using multi-layer neural networks to learn hierarchical representations directly from raw inputs.',
      'Before choosing any algorithm, identify the learning paradigm: Supervised Learning maps labelled pairs (X, y) for regression or classification; Unsupervised Learning discovers structure like clusters or low-dimensional projections in unlabelled X; Semi-Supervised Learning leverages abundant unlabelled data alongside scarce labels; and Reinforcement Learning optimizes sequential decisions through delayed rewards.',
    ],
    [
      'In tabular machine learning, each row is an instance, input columns form a feature vector x ∈ ℝ^d, and the target column is the label y. Training fits parameters θ on the training split; inference freezes θ to predict ŷ on unseen inputs.',
      'One discipline separates strong ML engineers from amateurs: always build a trivial baseline first—such as predicting the training mean or majority class. If a complex neural network barely beats a 3-line baseline, you immediately know your signal or features need work.',
    ],
  ],
  2: [
    [
      'Every dataset is geometry in disguise: each sample is a point in d-dimensional space, and the dataset is an n × d matrix X. Norms measure vector magnitude—L2 (Euclidean) penalizes large errors quadratically while L1 (Manhattan) promotes sparsity—and inner products measure alignment via cosine similarity.',
      'Distance metrics are sensitive to feature scale: a salary feature in millions will completely drown out an age feature in tens unless you scale your features first.',
    ],
    [
      'Machine learning sits at the intersection of probability and optimization. Probability quantifies uncertainty—Bayes’ Theorem updates class posteriors given observed features—while optimization turns learning into minimizing a loss function J(θ).',
      'Gradient descent iteratively steps opposite the gradient: θ ← θ − α ∇J(θ). If learning rate α is too small, convergence crawls; if α is too large, updates overshoot the valley and diverge.',
    ],
  ],
  3: [
    [
      'Data leakage is the single most dangerous silent bug in machine learning. It happens whenever information from the held-out test set sneaks into training—such as fitting a standard scaler, imputer, or feature selector on the entire dataset BEFORE splitting into train and test.',
      'Leakage produces deceptively dazzling offline accuracy that collapses the moment the model sees genuinely unseen production data. The fix is strict pipeline discipline: split first, then fit every preprocessing transformer exclusively on the training fold.',
    ],
    [
      'Models require numeric tensors, so categorical variables need careful encoding: one-hot encoding for nominal categories without ordering, ordinal encoding only when a true order exists. For numerical features, standardization (zero mean, unit variance) suits linear models, SVMs, k-NN, and neural nets, while tree ensembles are invariant to monotonic rescaling.',
    ],
  ],
  4: [
    [
      'Linear regression fits a hyperplane ŷ = wᵀx + b minimizing Mean Squared Error. Adding polynomial basis features lets a linear model capture non-linear curves—because it remains linear in the parameters w—but high-degree polynomials rapidly memorize training noise and explode on unseen points.',
      'Always inspect residual plots alongside held-out RMSE and R²: systematic curvature or fanning residuals reveal model misspecification or heteroscedasticity that a single summary number hides.',
    ],
    [
      'Regularization tames overfitting by adding a penalty on parameter magnitude to the loss. Ridge (L2) adds λ‖w‖₂², smoothly shrinking correlated weights toward zero without eliminating them. Lasso (L1) adds λ‖w‖₁, whose diamond-shaped constraint geometry drives irrelevant feature weights to exact zero—performing automatic feature selection.',
    ],
  ],
  5: [
    [
      'For binary classification, linear regression outputs unbounded numbers rather than valid probabilities. Logistic regression passes the linear score z = wᵀx + b through the sigmoid σ(z) = 1 / (1 + e^(−z)) into (0, 1) and optimizes binary cross-entropy (log-loss), which is strictly convex and penalizes confident wrong predictions heavily.',
    ],
    [
      'Compare discriminative logistic regression against two classic alternatives: k-Nearest Neighbours (k-NN) is non-parametric and instance-based—it memorizes training data and predicts by local majority vote, making feature scaling essential and high-dimensional distance noisy. Naive Bayes is generative and fast, assuming conditional independence of features given the class—an assumption rarely true literally, yet remarkably effective for high-dimensional text classification.',
    ],
  ],
  6: [
    [
      'Decision trees partition feature space recursively using axis-aligned splits chosen to maximize purity—minimizing Gini impurity or Entropy (maximizing Information Gain). Unconstrained trees grow until every leaf is pure, memorizing noise; controlling max_depth, min_samples_leaf, or cost-complexity pruning restores generalization.',
    ],
    [
      'Support Vector Machines (SVMs) take a geometric view: among all separating hyperplanes, choose the one that maximizes the margin to the closest points (the support vectors). The soft-margin parameter C trades margin width against training violations, and the kernel trick (RBF, polynomial) computes inner products in high-dimensional spaces implicitly without ever materializing those coordinates.',
    ],
  ],
  7: [
    [
      'Ensembles combine multiple diverse learners to outperform any single model. Bagging (Bootstrap Aggregating) trains deep, low-bias/high-variance trees in parallel on bootstrap resamples and averages their predictions—cancelling out individual variance errors.',
      'Random Forests go one step further by sampling a random subset of features at every split, decorrelating the trees so their ensemble variance drops even further.',
    ],
    [
      'Boosting attacks the opposite side of the bias-variance trade-off. Instead of training deep trees in parallel, Gradient Boosting and XGBoost train shallow, weak trees sequentially—each new tree fits the negative gradient (residuals) left behind by the ensemble so far, scaled by a shrinkage learning rate to systematically reduce bias without overfitting.',
    ],
  ],
  8: [
    [
      'Without labels, unsupervised learning uncovers intrinsic structure. K-Means partitions data into k spherical clusters minimizing within-cluster inertia—fast and scalable, but sensitive to initialization and unable to capture curved shapes. Hierarchical clustering builds a full dendrogram without fixing k upfront, while DBSCAN discovers arbitrary-shaped clusters and flags outliers automatically via density reachability.',
    ],
    [
      'Principal Component Analysis (PCA) projects high-dimensional correlated features onto orthogonal directions of maximum variance—compressing noise and enabling 2D visualization. Since clustering lacks ground-truth labels, internal metrics like the Silhouette Score compare intra-cluster cohesion against inter-cluster separation to guide model selection.',
    ],
  ],
  9: [
    [
      'A single perceptron can only draw a linear decision boundary—failing even on simple 2-input XOR. Stacking hidden layers with non-linear activation functions (ReLU, sigmoid, tanh) turns a Multilayer Perceptron (MLP) into a universal function approximator capable of carving arbitrary non-linear boundaries.',
      'Without non-linear activations, stacking ten linear layers collapses algebraically into a single linear matrix multiplication!',
    ],
    [
      'Training an MLP alternates two passes: forward propagation computes layer activations and loss, and backpropagation applies the chain rule of calculus backward from the output loss to compute exact gradients with respect to every weight. Combining backpropagation with Adam/SGD, weight decay, dropout, and early stopping lets deep networks generalize cleanly.',
    ],
  ],
  10: [
    [
      'Reinforcement Learning formalizes sequential decision-making as a Markov Decision Process (MDP): states S, actions A, transition dynamics P, rewards R, and discount factor γ ∈ [0, 1) valuing immediate rewards over distant ones. The Bellman equations express a state’s optimal value recursively as immediate reward plus discounted optimal future value.',
    ],
    [
      'When transition probabilities are unknown, model-free Tabular Q-Learning learns action-values Q(s, a) directly from interaction using Temporal-Difference updates: Q(s, a) ← Q(s, a) + α [r + γ max_a′ Q(s′, a′) − Q(s, a)]. Balancing exploration and exploitation via ε-greedy policies ensures the agent discovers high-reward paths instead of getting trapped in a suboptimal local routine.',
    ],
  ],
  11: [
    [
      'Low training error proves nothing about generalization—a lookup table achieves zero training error while failing completely on new inputs. Statistical learning theory formalizes this gap between Empirical Risk (training loss) and Expected Risk (true population loss), bounded by hypothesis-space capacity such as VC dimension.',
    ],
    [
      'Decomposing expected test error into Bias² + Variance + Irreducible Noise turns debugging into a science. Plotting learning curves (train vs. validation error across model complexity or dataset size) tells you immediately whether you are underfitting (high bias: add capacity or features) or overfitting (high variance: add data, regularize, or simplify).',
    ],
  ],
  12: [
    [
      'A single lucky train/test split can mislead model selection. Use stratified k-fold cross-validation for imbalanced classification, grouped CV when multiple rows share a patient or user, and strictly chronological time-series splits for forecasting—never leaking future observations into the past—while locking the final test set away until every hyperparameter is chosen.',
    ],
    [
      'Accuracy is deeply misleading on imbalanced tasks: predicting "healthy" for everyone on a 1% disease prevalence dataset gives 99% accuracy and 0% recall! Report Precision, Recall, F1, ROC-AUC, and PR-AUC, and tune the classification threshold to match real-world false-positive versus false-negative costs.',
    ],
  ],
  13: [
    [
      'High aggregate accuracy can mask severe disparities across demographic subgroups. Responsible ML requires auditing subgroup performance—checking Demographic Parity, Equal Opportunity (True Positive Rate parity), and calibration across groups—alongside strict data governance and privacy protection.',
    ],
    [
      'Stakeholders in medicine, finance, and public policy rarely trust opaque black boxes. Model-agnostic interpretability tools like Permutation Importance and SHAP quantify how features drive predictions, while monitoring data drift and pinning random seeds and preprocessing configs ensures scientific reproducibility.',
    ],
  ],
  14: [
    [
      'No single ML algorithm wins every problem (the No Free Lunch Theorem). On structured tabular data, regularized linear/logistic baselines and gradient-boosted trees remain formidable; on unstructured images, audio, and text, deep neural architectures dominate. Always weigh predictive gain against interpretability, inference latency, and maintenance cost.',
    ],
    [
      'A compelling postgraduate ML defense compares at least three distinct algorithm families under identical leakage-free splits, justifies task-appropriate metrics, conducts honest error analysis and subgroup fairness audits, and documents exact seeds and limitations so every table in your report is reproducible.',
    ],
  ],
};

export function getLessonNoteParagraphs(week: number, cardIndex: number): string[] {
  const weekNotes = ML_LESSON_NOTES[week];
  if (!weekNotes) return [];
  return weekNotes[cardIndex] ?? [];
}
