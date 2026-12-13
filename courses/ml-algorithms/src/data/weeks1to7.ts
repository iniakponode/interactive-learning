import { AnimStep } from '../components/common/AnimatedStepWalkthrough';
import { LabCheckItem, QuizQuestion } from '../types/course';

export interface ConceptCard {
  heading: string;
  body: string;
  bullets?: string[];
  callout?: string;
}

export interface WeekLessonContent {
  week: number;
  summary: string;
  concepts: ConceptCard[];
  animationTitle: string;
  animationSubtitle: string;
  animationSteps: AnimStep[];
  labPrompt: string;
  starterCode: string;
  labChecks: LabCheckItem[];
  quizzes: QuizQuestion[];
  productionNote: string;
}

export const WEEKS_1_TO_7: Record<number, WeekLessonContent> = {
  1: {
    week: 1,
    summary:
      'Distinguish AI, machine learning, and deep learning; map real-world problems to supervised, unsupervised, semi-supervised, or reinforcement learning; and build a clean tabular baseline in Python.',
    concepts: [
      {
        heading: 'AI, Machine Learning & Deep Learning Hierarchy',
        body: 'Artificial Intelligence (AI) is the broad field of building systems that act intelligently. Machine Learning (ML) is the subset of AI that learns patterns from data rather than relying solely on hand-coded rules. Deep Learning (DL) is a subset of ML using multi-layer neural networks to learn hierarchical feature representations.',
        bullets: [
          'Supervised Learning: Learns a mapping X → y from labelled pairs (e.g., predicting house price or diagnosing disease).',
          'Unsupervised Learning: Discovers hidden structure in unlabelled data X (e.g., customer clustering, PCA).',
          'Semi-Supervised Learning: Combines a small labelled set with a large pool of unlabelled examples.',
          'Reinforcement Learning: An agent learns a sequential decision policy by maximizing cumulative reward in an environment.',
        ],
      },
      {
        heading: 'Features, Labels, Training & Inference',
        body: 'In tabular ML, each row is an instance (example), input columns are features X ∈ ℝ^d, and the target column is the label y. Training fits model parameters θ on training data; inference uses the frozen model to predict ŷ for unseen inputs.',
        callout:
          'Always establish a simple baseline first (such as predicting the training mean for regression or majority class for classification) before building complex models.',
      },
    ],
    animationTitle: 'End-to-End Machine Learning Workflow',
    animationSubtitle: 'Follow how raw tabular records become a validated predictive model.',
    animationSteps: [
      {
        label: '1. Formulate Task',
        nodes: ['Problem & Metric', 'Split Train/Test', 'Fit Baseline', 'Inference ŷ'],
        active: 0,
        detail: 'Define the target variable y, choose the paradigm (regression vs. classification), and select an evaluation metric.',
      },
      {
        label: '2. Partition Data',
        nodes: ['Problem & Metric', 'Split Train/Test ✓', 'Fit Baseline', 'Inference ŷ'],
        active: 1,
        detail: 'Hold out an untouched test set before any exploration or scaling so evaluation reflects unseen generalization.',
      },
      {
        label: '3. Train Baseline',
        nodes: ['Problem & Metric', 'Split Train/Test ✓', 'Fit Baseline ✓', 'Inference ŷ'],
        active: 2,
        detail: 'Fit a fast, interpretable baseline model on training data only to establish a benchmark score.',
      },
      {
        label: '4. Predict & Iterate',
        nodes: ['Problem & Metric', 'Split Train/Test ✓', 'Fit Baseline ✓', 'Inference ŷ ✓'],
        active: 3,
        detail: 'Run inference on validation data, inspect errors, and iteratively compare stronger algorithms against the baseline.',
      },
    ],
    labPrompt:
      'Inspect a tabular student-performance dataset in Python, compute feature summary statistics, and evaluate a majority-class baseline classifier on a held-out split.',
    starterCode: `# Week 1 Lab: Tabular Dataset Inspection & Majority-Class Baseline
records = [
    {"hours": 2.0, "attendance": 65, "passed": 0},
    {"hours": 3.5, "attendance": 70, "passed": 0},
    {"hours": 5.0, "attendance": 80, "passed": 1},
    {"hours": 6.5, "attendance": 85, "passed": 1},
    {"hours": 7.0, "attendance": 90, "passed": 1},
    {"hours": 1.5, "attendance": 55, "passed": 0},
    {"hours": 6.0, "attendance": 88, "passed": 1},
    {"hours": 4.0, "attendance": 72, "passed": 1},
]

train, test = records[:6], records[6:]
avg_hours = sum(r["hours"] for r in train) / len(train)

# Majority-class baseline computed ONLY from train labels
pos_count = sum(r["passed"] for r in train)
majority_label = 1 if pos_count >= len(train) / 2 else 0

correct = sum(1 for r in test if majority_label == r["passed"])
accuracy = correct / len(test)

print(f"Train rows: {len(train)}, Test rows: {len(test)}")
print(f"Train mean study hours: {avg_hours:.2f}")
print(f"Baseline label: {majority_label} | Test accuracy: {accuracy:.2%}")
`,
    labChecks: [
      {
        id: 'w1-split',
        label: 'Separate dataset into train and test splits',
        hint: 'Ensure train and test row counts are printed cleanly.',
        verify: (_code, out) => out.includes('Train rows:') && out.includes('Test rows:'),
      },
      {
        id: 'w1-stats',
        label: 'Compute training feature summary statistic',
        hint: 'Print the mean study hours from training rows only.',
        verify: (_code, out) => out.includes('Train mean study hours:'),
      },
      {
        id: 'w1-baseline',
        label: 'Evaluate majority-class baseline on held-out test split',
        hint: 'Print both the baseline label and test accuracy.',
        verify: (_code, out) => out.includes('Baseline label:') && out.includes('Test accuracy:'),
      },
    ],
    quizzes: [
      {
        id: 'w1-q1',
        question: 'Which learning paradigm trains an agent using states, actions, and delayed scalar rewards?',
        options: ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Dimensionality reduction'],
        correctIndex: 2,
        explanation: 'Reinforcement learning optimizes sequential actions to maximize expected cumulative reward in an environment.',
      },
      {
        id: 'w1-q2',
        question: 'Why should you fit a simple baseline model before trying complex algorithms?',
        options: [
          'It provides a clear reference benchmark so you know whether complex models genuinely add value',
          'Complex models cannot run without a baseline file',
          'Baselines always achieve 100% test accuracy',
          'It eliminates the need for a test set',
        ],
        correctIndex: 0,
        explanation: 'A fast baseline anchors performance and helps catch data bugs or pipeline leaks early.',
      },
      {
        id: 'w1-q3',
        question: 'Grouping unlabelled hospital patient records into distinct risk profiles is an example of:',
        options: ['Supervised regression', 'Unsupervised clustering', 'Reinforcement learning', 'Binary classification'],
        correctIndex: 1,
        explanation: 'Without target labels y, discovering natural groups in X is unsupervised clustering.',
      },
    ],
    productionNote:
      'In production Python workflows, use pandas.read_csv(), scikit-learn train_test_split(), and sklearn.dummy.DummyClassifier / DummyRegressor for instant baselines.',
  },

  2: {
    week: 2,
    summary:
      'Master the vectors, matrices, norms, partial derivatives, Bayes theorem, and gradient descent updates that power modern learning algorithms.',
    concepts: [
      {
        heading: 'Vectors, Matrices, Norms & Distances',
        body: 'A dataset with n examples and d features forms a design matrix X ∈ ℝ^(n×d). Predictions often rely on dot products wᵀx = Σ w_j x_j. Vector norms measure magnitude: L2 Euclidean norm ‖x‖₂ = √(Σ x_j²) and L1 Manhattan norm ‖x‖₁ = Σ |x_j|.',
        bullets: [
          'Matrix multiplication (n×d) · (d×k) produces an (n×k) output in O(n·d·k) operations.',
          'Euclidean distance ‖a − b‖₂ and Cosine similarity (a·b)/(‖a‖₂‖b‖₂) measure proximity in feature space.',
        ],
      },
      {
        heading: 'Probability, Bayes Theorem & Gradient Descent',
        body: 'Probability quantifies uncertainty via expectation E[X], variance Var(X), and Bayes theorem P(H|D) = P(D|H)P(H)/P(D). Optimization minimizes a differentiable loss J(θ) by stepping opposite the gradient: θ ← θ − α ∇J(θ).',
        callout:
          'Learning rate α is critical: too small converges slowly; too large overshoots the minimum and diverges.',
      },
    ],
    animationTitle: 'Gradient Descent Optimization Step-by-Step',
    animationSubtitle: 'Minimizing a convex quadratic objective J(θ) = (θ − 3)² + 2.',
    animationSteps: [
      {
        label: '1. Initialize θ₀',
        nodes: ['θ₀ = -2.0', 'J(θ₀) = 27.0', '∇J = 2(θ-3) = -10', 'Step θ₁'],
        active: 0,
        detail: 'Start at an arbitrary parameter value θ₀ = -2.0 where the loss J(θ₀) is high (27.0).',
        formula: 'J(θ) = (θ - 3)² + 2',
      },
      {
        label: '2. Compute Gradient',
        nodes: ['θ₀ = -2.0', 'Slope = -10.0', 'Negative Slope', 'Move Right (+)'],
        active: 1,
        detail: 'The derivative ∇J(θ₀) = -10 is negative, meaning the minimum lies to the right.',
        formula: '∇J(θ) = 2(θ - 3)',
      },
      {
        label: '3. Apply Update Rule',
        nodes: ['α = 0.2', 'θ₁ = -2 - 0.2(-10)', 'θ₁ = 0.0', 'J(θ₁) = 11.0'],
        active: 2,
        detail: 'Subtracting α·∇J moves θ from -2.0 to 0.0, cutting loss from 27.0 down to 11.0.',
        formula: 'θ_{t+1} = θ_t - α ∇J(θ_t)',
      },
      {
        label: '4. Converge to Optimum',
        nodes: ['θ → 3.0', '∇J(3.0) = 0', 'Global Min J=2.0', 'Converged ✓'],
        active: 3,
        detail: 'Repeating updates drives the gradient toward 0 at the global minimum θ* = 3.0.',
        formula: '∇J(θ*) = 0',
      },
    ],
    labPrompt:
      'Implement matrix-vector multiplication and gradient descent to minimize J(θ) = (θ − 3)² + 2, printing the trajectory and final converged parameter.',
    starterCode: `# Week 2 Lab: Matrix-Vector Product & Gradient Descent
def matvec(A, x):
    return [sum(a_ij * x_j for a_ij, x_j in zip(row, x)) for row in A]

X = [[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]]
w = [0.5, -0.25]
print("Matrix-vector product Xw:", matvec(X, w))

# Minimize J(theta) = (theta - 3)^2 + 2
theta = -2.0
alpha = 0.2
for step in range(1, 26):
    grad = 2.0 * (theta - 3.0)
    theta -= alpha * grad
    if step in (1, 5, 15, 25):
        loss = (theta - 3.0) ** 2 + 2.0
        print(f"Step {step:2d}: theta={theta:.5f}, loss={loss:.5f}")

print(f"Final theta: {theta:.4f}")
`,
    labChecks: [
      {
        id: 'w2-matvec',
        label: 'Compute matrix-vector product Xw accurately',
        hint: 'Output should contain [0.0, 0.5, 1.0].',
        verify: (_code, out) => out.includes('[0.0, 0.5, 1.0]'),
      },
      {
        id: 'w2-gd-steps',
        label: 'Log decreasing loss across gradient descent iterations',
        hint: 'Print intermediate steps showing theta approaching 3.0.',
        verify: (_code, out) => out.includes('Step  1:') && out.includes('Step 25:'),
      },
      {
        id: 'w2-converge',
        label: 'Converge to θ* ≈ 3.0000',
        hint: 'Check that Final theta reaches 3.0000 (within 4 decimals).',
        verify: (_code, out) => out.includes('Final theta: 3.0000'),
      },
    ],
    quizzes: [
      {
        id: 'w2-q1',
        question: 'In gradient descent θ ← θ − α∇J(θ), why do we subtract the gradient rather than add it?',
        options: [
          'The gradient points in the direction of steepest ascent, so subtracting it moves downhill toward lower loss',
          'Adding the gradient always causes division by zero',
          'The gradient is always negative',
          'Subtracting keeps parameters strictly integers',
        ],
        correctIndex: 0,
        explanation: '∇J(θ) points uphill; moving in −∇J(θ) decreases the objective J(θ) locally.',
      },
      {
        id: 'w2-q2',
        question: 'What is the L2 (Euclidean) norm of the vector v = [3, 4]?',
        options: ['7', '5', '12', '25'],
        correctIndex: 1,
        explanation: '‖v‖₂ = √(3² + 4²) = √25 = 5.',
      },
      {
        id: 'w2-q3',
        question: 'According to Bayes theorem, P(H | D) is proportional to:',
        options: ['P(D | H) × P(H)', 'P(D) + P(H)', 'P(H) − P(D)', '1 / P(H)'],
        correctIndex: 0,
        explanation: 'Posterior ∝ Likelihood × Prior: P(H|D) = P(D|H)P(H) / P(D).',
      },
    ],
    productionNote:
      'In production, NumPy (X @ w, np.linalg.norm) executes vectorized BLAS operations orders of magnitude faster than Python loops.',
  },

  3: {
    week: 3,
    summary:
      'Build leakage-aware preprocessing pipelines: handle missing values, outliers, categorical encoding, and feature scaling fitted strictly on training data.',
    concepts: [
      {
        heading: 'Data Leakage: The #1 Silent Bug in ML',
        body: 'Data leakage occurs when information from the validation or test set influences training or preprocessing (e.g., computing global mean/std before splitting). Leakage inflates validation metrics artificially and causes real-world deployment failures.',
        callout:
          'Golden Rule: ALWAYS split Train/Test FIRST, then fit imputers, encoders, and scalers ONLY on the training split, and apply .transform() to validation/test.',
      },
      {
        heading: 'Encoding, Scaling & Standardization',
        body: 'Distance-based models (k-NN, SVM, K-Means) and gradient-based models (Linear/Logistic Regression, Neural Nets) are sensitive to feature scale.',
        bullets: [
          'Standardization (Z-score): z = (x − μ_train) / σ_train — centers at 0 with unit variance.',
          'Min-Max Normalization: (x − min_train) / (max_train − min_train) — maps into [0, 1], sensitive to outliers.',
          'One-Hot Encoding: Converts nominal categories (e.g., City) into binary indicators without inventing false ordinal order.',
        ],
      },
    ],
    animationTitle: 'Leakage-Aware Preprocessing Pipeline',
    animationSubtitle: 'Why fit() must touch ONLY training data while transform() applies to both.',
    animationSteps: [
      {
        label: '1. Split First',
        nodes: ['Raw Dataset', 'Train Split (80%)', 'Test Split (20%)', 'Locked Vault'],
        active: 0,
        detail: 'Separate test rows immediately before computing any means, medians, or scaling bounds.',
      },
      {
        label: '2. Fit on Train Only',
        nodes: ['Train Split', 'μ_train, σ_train', 'Median Imputer', 'Frozen Params'],
        active: 1,
        detail: 'Compute imputation medians and standardization (μ_train, σ_train) strictly from training rows.',
        formula: 'z = (x - μ_train) / σ_train',
      },
      {
        label: '3. Transform Train & Test',
        nodes: ['Train → z_train', 'Test → z_test', 'Same μ_train, σ_train', 'Zero Leakage ✓'],
        active: 2,
        detail: 'Apply the frozen training parameters to transform both training and test sets consistently.',
      },
      {
        label: '4. Train & Evaluate',
        nodes: ['Fit Model(z_train)', 'Predict(z_test)', 'Honest Score', 'Deployable ✓'],
        active: 3,
        detail: 'Because test statistics never leaked into training, the test score honestly estimates production performance.',
      },
    ],
    labPrompt:
      'Implement a leakage-free imputer + Z-score standardizer fitted strictly on training data, then transform both train and test splits.',
    starterCode: `# Week 3 Lab: Leakage-Aware Imputation & Standardization
import math

train_raw = [10.0, 20.0, None, 30.0, 40.0]
test_raw = [None, 50.0, 15.0]

# Step 1: Fit mean imputer ONLY on non-null training values
valid_train = [x for x in train_raw if x is not None]
train_mean = sum(valid_train) / len(valid_train)

train_imp = [train_mean if x is None else x for x in train_raw]
test_imp = [train_mean if x is None else x for x in test_raw]

# Step 2: Fit Z-score scaler ONLY on imputed training values
mu = sum(train_imp) / len(train_imp)
std = math.sqrt(sum((x - mu) ** 2 for x in train_imp) / len(train_imp))

train_scaled = [round((x - mu) / std, 3) for x in train_imp]
test_scaled = [round((x - mu) / std, 3) for x in test_imp]

print(f"Train-only imputer mean: {train_mean:.2f}, std: {std:.3f}")
print("Train scaled:", train_scaled)
print("Test scaled:", test_scaled)
`,
    labChecks: [
      {
        id: 'w3-impute',
        label: 'Impute missing values using training-only mean (25.00)',
        hint: 'Train valid values [10,20,30,40] have mean 25.00.',
        verify: (_code, out) => out.includes('Train-only imputer mean: 25.00'),
      },
      {
        id: 'w3-train-z',
        label: 'Standardize training data to zero mean',
        hint: 'Train scaled values should be centered around 0.0.',
        verify: (_code, out) => out.includes('Train scaled:') && out.includes('0.0'),
      },
      {
        id: 'w3-test-z',
        label: 'Transform test data using frozen training μ and σ',
        hint: 'Notice test None becomes 0.0 using train_mean, not test mean.',
        verify: (_code, out) => out.includes('Test scaled: [0.0,'),
      },
    ],
    quizzes: [
      {
        id: 'w3-q1',
        question: 'Why is standardizing the entire dataset BEFORE train/test splitting considered data leakage?',
        options: [
          'Test-set mean and standard deviation influence the training feature values, artificially inflating evaluation scores',
          'Standardization deletes all test rows',
          'Python cannot compute standard deviation on small arrays',
          'It turns regression into classification',
        ],
        correctIndex: 0,
        explanation: 'Any statistic computed across the test set leaks future distribution information into training.',
      },
      {
        id: 'w3-q2',
        question: 'Why is One-Hot Encoding preferred over integer label encoding (0, 1, 2) for nominal categories like City?',
        options: [
          'Integer codes imply a false numerical ordering (e.g., Lagos > Abuja > Yenagoa) that linear and distance models misinterpret',
          'One-Hot Encoding always reduces the number of columns to 1',
          'Integer codes cannot be stored in Python lists',
          'One-Hot Encoding removes missing values automatically',
        ],
        correctIndex: 0,
        explanation: 'Nominal categories have no natural rank; one-hot binary columns prevent artificial magnitude/order assumptions.',
      },
      {
        id: 'w3-q3',
        question: 'Which model family is MOST sensitive to unscaled features (e.g., salary in millions vs. age in tens)?',
        options: ['Decision Trees', 'k-Nearest Neighbours (k-NN)', 'Random Forests', 'Naive Bayes'],
        correctIndex: 1,
        explanation: 'k-NN relies on Euclidean distances, so a feature with huge numeric range dominates distance calculations unless scaled.',
      },
    ],
    productionNote:
      'In scikit-learn, wrap ColumnTransformer + SimpleImputer + StandardScaler + OneHotEncoder inside a sklearn.pipeline.Pipeline so cross-validation fits preprocessing strictly inside each fold.',
  },

  4: {
    week: 4,
    summary:
      'Derive and compare Ordinary Least Squares (OLS), Polynomial Regression, Ridge (L2) and Lasso (L1) regularization, and evaluate generalization with MAE, RMSE, and R².',
    concepts: [
      {
        heading: 'Linear & Polynomial Regression',
        body: 'Linear regression predicts ŷ = w₀ + Σ w_j x_j by minimizing Mean Squared Error (MSE = (1/n) Σ (y_i − ŷ_i)²). Polynomial features (x, x², x³…) let linear models fit nonlinear curves, but high degrees risk severe overfitting.',
        bullets: [
          'MAE: Robust to outliers; measured in target units.',
          'RMSE = √MSE: Penalizes large errors more heavily; measured in target units.',
          'R² = 1 − (SS_res / SS_tot): Fraction of target variance explained by the model.',
        ],
      },
      {
        heading: 'Ridge (L2) vs. Lasso (L1) Regularization',
        body: 'Regularization adds a complexity penalty λ to the loss to shrink noisy weights and improve held-out generalization.',
        bullets: [
          'Ridge (L2): J(w) = MSE + λ Σ w_j² — smoothly shrinks all weights toward 0, stabilizing correlated features.',
          'Lasso (L1): J(w) = MSE + λ Σ |w_j| — drives irrelevant weights to exact 0, performing automatic feature selection.',
        ],
      },
    ],
    animationTitle: 'OLS vs. Ridge (L2) & Lasso (L1) Regularization',
    animationSubtitle: 'See how penalizing large weights prevents high-variance polynomial overfitting.',
    animationSteps: [
      {
        label: '1. Fit OLS Line',
        nodes: ['Training (x, y)', 'Minimize Σ(y-ŷ)²', 'Compute Residuals', 'OLS Weights w'],
        active: 0,
        detail: 'Ordinary Least Squares minimizes squared vertical residuals between observed y and predicted ŷ.',
        formula: 'MSE = (1/n) Σ (y_i - ŷ_i)²',
      },
      {
        label: '2. High-Degree Overfit',
        nodes: ['Add x², x³, x⁵', 'Huge Weights |w|', 'Train RMSE ≈ 0', 'Test RMSE Spikes!'],
        active: 1,
        detail: 'Unconstrained high-degree polynomials wiggle through training noise with massive oscillating weights.',
      },
      {
        label: '3. Add λ Penalty',
        nodes: ['Ridge: +λ‖w‖₂²', 'Lasso: +λ‖w‖₁', 'Shrink Weights', 'Smoother Curve'],
        active: 2,
        detail: 'Ridge shrinks correlated weights evenly; Lasso zeroes out irrelevant features completely.',
        formula: 'J_ridge = MSE + λ Σ w_j²',
      },
      {
        label: '4. Held-Out Validation',
        nodes: ['Evaluate Test Set', 'Lower Test RMSE', 'Higher Test R²', 'Generalizes ✓'],
        active: 3,
        detail: 'Tuning λ on validation data balances bias and variance for stronger unseen generalization.',
      },
    ],
    labPrompt:
      'Fit OLS and Ridge-regularized linear regression via gradient descent in Python, then compare their held-out RMSE and R².',
    starterCode: `# Week 4 Lab: OLS vs. Ridge Regression on Held-Out Data
import math

train = [(1, 2.8), (2, 5.1), (3, 7.2), (4, 8.9), (5, 11.2)]
test = [(6, 13.0), (7, 15.1)]

def fit_linear(data, l2_lambda=0.0, lr=0.02, epochs=400):
    w, b = 0.0, 0.0
    n = len(data)
    for _ in range(epochs):
        dw = sum(2 * ((w * x + b) - y) * x for x, y in data) / n + 2 * l2_lambda * w
        db = sum(2 * ((w * x + b) - y) for x, y in data) / n
        w -= lr * dw
        b -= lr * db
    return w, b

def eval_metrics(data, w, b):
    preds = [w * x + b for x, _ in data]
    ys = [y for _, y in data]
    mse = sum((y - p) ** 2 for y, p in zip(ys, preds)) / len(data)
    rmse = math.sqrt(mse)
    y_bar = sum(ys) / len(ys)
    r2 = 1.0 - sum((y - p) ** 2 for y, p in zip(ys, preds)) / sum((y - y_bar) ** 2 for y in ys)
    return rmse, r2

w_ols, b_ols = fit_linear(train, l2_lambda=0.0)
w_ridge, b_ridge = fit_linear(train, l2_lambda=0.2)

rmse_ols, r2_ols = eval_metrics(test, w_ols, b_ols)
rmse_r, r2_r = eval_metrics(test, w_ridge, b_ridge)

print(f"OLS   : w={w_ols:.3f}, b={b_ols:.3f} | Test RMSE={rmse_ols:.3f}, R2={r2_ols:.3f}")
print(f"Ridge : w={w_ridge:.3f}, b={b_ridge:.3f} | Test RMSE={rmse_r:.3f}, R2={r2_r:.3f}")
`,
    labChecks: [
      {
        id: 'w4-ols',
        label: 'Fit OLS model and report Test RMSE and R²',
        hint: 'OLS slope should be near 2.0 with high R².',
        verify: (_code, out) => out.includes('OLS   :') && out.includes('Test RMSE='),
      },
      {
        id: 'w4-ridge',
        label: 'Fit Ridge (L2) model showing weight shrinkage',
        hint: 'Ridge slope w should be slightly smaller than OLS w.',
        verify: (_code, out) => out.includes('Ridge :') && out.includes('R2='),
      },
      {
        id: 'w4-r2',
        label: 'Verify strong held-out R² (> 0.90) on OLS fit',
        hint: 'Check that R2 is printed cleanly for both models.',
        verify: (_code, out) => /OLS.*R2=0\.9/.test(out),
      },
    ],
    quizzes: [
      {
        id: 'w4-q1',
        question: 'Which regularization penalty tends to produce sparse models by setting irrelevant feature weights to exact zero?',
        options: ['Ridge (L2)', 'Lasso (L1)', 'Unregularized OLS', 'Min-Max Scaling'],
        correctIndex: 1,
        explanation: 'The diamond-shaped L1 constraint has sharp corners on the coordinate axes, driving weak weights to exact 0.',
      },
      {
        id: 'w4-q2',
        question: 'Why is RMSE more sensitive to occasional huge prediction errors than MAE?',
        options: [
          'Because errors are squared before averaging, giving large outliers disproportionate weight',
          'Because MAE ignores negative errors',
          'Because RMSE always equals R²',
          'Because MAE cannot be computed in Python',
        ],
        correctIndex: 0,
        explanation: 'Squaring residuals magnifies large errors quadratically before taking the square root.',
      },
      {
        id: 'w4-q3',
        question: 'What does a negative R² on a held-out test set indicate?',
        options: [
          'The model performs worse than simply predicting the constant mean of the test target',
          'The model achieved perfect accuracy',
          'All weights are negative',
          'There are no residuals',
        ],
        correctIndex: 0,
        explanation: 'When SS_res > SS_tot, R² = 1 − SS_res/SS_tot < 0, meaning a constant mean baseline beats the model.',
      },
    ],
    productionNote:
      'In scikit-learn, use RidgeCV and LassoCV to select optimal λ via internal cross-validation automatically.',
  },

  5: {
    week: 5,
    summary:
      'Formulate classification tasks and compare discriminative Logistic Regression, distance-based k-Nearest Neighbours, and generative Naive Bayes.',
    concepts: [
      {
        heading: 'Logistic Regression, Sigmoid & Cross-Entropy',
        body: 'Logistic regression computes a linear score z = wᵀx + b and applies the sigmoid σ(z) = 1 / (1 + e^(−z)) to output P(y = 1 | x). It minimizes Binary Cross-Entropy (log loss): −[y log p + (1 − y) log(1 − p)].',
        callout:
          'Unlike MSE on probabilities (which is non-convex for sigmoid), Binary Cross-Entropy is strictly convex for logistic regression!',
      },
      {
        heading: 'k-NN & Naive Bayes Assumptions',
        body: 'k-NN is a non-parametric lazy learner that predicts by majority vote of the k closest training points (requires feature scaling!). Naive Bayes is a generative classifier applying Bayes theorem with conditional independence of features given the class.',
        bullets: [
          'Small k (e.g., k = 1): jagged, high-variance decision boundary sensitive to noise.',
          'Large k: smoother boundary, higher bias, may underfit minority classes under class imbalance.',
        ],
      },
    ],
    animationTitle: 'Logistic Regression vs. k-NN Decision Mechanism',
    animationSubtitle: 'Comparing linear probabilistic boundaries against local neighbourhood voting.',
    animationSteps: [
      {
        label: '1. Linear Log-Odds',
        nodes: ['Features x', 'z = wᵀx + b', 'σ(z) ∈ (0,1)', 'Class ŷ'],
        active: 0,
        detail: 'Logistic regression projects x onto a single separating hyperplane via wᵀx + b.',
        formula: 'σ(z) = 1 / (1 + e^(-z))',
      },
      {
        label: '2. Cross-Entropy Loss',
        nodes: ['True y = 1', 'Pred p = 0.05', 'Loss = -log(0.05)', 'Huge Penalty!'],
        active: 1,
        detail: 'Confident wrong predictions incur steep logarithmic penalties, driving fast gradient correction.',
        formula: 'L = -[y log p + (1-y) log(1-p)]',
      },
      {
        label: '3. k-NN Local Vote',
        nodes: ['Query Point x*', 'Compute Distances', 'Pick k=3 Nearest', 'Majority Vote'],
        active: 2,
        detail: 'k-NN stores training points and classifies each query using its k closest scaled neighbours.',
      },
      {
        label: '4. Class Imbalance Check',
        nodes: ['95% Neg / 5% Pos', 'Tune Threshold τ', 'Use Class Weights', 'Evaluate F1 / PR'],
        active: 3,
        detail: 'Under class imbalance, adjust decision thresholds or class weights rather than trusting raw accuracy.',
      },
    ],
    labPrompt:
      'Implement sigmoid, binary cross-entropy, and a k-NN classifier (k=3) in Python, and classify new test points.',
    starterCode: `# Week 5 Lab: Logistic Sigmoid, Log-Loss & k-NN Classifier
import math

def sigmoid(z):
    return 1.0 / (1.0 + math.exp(-z))

def binary_cross_entropy(y_true, y_prob):
    eps = 1e-12
    p = min(max(y_prob, eps), 1.0 - eps)
    return -(y_true * math.log(p) + (1 - y_true) * math.log(1 - p))

# k-NN (k=3) on 2D scaled points: (x1, x2, label)
train_pts = [
    (0.1, 0.2, 0), (0.2, 0.3, 0), (0.3, 0.1, 0),
    (0.8, 0.9, 1), (0.9, 0.8, 1), (0.7, 0.85, 1),
]

def knn_predict(query, k=3):
    dists = sorted(
        (math.hypot(query[0] - x1, query[1] - x2), lbl)
        for x1, x2, lbl in train_pts
    )
    votes = [lbl for _, lbl in dists[:k]]
    return 1 if sum(votes) >= k / 2 else 0

p_hi = sigmoid(2.0)
print(f"sigmoid(2.0) = {p_hi:.4f} | BCE(y=1) = {binary_cross_entropy(1, p_hi):.4f}")
print("k-NN predict (0.25, 0.25):", knn_predict((0.25, 0.25), k=3))
print("k-NN predict (0.82, 0.84):", knn_predict((0.82, 0.84), k=3))
`,
    labChecks: [
      {
        id: 'w5-sigmoid',
        label: 'Compute sigmoid(2.0) ≈ 0.8808 and BCE loss',
        hint: 'Check sigmoid(2.0) and binary cross-entropy output.',
        verify: (_code, out) => out.includes('sigmoid(2.0) = 0.8808'),
      },
      {
        id: 'w5-knn-0',
        label: 'Classify (0.25, 0.25) as class 0 via 3-NN',
        hint: 'Closest 3 points are all label 0.',
        verify: (_code, out) => out.includes('k-NN predict (0.25, 0.25): 0'),
      },
      {
        id: 'w5-knn-1',
        label: 'Classify (0.82, 0.84) as class 1 via 3-NN',
        hint: 'Closest 3 points are all label 1.',
        verify: (_code, out) => out.includes('k-NN predict (0.82, 0.84): 1'),
      },
    ],
    quizzes: [
      {
        id: 'w5-q1',
        question: 'What happens to a k-NN classifier as k decreases down to k = 1?',
        options: [
          'Bias decreases and variance increases (it memorizes training noise)',
          'Variance becomes zero',
          'It becomes identical to linear regression',
          'It stops using distance metrics',
        ],
        correctIndex: 0,
        explanation: '1-NN fits every single training point (0 training error) but creates jagged boundaries sensitive to outliers.',
      },
      {
        id: 'w5-q2',
        question: 'Why is Naive Bayes called a generative classifier while Logistic Regression is discriminative?',
        options: [
          'Naive Bayes models P(x | y) and P(y) to apply Bayes rule, whereas Logistic Regression directly models P(y | x)',
          'Naive Bayes generates images while Logistic Regression generates text',
          'Logistic Regression cannot output probabilities',
          'Naive Bayes requires gradient descent',
        ],
        correctIndex: 0,
        explanation: 'Generative models learn the joint/class-conditional feature distribution P(x|y)P(y); discriminative models directly fit P(y|x).',
      },
      {
        id: 'w5-q3',
        question: 'For z = 0, what probability does the sigmoid function σ(0) return?',
        options: ['0.0', '0.5', '1.0', '-1.0'],
        correctIndex: 1,
        explanation: 'σ(0) = 1 / (1 + e^0) = 1 / 2 = 0.5, the exact decision boundary.',
      },
    ],
    productionNote:
      'In scikit-learn, use LogisticRegression(class_weight="balanced"), KNeighborsClassifier, and GaussianNB inside a standardized Pipeline.',
  },

  6: {
    week: 6,
    summary:
      'Compare axis-aligned Decision Trees (Gini impurity, entropy, information gain, pruning) with maximum-margin Support Vector Machines (soft margins and kernels).',
    concepts: [
      {
        heading: 'Decision Trees: Entropy, Gini & Pruning',
        body: 'Decision trees recursively partition feature space with axis-aligned splits (e.g., x_j ≤ t) that maximize purity reduction (Information Gain or Gini decrease).',
        bullets: [
          'Gini Impurity: G = 1 − Σ p_k² (0 when pure, 0.5 for 50/50 binary split).',
          'Entropy: H = −Σ p_k log₂(p_k) (0 when pure, 1.0 bit for 50/50 binary split).',
          'Pruning (max_depth, min_samples_leaf, cost-complexity α) stops trees from memorizing noise.',
        ],
      },
      {
        heading: 'Support Vector Machines (SVMs) & Kernels',
        body: 'SVMs find the separating hyperplane that maximizes the geometric margin 2/‖w‖ between classes, defined solely by boundary points called support vectors. Soft-margin parameter C trades margin width against misclassifications; kernels (RBF, polynomial) compute nonlinear inner products implicitly via the kernel trick.',
        callout:
          'Trade-off: Shallow decision trees are highly interpretable and scale-invariant; RBF SVMs excel in high-dimensional smooth spaces but require feature scaling and are harder to interpret.',
      },
    ],
    animationTitle: 'Decision Tree Purity Split vs. SVM Maximum Margin',
    animationSubtitle: 'How greedy impurity splits differ from global margin maximization.',
    animationSteps: [
      {
        label: '1. Measure Node Impurity',
        nodes: ['Root: 4 Pos, 4 Neg', 'Gini = 0.50', 'Entropy = 1.00', 'Search Splits'],
        active: 0,
        detail: 'A 50/50 root node has maximum binary impurity (Gini = 0.5, Entropy = 1.0 bit).',
        formula: 'Gini = 1 - Σ p_k²',
      },
      {
        label: '2. Best Greedy Split',
        nodes: ['Test x ≤ 5.0', 'Left: 4 Neg (G=0)', 'Right: 4 Pos (G=0)', 'Info Gain = 1.0 ✓'],
        active: 1,
        detail: 'The tree picks the feature threshold giving the largest weighted impurity drop.',
        formula: 'IG = H(parent) - Σ (n_c/n) H(child_c)',
      },
      {
        label: '3. SVM Maximum Margin',
        nodes: ['Candidate Planes', 'Find Support Vecs', 'Maximize 2 / ‖w‖', 'Soft Margin C'],
        active: 2,
        detail: 'SVM selects the unique hyperplane maximizing distance to the closest points of each class.',
        formula: 'min ½‖w‖² + C Σ ξ_i',
      },
      {
        label: '4. Nonlinear RBF Kernel',
        nodes: ['Non-Linear 2D Data', 'K(x,x\') = exp(-γ‖x-x\'‖²)', 'Implicit High-Dim', 'Smooth Boundary ✓'],
        active: 3,
        detail: 'Kernels separate curved classes cleanly without explicitly materializing infinite-dimensional coordinates.',
      },
    ],
    labPrompt:
      'Implement Gini impurity, Shannon entropy, and Information Gain in Python to find the best split threshold on a labelled feature.',
    starterCode: `# Week 6 Lab: Gini Impurity, Entropy & Best Decision Tree Split
import math

def gini(labels):
    if not labels:
        return 0.0
    n = len(labels)
    p1 = sum(labels) / n
    p0 = 1.0 - p1
    return 1.0 - (p0 ** 2 + p1 ** 2)

def entropy(labels):
    if not labels:
        return 0.0
    n = len(labels)
    p1 = sum(labels) / n
    p0 = 1.0 - p1
    h = 0.0
    for p in (p0, p1):
        if p > 0:
            h -= p * math.log2(p)
    return h

data = [(2.0, 0), (3.0, 0), (4.0, 0), (6.0, 1), (7.0, 1), (8.0, 1)]
parent_labels = [y for _, y in data]
parent_h = entropy(parent_labels)

best_t, best_ig = None, -1.0
for t in [2.5, 3.5, 5.0, 6.5, 7.5]:
    left = [y for x, y in data if x <= t]
    right = [y for x, y in data if x > t]
    weighted_h = (len(left) / len(data)) * entropy(left) + (len(right) / len(data)) * entropy(right)
    ig = parent_h - weighted_h
    if ig > best_ig:
        best_ig, best_t = ig, t

print(f"Parent Gini: {gini(parent_labels):.3f} | Parent Entropy: {parent_h:.3f}")
print(f"Best threshold: {best_t} | Information Gain: {best_ig:.3f}")
`,
    labChecks: [
      {
        id: 'w6-parent',
        label: 'Compute parent Gini (0.500) and Entropy (1.000)',
        hint: '3 zeros and 3 ones give maximum binary impurity.',
        verify: (_code, out) => out.includes('Parent Gini: 0.500') && out.includes('Parent Entropy: 1.000'),
      },
      {
        id: 'w6-split',
        label: 'Identify optimal pure split threshold t = 5.0',
        hint: 'Threshold 5.0 separates all 0s from all 1s cleanly.',
        verify: (_code, out) => out.includes('Best threshold: 5.0'),
      },
      {
        id: 'w6-ig',
        label: 'Verify maximum Information Gain of 1.000 bit',
        hint: 'Pure children have entropy 0, so IG = 1.000.',
        verify: (_code, out) => out.includes('Information Gain: 1.000'),
      },
    ],
    quizzes: [
      {
        id: 'w6-q1',
        question: 'In a soft-margin SVM, what happens when you set the regularization parameter C very large?',
        options: [
          'Misclassifications are heavily penalized, producing a narrower margin that may overfit noisy points',
          'The margin becomes infinitely wide and ignores all labels',
          'The SVM turns into a decision tree',
          'Support vectors are deleted',
        ],
        correctIndex: 0,
        explanation: 'Large C prioritizes zero training violations over a wide margin (lower bias, higher variance).',
      },
      {
        id: 'w6-q2',
        question: 'What is the Gini impurity of a completely pure leaf node containing 10 positive examples and 0 negative examples?',
        options: ['1.0', '0.5', '0.0', '0.1'],
        correctIndex: 2,
        explanation: 'G = 1 − (1² + 0²) = 0.0.',
      },
      {
        id: 'w6-q3',
        question: 'Why does an unpruned deep decision tree typically suffer from high variance?',
        options: [
          'It keeps splitting until leaves memorize individual training examples and noise',
          'It cannot model nonlinear interactions',
          'It always predicts the global mean',
          'It ignores feature values',
        ],
        correctIndex: 0,
        explanation: 'Deep unpruned trees overfit training quirks; pruning or ensembling stabilizes predictions.',
      },
    ],
    productionNote:
      'In scikit-learn, compare DecisionTreeClassifier(max_depth=...) with SVC(kernel="linear") and SVC(kernel="rbf", C=..., gamma=...) on scaled validation folds.',
  },

  7: {
    week: 7,
    summary:
      'Combine weak or high-variance base learners via Bagging, Random Forests, AdaBoost, and Gradient Boosting (XGBoost intuition), and complete the Mid-Course Assessment.',
    concepts: [
      {
        heading: 'Bagging & Random Forests (Variance Reduction)',
        body: 'Bagging (Bootstrap Aggregating) trains B models in parallel on bootstrap resamples of the training set and averages their predictions. Random Forests add random feature subsampling at each split to decorrelate trees, sharply reducing variance.',
        callout:
          'Averaging correlated trees gives limited gain; feature subsampling (e.g., √d features per split) creates true ensemble diversity.',
      },
      {
        heading: 'Boosting: AdaBoost, Gradient Boosting & XGBoost (Bias Reduction)',
        body: 'Boosting trains weak learners (shallow trees/stumps) sequentially, where each new model focuses on correcting the mistakes of the ensemble so far.',
        bullets: [
          'AdaBoost: Reweights misclassified training examples higher for the next weak learner.',
          'Gradient Boosting: Fits each new tree to the negative gradient (pseudo-residuals) of the loss function.',
          'XGBoost / LightGBM: Adds second-order (Hessian) splits, L1/L2 leaf regularization, and fast histogram binning.',
        ],
      },
    ],
    animationTitle: 'Parallel Bagging (Random Forest) vs. Sequential Gradient Boosting',
    animationSubtitle: 'How ensembles attack variance vs. bias differently.',
    animationSteps: [
      {
        label: '1. Bootstrap Resamples',
        nodes: ['Dataset D', 'Sample D₁, D₂, D₃', 'Parallel Trees', 'Reduce Variance'],
        active: 0,
        detail: 'Bagging draws bootstrap samples with replacement and trains independent deep trees in parallel.',
      },
      {
        label: '2. Feature Subsampling',
        nodes: ['Random √d Feats', 'Decorrelated Trees', 'Average / Vote', 'Random Forest ✓'],
        active: 1,
        detail: 'Randomly restricting candidate features at each split prevents one dominant feature from making all trees identical.',
      },
      {
        label: '3. Sequential Residuals',
        nodes: ['F₀ = Mean(y)', 'Residual r₁ = y-F₀', 'Fit Tree h₁(x)→r₁', 'F₁ = F₀ + η·h₁'],
        active: 2,
        detail: 'Gradient boosting starts with a simple prediction and adds small scaled trees (learning rate η) to shrink residuals.',
        formula: 'F_m(x) = F_{m-1}(x) + η · h_m(x)',
      },
      {
        label: '4. Bias-Variance Payoff',
        nodes: ['RF: Low Variance', 'GBM: Low Bias', 'Watch Overfit M', 'Strong Tabular ML ✓'],
        active: 3,
        detail: 'Ensembles dominate tabular benchmarks; monitor validation loss to choose tree count M and learning rate η.',
      },
    ],
    labPrompt:
      'Implement a 3-stage Gradient Boosting regressor (fitting shallow decision stumps to residuals) and verify that MSE drops at every boosting stage.',
    starterCode: `# Week 7 Lab: Sequential Gradient Boosting on Residuals
xs = [1, 2, 3, 4, 5, 6]
ys = [2.0, 2.2, 2.5, 8.0, 8.4, 9.0]

def fit_stump(xs, residuals):
    best_t, best_err, best_vals = None, float("inf"), (0.0, 0.0)
    for t in [1.5, 2.5, 3.5, 4.5, 5.5]:
        left = [r for x, r in zip(xs, residuals) if x <= t]
        right = [r for x, r in zip(xs, residuals) if x > t]
        l_mean = sum(left) / len(left)
        r_mean = sum(right) / len(right)
        err = sum(((l_mean if x <= t else r_mean) - r) ** 2 for x, r in zip(xs, residuals))
        if err < best_err:
            best_err, best_t, best_vals = err, t, (l_mean, r_mean)
    return best_t, best_vals[0], best_vals[1]

lr = 0.5
preds = [sum(ys) / len(ys)] * len(ys)
mse0 = sum((y - p) ** 2 for y, p in zip(ys, preds)) / len(ys)
print(f"Stage 0 (Mean baseline): MSE = {mse0:.4f}")

for m in range(1, 4):
    residuals = [y - p for y, p in zip(ys, preds)]
    t, lv, rv = fit_stump(xs, residuals)
    preds = [p + lr * (lv if x <= t else rv) for x, p in zip(xs, preds)]
    mse = sum((y - p) ** 2 for y, p in zip(ys, preds)) / len(ys)
    print(f"Stage {m} (split x<={t}): MSE = {mse:.4f}")
`,
    labChecks: [
      {
        id: 'w7-stage0',
        label: 'Establish Stage 0 constant-mean baseline MSE',
        hint: 'Stage 0 MSE should be printed first.',
        verify: (_code, out) => out.includes('Stage 0 (Mean baseline): MSE ='),
      },
      {
        id: 'w7-stages',
        label: 'Run 3 sequential boosting stages fitting residuals',
        hint: 'Output should log Stage 1, Stage 2, and Stage 3.',
        verify: (_code, out) => out.includes('Stage 1') && out.includes('Stage 3'),
      },
      {
        id: 'w7-drop',
        label: 'Verify Stage 3 MSE drops sharply below 0.50',
        hint: 'Residual boosting should drive MSE down rapidly.',
        verify: (_code, out) => {
          const m = out.match(/Stage 3.*MSE = ([0-9.]+)/);
          return Boolean(m && Number(m[1]) < 0.5);
        },
      },
    ],
    quizzes: [
      {
        id: 'w7-q1',
        question: 'What is the primary mechanism by which Random Forests improve over plain Bagging of decision trees?',
        options: [
          'Randomly sampling a subset of features at each split to decorrelate trees and further reduce variance',
          'Training trees sequentially on residuals',
          'Removing all bootstrap sampling',
          'Using only 1 tree of depth 1',
        ],
        correctIndex: 0,
        explanation: 'Feature subsampling prevents every tree from making the exact same top splits, boosting ensemble diversity.',
      },
      {
        id: 'w7-q2',
        question: 'In Gradient Boosting for squared-error regression, what target does each new weak learner fit?',
        options: [
          'The residuals (y − ŷ) left over by the current ensemble',
          'The original raw labels y unchanged',
          'Random Gaussian noise',
          'The feature indices',
        ],
        correctIndex: 0,
        explanation: 'The negative gradient of ½(y − F(x))² with respect to F(x) is exactly the residual y − F(x).',
      },
      {
        id: 'w7-q3',
        question: 'Compared to Bagging (which mainly reduces variance), Boosting primarily reduces:',
        options: ['Bias (by sequentially combining weak learners)', 'Dataset size', 'Number of features', 'Inference speed'],
        correctIndex: 0,
        explanation: 'Boosting turns high-bias weak learners into a strong low-bias predictor (though too many stages can increase variance).',
      },
    ],
    productionNote:
      'In production, compare RandomForestClassifier, HistGradientBoostingClassifier (scikit-learn), and XGBoost with early stopping on a validation split.',
  },
};
