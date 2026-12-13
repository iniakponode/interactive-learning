export interface LabTestCase {
  id: string;
  label: string;
  hidden?: boolean;
  weight: number;
  assertionCode: string; // Python snippet executed after user code; raises AssertionError on failure
}

export interface WeeklyLabAssessment {
  week: number;
  title: string;
  prompt: string;
  starterCode: string;
  referenceSolution: string;
  hints: [string, string];
  testCases: LabTestCase[];
}

export const ML_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {
  1: {
    week: 1,
    title: 'Graded Lab 1: Majority-Class Baseline & Accuracy',
    prompt:
      'Implement `majority_baseline_accuracy(y_train, y_test)` that finds the most frequent label in `y_train` (breaking ties by smallest label) and returns the accuracy on `y_test` rounded to 4 decimals. Raise `ValueError` if either list is empty.',
    starterCode: `def majority_baseline_accuracy(y_train, y_test):
    # TODO: Raise ValueError if y_train or y_test is empty
    # TODO: Find majority class in y_train (tie-break by smallest label) and return accuracy on y_test
    pass
`,
    referenceSolution: `from collections import Counter

def majority_baseline_accuracy(y_train, y_test):
    if not y_train or not y_test:
        raise ValueError("Datasets must be non-empty")
    counts = Counter(y_train)
    majority = min(counts.keys(), key=lambda lbl: (-counts[lbl], lbl))
    correct = sum(1 for y in y_test if y == majority)
    return round(correct / len(y_test), 4)
`,
    hints: [
      'Use `collections.Counter(y_train)` and pick `min(counts.keys(), key=lambda lbl: (-counts[lbl], lbl))`.',
      'Compute `sum(1 for y in y_test if y == majority) / len(y_test)` and round to 4 decimals.',
    ],
    testCases: [
      { id: 't1', label: 'Predicts majority class and computes exact test accuracy', weight: 40, assertionCode: 'assert majority_baseline_accuracy([0,0,0,1], [0,1,0,0]) == 0.75' },
      { id: 't2', label: 'Breaks frequency ties deterministically by smallest label', weight: 30, assertionCode: 'assert majority_baseline_accuracy([1, 0, 1, 0], [0, 0, 1]) == 0.6667' },
      { id: 't3', label: 'Hidden: raises ValueError on empty train or test split', hidden: true, weight: 30, assertionCode: 'ok1=False\ntry:\n majority_baseline_accuracy([], [1])\nexcept ValueError:\n ok1=True\nok2=False\ntry:\n majority_baseline_accuracy([1], [])\nexcept ValueError:\n ok2=True\nassert ok1 and ok2' },
    ],
  },
  2: {
    week: 2,
    title: 'Graded Lab 2: Quadratic Gradient Descent Optimizer',
    prompt:
      'Implement `minimize_quadratic(a, b, x0, lr, steps)` that minimizes `f(x) = a * x**2 + b * x` using gradient descent `x <- x - lr * (2*a*x + b)` for `steps` iterations and returns `round(x, 6)`.',
    starterCode: `def minimize_quadratic(a, b, x0, lr, steps):
    # TODO: Run steps iterations of gradient descent on f(x) = a*x^2 + b*x
    # Return round(x, 6)
    pass
`,
    referenceSolution: `def minimize_quadratic(a, b, x0, lr, steps):
    x = float(x0)
    for _ in range(steps):
        grad = 2.0 * a * x + b
        x -= lr * grad
    return round(x, 6)
`,
    hints: [
      'The derivative of `f(x) = a*x^2 + b*x` with respect to `x` is `grad = 2 * a * x + b`.',
      'Update `x = x - lr * grad` inside `for _ in range(steps):` and return `round(x, 6)`.',
    ],
    testCases: [
      { id: 't1', label: 'Converges toward analytical minimum x* = -b / (2a)', weight: 40, assertionCode: 'x = minimize_quadratic(1.0, -6.0, 0.0, 0.1, 100)\nassert abs(x - 3.0) < 1e-4' },
      { id: 't2', label: 'Performs exact 1-step gradient update', weight: 30, assertionCode: 'assert minimize_quadratic(2.0, 4.0, 1.0, 0.1, 1) == 0.2' },
      { id: 't3', label: 'Hidden: handles 0 steps and negative minimum', hidden: true, weight: 30, assertionCode: 'assert minimize_quadratic(1.0, 4.0, 5.0, 0.1, 0) == 5.0\nassert abs(minimize_quadratic(1.0, 8.0, 2.0, 0.1, 120) - (-4.0)) < 1e-4' },
    ],
  },
  3: {
    week: 3,
    title: 'Graded Lab 3: Leakage-Aware Train-Only Z-Score Scaler',
    prompt:
      'Implement `standardize_train_test(train_vals, test_vals)` that fits `mean` and population `std` ONLY on `train_vals`, then transforms both `train_vals` and `test_vals` using `(v - mean) / std` (rounded to 4 decimals). If `std == 0`, return all `0.0`.',
    starterCode: `def standardize_train_test(train_vals, test_vals):
    # TODO: Compute mean and population std ONLY on train_vals (prevent data leakage!)
    # TODO: Return (scaled_train, scaled_test) rounded to 4 decimals
    pass
`,
    referenceSolution: `import math

def standardize_train_test(train_vals, test_vals):
    mean = sum(train_vals) / len(train_vals)
    var = sum((v - mean) ** 2 for v in train_vals) / len(train_vals)
    std = math.sqrt(var)
    if std == 0:
        return ([0.0 for _ in train_vals], [0.0 for _ in test_vals])
    s_train = [round((v - mean) / std, 4) for v in train_vals]
    s_test = [round((v - mean) / std, 4) for v in test_vals]
    return (s_train, s_test)
`,
    hints: [
      'Never include `test_vals` when computing `mean` and `var`—that would cause data leakage.',
      'Population standard deviation is `math.sqrt(sum((v - mean)**2 for v in train_vals) / len(train_vals))`.',
    ],
    testCases: [
      { id: 't1', label: 'Standardizes train to mean 0 and applies train params to test', weight: 40, assertionCode: 'tr, te = standardize_train_test([10, 20, 30], [40, 20])\nassert abs(sum(tr)) < 1e-3 and te == [2.4495, 0.0]' },
      { id: 't2', label: 'No data leakage: changing test values does not alter scaled train', weight: 30, assertionCode: 'tr1, _ = standardize_train_test([1, 2, 3], [100])\ntr2, _ = standardize_train_test([1, 2, 3], [-500])\nassert tr1 == tr2' },
      { id: 't3', label: 'Hidden: handles zero-variance constant feature safely', hidden: true, weight: 30, assertionCode: 'assert standardize_train_test([5, 5, 5], [5, 10]) == ([0.0, 0.0, 0.0], [0.0, 0.0])' },
    ],
  },
  4: {
    week: 4,
    title: 'Graded Lab 4: Simple OLS Linear Regression & RMSE',
    prompt:
      'Implement `fit_ols_1d(x, y)` returning `(slope, intercept)` via closed-form least squares, and `rmse(y_true, y_pred)` returning `round(sqrt(mean((yt - yp)^2)), 4)`.',
    starterCode: `def fit_ols_1d(x, y):
    # TODO: Compute closed-form OLS slope and intercept
    pass

def rmse(y_true, y_pred):
    # TODO: Return Root Mean Squared Error rounded to 4 decimals
    pass
`,
    referenceSolution: `import math

def fit_ols_1d(x, y):
    mx = sum(x) / len(x)
    my = sum(y) / len(y)
    num = sum((xi - mx) * (yi - my) for xi, yi in zip(x, y))
    den = sum((xi - mx) ** 2 for xi in x)
    slope = num / den
    intercept = my - slope * mx
    return (round(slope, 4), round(intercept, 4))

def rmse(y_true, y_pred):
    mse = sum((yt - yp) ** 2 for yt, yp in zip(y_true, y_pred)) / len(y_true)
    return round(math.sqrt(mse), 4)
`,
    hints: [
      'OLS slope is `sum((xi - mx)*(yi - my)) / sum((xi - mx)**2)` and intercept is `my - slope * mx`.',
      'RMSE is `math.sqrt(sum((yt - yp)**2 for yt, yp in zip(y_true, y_pred)) / len(y_true))`.',
    ],
    testCases: [
      { id: 't1', label: 'Recovers exact line y = 2x + 3 on noiseless data', weight: 40, assertionCode: 'assert fit_ols_1d([1, 2, 3, 4], [5, 7, 9, 11]) == (2.0, 3.0)' },
      { id: 't2', label: 'Computes RMSE accurately', weight: 30, assertionCode: 'assert rmse([3, -0.5, 2, 7], [2.5, 0.0, 2, 8]) == 0.6124' },
      { id: 't3', label: 'Hidden: handles negative slope and zero error', hidden: true, weight: 30, assertionCode: 'assert fit_ols_1d([0, 2, 4], [10, 6, 2]) == (-2.0, 10.0)\nassert rmse([1, 2], [1, 2]) == 0.0' },
    ],
  },
  5: {
    week: 5,
    title: 'Graded Lab 5: Sigmoid Probability & k-NN Classifier',
    prompt:
      'Implement `sigmoid(z)` returning `round(1 / (1 + exp(-z)), 6)` and `knn_predict(train_points, query, k)` where `train_points` is a list of `(features_tuple, label)`. Use Euclidean distance and return the majority class among the `k` nearest neighbours.',
    starterCode: `def sigmoid(z):
    # TODO: Return logistic sigmoid 1 / (1 + exp(-z)) rounded to 6 decimals
    pass

def knn_predict(train_points, query, k):
    # TODO: Find k nearest neighbours by Euclidean distance and return majority label
    pass
`,
    referenceSolution: `import math
from collections import Counter

def sigmoid(z):
    return round(1.0 / (1.0 + math.exp(-z)), 6)

def knn_predict(train_points, query, k):
    dists = []
    for feats, label in train_points:
        d = math.sqrt(sum((a - b) ** 2 for a, b in zip(feats, query)))
        dists.append((d, label))
    dists.sort(key=lambda item: item[0])
    top_k = [lbl for _, lbl in dists[:k]]
    counts = Counter(top_k)
    return min(counts.keys(), key=lambda lbl: (-counts[lbl], lbl))
`,
    hints: [
      'Use `math.exp(-z)` for `sigmoid(z)` and Euclidean distance `math.sqrt(sum((a - b)**2 ...))`.',
      'Sort `(distance, label)` pairs ascending, slice `[:k]`, and return the most common label.',
    ],
    testCases: [
      { id: 't1', label: 'sigmoid(0) == 0.5 and saturates monotonically', weight: 35, assertionCode: 'assert sigmoid(0) == 0.5 and sigmoid(2) == 0.880797 and sigmoid(-2) == 0.119203' },
      { id: 't2', label: 'k-NN classifies query point correctly for k=3', weight: 35, assertionCode: 'pts=[((0,0),0),((1,0),0),((0,1),0),((10,10),1),((9,10),1),((10,9),1)]\nassert knn_predict(pts, (0.5, 0.5), 3) == 0 and knn_predict(pts, (9.5, 9.5), 3) == 1' },
      { id: 't3', label: 'Hidden: handles 1-NN boundary case cleanly', hidden: true, weight: 30, assertionCode: 'pts=[((0,0),"A"),((2,0),"B"),((2.1,0),"B")]\nassert knn_predict(pts, (0.2, 0), 1) == "A" and knn_predict(pts, (1.5, 0), 3) == "B"' },
    ],
  },
  6: {
    week: 6,
    title: 'Graded Lab 6: Decision Tree Gini Impurity & Weighted Split',
    prompt:
      'Implement `gini_impurity(labels)` returning `1 - sum(p_c^2)` (return `0.0` for empty list) and `weighted_gini_split(left_labels, right_labels)` returning the weighted average Gini impurity of a binary split, both rounded to 4 decimals.',
    starterCode: `def gini_impurity(labels):
    # TODO: Return 1 - sum(p_i^2) rounded to 4 decimals (0.0 if empty)
    pass

def weighted_gini_split(left_labels, right_labels):
    # TODO: Return weighted average Gini impurity of left and right child nodes
    pass
`,
    referenceSolution: `from collections import Counter

def gini_impurity(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = Counter(labels)
    return round(1.0 - sum((c / n) ** 2 for c in counts.values()), 4)

def weighted_gini_split(left_labels, right_labels):
    n_left, n_right = len(left_labels), len(right_labels)
    total = n_left + n_right
    if total == 0:
        return 0.0
    g_left = gini_impurity(left_labels)
    g_right = gini_impurity(right_labels)
    return round((n_left / total) * g_left + (n_right / total) * g_right, 4)
`,
    hints: [
      'For a pure node (all same class), `sum(p_c^2) == 1`, so `gini_impurity == 0.0`.',
      'Weighted split Gini is `(len(left)/total)*gini(left) + (len(right)/total)*gini(right)`.',
    ],
    testCases: [
      { id: 't1', label: 'Pure node has Gini 0.0 and 50/50 binary node has Gini 0.5', weight: 35, assertionCode: 'assert gini_impurity([1,1,1]) == 0.0 and gini_impurity([0,0,1,1]) == 0.5' },
      { id: 't2', label: 'Computes weighted Gini for imperfect binary split', weight: 35, assertionCode: 'assert weighted_gini_split([0,0,0], [1,1,0]) == 0.2222' },
      { id: 't3', label: 'Hidden: multi-class Gini & perfect split == 0.0', hidden: true, weight: 30, assertionCode: 'assert gini_impurity(["A","B","C"]) == 0.6667\nassert weighted_gini_split([0,0], [1,1,1]) == 0.0' },
    ],
  },
  7: {
    week: 7,
    title: 'Graded Lab 7: Ensemble Majority Vote & Boosting Residual Update',
    prompt:
      'Implement `ensemble_majority_vote(model_preds)` where `model_preds` is a list of prediction lists (one per model) and returns the majority-vote prediction per sample. Also implement `boosting_step(y_true, y_pred, lr)` returning updated predictions `y_pred + lr * (y_true - y_pred)` rounded to 4 decimals.',
    starterCode: `def ensemble_majority_vote(model_preds):
    # TODO: Return per-sample majority vote across all models (tie-break by smallest label)
    pass

def boosting_step(y_true, y_pred, lr):
    # TODO: Return [round(p + lr * (t - p), 4) for t, p in zip(y_true, y_pred)]
    pass
`,
    referenceSolution: `from collections import Counter

def ensemble_majority_vote(model_preds):
    n_samples = len(model_preds[0])
    out = []
    for i in range(n_samples):
        votes = [m[i] for m in model_preds]
        counts = Counter(votes)
        best = min(counts.keys(), key=lambda lbl: (-counts[lbl], lbl))
        out.append(best)
    return out

def boosting_step(y_true, y_pred, lr):
    return [round(p + lr * (t - p), 4) for t, p in zip(y_true, y_pred)]
`,
    hints: [
      'Transpose across models at sample index `i`: `votes = [m[i] for m in model_preds]`.',
      'In squared-error gradient boosting, the negative gradient equals the residual `t - p`.',
    ],
    testCases: [
      { id: 't1', label: 'Aggregates 3-model ensemble predictions per sample', weight: 40, assertionCode: 'assert ensemble_majority_vote([[1,0,1],[1,1,0],[0,0,1]]) == [1,0,1]' },
      { id: 't2', label: 'Performs shrinkage residual boosting update', weight: 30, assertionCode: 'assert boosting_step([10.0, 20.0], [8.0, 22.0], 0.5) == [9.0, 21.0]' },
      { id: 't3', label: 'Hidden: deterministic tie-breaking & small learning rate', hidden: true, weight: 30, assertionCode: 'assert ensemble_majority_vote([[1,0],[0,1]]) == [0,0]\nassert boosting_step([5.0], [1.0], 0.1) == [1.4]' },
    ],
  },
  8: {
    week: 8,
    title: 'Graded Lab 8: K-Means Assignment & Centroid Update Step',
    prompt:
      'Implement `kmeans_step(points, centroids)` for 2D `(x, y)` points. Assign each point to its nearest centroid (Euclidean distance, tie-break by lowest centroid index), then recompute each centroid as the mean of its assigned points (keep old centroid if empty). Return `(assignments, new_centroids)` with coordinates rounded to 4 decimals.',
    starterCode: `def kmeans_step(points, centroids):
    # TODO: Assign each 2D point to nearest centroid index and compute updated centroids
    # Return (assignments, new_centroids)
    pass
`,
    referenceSolution: `def kmeans_step(points, centroids):
    k = len(centroids)
    assignments = []
    clusters = [[] for _ in range(k)]
    for x, y in points:
        best_i = min(
            range(k),
            key=lambda i: ((x - centroids[i][0]) ** 2 + (y - centroids[i][1]) ** 2, i),
        )
        assignments.append(best_i)
        clusters[best_i].append((x, y))
    new_centroids = []
    for i in range(k):
        if clusters[i]:
            mx = round(sum(p[0] for p in clusters[i]) / len(clusters[i]), 4)
            my = round(sum(p[1] for p in clusters[i]) / len(clusters[i]), 4)
            new_centroids.append((mx, my))
        else:
            new_centroids.append(centroids[i])
    return (assignments, new_centroids)
`,
    hints: [
      'Squared Euclidean distance `(x - cx)**2 + (y - cy)**2` has the exact same ordering as Euclidean distance.',
      'If a cluster receives no points, keep its previous centroid unchanged to avoid division by zero.',
    ],
    testCases: [
      { id: 't1', label: 'Assigns two well-separated clusters and updates centroids', weight: 45, assertionCode: 'pts=[(0,0),(2,0),(10,10),(12,10)]\na, c = kmeans_step(pts, [(0,1),(11,9)])\nassert a == [0,0,1,1] and c == [(1.0, 0.0), (11.0, 10.0)]' },
      { id: 't2', label: 'Preserves empty cluster centroid without crashing', weight: 25, assertionCode: 'a, c = kmeans_step([(0,0),(1,1)], [(0,0),(100,100)])\nassert a == [0,0] and c == [(0.5, 0.5), (100, 100)]' },
      { id: 't3', label: 'Hidden: handles 3 centroids cleanly', hidden: true, weight: 30, assertionCode: 'pts=[(0,0),(5,5),(10,0)]\na, c = kmeans_step(pts, [(0,1),(5,4),(9,0)])\nassert a == [0,1,2] and c == [(0.0, 0.0), (5.0, 5.0), (10.0, 0.0)]' },
    ],
  },
  9: {
    week: 9,
    title: 'Graded Lab 9: Numerically Stable Softmax & ReLU Layer',
    prompt:
      'Implement `relu_vec(xs)` returning `[max(0.0, x) for x in xs]` and numerically stable `softmax(logits)` subtracting `max(logits)` before exponentiating so large logits never overflow. Round softmax probabilities to 4 decimals.',
    starterCode: `def relu_vec(xs):
    # TODO: Apply ReLU elementwise
    pass

def softmax(logits):
    # TODO: Compute numerically stable softmax probabilities rounded to 4 decimals
    pass
`,
    referenceSolution: `import math

def relu_vec(xs):
    return [max(0.0, float(x)) for x in xs]

def softmax(logits):
    m = max(logits)
    exps = [math.exp(z - m) for z in logits]
    total = sum(exps)
    return [round(e / total, 4) for e in exps]
`,
    hints: [
      'Subtract `m = max(logits)` from every logit before calling `math.exp(z - m)` to prevent overflow.',
      'Divide each `e` by `sum(exps)` so all probabilities lie in `[0, 1]` and sum to `1.0`.',
    ],
    testCases: [
      { id: 't1', label: 'ReLU zeroes negatives and keeps positives', weight: 30, assertionCode: 'assert relu_vec([-3.5, 0, 2.2]) == [0.0, 0.0, 2.2]' },
      { id: 't2', label: 'Softmax produces valid probability distribution', weight: 40, assertionCode: 'p = softmax([2.0, 1.0, 0.1])\nassert p == [0.659, 0.2424, 0.0986] and abs(sum(p) - 1.0) < 1e-3' },
      { id: 't3', label: 'Hidden: shift-invariant & overflow-safe on huge logits [1000, 1000]', hidden: true, weight: 30, assertionCode: 'assert softmax([1000.0, 1000.0]) == [0.5, 0.5]' },
    ],
  },
  10: {
    week: 10,
    title: 'Graded Lab 10: Discounted Return & Tabular Q-Learning Update',
    prompt:
      'Implement `discounted_return(rewards, gamma)` computing `sum(gamma**t * r_t)` rounded to 4 decimals, and `q_update(q_sa, reward, max_next_q, alpha, gamma)` returning `round(q_sa + alpha * (reward + gamma * max_next_q - q_sa), 4)`.',
    starterCode: `def discounted_return(rewards, gamma):
    # TODO: Compute G_0 = r_0 + gamma*r_1 + gamma^2*r_2 + ... rounded to 4 decimals
    pass

def q_update(q_sa, reward, max_next_q, alpha, gamma):
    # TODO: Apply tabular Q-learning Bellman update rounded to 4 decimals
    pass
`,
    referenceSolution: `def discounted_return(rewards, gamma):
    total = 0.0
    power = 1.0
    for r in rewards:
        total += power * r
        power *= gamma
    return round(total, 4)

def q_update(q_sa, reward, max_next_q, alpha, gamma):
    td_target = reward + gamma * max_next_q
    return round(q_sa + alpha * (td_target - q_sa), 4)
`,
    hints: [
      'Accumulate `total += (gamma ** t) * r` for `t, r in enumerate(rewards)`.',
      'TD error is `(reward + gamma * max_next_q) - q_sa`; scale by `alpha` and add to `q_sa`.',
    ],
    testCases: [
      { id: 't1', label: 'Computes discounted episode return accurately', weight: 35, assertionCode: 'assert discounted_return([1, 0, 10], 0.9) == 9.1' },
      { id: 't2', label: 'Applies Bellman TD update correctly', weight: 35, assertionCode: 'assert q_update(2.0, 1.0, 5.0, 0.5, 0.9) == 3.75' },
      { id: 't3', label: 'Hidden: handles terminal step (max_next_q=0) & gamma=0', hidden: true, weight: 30, assertionCode: 'assert q_update(1.0, 10.0, 0.0, 0.2, 0.95) == 2.8\nassert discounted_return([5, 100], 0.0) == 5.0' },
    ],
  },
  11: {
    week: 11,
    title: 'Graded Lab 11: Bias-Variance & Overfitting Regime Classifier',
    prompt:
      'Implement `diagnose_fit(train_error, val_error, bayes_error)` returning `"underfitting"` if `train_error - bayes_error >= 0.10`, else `"overfitting"` if `val_error - train_error >= 0.10`, else `"good_fit"`.',
    starterCode: `def diagnose_fit(train_error, val_error, bayes_error):
    # TODO: Classify regime as "underfitting", "overfitting", or "good_fit"
    pass
`,
    referenceSolution: `def diagnose_fit(train_error, val_error, bayes_error):
    if train_error - bayes_error >= 0.10:
        return "underfitting"
    if val_error - train_error >= 0.10:
        return "overfitting"
    return "good_fit"
`,
    hints: [
      'High avoidable bias (`train_error - bayes_error >= 0.10`) indicates underfitting.',
      'Large generalization gap (`val_error - train_error >= 0.10`) with low training error indicates overfitting.',
    ],
    testCases: [
      { id: 't1', label: 'Detects high-bias underfitting regime', weight: 35, assertionCode: 'assert diagnose_fit(0.25, 0.27, 0.05) == "underfitting"' },
      { id: 't2', label: 'Detects high-variance overfitting regime', weight: 35, assertionCode: 'assert diagnose_fit(0.06, 0.22, 0.05) == "overfitting"' },
      { id: 't3', label: 'Hidden: detects well-generalizing good_fit & clear overfitting boundary', hidden: true, weight: 30, assertionCode: 'assert diagnose_fit(0.08, 0.11, 0.05) == "good_fit"\nassert diagnose_fit(0.05, 0.16, 0.05) == "overfitting"' },
    ],
  },
  12: {
    week: 12,
    title: 'Graded Lab 12: Confusion Matrix, Precision, Recall & F1',
    prompt:
      'Implement `binary_metrics(y_true, y_pred)` for binary `0/1` labels returning `{"tp", "fp", "tn", "fn", "precision", "recall", "f1"}` with float metrics rounded to 4 decimals (return `0.0` when a denominator is `0`).',
    starterCode: `def binary_metrics(y_true, y_pred):
    # TODO: Compute tp, fp, tn, fn, precision, recall, f1 (guard against 0 denominators)
    pass
`,
    referenceSolution: `def binary_metrics(y_true, y_pred):
    tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
    tn = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 0)
    fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0
    return {
        "tp": tp, "fp": fp, "tn": tn, "fn": fn,
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1": round(f1, 4),
    }
`,
    hints: [
      'Count `tp, fp, tn, fn` by zipping `y_true` and `y_pred`.',
      'Guard divisions: `precision = tp / (tp + fp) if (tp + fp) else 0.0`, and similarly for `recall` and `f1`.',
    ],
    testCases: [
      { id: 't1', label: 'Computes exact confusion counts & Precision/Recall/F1', weight: 45, assertionCode: 'm = binary_metrics([1,1,1,0,0,0], [1,1,0,1,0,0])\nassert m["tp"]==2 and m["fp"]==1 and m["tn"]==2 and m["fn"]==1 and m["precision"]==0.6667 and m["recall"]==0.6667 and m["f1"]==0.6667' },
      { id: 't2', label: 'Handles perfect classifier (F1 = 1.0)', weight: 25, assertionCode: 'assert binary_metrics([1,0,1], [1,0,1])["f1"] == 1.0' },
      { id: 't3', label: 'Hidden: safely returns 0.0 when model predicts all zeros', hidden: true, weight: 30, assertionCode: 'm = binary_metrics([1,1,0], [0,0,0])\nassert m["precision"] == 0.0 and m["recall"] == 0.0 and m["f1"] == 0.0' },
    ],
  },
  13: {
    week: 13,
    title: 'Graded Lab 13: Subgroup Fairness Audit (Demographic Parity Gap)',
    prompt:
      'Implement `demographic_parity_gap(y_pred, groups)` that computes each group’s positive prediction rate (`mean(y_pred == 1)`) and returns `round(max_rate - min_rate, 4)`.',
    starterCode: `def demographic_parity_gap(y_pred, groups):
    # TODO: Compute positive prediction rate per unique group and return round(max - min, 4)
    pass
`,
    referenceSolution: `def demographic_parity_gap(y_pred, groups):
    by_group = {}
    for p, g in zip(y_pred, groups):
        by_group.setdefault(g, []).append(p)
    rates = [sum(1 for x in vals if x == 1) / len(vals) for vals in by_group.values()]
    return round(max(rates) - min(rates), 4)
`,
    hints: [
      'Group predictions in a dictionary `by_group[g].append(p)`.',
      'Compute each group’s rate `sum(x == 1) / len(vals)`, then return `round(max(rates) - min(rates), 4)`.',
    ],
    testCases: [
      { id: 't1', label: 'Measures exact selection-rate disparity across two groups', weight: 40, assertionCode: 'assert demographic_parity_gap([1,1,1,0, 1,0,0,0], ["A","A","A","A","B","B","B","B"]) == 0.5' },
      { id: 't2', label: 'Returns 0.0 under perfect demographic parity', weight: 30, assertionCode: 'assert demographic_parity_gap([1,0,1,0], ["A","A","B","B"]) == 0.0' },
      { id: 't3', label: 'Hidden: supports 3+ subgroups accurately', hidden: true, weight: 30, assertionCode: 'assert demographic_parity_gap([1,1, 1,0, 0,0], ["G1","G1","G2","G2","G3","G3"]) == 1.0' },
    ],
  },
  14: {
    week: 14,
    title: 'Graded Lab 14: Integrated Capstone — Comparative CV Model Selector',
    prompt:
      'Implement `select_best_model(cv_scores)` where `cv_scores` maps `model_name -> list of fold scores`. Return `(best_name, mean_score, std_score)` picking the highest mean (breaking ties by lowest population std, then alphabetically by name), rounded to 4 decimals.',
    starterCode: `def select_best_model(cv_scores):
    # TODO: Compute mean & population std per model, select best by (-mean, std, name)
    # Return (best_name, round(mean, 4), round(std, 4))
    pass
`,
    referenceSolution: `import math

def select_best_model(cv_scores):
    stats = []
    for name, scores in cv_scores.items():
        mean = sum(scores) / len(scores)
        std = math.sqrt(sum((s - mean) ** 2 for s in scores) / len(scores))
        stats.append((name, mean, std))
    best_name, best_mean, best_std = min(stats, key=lambda row: (-round(row[1], 8), round(row[2], 8), row[0]))
    return (best_name, round(best_mean, 4), round(best_std, 4))
`,
    hints: [
      'Compute `mean` and population `std` for every model in `cv_scores.items()`.',
      'Use `min(stats, key=lambda r: (-round(r[1], 8), round(r[2], 8), r[0]))` to prefer highest mean, then lowest variance.',
    ],
    testCases: [
      { id: 't1', label: 'Selects highest mean CV model across 3 algorithm families', weight: 40, assertionCode: 'res = select_best_model({"LogReg": [0.80, 0.82, 0.81], "RF": [0.88, 0.90, 0.89], "SVM": [0.85, 0.84, 0.86]})\nassert res == ("RF", 0.89, 0.0082)' },
      { id: 't2', label: 'Breaks equal-mean ties by preferring lower fold variance', weight: 30, assertionCode: 'res = select_best_model({"NoisyTree": [0.70, 0.90], "StableRidge": [0.80, 0.80]})\nassert res == ("StableRidge", 0.8, 0.0)' },
      { id: 't3', label: 'Hidden: handles single-fold & alphabetical tie-break', hidden: true, weight: 30, assertionCode: 'assert select_best_model({"ZModel": [0.85], "AModel": [0.85]}) == ("AModel", 0.85, 0.0)' },
    ],
  },
};
