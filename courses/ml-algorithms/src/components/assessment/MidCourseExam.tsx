import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { useProgress } from '../../store/progressStore';
import { QuizEngine } from '../common/QuizEngine';

const MID_COURSE_QUESTIONS: QuizQuestion[] = [
  {
    id: 'mc-1',
    weekRef: 1,
    question: 'Predicting continuous monthly electricity demand (kWh) from historical temperature and calendar features is:',
    options: ['Supervised regression', 'Unsupervised clustering', 'Reinforcement learning', 'Dimensionality reduction'],
    correctIndex: 0,
    explanation: 'Continuous numeric targets y with labelled historical inputs X define supervised regression.',
  },
  {
    id: 'mc-2',
    weekRef: 2,
    question: 'For J(θ) = (θ − 5)² with θ₀ = 1 and learning rate α = 0.25, what is θ₁ after one gradient descent step?',
    options: ['3.0', '2.0', '-1.0', '5.0'],
    correctIndex: 0,
    explanation: '∇J(1) = 2(1 − 5) = −8, so θ₁ = 1 − 0.25(−8) = 1 + 2 = 3.0.',
  },
  {
    id: 'mc-3',
    weekRef: 3,
    question: 'Which preprocessing sequence is strictly free of data leakage?',
    options: [
      'Split Train/Test → Fit scaler & imputer on Train → Transform Train & Test',
      'Fit scaler on full dataset → Split Train/Test → Train model',
      'Impute missing values with test median → Train model',
      'Select top features using full dataset labels → Split Train/Test',
    ],
    correctIndex: 0,
    explanation: 'All preprocessing parameters (imputation, scaling, feature selection) must be fitted strictly on training data after splitting.',
  },
  {
    id: 'mc-4',
    weekRef: 4,
    question: 'Which regression regularizer performs automatic feature selection by driving weak weights to exact zero?',
    options: ['Lasso (L1)', 'Ridge (L2)', 'Unregularized OLS', 'Standardization'],
    correctIndex: 0,
    explanation: 'Lasso adds λ‖w‖₁, whose diamond geometry induces sparse solutions with exact zero weights.',
  },
  {
    id: 'mc-5',
    weekRef: 5,
    question: 'Why must features be scaled before running k-Nearest Neighbours (k-NN)?',
    options: [
      'Features with larger numeric ranges otherwise dominate Euclidean distance calculations',
      'k-NN cannot accept floating-point numbers',
      'Scaling converts k-NN into Naive Bayes',
      'Scaling eliminates the need to choose k',
    ],
    correctIndex: 0,
    explanation: 'Distance metrics are scale-dependent; standardization gives every feature comparable influence.',
  },
  {
    id: 'mc-6',
    weekRef: 6,
    question: 'In a binary Decision Tree, a node with 50% class 0 and 50% class 1 has Gini impurity equal to:',
    options: ['0.0', '0.25', '0.50', '1.0'],
    correctIndex: 2,
    explanation: 'Gini = 1 − (0.5² + 0.5²) = 1 − 0.5 = 0.50.',
  },
  {
    id: 'mc-7',
    weekRef: 6,
    question: 'What is the role of the kernel trick in Support Vector Machines?',
    options: [
      'Computing inner products in a high-dimensional feature space implicitly without explicitly transforming coordinates',
      'Pruning decision tree leaves',
      'Imputing missing values with column medians',
      'Averaging bootstrap tree predictions',
    ],
    correctIndex: 0,
    explanation: 'Kernels like RBF let SVMs learn nonlinear decision boundaries efficiently.',
  },
  {
    id: 'mc-8',
    weekRef: 7,
    question: 'How do Random Forests and Gradient Boosting primarily differ in how they combine trees?',
    options: [
      'Random Forests train decorrelated trees in parallel to cut variance; Gradient Boosting trains trees sequentially on residuals to cut bias',
      'Random Forests use only 1 tree while Gradient Boosting uses 0 trees',
      'Gradient Boosting trains trees completely independently in parallel',
      'They are identical algorithms',
    ],
    correctIndex: 0,
    explanation: 'Parallel bagging/RF targets variance reduction; sequential residual boosting targets bias reduction.',
  },
];

export const MidCourseExam: React.FC = () => {
  const { state, recordMidCourseScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-6">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ClipboardCheck className="w-4 h-4" />
          Week 7 Continuous Assessment · 6% Syllabus Weight
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Mid-Course Assessment (Weeks 1–7)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Covers ML paradigms, linear algebra &amp; gradient descent, leakage-aware pipelines,
          regression &amp; regularization, logistic/k-NN/Naive Bayes, decision trees/SVMs, and
          ensembles. Best score:{' '}
          <strong>
            {state.midCourseBestScore !== null ? `${state.midCourseBestScore}%` : 'Not attempted yet'}
          </strong>
          .
        </p>
      </div>

      <QuizEngine
        title="Mid-Course Assessment — 8 Questions"
        questions={MID_COURSE_QUESTIONS}
        bestScore={state.midCourseBestScore ?? 0}
        onComplete={recordMidCourseScore}
      />
    </div>
  );
};
