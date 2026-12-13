import { SyllabusWeek } from '../types/course';

export const COURSE_INFO = {
  code: 'ML Algorithms',
  title: 'Introduction to Machine Learning Algorithms',
  level: 'MSc Computer Science (3 Credit Units)',
  institution: 'Open Computer Science Curriculum',
  creator: 'Dr. Iniakpokeikiye Peter Thompson',
  creatorAffiliations: 'Computer Science Educator & Researcher',
  creatorUrl: 'https://iniakpothompson.com',
  language: 'Python 3 (Live Pyodide WASM)',
  weights: {
    labs: 12,
    midCourse: 6,
    project: 12,
    finalExam: 70,
  },
  references: [
    'Mitchell, T. M. (1997). Machine Learning. McGraw-Hill.',
    'Bishop, C. M. (2006). Pattern Recognition and Machine Learning. Springer.',
    'Shalev-Shwartz, S., & Ben-David, S. (2014). Understanding Machine Learning: From Theory to Algorithms. Cambridge University Press.',
    'Hastie, T., Tibshirani, R., & Friedman, J. (2009). The Elements of Statistical Learning (2nd ed.). Springer.',
    'Géron, A. (2022). Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow (3rd ed.). O’Reilly.',
  ],
};

export const PROJECT_RUBRIC_CRITERIA = [
  {
    id: 'problem-baseline',
    label: 'Problem Formulation, Dataset Justification & Baseline Model',
    weight: 20,
    description:
      'Formulate a clear real-world ML task, justify dataset choice, establish a clean baseline model, and prevent data leakage.',
  },
  {
    id: 'three-algorithms',
    label: 'Comparative Evaluation of ≥3 Appropriate Algorithms',
    weight: 30,
    description:
      'Implement and compare at least three distinct algorithm families (e.g., linear/logistic, tree/ensemble, kernel/neural) under identical splits.',
  },
  {
    id: 'validation-metrics',
    label: 'Leakage-Aware Partitioning, CV & Task-Appropriate Metrics',
    weight: 20,
    description:
      'Use stratified or time-aware cross-validation for hyperparameter tuning, report appropriate metrics (RMSE/R² or F1/ROC-AUC/PR-AUC), and evaluate once on untouched test data.',
  },
  {
    id: 'error-responsible',
    label: 'Error Analysis, Interpretability & Responsible ML Audit',
    weight: 20,
    description:
      'Inspect failure modes, report feature importance/explanations, audit subgroup performance/fairness, and state limitations honestly.',
  },
  {
    id: 'reproducibility-report',
    label: 'Reproducible Code, Technical Report & Postgraduate Defense',
    weight: 10,
    description:
      'Fix random seeds, document environment/preprocessing settings, and present clear comparative tables and conclusions.',
  },
];

export const SYLLABUS_WEEKS: SyllabusWeek[] = [
  {
    week: 1,
    title: 'Introduction to Machine Learning and Learning Paradigms',
    shortTitle: 'ML Paradigms & Workflow',
    phase: 'Foundations, Math & Data',
    coreConcepts:
      'AI vs. ML vs. Deep Learning; supervised, unsupervised, semi-supervised & reinforcement learning; features, labels, training & inference.',
    learningOutcome:
      'Distinguish learning paradigms and formulate a real-world problem as a learning task.',
    labTitle: 'Tabular Dataset Inspection & Baseline Model in Python',
    implemented: true,
  },
  {
    week: 2,
    title: 'Mathematical, Statistical and Optimization Foundations',
    shortTitle: 'Linear Algebra, Bayes & GD',
    phase: 'Foundations, Math & Data',
    coreConcepts:
      'Vectors, matrices, norms & distances; partial derivatives & gradients; Bayes theorem, expectation & variance; objective functions & gradient descent.',
    learningOutcome:
      'Explain the mathematical operations underpinning learning algorithms and derive a simple gradient update.',
    labTitle: 'Matrix Operations & Quadratic Gradient Descent in Python',
    implemented: true,
  },
  {
    week: 3,
    title: 'Data Preparation and Feature Engineering',
    shortTitle: 'Pipelines & Data Leakage',
    phase: 'Foundations, Math & Data',
    coreConcepts:
      'Missing values, duplicates & outliers; categorical encoding; min-max scaling vs. standardization; feature selection; train/test separation & data leakage.',
    learningOutcome:
      'Construct a leakage-aware preprocessing workflow and justify preprocessing choices.',
    labTitle: 'Leakage-Aware Train-Only Imputation & Standardization Pipeline',
    implemented: true,
  },
  {
    week: 4,
    title: 'Supervised Learning: Regression',
    shortTitle: 'Linear, Poly, Ridge & Lasso',
    phase: 'Supervised Learning & Ensembles',
    coreConcepts:
      'Simple & multiple linear regression; least squares; polynomial regression; L2 Ridge & L1 Lasso regularization; MAE, MSE, RMSE, R² & residual analysis.',
    learningOutcome:
      'Derive and interpret regression models and compare their generalization performance.',
    labTitle: 'OLS vs. Ridge Regularization & Held-Out RMSE/R² Lab',
    implemented: true,
  },
  {
    week: 5,
    title: 'Supervised Learning: Classification I',
    shortTitle: 'Logistic, k-NN & Naive Bayes',
    phase: 'Supervised Learning & Ensembles',
    coreConcepts:
      'Logistic regression, sigmoid & cross-entropy loss; k-nearest neighbours & distance metrics; Naive Bayes & generative learning; decision boundaries & class imbalance.',
    learningOutcome:
      'Explain probabilistic and distance-based classifiers and their assumptions.',
    labTitle: 'Logistic Regression vs. k-NN & Gaussian Naive Bayes Lab',
    implemented: true,
  },
  {
    week: 6,
    title: 'Supervised Learning: Classification II',
    shortTitle: 'Decision Trees & SVMs',
    phase: 'Supervised Learning & Ensembles',
    coreConcepts:
      'Decision trees, entropy, information gain, Gini impurity & pruning; Support Vector Machines, maximum margin, soft margins (C) & kernels; interpretability trade-offs.',
    learningOutcome:
      'Compare tree-based and margin-based classifiers and explain their decision boundaries.',
    labTitle: 'Gini/Entropy Split Finder & Linear Margin Classifier Lab',
    implemented: true,
  },
  {
    week: 7,
    title: 'Ensemble Learning and Continuous Assessment',
    shortTitle: 'Bagging, RF & Boosting',
    phase: 'Supervised Learning & Ensembles',
    coreConcepts:
      'Bagging, random forests & feature randomness; AdaBoost, gradient boosting & XGBoost intuition; ensemble diversity, bias-variance reduction & feature importance.',
    learningOutcome:
      'Explain how ensembles combine learners and evaluate their benefits against simpler baselines.',
    labTitle: 'Bootstrap Bagging & Residual Gradient Boosting Lab + Mid-Course Assessment',
    milestone: 'mid-course',
    implemented: true,
  },
  {
    week: 8,
    title: 'Unsupervised Learning and Dimensionality Reduction',
    shortTitle: 'K-Means, DBSCAN & PCA',
    phase: 'Unsupervised, Neural & RL',
    coreConcepts:
      'K-means, initialization & inertia; hierarchical clustering & dendrograms; DBSCAN; Gaussian mixture models; PCA; anomaly detection & silhouette validation.',
    learningOutcome:
      'Select suitable clustering methods and interpret low-dimensional representations.',
    labTitle: 'K-Means Clustering, Silhouette Score & 2D→1D PCA Projection Lab',
    implemented: true,
  },
  {
    week: 9,
    title: 'Neural Networks and Deep Learning Foundations',
    shortTitle: 'MLP, Activations & Backprop',
    phase: 'Unsupervised, Neural & RL',
    coreConcepts:
      'Perceptrons & multilayer networks; ReLU/sigmoid/tanh activations; forward propagation, cross-entropy/MSE loss, backpropagation & gradient descent; regularization.',
    learningOutcome:
      'Explain the training process of a neural network and the role of backpropagation.',
    labTitle: '2-Layer MLP Forward Pass, Backprop & XOR Training Lab',
    implemented: true,
  },
  {
    week: 10,
    title: 'Reinforcement Learning',
    shortTitle: 'MDPs, Bellman & Q-Learning',
    phase: 'Unsupervised, Neural & RL',
    coreConcepts:
      'Agents, environments, states, actions, rewards & discounting (γ); MDPs; Bellman equations; value/policy iteration; tabular Q-learning & ε-greedy exploration.',
    learningOutcome:
      'Formulate a sequential decision problem and distinguish model-based and model-free methods.',
    labTitle: 'Tabular Q-Learning Grid-World Agent Simulation Lab',
    implemented: true,
  },
  {
    week: 11,
    title: 'Machine Learning Theory and Generalization',
    shortTitle: 'ERM, Bias-Variance & VC',
    phase: 'Theory, Evaluation & Responsible ML',
    coreConcepts:
      'Hypothesis spaces; empirical vs. expected risk; ERM; overfitting & underfitting; bias-variance decomposition; VC dimension; regularization & learning curves.',
    learningOutcome:
      'Explain why training performance alone does not establish generalization and interpret model complexity.',
    labTitle: 'Learning Curve & Bias-Variance Complexity Experiment Lab',
    implemented: true,
  },
  {
    week: 12,
    title: 'Model Evaluation, Validation and Selection',
    shortTitle: 'CV, ROC-AUC & Tuning',
    phase: 'Theory, Evaluation & Responsible ML',
    coreConcepts:
      'Train/validation/test splits; stratified & time-aware k-fold CV; confusion matrix, precision, recall, F1, ROC-AUC & PR-AUC; threshold tuning & hyperparameter search.',
    learningOutcome:
      'Design a defensible evaluation protocol and select metrics that fit the task.',
    labTitle: 'Stratified k-Fold CV, Threshold Sweep & ROC-AUC Calculator Lab',
    implemented: true,
  },
  {
    week: 13,
    title: 'Responsible Machine Learning, Interpretability and Research Methods',
    shortTitle: 'Fairness, SHAP & Drift',
    phase: 'Theory, Evaluation & Responsible ML',
    coreConcepts:
      'Fairness & subgroup performance audits; privacy, security & data governance; permutation importance & SHAP intuition; model drift; reproducibility & experimental reporting.',
    learningOutcome:
      'Critically evaluate ethical and methodological risks and document a reproducible experiment.',
    labTitle: 'Subgroup Fairness Audit & Permutation Feature Importance Lab',
    implemented: true,
  },
  {
    week: 14,
    title: 'Practical Project Demonstrations, Presentations and Revision',
    shortTitle: 'Comparative Project & Exam',
    phase: 'Theory, Evaluation & Responsible ML',
    coreConcepts:
      'End-to-end ML workflows; comparative 3-algorithm experiments; baseline selection; error analysis; computational trade-offs & postgraduate defense.',
    learningOutcome:
      'Defend algorithm choices, experimental results and limitations in a postgraduate presentation.',
    labTitle: 'Comparative 3-Algorithm ML Project Studio & Final Mock Examination',
    milestone: 'project',
    implemented: true,
  },
];
