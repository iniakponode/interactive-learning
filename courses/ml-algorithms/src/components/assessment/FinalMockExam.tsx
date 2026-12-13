import React from 'react';
import { Award } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { useProgress } from '../../store/progressStore';
import { QuizEngine } from '../common/QuizEngine';

const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'fe-1',
    weekRef: 1,
    question: 'Which paradigm learns a mapping from input features X to continuous or discrete labels y?',
    options: ['Supervised learning', 'Unsupervised learning', 'Clustering', 'Dimensionality reduction'],
    correctIndex: 0,
    explanation: 'Supervised learning trains on labelled pairs (X, y) for regression or classification.',
  },
  {
    id: 'fe-2',
    weekRef: 2,
    question: 'In gradient descent θ ← θ − α∇J(θ), setting α much too large typically causes:',
    options: ['Oscillation and divergence away from the minimum', 'Guaranteed instant convergence', 'Exact zero training error', 'Feature standardization'],
    correctIndex: 0,
    explanation: 'Overshooting the valley repeatedly amplifies updates and diverges.',
  },
  {
    id: 'fe-3',
    weekRef: 3,
    question: 'When using k-fold cross-validation with standardization and imputation, where must the scaler/imputer be fitted?',
    options: [
      'Strictly inside each training fold, then applied via .transform() to that fold’s validation split',
      'Once on the entire dataset before splitting',
      'Only on the test set',
      'Only on target labels y',
    ],
    correctIndex: 0,
    explanation: 'Fitting inside each fold prevents validation statistics from leaking into training.',
  },
  {
    id: 'fe-4',
    weekRef: 4,
    question: 'Ridge regression adds which penalty term to Ordinary Least Squares?',
    options: ['λ Σ w_j² (L2 penalty)', 'λ Σ |w_j| (L1 penalty)', 'Log-loss entropy', 'Gini impurity'],
    correctIndex: 0,
    explanation: 'L2 regularization shrinks weights smoothly toward zero and stabilizes collinear features.',
  },
  {
    id: 'fe-5',
    weekRef: 5,
    question: 'Which loss function is minimized in binary logistic regression?',
    options: ['Binary Cross-Entropy (Log Loss)', 'Hinge Loss', 'Silhouette Score', 'Within-Cluster Inertia'],
    correctIndex: 0,
    explanation: 'Binary cross-entropy is convex for logistic regression and equals negative log-likelihood.',
  },
  {
    id: 'fe-6',
    weekRef: 6,
    question: 'In Support Vector Machines, which training points solely determine the optimal maximum-margin hyperplane?',
    options: ['Support vectors (boundary/margin-violating points)', 'Every point equally', 'Only the centroid of each class', 'Randomly chosen points'],
    correctIndex: 0,
    explanation: 'Moving non-support-vector points away from the margin does not change the SVM solution.',
  },
  {
    id: 'fe-7',
    weekRef: 7,
    question: 'Why does Random Forest subsample candidate features at every tree split?',
    options: [
      'To decorrelate trees across the forest so averaging reduces variance much more effectively',
      'To turn classification into regression',
      'To eliminate bootstrap sampling',
      'To guarantee zero bias',
    ],
    correctIndex: 0,
    explanation: 'Decorrelated trees prevent a single strong predictor from dominating every split.',
  },
  {
    id: 'fe-8',
    weekRef: 8,
    question: 'Which unsupervised method discovers arbitrary-shaped clusters and explicitly labels sparse outliers as noise?',
    options: ['DBSCAN', 'K-Means', 'OLS', 'Logistic Regression'],
    correctIndex: 0,
    explanation: 'Density-based DBSCAN connects dense ε-neighbourhoods and marks low-density points as noise.',
  },
  {
    id: 'fe-9',
    weekRef: 9,
    question: 'Why are nonlinear activation functions (such as ReLU) essential in multilayer neural networks?',
    options: [
      'Without nonlinearity, any stack of linear layers collapses mathematically into a single linear transformation',
      'ReLU eliminates the need for backpropagation',
      'Linear layers cannot multiply matrices',
      'ReLU forces all outputs to be negative',
    ],
    correctIndex: 0,
    explanation: 'Nonlinear activations enable MLPs to approximate curved, non-separable functions like XOR.',
  },
  {
    id: 'fe-10',
    weekRef: 10,
    question: 'In tabular Q-learning, the TD target for transition (s, a, r, s′) is:',
    options: ['r + γ max_{a′} Q(s′, a′)', 'r − Q(s, a)', 'γ · r only', '1 / (1 + e^(-r))'],
    correctIndex: 0,
    explanation: 'Off-policy Q-learning bootstraps from the maximum estimated action-value of the next state s′.',
  },
  {
    id: 'fe-11',
    weekRef: 11,
    question: 'Training error ≈ 0% accompanied by 38% validation error is the classic signature of:',
    options: ['Overfitting (high variance)', 'Underfitting (high bias)', 'Optimal generalization', 'Zero irreducible noise'],
    correctIndex: 0,
    explanation: 'A large generalization gap between near-zero training error and high validation error indicates overfitting.',
  },
  {
    id: 'fe-12',
    weekRef: 12,
    question: 'For a 99.5% negative / 0.5% positive rare-disease screening task, which metric better reflects minority-class detection quality?',
    options: ['PR-AUC (Precision-Recall AUC) and Recall/F1 at domain threshold', 'Raw accuracy', 'Training MSE', 'Inertia'],
    correctIndex: 0,
    explanation: 'PR-AUC focuses directly on positive-class precision and recall without inflation from true negatives.',
  },
  {
    id: 'fe-13',
    weekRef: 13,
    question: 'What does a large drop in validation score when feature j is randomly permuted indicate?',
    options: [
      'Feature j has high permutation importance — the model relies strongly on it',
      'Feature j is useless noise',
      'The model has concept drift',
      'The dataset has no labels',
    ],
    correctIndex: 0,
    explanation: 'Breaking feature j’s alignment with y harms predictions proportionally to the model’s dependence on j.',
  },
  {
    id: 'fe-14',
    weekRef: 14,
    question: 'What is the most defensible way to claim Algorithm A outperforms Algorithm B in an MSc report?',
    options: [
      'Compare both on identical leakage-free CV folds against a baseline, report mean ± std, check error/subgroup behavior, and confirm once on an untouched test set',
      'Report only the highest single training accuracy observed for Algorithm A',
      'Tune Algorithm A on the test set while leaving Algorithm B untuned',
      'Omit the baseline completely',
    ],
    correctIndex: 0,
    explanation: 'Paired CV splits, uncertainty reporting, error analysis, and untouched test confirmation establish scientific validity.',
  },
];

const ALGORITHM_CARDS = [
  { name: 'Ridge / Lasso', family: 'Linear', scaleSensitive: 'Yes', strengths: 'Fast, interpretable; L1 selects features' },
  { name: 'Logistic Regression', family: 'Probabilistic Linear', scaleSensitive: 'Yes', strengths: 'Calibrated probabilities, convex log-loss' },
  { name: 'k-NN', family: 'Instance-Based', scaleSensitive: 'Yes (Critical)', strengths: 'Zero training time, nonlinear local boundaries' },
  { name: 'Decision Tree', family: 'Tree', scaleSensitive: 'No', strengths: 'Highly interpretable, handles nonlinearities' },
  { name: 'RBF SVM', family: 'Margin / Kernel', scaleSensitive: 'Yes (Critical)', strengths: 'Strong in medium/high-dim smooth boundaries' },
  { name: 'Random Forest / GBM', family: 'Ensemble', scaleSensitive: 'No', strengths: 'State-of-the-art on structured tabular data' },
  { name: 'K-Means / DBSCAN / PCA', family: 'Unsupervised', scaleSensitive: 'Yes', strengths: 'Clustering, noise detection & projection' },
  { name: 'MLP / Q-Learning', family: 'Neural / RL', scaleSensitive: 'Yes', strengths: 'Deep representations & sequential control' },
];

export const FinalMockExam: React.FC = () => {
  const { state, recordFinalExamScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/70 dark:bg-purple-950/30 p-6">
        <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 text-xs font-bold uppercase tracking-wider mb-1">
          <Award className="w-4 h-4" />
          Comprehensive Examination · 50% Indicative Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Final Mock Examination (Weeks 1–14)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          14 comprehensive questions covering every week of the MSc Introduction to Machine Learning
          Algorithms syllabus. Best score:{' '}
          <strong>
            {state.finalExamBestScore !== null ? `${state.finalExamBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      {/* Quick Algorithm Comparison Reference */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Quick Revision: ML Algorithm Families &amp; Scaling Sensitivity
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">Algorithm</th>
                <th className="py-2 pr-3">Family</th>
                <th className="py-2 pr-3">Scale Sensitive?</th>
                <th className="py-2">Core Strength</th>
              </tr>
            </thead>
            <tbody>
              {ALGORITHM_CARDS.map((c) => (
                <tr key={c.name} className="border-b border-slate-100 dark:border-slate-800/60">
                  <td className="py-2 pr-3 font-bold text-slate-900 dark:text-white">{c.name}</td>
                  <td className="py-2 pr-3 text-slate-600 dark:text-slate-400">{c.family}</td>
                  <td className="py-2 pr-3 font-semibold text-amber-700 dark:text-amber-400">
                    {c.scaleSensitive}
                  </td>
                  <td className="py-2 text-slate-600 dark:text-slate-300">{c.strengths}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <QuizEngine
        title="Final Mock Examination — 14 Questions"
        questions={FINAL_EXAM_QUESTIONS}
        bestScore={state.finalExamBestScore ?? 0}
        onComplete={recordFinalExamScore}
      />
    </div>
  );
};
