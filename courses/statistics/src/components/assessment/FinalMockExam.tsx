import React from 'react';
import { Award } from 'lucide-react';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';
import { QuizQuestion } from '../../types/course';

const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'fin-1',
    weekRef: 1,
    question: 'Why should you inspect a histogram or scatter plot BEFORE relying on a sample mean?',
    options: [
      'Charts compute the mean faster',
      'Skewness, clusters, and extreme outliers can make a single mean misleading',
      'Histograms remove missing values automatically',
      'Charts eliminate statistical uncertainty',
    ],
    correctIndex: 1,
    explanation: 'Visual inspection immediately exposes skewness and anomalies that a single average hides.',
  },
  {
    id: 'fin-2',
    weekRef: 2,
    question: 'After z-score standardizing a non-constant sample `x`, what are the mean and sample SD of the resulting z-scores?',
    options: ['Mean 1, SD 0', 'Mean 0, SD 1', 'Mean `x̄`, SD 1', 'Mean 0, SD `n`'],
    correctIndex: 1,
    explanation: 'Subtracting `x̄` centers at 0 and dividing by `s` scales spread to 1.',
  },
  {
    id: 'fin-3',
    weekRef: 3,
    question: 'Why does Bayes’ rule prevent the base-rate fallacy on rare-event alarms?',
    options: [
      'It ignores sensor accuracy',
      'It combines sensor sensitivity and false-alarm rate with how rare the event actually is (`P(Event)`)',
      'It forces all probabilities to 0.5',
      'It only uses continuous distributions',
    ],
    correctIndex: 1,
    explanation: 'When an event is rare, even a small false-alarm rate applied to the huge healthy majority generates many false alarms.',
  },
  {
    id: 'fin-4',
    weekRef: 4,
    question: 'Which property makes inverse-transform sampling (`x = F⁻¹(u)`) exact for continuous strictly increasing CDF `F`?',
    options: [
      '`P(F⁻¹(U) <= x) = P(U <= F(x)) = F(x)`',
      '`F⁻¹(U)` is always Normal',
      'It uses no logarithms',
      'It guarantees zero variance',
    ],
    correctIndex: 0,
    explanation: 'Because `U ~ Uniform(0,1)` satisfies `P(U <= t) = t`, `F⁻¹(U)` follows exact CDF `F(x)`.',
  },
  {
    id: 'fin-5',
    weekRef: 5,
    question: 'What numerical disaster can happen when computing variance via `Σx² - n·x̄²` on `[1e9+1, 1e9+2, 1e9+3]`?',
    options: [
      'SyntaxError',
      'Catastrophic cancellation wipes out significant digits, returning 0 or a negative variance',
      'Infinite loop',
      'Division by zero',
    ],
    correctIndex: 1,
    explanation: 'Use Welford’s one-pass algorithm or centered sums `Σ(x - x̄)²` to preserve full precision.',
  },
  {
    id: 'fin-6',
    weekRef: 5,
    question: 'Why do statistical programs maximize the log-likelihood `Σ log p(x_i | θ)` instead of the raw product `∏ p(x_i | θ)`?',
    options: [
      'Logs change the optimal parameter `θ̂`',
      'Multiplying many small probabilities underflows to `0.0`, while summing logs stays numerically stable with the exact same maximizer',
      'Products cannot be computed in Python',
      'Logs remove bias from MLE',
    ],
    correctIndex: 1,
    explanation: 'Since `log` is strictly increasing, argmax is unchanged while underflow is completely avoided.',
  },
  {
    id: 'fin-7',
    weekRef: 6,
    question: 'What is the exact relationship between MSE, Bias, and Variance of an estimator `θ̂`?',
    options: ['`MSE = Bias + Variance`', '`MSE = Bias² + Variance`', '`MSE = Bias × Variance`', '`MSE = Variance - Bias²`'],
    correctIndex: 1,
    explanation: 'Mean Squared Error decomposes cleanly into squared systematic bias plus sampling variance.',
  },
  {
    id: 'fin-8',
    weekRef: 7,
    question: 'In a two-sample permutation test, what key assumption of the classical t-test is avoided?',
    options: [
      'Random sampling',
      'Assuming both groups follow a Normal bell-curve distribution',
      'Having two groups',
      'Setting a significance threshold',
    ],
    correctIndex: 1,
    explanation: 'Permutation tests construct the exact null reference distribution directly by shuffling group labels.',
  },
  {
    id: 'fin-9',
    weekRef: 8,
    question: 'How does Monte Carlo standard error scale with sample size `N`, and why does it beat grid integration in 20 dimensions?',
    options: [
      'Scales as `1 / N²`',
      'Scales as `O(1 / √N)` independently of dimension `d`, avoiding the exponential `10^d` grid explosion',
      'Scales as `O(d²)`',
      'Has zero error after `N = 100`',
    ],
    correctIndex: 1,
    explanation: 'Dimension-free `O(1/√N)` convergence makes Monte Carlo indispensable in high-dimensional statistics.',
  },
  {
    id: 'fin-10',
    weekRef: 8,
    question: 'Why do antithetic pairs `(u, 1 - u)` reduce Monte Carlo variance for monotonic functions?',
    options: [
      'They bias the estimate downward',
      '`g(u)` and `g(1 - u)` are negatively correlated, cancelling opposite random errors',
      'They double the dimension',
      'They eliminate the need for `random.Random`',
    ],
    correctIndex: 1,
    explanation: 'Negative covariance between paired evaluations strictly lowers the variance of their average.',
  },
  {
    id: 'fin-11',
    weekRef: 9,
    question: 'Which situation causes plain row-by-row non-parametric bootstrap to FAIL?',
    options: [
      'Estimating a 95% CI for a skewed sample median with `n = 50` independent trips',
      'Estimating the sample maximum `max(x)` OR resampling dependent daily time-series rows without blocking',
      'Estimating the difference of two independent group means',
      'Using `B = 1,000` resamples with a fixed seed',
    ],
    correctIndex: 1,
    explanation: 'Bootstrap fails on extreme boundary statistics (`max`) and needs block bootstrap to preserve time-series autocorrelation.',
  },
  {
    id: 'fin-12',
    weekRef: 10,
    question: 'What does a megaphone (fan) shape in a Residuals-vs-Fitted plot indicate?',
    options: [
      'Perfectly constant variance',
      'Heteroscedasticity (error variance grows with fitted value), making ordinary OLS standard errors unreliable',
      'That `R²` equals 1.0',
      'Zero correlation between `x` and `y`',
    ],
    correctIndex: 1,
    explanation: 'Non-constant residual spread violates homoscedasticity; use robust standard errors or transform `y`.',
  },
  {
    id: 'fin-13',
    weekRef: 10,
    question: 'Why does logistic regression apply the sigmoid function `1 / (1 + exp(-z))` to the linear predictor `z = β₀ + β₁ x`?',
    options: [
      'To force all slopes to be positive',
      'To map any real score smoothly into a valid probability inside `(0, 1)`',
      'To make `R²` equal to 1',
      'To avoid using log-likelihood',
    ],
    correctIndex: 1,
    explanation: 'Linear OLS can predict impossible probabilities `< 0` or `> 1`; the sigmoid bounds outputs strictly inside `(0, 1)`.',
  },
  {
    id: 'fin-14',
    weekRef: 11,
    question: 'Why does Newton’s optimisation method typically converge in far fewer steps than plain gradient descent on smooth convex objectives?',
    options: [
      'It ignores the gradient',
      'It uses second-derivative curvature (`f″` / Hessian) to choose optimal step sizes automatically',
      'It uses a random walk',
      'It only runs 1 iteration regardless of function shape',
    ],
    correctIndex: 1,
    explanation: 'Second-order curvature yields quadratic convergence near smooth optima.',
  },
  {
    id: 'fin-15',
    weekRef: 12,
    question: 'Given a `Beta(3, 2)` prior and `7` successes in `10` trials, what is the exact Bayesian posterior mean?',
    options: ['`7 / 10 = 0.70`', '`10 / 15 = 0.6667`', '`3 / 5 = 0.60`', '`10 / 12 = 0.8333`'],
    correctIndex: 1,
    explanation: 'Posterior is `Beta(3 + 7, 2 + 3) = Beta(10, 5)`, whose mean is `10 / (10 + 5) = 0.6667`.',
  },
  {
    id: 'fin-16',
    weekRef: 12,
    question: 'In Metropolis–Hastings MCMC, what does a healthy post-burn-in trace plot look like?',
    options: [
      'A straight horizontal flat line (0% acceptance)',
      'A steady upward trend that never levels off',
      'A stationary "fuzzy caterpillar" fluctuating evenly around a stable center',
      'A single dot',
    ],
    correctIndex: 2,
    explanation: 'Stationary, well-mixed fluctuation indicates the chain is sampling cleanly from the target posterior.',
  },
  {
    id: 'fin-17',
    weekRef: 13,
    question: 'Where MUST a feature scaler (`mean`, `sd`) be fitted during K-fold cross-validation to prevent data leakage?',
    options: [
      'Once on the entire dataset before splitting',
      'Separately inside each training fold only, then applied to transform that fold’s validation split',
      'Only on the final test set',
      'Scaling is never needed in cross-validation',
    ],
    correctIndex: 1,
    explanation: 'Fitting preprocessing strictly inside each training fold guarantees validation metrics stay honest.',
  },
  {
    id: 'fin-18',
    weekRef: 14,
    question: 'Which reporting bundle makes a statistical computing conclusion genuinely trustworthy for decision-makers?',
    options: [
      'Only a p-value without context',
      'Data audit + practical effect size + 95% CI/CrI + diagnostic charts + fixed seeds + honest limitations',
      'Only `R²` from the training set',
      'Deleting all outliers silently before running OLS',
    ],
    correctIndex: 1,
    explanation: 'Transparent provenance, uncertainty, diagnostics, reproducibility, and clear limits define rigorous statistical computing.',
  },
];

export const FinalMockExam: React.FC = () => {
  const { state, recordFinalExamScore } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Comprehensive Final Mock Examination (Weeks 1–14)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weight: 70% of Final Grade · 18 Comprehensive Statistical Computing Questions
            </p>
          </div>
        </div>
        {state.finalExamBestScore !== null && (
          <p className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Recorded Best Score: {state.finalExamBestScore}% ({((state.finalExamBestScore / 100) * 70).toFixed(1)} / 70 marks) · Attempts: {state.finalExamAttempts}
          </p>
        )}
      </div>

      <QuizEngine
        title="Statistical Computing Comprehensive Final Mock Exam"
        questions={FINAL_EXAM_QUESTIONS}
        bestScore={state.finalExamBestScore ?? 0}
        onComplete={(pct) => recordFinalExamScore(pct)}
      />
    </div>
  );
};
