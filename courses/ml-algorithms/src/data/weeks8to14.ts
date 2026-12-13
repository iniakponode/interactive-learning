import { WeekLessonContent } from './weeks1to7';

export const WEEKS_8_TO_14: Record<number, WeekLessonContent> = {
  8: {
    week: 8,
    summary:
      'Discover hidden structure in unlabelled data using K-Means, Hierarchical Clustering, DBSCAN, Gaussian Mixture Models (GMMs), Principal Component Analysis (PCA), and Silhouette validation.',
    concepts: [
      {
        heading: 'Clustering Algorithms & Trade-Offs',
        body: 'Unsupervised clustering groups unlabelled points by similarity, but different algorithms make very different geometric assumptions.',
        bullets: [
          'K-Means: Iteratively assigns points to nearest centroid and updates centroids to minimize within-cluster inertia. Fast, but assumes spherical clusters and requires choosing k (use k-means++ initialization).',
          'Hierarchical Clustering: Builds a tree (dendrogram) bottom-up (agglomerative) with single/complete/Ward linkage — no need to pre-specify k.',
          'DBSCAN: Density-based clustering (ε, minPts) discovers arbitrary-shaped clusters and explicitly labels sparse outliers as noise (-1).',
          'Gaussian Mixture Models (GMM): Soft probabilistic clustering via Expectation-Maximization (EM), allowing elliptical covariances.',
        ],
      },
      {
        heading: 'PCA Dimensionality Reduction & Silhouette Score',
        body: 'Principal Component Analysis (PCA) centers features and projects data onto orthogonal directions (eigenvectors of the covariance matrix) capturing maximum variance. Silhouette score s(i) = (b(i) − a(i)) / max(a(i), b(i)) ∈ [−1, +1] measures cluster cohesion vs. separation.',
        callout:
          'Always standardize features before PCA when variables have different units (e.g., income in Naira vs. age in years); otherwise the largest-scale column dominates PC1.',
      },
    ],
    animationTitle: 'K-Means Lloyd Iteration & PCA Variance Projection',
    animationSubtitle: 'Alternating cluster assignment and centroid updates until convergence.',
    animationSteps: [
      {
        label: '1. Initialize Centroids',
        nodes: ['Unlabelled X', 'Pick k Seeds (k++)', 'Assign Nearest', 'Update Means'],
        active: 0,
        detail: 'Select k initial centroids (k-means++ spreads seeds apart to avoid poor local minima).',
      },
      {
        label: '2. Assignment Step',
        nodes: ['Compute ‖x_i - μ_c‖₂', 'Label Nearest c*', 'Partition Space', 'Voronoi Cells'],
        active: 1,
        detail: 'Assign every data point x_i to its closest current centroid μ_c.',
        formula: 'c_i = argmin_c ‖x_i - μ_c‖₂²',
      },
      {
        label: '3. Centroid Update',
        nodes: ['Recompute μ_c', 'Mean of Cluster c', 'Inertia Drops', 'Repeat Until Stable'],
        active: 2,
        detail: 'Move each centroid to the arithmetic mean of its assigned points; inertia decreases monotonically.',
      },
      {
        label: '4. PCA & Silhouette',
        nodes: ['Center X - μ', 'Top Eigenvector PC1', 'Silhouette ∈ [-1,1]', 'Validated ✓'],
        active: 3,
        detail: 'Project onto top principal components for visualization and validate cluster separation via silhouette score.',
      },
    ],
    labPrompt:
      'Implement 1D/2D K-Means clustering (k=2) from scratch in Python, compute final centroids and within-cluster inertia, and verify cluster separation.',
    starterCode: `# Week 8 Lab: K-Means Clustering & Inertia in Pure Python
import math

points = [
    (1.0, 1.2), (1.3, 0.9), (0.8, 1.5),
    (8.0, 8.2), (8.5, 7.9), (7.8, 8.4),
]

centroids = [(1.0, 1.0), (8.0, 8.0)]
for it in range(5):
    clusters = [[], []]
    for p in points:
        d0 = math.hypot(p[0] - centroids[0][0], p[1] - centroids[0][1])
        d1 = math.hypot(p[0] - centroids[1][0], p[1] - centroids[1][1])
        clusters[0 if d0 <= d1 else 1].append(p)
    centroids = [
        (sum(p[0] for p in c) / len(c), sum(p[1] for p in c) / len(c))
        for c in clusters
    ]

inertia = 0.0
for idx, c in enumerate(clusters):
    cx, cy = centroids[idx]
    inertia += sum((p[0] - cx) ** 2 + (p[1] - cy) ** 2 for p in c)

print(f"Centroid 0: ({centroids[0][0]:.2f}, {centroids[0][1]:.2f}) | size={len(clusters[0])}")
print(f"Centroid 1: ({centroids[1][0]:.2f}, {centroids[1][1]:.2f}) | size={len(clusters[1])}")
print(f"Total Inertia: {inertia:.4f}")
`,
    labChecks: [
      {
        id: 'w8-c0',
        label: 'Converge Centroid 0 near (1.03, 1.20) with 3 points',
        hint: 'First cluster holds the three points near (1, 1).',
        verify: (_code, out) => out.includes('Centroid 0:') && out.includes('size=3'),
      },
      {
        id: 'w8-c1',
        label: 'Converge Centroid 1 near (8.10, 8.17) with 3 points',
        hint: 'Second cluster holds the three points near (8, 8).',
        verify: (_code, out) => out.includes('Centroid 1:') && out.includes('8.10'),
      },
      {
        id: 'w8-inertia',
        label: 'Compute low final within-cluster inertia (< 1.0)',
        hint: 'Well-separated tight clusters have low sum of squared distances.',
        verify: (_code, out) => {
          const m = out.match(/Total Inertia: ([0-9.]+)/);
          return Boolean(m && Number(m[1]) < 1.0);
        },
      },
    ],
    quizzes: [
      {
        id: 'w8-q1',
        question: 'Which clustering algorithm can discover crescent-shaped clusters and explicitly label sparse outliers as noise?',
        options: ['K-Means', 'DBSCAN', 'Linear Regression', 'PCA'],
        correctIndex: 1,
        explanation: 'DBSCAN groups dense neighbourhoods (ε, minPts) rather than spherical centroids, isolating low-density outliers.',
      },
      {
        id: 'w8-q2',
        question: 'What does Principal Component Analysis (PCA) maximize when choosing the first principal component PC1?',
        options: [
          'The variance of the projected data along a unit-length orthogonal axis',
          'Classification accuracy on test labels',
          'The number of clusters k',
          'L1 weight sparsity',
        ],
        correctIndex: 0,
        explanation: 'PCA is unsupervised and finds orthogonal directions maximizing retained data variance.',
      },
      {
        id: 'w8-q3',
        question: 'A Silhouette score close to +1.0 indicates that a data point is:',
        options: [
          'Well matched to its own cluster and clearly separated from neighbouring clusters',
          'Assigned to the wrong cluster',
          'Located exactly on a cluster boundary',
          'An anomaly',
        ],
        correctIndex: 0,
        explanation: 'When intra-cluster distance a(i) ≪ nearest-cluster distance b(i), s(i) = (b − a)/max(a,b) approaches +1.',
      },
    ],
    productionNote:
      'In scikit-learn, use KMeans(init="k-means++"), DBSCAN, GaussianMixture, PCA, and silhouette_score on standardized features.',
  },

  9: {
    week: 9,
    summary:
      'Understand perceptrons, multilayer neural networks (MLPs), nonlinear activations (ReLU/sigmoid/tanh), forward propagation, backpropagation via the chain rule, and regularization.',
    concepts: [
      {
        heading: 'From Perceptrons to Multilayer Networks (MLPs)',
        body: 'A single perceptron computes a linear boundary and cannot solve nonlinearly separable problems like XOR. Stacking hidden layers with nonlinear activation functions (ReLU max(0, z), sigmoid, tanh) enables universal function approximation.',
        callout:
          'Without nonlinear activation functions, stacking 100 linear layers collapses mathematically into a single linear transformation!',
      },
      {
        heading: 'Forward Propagation, Backpropagation & Regularization',
        body: 'Forward propagation maps inputs through layers to compute loss L(ŷ, y). Backpropagation applies the multivariable chain rule backward from output to input to compute every ∂L/∂W and ∂L/∂b efficiently. Regularizers (L2 weight decay, Dropout, Early Stopping) prevent deep networks from overfitting.',
        bullets: [
          'ReLU reduces vanishing gradients compared to deep stacks of sigmoids.',
          'Always monitor both training loss and validation loss to spot overfitting early.',
        ],
      },
    ],
    animationTitle: 'Neural Network Forward Pass & Backpropagation Loop',
    animationSubtitle: 'How errors flow backward via the chain rule to update hidden and output weights.',
    animationSteps: [
      {
        label: '1. Forward Hidden Layer',
        nodes: ['Input x', 'z₁ = W₁x + b₁', 'h = σ(z₁)', 'Output ŷ'],
        active: 0,
        detail: 'Multiply inputs by hidden weights, add bias, and apply a nonlinear activation function.',
        formula: 'h = activation(W₁x + b₁)',
      },
      {
        label: '2. Compute Output & Loss',
        nodes: ['Hidden h', 'ŷ = σ(W₂h + b₂)', 'Loss L(ŷ, y)', 'Measure Error'],
        active: 1,
        detail: 'Compute network prediction ŷ and evaluate squared-error or cross-entropy loss against target y.',
      },
      {
        label: '3. Backprop Gradients',
        nodes: ['∂L/∂ŷ', '→ ∂L/∂W₂', '→ ∂L/∂h', '→ ∂L/∂W₁'],
        active: 2,
        detail: 'Backpropagation reuses upstream derivatives via the chain rule to compute gradients for every layer.',
        formula: '∂L/∂W₁ = (∂L/∂ŷ)(∂ŷ/∂h)(∂h/∂W₁)',
      },
      {
        label: '4. Optimizer Step & Val',
        nodes: ['W ← W - η∇W', 'Check Val Loss', 'Early Stopping', 'Converged ✓'],
        active: 3,
        detail: 'Update weights with SGD/Adam and track validation loss to prevent overfitting.',
      },
    ],
    labPrompt:
      'Train a 2-layer MLP from scratch in pure Python using backpropagation to solve the nonlinear XOR problem, and verify all 4 XOR predictions.',
    starterCode: `# Week 9 Lab: 2-Layer MLP with Backpropagation Solving XOR
import math, random

random.seed(42)
sig = lambda z: 1.0 / (1.0 + math.exp(-z))
dsig = lambda a: a * (1.0 - a)

data = [([0, 0], 0), ([0, 1], 1), ([1, 0], 1), ([1, 1], 0)]

# 2 inputs -> 2 hidden -> 1 output
w1 = [[random.uniform(-1, 1) for _ in range(2)] for _ in range(2)]
b1 = [0.0, 0.0]
w2 = [random.uniform(-1, 1) for _ in range(2)]
b2 = 0.0
lr = 0.8

for epoch in range(2500):
    total_loss = 0.0
    for x, y in data:
        h = [sig(w1[j][0]*x[0] + w1[j][1]*x[1] + b1[j]) for j in range(2)]
        yhat = sig(w2[0]*h[0] + w2[1]*h[1] + b2)
        err = yhat - y
        total_loss += 0.5 * err * err

        d_out = err * dsig(yhat)
        d_h = [d_out * w2[j] * dsig(h[j]) for j in range(2)]

        for j in range(2):
            w2[j] -= lr * d_out * h[j]
            w1[j][0] -= lr * d_h[j] * x[0]
            w1[j][1] -= lr * d_h[j] * x[1]
            b1[j] -= lr * d_h[j]
        b2 -= lr * d_out

print(f"Final XOR loss: {total_loss:.5f}")
for x, y in data:
    h = [sig(w1[j][0]*x[0] + w1[j][1]*x[1] + b1[j]) for j in range(2)]
    pred = sig(w2[0]*h[0] + w2[1]*h[1] + b2)
    print(f"XOR{x} -> prob={pred:.3f}, pred={1 if pred >= 0.5 else 0} (true={y})")
`,
    labChecks: [
      {
        id: 'w9-loss',
        label: 'Drive XOR training loss below 0.05 via backpropagation',
        hint: 'Backprop updates should converge cleanly within 2500 epochs.',
        verify: (_code, out) => {
          const m = out.match(/Final XOR loss: ([0-9.]+)/);
          return Boolean(m && Number(m[1]) < 0.05);
        },
      },
      {
        id: 'w9-xor-01',
        label: 'Predict XOR[0, 1] = 1 and XOR[1, 0] = 1',
        hint: 'Check predictions for the two positive XOR inputs.',
        verify: (_code, out) => out.includes('XOR[0, 1]') && out.includes('pred=1 (true=1)'),
      },
      {
        id: 'w9-xor-00',
        label: 'Predict XOR[0, 0] = 0 and XOR[1, 1] = 0',
        hint: 'Check predictions for the two negative XOR inputs.',
        verify: (_code, out) => out.includes('XOR[1, 1]') && out.includes('pred=0 (true=0)'),
      },
    ],
    quizzes: [
      {
        id: 'w9-q1',
        question: 'Why can a single-layer perceptron NOT solve the XOR problem?',
        options: [
          'XOR is not linearly separable, and a single perceptron can only draw a single linear hyperplane',
          'XOR has floating-point inputs',
          'Perceptrons cannot use bias terms',
          'XOR requires 1000 input dimensions',
        ],
        correctIndex: 0,
        explanation: 'No single straight line can separate (0,0),(1,1) from (0,1),(1,0); a nonlinear hidden layer solves it.',
      },
      {
        id: 'w9-q2',
        question: 'What mathematical rule is backpropagation built upon?',
        options: ['The chain rule of calculus', 'Bayes theorem', 'The Euclidean algorithm', 'K-means assignment'],
        correctIndex: 0,
        explanation: 'Backpropagation systematically applies the chain rule from output loss backward through each layer.',
      },
      {
        id: 'w9-q3',
        question: 'What happens if you stack 5 neural network layers using ONLY linear activations f(z) = z?',
        options: [
          'The entire 5-layer network collapses mathematically into a single linear transformation',
          'It gains exponential nonlinear capacity',
          'It eliminates overfitting completely',
          'It becomes a decision tree',
        ],
        correctIndex: 0,
        explanation: 'A product of linear matrices W₅W₄W₃W₂W₁x is still just one linear matrix W_eff x.',
      },
    ],
    productionNote:
      'In PyTorch, define an nn.Module subclass, compute loss, call loss.backward() for automatic differentiation, and update with torch.optim.Adam.',
  },

  10: {
    week: 10,
    summary:
      'Formulate sequential decision problems as Markov Decision Processes (MDPs), distinguish model-based (Value/Policy Iteration) from model-free methods, and implement Tabular Q-Learning.',
    concepts: [
      {
        heading: 'Markov Decision Processes (MDPs) & Bellman Equations',
        body: 'An MDP is defined by (S, A, P, R, γ): states S, actions A, transition probabilities P(s′|s,a), rewards R, and discount factor γ ∈ [0, 1). Discounting prioritizes immediate rewards and ensures finite cumulative returns G_t = Σ γ^k R_{t+k+1}.',
        bullets: [
          'Model-Based (Value/Policy Iteration): Assumes known transition model P(s′|s,a) and computes Bellman backups directly.',
          'Model-Free (Q-Learning): Learns action-values Q(s, a) purely from environment interaction without knowing P(s′|s,a).',
        ],
      },
      {
        heading: 'Tabular Q-Learning & Exploration vs. Exploitation',
        body: 'Q-learning is an off-policy temporal-difference (TD) algorithm updating Q(s,a) ← Q(s,a) + α [r + γ max_{a′} Q(s′, a′) − Q(s,a)]. An ε-greedy policy explores random actions with probability ε and exploits argmax_a Q(s,a) with probability 1 − ε.',
        callout:
          'Without exploration (ε = 0), an agent can get stuck forever in a suboptimal action and never discover a higher-reward goal!',
      },
    ],
    animationTitle: 'Reinforcement Learning MDP & Q-Learning Update Loop',
    animationSubtitle: 'Agent-environment interaction driving Bellman TD updates.',
    animationSteps: [
      {
        label: '1. Observe State s',
        nodes: ['State s', 'ε-Greedy Policy', 'Action a', 'Environment'],
        active: 0,
        detail: 'The agent observes its current state s in the grid-world environment.',
      },
      {
        label: '2. Choose Action (ε-Greedy)',
        nodes: ['Explore (prob ε)', 'Exploit (1-ε)', 'Execute Action a', 'Next (s′, r)'],
        active: 1,
        detail: 'Balance exploration of untried actions against exploitation of current best Q-values.',
      },
      {
        label: '3. TD Target & Error',
        nodes: ['Reward r', '+ γ max Q(s′,a′)', 'TD Target y', 'δ = y - Q(s,a)'],
        active: 2,
        detail: 'Compute the Bellman bootstrap target combining immediate reward r and discounted best future value.',
        formula: 'δ = r + γ max_{a′} Q(s′, a′) - Q(s, a)',
      },
      {
        label: '4. Update Q-Table',
        nodes: ['Q(s,a) += α·δ', 'Decay ε', 'Optimal Policy π*', 'Goal Reached ✓'],
        active: 3,
        detail: 'Nudge Q(s,a) toward the TD target; over episodes, greedy actions converge to the optimal path π*.',
      },
    ],
    labPrompt:
      'Implement tabular Q-Learning on a 1D 5-state corridor (states 0..4, goal at state 4 with reward +10) and verify the agent learns to move right from every state.',
    starterCode: `# Week 10 Lab: Tabular Q-Learning in a 5-State Grid Corridor
import random

random.seed(7)
# States 0, 1, 2, 3 -> Goal at state 4 (+10 reward), Actions: 0=Left, 1=Right
Q = [[0.0, 0.0] for _ in range(5)]
alpha, gamma, eps = 0.2, 0.9, 0.2

for ep in range(200):
    s = 0
    while s != 4:
        if random.random() < eps:
            a = random.choice([0, 1])
        else:
            a = 0 if Q[s][0] > Q[s][1] else 1
        ns = max(0, s - 1) if a == 0 else min(4, s + 1)
        r = 10.0 if ns == 4 else -0.1
        best_next = 0.0 if ns == 4 else max(Q[ns])
        Q[s][a] += alpha * (r + gamma * best_next - Q[s][a])
        s = ns

policy = ["RIGHT" if Q[s][1] > Q[s][0] else "LEFT" for s in range(4)]
print("Learned Q(3, RIGHT):", round(Q[3][1], 2))
print("Learned Q(0, RIGHT):", round(Q[0][1], 2))
print("Optimal Policy (states 0..3):", policy)
`,
    labChecks: [
      {
        id: 'w10-q3',
        label: 'Learn Q(3, RIGHT) close to +10.0',
        hint: 'State 3 moving right reaches goal state 4 directly (+10).',
        verify: (_code, out) => out.includes('Learned Q(3, RIGHT): 10.0'),
      },
      {
        id: 'w10-q0',
        label: 'Propagate discounted reward back to Q(0, RIGHT) > 5.0',
        hint: 'Bellman backups propagate future value backward through states 3→2→1→0.',
        verify: (_code, out) => {
          const m = out.match(/Learned Q\(0, RIGHT\): ([0-9.]+)/);
          return Boolean(m && Number(m[1]) > 5.0);
        },
      },
      {
        id: 'w10-policy',
        label: 'Recover optimal policy RIGHT for all states 0..3',
        hint: 'Policy list should contain four RIGHT actions.',
        verify: (_code, out) => out.includes("['RIGHT', 'RIGHT', 'RIGHT', 'RIGHT']"),
      },
    ],
    quizzes: [
      {
        id: 'w10-q1',
        question: 'Why is Q-Learning classified as a model-free reinforcement learning algorithm?',
        options: [
          'It learns optimal action-values directly from experience (s, a, r, s′) without needing transition probabilities P(s′|s,a)',
          'It has no Q-table or parameters',
          'It only works on supervised datasets',
          'It sets discount factor γ = 0 always',
        ],
        correctIndex: 0,
        explanation: 'Model-free RL bypasses explicit environment transition dynamics and learns directly from sampled transitions.',
      },
      {
        id: 'w10-q2',
        question: 'What happens if the discount factor γ is set to 0 in an MDP?',
        options: [
          'The agent becomes completely myopic, caring only about immediate reward r and ignoring all future rewards',
          'The agent values rewards 100 steps away equally to immediate rewards',
          'The Q-table cannot be updated',
          'Exploration rate ε becomes 1.0',
        ],
        correctIndex: 0,
        explanation: 'When γ = 0, r + 0·max Q(s′, a′) = r, so future returns carry zero weight.',
      },
      {
        id: 'w10-q3',
        question: 'What dilemma does an ε-greedy policy resolve?',
        options: [
          'Exploration (trying uncertain actions to discover better rewards) vs. Exploitation (picking the best known action)',
          'Overfitting vs. standardization',
          'Precision vs. recall',
          'Bagging vs. PCA',
        ],
        correctIndex: 0,
        explanation: 'ε-greedy ensures continued exploration while predominantly exploiting high-value actions.',
      },
    ],
    productionNote:
      'For large or continuous state spaces where a tabular Q-table explodes, value-function approximation (Deep Q-Networks, DQN) replaces the table with a neural network.',
  },

  11: {
    week: 11,
    summary:
      'Explain why low training error never guarantees generalization: study hypothesis spaces, Empirical Risk Minimization (ERM), the Bias-Variance Trade-Off, VC dimension, and learning curves.',
    concepts: [
      {
        heading: 'Empirical Risk vs. Expected Risk & VC Dimension',
        body: 'We want to minimize Expected Risk R(h) = E_{(x,y)~D}[L(h(x), y)] on the true unseen distribution D, but we can only observe Empirical Risk R_emp(h) on a finite training sample. Vapnik-Chervonenkis (VC) dimension measures the capacity of a hypothesis space H (the largest set of points H can shatter for all binary labellings).',
        callout:
          'Higher VC dimension lets H fit more complex patterns, but widens the statistical generalization gap |R(h) − R_emp(h)| unless sample size n grows correspondingly.',
      },
      {
        heading: 'Bias-Variance Decomposition & Learning Curves',
        body: 'For squared error, expected test error decomposes into Bias² + Variance + Irreducible Noise (σ²).',
        bullets: [
          'Underfitting (High Bias): Both training error and validation error stay high; adding more data rarely fixes it — increase model capacity or add better features.',
          'Overfitting (High Variance): Training error is very low while validation error is much higher — collect more training data, add regularization, or reduce complexity.',
        ],
      },
    ],
    animationTitle: 'Bias-Variance Trade-Off & Learning Curve Diagnosis',
    animationSubtitle: 'Diagnosing underfitting vs. overfitting from train/validation curves.',
    animationSteps: [
      {
        label: '1. Underfitting (High Bias)',
        nodes: ['Simple Model', 'Train Err: High', 'Val Err: High', 'Increase Capacity'],
        active: 0,
        detail: 'A hypothesis space too rigid to capture the true signal yields high error on both train and validation sets.',
      },
      {
        label: '2. Sweet Spot (Balanced)',
        nodes: ['Matched Capacity', 'Train Err: Low', 'Val Err: Minimum', 'Best Generalization ✓'],
        active: 1,
        detail: 'At optimal complexity, bias and variance balance to minimize expected risk on unseen data.',
        formula: 'E[Err] = Bias² + Variance + σ²',
      },
      {
        label: '3. Overfitting (High Var)',
        nodes: ['Excess VC Capacity', 'Train Err ≈ 0', 'Val Err Spikes!', 'Huge Gen Gap'],
        active: 2,
        detail: 'Excessive complexity memorizes training noise, driving training error to 0 while test error degrades.',
      },
      {
        label: '4. Remediation Strategy',
        nodes: ['More Data n↑', 'Regularize λ↑', 'Prune / Ensemble', 'Shrink Gap ✓'],
        active: 3,
        detail: 'Learning curves reveal whether collecting more samples or regularizing complexity will improve generalization.',
      },
    ],
    labPrompt:
      'Simulate a Bias-Variance experiment across 3 model complexity levels (constant, linear, high-variance memorizer) over 20 random training samples to observe bias² vs. variance.',
    starterCode: `# Week 11 Lab: Empirical Bias-Variance Trade-Off Simulation
import random

random.seed(123)
# True function f(x) = 2x + 1 at test point x_test = 3.0 -> true y = 7.0
x_test, f_true = 3.0, 7.0

const_preds, lin_preds, noisy_preds = [], [], []
for _ in range(30):
    xs = [1.0, 2.0, 4.0, 5.0]
    ys = [2.0 * x + 1.0 + random.gauss(0, 0.8) for x in xs]
    # 1. High-bias constant predictor (mean of ys)
    const_preds.append(sum(ys) / len(ys))
    # 2. Matched linear OLS predictor
    mx, my = sum(xs)/len(xs), sum(ys)/len(ys)
    slope = sum((x - mx)*(y - my) for x, y in zip(xs, ys)) / sum((x - mx)**2 for x in xs)
    intercept = my - slope * mx
    lin_preds.append(slope * x_test + intercept)
    # 3. High-variance 1-NN memorizer (nearest x=2 or x=4)
    noisy_preds.append(ys[1])

def bv(preds):
    mean_p = sum(preds) / len(preds)
    bias2 = (mean_p - f_true) ** 2
    var = sum((p - mean_p) ** 2 for p in preds) / len(preds)
    return bias2, var, bias2 + var

for name, preds in [("Constant (High Bias)", const_preds), ("Linear (Balanced)  ", lin_preds), ("1-NN (High Var)    ", noisy_preds)]:
    b2, v, tot = bv(preds)
    print(f"{name} | Bias^2={b2:.3f}, Var={v:.3f}, Total={tot:.3f}")
`,
    labChecks: [
      {
        id: 'w11-all3',
        label: 'Report Bias², Variance, and Total error for all 3 models',
        hint: 'All three complexity tiers should print cleanly.',
        verify: (_code, out) =>
          out.includes('Constant (High Bias)') &&
          out.includes('Linear (Balanced)') &&
          out.includes('1-NN (High Var)'),
      },
      {
        id: 'w11-lin-best',
        label: 'Verify balanced linear model has lowest total error',
        hint: 'Linear model matches true signal f(x)=2x+1 with low bias and low variance.',
        verify: (_code, out) => {
          const mLin = out.match(/Linear.*Total=([0-9.]+)/);
          const mNN = out.match(/1-NN.*Total=([0-9.]+)/);
          return Boolean(mLin && mNN && Number(mLin[1]) < Number(mNN[1]));
        },
      },
      {
        id: 'w11-var-check',
        label: 'Confirm 1-NN exhibits substantially higher variance than linear fit',
        hint: 'Check Var column for 1-NN vs. Linear.',
        verify: (_code, out) => {
          const mLin = out.match(/Linear.*Var=([0-9.]+)/);
          const mNN = out.match(/1-NN.*Var=([0-9.]+)/);
          return Boolean(mLin && mNN && Number(mNN[1]) > Number(mLin[1]));
        },
      },
    ],
    quizzes: [
      {
        id: 'w11-q1',
        question: 'If a learning curve shows BOTH training error and validation error plateauing at a high value, the model is:',
        options: [
          'Underfitting (high bias) — adding more data alone will not fix it',
          'Overfitting (high variance)',
          'Achieving zero expected risk',
          'Suffering from infinite VC dimension',
        ],
        correctIndex: 0,
        explanation: 'High training and validation error converging together is the classic signature of high bias (underfitting).',
      },
      {
        id: 'w11-q2',
        question: 'What is the VC dimension of linear classifiers (hyperplanes) in 2D space ℝ²?',
        options: ['1', '2', '3', 'Infinite'],
        correctIndex: 2,
        explanation: 'A line in ℝ² can shatter any 3 non-collinear points (all 2³ = 8 labellings) but cannot shatter 4 points (XOR), so VC = d + 1 = 3.',
      },
      {
        id: 'w11-q3',
        question: 'Why does Empirical Risk Minimization (ERM) without regularization often fail on small, noisy datasets?',
        options: [
          'A high-capacity hypothesis can achieve zero empirical risk by memorizing noise, causing poor expected risk on unseen data',
          'ERM cannot compute training loss',
          'ERM ignores training labels',
          'Regularization always increases training accuracy to 100%',
        ],
        correctIndex: 0,
        explanation: 'Structural risk minimization adds a complexity penalty to prevent ERM from overfitting finite noisy samples.',
      },
    ],
    productionNote:
      'Use sklearn.model_selection.learning_curve and validation_curve to diagnose bias vs. variance systematically before tuning.',
  },

  12: {
    week: 12,
    summary:
      'Design defensible evaluation protocols using Stratified & Time-Aware Cross-Validation, Confusion Matrix metrics, ROC-AUC vs. PR-AUC, threshold selection, and untouched test evaluation.',
    concepts: [
      {
        heading: 'Cross-Validation & Splitting Protocols',
        body: 'A single random split can be noisy. k-Fold Cross-Validation averages validation scores across k folds for more reliable model selection — while keeping a separate untouched Test Set for final reporting only.',
        bullets: [
          'Stratified k-Fold: Preserves class proportions in every fold (essential for imbalanced classification).',
          'Time-Series Split (Expanding Window): Always trains on past timestamps and validates on future timestamps to prevent temporal leakage.',
          'Group k-Fold: Keeps all records from the same patient/student in one fold so the model does not memorize subject IDs.',
        ],
      },
      {
        heading: 'ROC-AUC, PR-AUC & Decision Threshold Tuning',
        body: 'Probabilistic classifiers separate ranking quality from decision thresholds. ROC-AUC plots TPR vs. FPR across all thresholds; Precision-Recall AUC (PR-AUC) is far more informative under severe class imbalance where True Negatives dominate.',
        callout:
          'Never tune hyperparameters or decision thresholds on the final test set! Tune on validation/CV folds, then evaluate ONCE on the untouched test set.',
      },
    ],
    animationTitle: 'Defensible Cross-Validation & Threshold Selection Protocol',
    animationSubtitle: 'Separating hyperparameter tuning (CV) from final untouched test evaluation.',
    animationSteps: [
      {
        label: '1. Lock Final Test Set',
        nodes: ['Full Dataset', 'Dev Set (80%)', 'Test Set (20%)', 'Touch ONCE!'],
        active: 0,
        detail: 'Lock away the test set immediately so hyperparameter tuning never overfits test examples.',
      },
      {
        label: '2. Stratified k-Fold CV',
        nodes: ['Fold 1 Val', 'Fold 2 Val', 'Fold 3..k Val', 'Mean ± Std CV'],
        active: 1,
        detail: 'Fit preprocessing + model strictly inside each training fold and average validation metrics across all k folds.',
      },
      {
        label: '3. Sweep Threshold τ',
        nodes: ['τ = 0.3 (High Recall)', 'τ = 0.5 (Default)', 'τ = 0.7 (High Prec)', 'Pick Best F1 / Cost'],
        active: 2,
        detail: 'Choose the operating threshold τ on validation probabilities to match domain false-positive vs. false-negative costs.',
        formula: 'F1 = 2 · (Precision · Recall) / (Precision + Recall)',
      },
      {
        label: '4. Final Test Report',
        nodes: ['Refit on Full Dev', 'Predict Test ONCE', 'Report CI + AUC', 'Defensible ✓'],
        active: 3,
        detail: 'Refit the chosen pipeline on the full development set and report final unbiased metrics on the test set.',
      },
    ],
    labPrompt:
      'Compute a confusion matrix, Precision, Recall, F1-score, and exact ROC-AUC in Python, and compare thresholds τ = 0.5 vs. τ = 0.3.',
    starterCode: `# Week 12 Lab: Confusion Matrix, Threshold Sweep & Exact ROC-AUC
y_true = [1, 1, 1, 0, 0, 0, 0, 0]
y_prob = [0.92, 0.74, 0.38, 0.61, 0.29, 0.22, 0.14, 0.05]

def metrics_at_threshold(y_true, y_prob, tau):
    tp = fp = fn = tn = 0
    for yt, yp in zip(y_true, y_prob):
        pred = 1 if yp >= tau else 0
        if yt == 1 and pred == 1: tp += 1
        elif yt == 0 and pred == 1: fp += 1
        elif yt == 1 and pred == 0: fn += 1
        else: tn += 1
    prec = tp / (tp + fp) if (tp + fp) else 0.0
    rec = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = 2 * prec * rec / (prec + rec) if (prec + rec) else 0.0
    return tp, fp, fn, tn, prec, rec, f1

# Exact ROC-AUC via pairwise concordance probability
pos_scores = [p for y, p in zip(y_true, y_prob) if y == 1]
neg_scores = [p for y, p in zip(y_true, y_prob) if y == 0]
wins = sum(1.0 if ps > ns else (0.5 if ps == ns else 0.0) for ps in pos_scores for ns in neg_scores)
roc_auc = wins / (len(pos_scores) * len(neg_scores))

for tau in (0.5, 0.3):
    tp, fp, fn, tn, prec, rec, f1 = metrics_at_threshold(y_true, y_prob, tau)
    print(f"tau={tau:.1f} | TP={tp} FP={fp} FN={fn} TN={tn} | P={prec:.3f} R={rec:.3f} F1={f1:.3f}")

print(f"Exact ROC-AUC: {roc_auc:.4f}")
`,
    labChecks: [
      {
        id: 'w12-t05',
        label: 'Compute confusion matrix and F1 at threshold τ = 0.5',
        hint: 'At tau=0.5, TP=2, FP=1, FN=1, TN=4.',
        verify: (_code, out) => out.includes('tau=0.5 | TP=2 FP=1 FN=1 TN=4'),
      },
      {
        id: 'w12-t03',
        label: 'Observe recall rising to 1.000 when threshold lowers to τ = 0.3',
        hint: 'Lowering tau catches the 0.38 positive case.',
        verify: (_code, out) => out.includes('tau=0.3') && out.includes('R=1.000'),
      },
      {
        id: 'w12-auc',
        label: 'Compute exact ROC-AUC = 0.9333',
        hint: '14 out of 15 positive-negative pairs are correctly ordered.',
        verify: (_code, out) => out.includes('Exact ROC-AUC: 0.9333'),
      },
    ],
    quizzes: [
      {
        id: 'w12-q1',
        question: 'For a fraud detection dataset where only 0.2% of transactions are fraudulent, which summary metric is more informative than ROC-AUC?',
        options: [
          'Precision-Recall AUC (PR-AUC), because ROC-AUC can look optimistically high due to the huge number of true negatives',
          'Raw accuracy',
          'Training MSE',
          'Number of features d',
        ],
        correctIndex: 0,
        explanation: 'PR-AUC focuses strictly on positive-class precision and recall without being diluted by abundant true negatives.',
      },
      {
        id: 'w12-q2',
        question: 'Why must random k-fold CV NOT be used on daily stock-price or hospital-admission time series?',
        options: [
          'Random splits allow future records to train the model to predict past records (temporal leakage)',
          'k-Fold CV only works on text',
          'Time series cannot be stored in arrays',
          'Random splits always give 0% accuracy',
        ],
        correctIndex: 0,
        explanation: 'Use TimeSeriesSplit (walk-forward validation) so every validation fold strictly follows its training history.',
      },
      {
        id: 'w12-q3',
        question: 'When should the untouched final test set be evaluated during an ML experiment?',
        options: [
          'Exactly once, after all feature engineering, model selection, and hyperparameter tuning are finalized',
          'After every single hyperparameter change',
          'Before splitting training data',
          'Never',
        ],
        correctIndex: 0,
        explanation: 'Repeatedly peeking at test performance turns the test set into a validation set and biases final estimates.',
      },
    ],
    productionNote:
      'In scikit-learn, combine StratifiedKFold + GridSearchCV / RandomizedSearchCV wrapped around a Pipeline, then call test evaluation once.',
  },

  13: {
    week: 13,
    summary:
      'Audit model fairness across demographic subgroups, compute permutation feature importance and SHAP intuition, monitor data/concept drift, and document reproducible research experiments.',
    concepts: [
      {
        heading: 'Fairness, Subgroup Audits & Privacy Governance',
        body: 'High aggregate accuracy can hide severe disparities across demographic, geographic, or socioeconomic subgroups. Responsible ML audits subgroup TPR/FPR gaps (Equalized Odds / Demographic Parity), minimizes PII exposure, and documents intended use and limitations (Model Cards).',
        callout:
          'Fairness definitions can mathematically conflict when base rates differ across groups — always analyze domain harm and involve stakeholders rather than blindly optimizing one metric.',
      },
      {
        heading: 'Interpretability (Permutation Importance & SHAP), Drift & Reproducibility',
        body: 'Permutation Importance measures how much validation performance drops when a single feature column is randomly shuffled. SHAP (SHapley Additive exPlanations) allocates each feature its fair game-theoretic contribution to an individual prediction. In production, monitor covariate drift (P(X) shifts) and concept drift (P(y|X) shifts).',
        bullets: [
          'Reproducibility Checklist: Fix random seeds, version datasets & splits, log exact hyperparameters & library versions, and report mean ± std across seeds/folds.',
        ],
      },
    ],
    animationTitle: 'Responsible ML Audit: Fairness, Explainability & Drift',
    animationSubtitle: 'Moving from raw accuracy to accountable, explainable, reproducible systems.',
    animationSteps: [
      {
        label: '1. Subgroup Audit',
        nodes: ['Overall Acc: 90%', 'Group A Recall: 94%', 'Group B Recall: 62%', 'Gap Flagged!'],
        active: 0,
        detail: 'Disaggregating metrics by subgroup exposes performance gaps invisible in overall accuracy.',
      },
      {
        label: '2. Permutation & SHAP',
        nodes: ['Shuffle Feature j', 'Measure Score Drop', 'SHAP Local Attribution', 'Verify Proxy Bias'],
        active: 1,
        detail: 'Explainability reveals whether the model relies on valid domain signals or spurious/proxy features.',
      },
      {
        label: '3. Monitor Drift',
        nodes: ['Deployed Model', 'Watch P(X) Shift', 'Watch P(y|X) Drift', 'Trigger Retrain'],
        active: 2,
        detail: 'Real-world populations evolve; continuous drift monitoring catches silent degradation after deployment.',
      },
      {
        label: '4. Reproducible Report',
        nodes: ['Fixed Seeds', 'Data/Code Hash', 'Model Card + Limits', 'Audit Ready ✓'],
        active: 3,
        detail: 'Document seeds, splits, limitations, and ethical risks so independent researchers can reproduce results.',
      },
    ],
    labPrompt:
      'Run a subgroup recall fairness audit (Equal Opportunity gap) and compute permutation feature importance on a simple scoring model in Python.',
    starterCode: `# Week 13 Lab: Subgroup Fairness Audit & Permutation Importance
import random

random.seed(99)
# Each record: (group, study_score, noise_feat, y_true)
eval_data = [
    ("Group_A", 0.9, 0.2, 1), ("Group_A", 0.8, 0.7, 1), ("Group_A", 0.7, 0.4, 1), ("Group_A", 0.2, 0.9, 0),
    ("Group_B", 0.85, 0.1, 1), ("Group_B", 0.45, 0.8, 1), ("Group_B", 0.40, 0.3, 1), ("Group_B", 0.15, 0.6, 0),
]

def predict(study, noise):
    return 1 if (0.9 * study + 0.05 * noise) >= 0.5 else 0

def group_recall(rows, grp):
    pos = [r for r in rows if r[0] == grp and r[3] == 1]
    hits = sum(1 for r in pos if predict(r[1], r[2]) == 1)
    return hits / len(pos)

rec_a = group_recall(eval_data, "Group_A")
rec_b = group_recall(eval_data, "Group_B")
gap = abs(rec_a - rec_b)
print(f"Group_A Recall: {rec_a:.3f} | Group_B Recall: {rec_b:.3f} | Equal-Opportunity Gap: {gap:.3f}")

# Permutation importance on accuracy
base_acc = sum(1 for r in eval_data if predict(r[1], r[2]) == r[3]) / len(eval_data)
study_vals = [r[1] for r in eval_data]
noise_vals = [r[2] for r in eval_data]
random.shuffle(study_vals)
random.shuffle(noise_vals)

acc_shuf_study = sum(1 for r, sv in zip(eval_data, study_vals) if predict(sv, r[2]) == r[3]) / len(eval_data)
acc_shuf_noise = sum(1 for r, nv in zip(eval_data, noise_vals) if predict(r[1], nv) == r[3]) / len(eval_data)

print(f"Base Acc: {base_acc:.3f} | Importance(study_score)={base_acc - acc_shuf_study:+.3f} | Importance(noise_feat)={base_acc - acc_shuf_noise:+.3f}")
`,
    labChecks: [
      {
        id: 'w13-fairness',
        label: 'Detect Equal-Opportunity recall gap between Group_A and Group_B',
        hint: 'Group_A recall is 1.000 while Group_B recall is 0.333.',
        verify: (_code, out) => out.includes('Equal-Opportunity Gap: 0.667'),
      },
      {
        id: 'w13-imp',
        label: 'Compute permutation importance for study_score vs. noise_feat',
        hint: 'Shuffling study_score should drop accuracy while shuffling noise_feat has ~0 drop.',
        verify: (_code, out) => out.includes('Importance(study_score)=') && out.includes('Importance(noise_feat)='),
      },
      {
        id: 'w13-rank',
        label: 'Verify study_score has higher permutation importance than noise_feat',
        hint: 'study_score drives predictions; noise_feat is near zero.',
        verify: (_code, out) => {
          const ms = out.match(/Importance\(study_score\)=([+-]?[0-9.]+)/);
          const mn = out.match(/Importance\(noise_feat\)=([+-]?[0-9.]+)/);
          return Boolean(ms && mn && Number(ms[1]) > Number(mn[1]));
        },
      },
    ],
    quizzes: [
      {
        id: 'w13-q1',
        question: 'How does Permutation Feature Importance measure the importance of feature j on a validation set?',
        options: [
          'By randomly shuffling column j to break its link with y and measuring how much validation performance drops',
          'By deleting the entire test set',
          'By sorting training labels alphabetically',
          'By checking only the column name string length',
        ],
        correctIndex: 0,
        explanation: 'A large performance drop after permuting feature j proves the model relied heavily on feature j.',
      },
      {
        id: 'w13-q2',
        question: 'What is Concept Drift in a deployed machine learning system?',
        options: [
          'The true underlying relationship P(y | X) changes over time (e.g., fraud tactics or consumer habits shift)',
          'The Python file is moved to another folder',
          'Training accuracy reaches 99%',
          'A feature is standardized to zero mean',
        ],
        correctIndex: 0,
        explanation: 'Even if input distributions look similar, a shift in P(y|X) degrades predictions and requires retraining.',
      },
      {
        id: 'w13-q3',
        question: 'Why does removing a protected attribute (e.g., gender or ethnicity) from input features NOT automatically guarantee fairness?',
        options: [
          'Other correlated proxy features (such as postcode or school type) can still encode the protected attribute indirectly',
          'Models cannot run without protected attributes',
          'Removing columns increases bias² to infinity',
          'SHAP requires protected attributes',
        ],
        correctIndex: 0,
        explanation: 'Proxy variables reintroduce disparate impact; subgroup outcome auditing is always necessary.',
      },
    ],
    productionNote:
      'Use sklearn.inspection.permutation_importance, shap.TreeExplainer, and Fairlearn (MetricFrame) to automate subgroup & explainability audits.',
  },

  14: {
    week: 14,
    summary:
      'Synthesize all 14 weeks: select appropriate algorithm families for real-world problems, complete your Comparative 3-Algorithm ML Project Studio, and take the Final Mock Examination.',
    concepts: [
      {
        heading: 'Algorithm Selection & Trade-Off Matrix',
        body: 'There is No Free Lunch in machine learning: no single algorithm dominates every dataset. Postgraduate practitioners choose algorithms by matching data regime, interpretability requirements, latency budgets, and error costs.',
        bullets: [
          'Small/Medium Tabular Data: Start with Logistic/Ridge baseline → compare Random Forest, Gradient Boosting (XGBoost/HistGBM), and RBF SVM.',
          'High-Dimensional Sparse Data (e.g., TF-IDF text): Linear SVM, Logistic Regression with L2, or Multinomial Naive Bayes.',
          'Unstructured Signal / Large Data: Deep Neural Networks (CNNs, Transformers) with regularization & validation monitoring.',
          'Sequential Decision-Making Under Delayed Reward: MDP formulation → Q-Learning / Deep RL.',
        ],
      },
      {
        heading: 'Postgraduate Project Defense Checklist',
        body: 'Use the Comparative ML Project Studio (20%) to document your problem formulation, leakage-free pipeline, ≥3 algorithm comparison table, error analysis, fairness audit, and reproducible code — then validate comprehensive mastery in the Final Mock Exam (50%).',
      },
    ],
    animationTitle: 'End-to-End Comparative ML Research Workflow',
    animationSubtitle: 'From baseline formulation to defensible 3-algorithm postgraduate presentation.',
    animationSteps: [
      {
        label: '1. Baseline & Split',
        nodes: ['Real-World Task', 'Leak-Free Split', 'Simple Baseline', 'Target Metric'],
        active: 0,
        detail: 'Establish an honest split and dummy/linear baseline before comparing complex learners.',
      },
      {
        label: '2. Compare ≥3 Families',
        nodes: ['Model 1: Linear', 'Model 2: Tree/SVM', 'Model 3: Ensemble', 'Same CV Folds'],
        active: 1,
        detail: 'Evaluate at least three distinct algorithm families under identical cross-validation folds.',
      },
      {
        label: '3. Error & Fairness Audit',
        nodes: ['Inspect Failures', 'SHAP / Perm Imp', 'Subgroup Gaps', 'State Limits'],
        active: 2,
        detail: 'Explain why errors happen, check subgroup fairness, and document computational trade-offs.',
      },
      {
        label: '4. Defend & Submit',
        nodes: ['Untouched Test', 'Reproducible Code', 'Technical Report', 'Defense Ready ✓'],
        active: 3,
        detail: 'Present verified test results, code, and limitations clearly in your postgraduate defense.',
      },
    ],
    labPrompt:
      'Run a comparative benchmark script comparing 3 classifiers (Majority Baseline, Threshold Rule, and 3-NN) on identical held-out data.',
    starterCode: `# Week 14 Lab: Mini 3-Algorithm Comparative Benchmark
import math

train = [(1.0, 0), (2.0, 0), (2.5, 0), (5.5, 1), (6.0, 1), (7.5, 1)]
test = [(1.5, 0), (3.0, 0), (5.0, 1), (7.0, 1)]

def acc(preds, ys):
    return sum(1 for p, y in zip(preds, ys) if p == y) / len(ys)

ys_test = [y for _, y in test]

# Model 1: Majority Baseline
m1 = [0 for _ in test]
# Model 2: Midpoint Linear Threshold (x >= 4.0)
m2 = [1 if x >= 4.0 else 0 for x, _ in test]
# Model 3: 3-NN
def knn3(xq):
    d = sorted((abs(xq - xt), yt) for xt, yt in train)[:3]
    return 1 if sum(yt for _, yt in d) >= 2 else 0
m3 = [knn3(x) for x, _ in test]

print(f"Baseline Accuracy  : {acc(m1, ys_test):.2%}")
print(f"Threshold Accuracy : {acc(m2, ys_test):.2%}")
print(f"3-NN Accuracy      : {acc(m3, ys_test):.2%}")
`,
    labChecks: [
      {
        id: 'w14-base',
        label: 'Report Baseline Accuracy (50.00%)',
        hint: 'Baseline predicts all 0s on balanced test split.',
        verify: (_code, out) => out.includes('Baseline Accuracy  : 50.00%'),
      },
      {
        id: 'w14-thresh',
        label: 'Report Linear Threshold Accuracy (100.00%)',
        hint: 'Threshold at 4.0 separates all 4 test points.',
        verify: (_code, out) => out.includes('Threshold Accuracy : 100.00%'),
      },
      {
        id: 'w14-knn',
        label: 'Report 3-NN Comparative Accuracy',
        hint: 'Compare 3-NN against both baseline and linear threshold.',
        verify: (_code, out) => out.includes('3-NN Accuracy      : 100.00%'),
      },
    ],
    quizzes: [
      {
        id: 'w14-q1',
        question: 'What does the No Free Lunch theorem imply for postgraduate ML algorithm selection?',
        options: [
          'No single algorithm is universally best across all problems; comparative evaluation against baselines on the target domain is essential',
          'Deep learning always beats logistic regression on 50-row tabular datasets',
          'Cross-validation is unnecessary',
          'All algorithms produce identical accuracy',
        ],
        correctIndex: 0,
        explanation: 'Every algorithm encodes inductive biases; empirical comparison under a sound protocol determines the best fit.',
      },
      {
        id: 'w14-q2',
        question: 'In a comparative ML experiment across 3 algorithms, why must all 3 models use the exact same cross-validation folds?',
        options: [
          'To ensure a fair paired comparison free of random split-luck variance',
          'Because Python forbids creating two splits',
          'To guarantee 100% accuracy',
          'To avoid computing metrics',
        ],
        correctIndex: 0,
        explanation: 'Identical folds isolate genuine algorithmic differences from split randomness.',
      },
      {
        id: 'w14-q3',
        question: 'Which deliverable is explicitly required in the Week 14 MSc Practical Project?',
        options: [
          'Comparing at least three appropriate algorithms against a baseline with error analysis, reproducible code, and a technical report',
          'Training only one unvalidated model on the full dataset',
          'Reporting only training accuracy',
          'Skipping data preprocessing',
        ],
        correctIndex: 0,
        explanation: 'The syllabus mandates ≥3 algorithms vs. baseline, justified partitioning/metrics, error analysis, reproducible code, and report.',
      },
    ],
    productionNote:
      'Use the Comparative ML Project Studio and Final Mock Exam buttons below to finalize your MSc portfolio and export your Markdown technical report.',
  },
};
