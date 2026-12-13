import { WeekLessonContent } from './weeks1to7';

export const WEEKS_8_TO_14: Record<number, WeekLessonContent> = {
  8: {
    week: 8,
    summary:
      'Estimate integrals, probabilities, and expected values using Monte Carlo random sampling, understand the universal `O(1/√N)` error law, and slash variance using antithetic variates and importance sampling.',
    concepts: [
      {
        heading: 'Monte Carlo Integration & the Universal `1 / √N` Rule',
        body: 'Sometimes a probability integral is too hard or high-dimensional for pen-and-paper calculus. Monte Carlo turns ANY integral `I = ∫_a^b g(x) dx` into an average: draw `N` random points `U_i ~ Uniform(a, b)` and compute `Î = (b - a) · (1/N) Σ g(U_i)`.',
        bullets: [
          'Why It Shines in High Dimensions: grid integration (like Simpson’s rule) explodes exponentially with dimension (`10^d` grid points!), while Monte Carlo’s error stays `O(σ / √N)` regardless of dimension `d`!',
          'The 4× Cost Rule: because standard error equals `s / √N`, cutting Monte Carlo error in HALF requires FOUR times as many random draws (`4N`).',
          'Always Report MCSE: every Monte Carlo estimate MUST print its Monte Carlo Standard Error (`MCSE = s / √N`) and 95% interval `Î ± 1.96 · MCSE`.',
        ],
        callout: 'Never trust a bare Monte Carlo number without its MCSE—otherwise you cannot tell if the third digit is real or random noise.',
      },
      {
        heading: 'Variance Reduction: Antithetic Variates & Control Variates',
        body: 'If you want tighter Monte Carlo accuracy without waiting 10× longer, reduce the variance `σ²` of each draw rather than just cranking up `N`.',
        bullets: [
          'Antithetic Variates: whenever you draw `u ~ Uniform(0, 1)`, ALSO evaluate its mirror twin `1 - u` and average the pair `0.5 * (g(u) + g(1 - u))`. For any monotonic function `g`, `g(u)` and `g(1 - u)` are negatively correlated, cancelling out huge chunks of random wobble!',
          'Control Variates: subtract a correlated helper function `h(x)` whose exact mean `E[h]` you already know (`g_cv = g(x) - c · (h(x) - E[h])`) to strip away predictable noise.',
          'Real Speedup: antithetic variates often cut estimator variance by 5× to 20× with almost zero extra code!',
        ],
      },
      {
        heading: 'Importance Sampling for Rare Events',
        body: 'Suppose you want to estimate the chance of a 1-in-10,000 extreme flood or network outage. Plain Monte Carlo wastes 9,999 draws seeing nothing happen. Importance sampling draws from a tilted proposal `q(x)` that visits the rare region often, then reweights every sample by `w(x) = p(x) / q(x)` so the answer stays unbiased.',
        bullets: [
          'Unbiased Reweighting: `E_p[g(X)] = ∫ g(x) [p(x)/q(x)] q(x) dx = E_q[g(X) · w(X)]`.',
          'Key Requirement: proposal `q(x)` must have wider tails than `p(x)` (`q(x) > 0` whenever `g(x)p(x) != 0`), otherwise a few massive weights blow up the variance.',
          'Weight Health Check: compute Effective Sample Size `ESS = (Σ w_i)² / Σ(w_i²)`—if `ESS` is tiny compared to `N`, your proposal `q` is a poor match.',
        ],
      },
    ],
    animationTitle: 'Antithetic Variance Reduction on `∫₀¹ eˣ dx = e - 1`',
    animationSubtitle: 'Watch paired mirror draws `(u, 1 - u)` cancel random swings immediately',
    animationSteps: [
      {
        label: '1. Draw Uniform u',
        nodes: ['Draw Uniform u', 'Mirror Pair 1-u', 'Pairwise Average', 'Compare Variance'],
        active: 0,
        detail: 'Suppose `u = 0.85` (high): `exp(0.85) = 2.34` overshoots the true mean `1.7183`.',
        formula: 'u = 0.85  ->  g(u) = exp(0.85) = 2.3396',
      },
      {
        label: '2. Mirror Pair 1-u',
        nodes: ['Draw Uniform u', 'Mirror Pair 1-u', 'Pairwise Average', 'Compare Variance'],
        active: 1,
        detail: 'Its antithetic twin `1 - u = 0.15` (low) undershoots: `exp(0.15) = 1.1618`.',
        formula: '1 - u = 0.15  ->  g(1 - u) = exp(0.15) = 1.1618',
      },
      {
        label: '3. Pairwise Average',
        nodes: ['Draw Uniform u', 'Mirror Pair 1-u', 'Pairwise Average', 'Compare Variance'],
        active: 2,
        detail: 'Averaging the high and low twins gives `(2.3396 + 1.1618) / 2 = 1.7507`—already super close to `1.7183`!',
        formula: 'pair_avg = 1.7507  (true = 1.7183, error only 0.03!)',
      },
      {
        label: '4. Compare Variance',
        nodes: ['Draw Uniform u', 'Mirror Pair 1-u', 'Pairwise Average', 'Compare Variance'],
        active: 3,
        detail: 'Across `N = 2,000` evaluations, antithetic pairing shrinks variance by over 30× compared to crude Monte Carlo.',
        formula: 'Var(pair) = 0.25*(Var(X) + Var(Y) + 2*Cov(X,Y)) << Var(X)',
      },
    ],
    labPrompt:
      'Estimate `∫₀¹ exp(x) dx = e - 1 ≈ 1.71828` using Crude Monte Carlo vs. Antithetic Variates with equal function evaluations (`N = 2,000`) and compare their Monte Carlo Standard Errors.',
    starterCode: `import math
import random

def mc_crude(n: int = 2000, seed: int = 42) -> tuple[float, float]:
    rng = random.Random(seed)
    vals = [math.exp(rng.random()) for _ in range(n)]
    mean = sum(vals) / n
    se = math.sqrt(sum((v - mean) ** 2 for v in vals) / (n - 1) / n)
    return mean, se

def mc_antithetic(n: int = 2000, seed: int = 42) -> tuple[float, float]:
    rng = random.Random(seed)
    m = n // 2  # same total function evaluations as crude MC
    pairs = []
    for _ in range(m):
        u = rng.random()
        pairs.append(0.5 * (math.exp(u) + math.exp(1.0 - u)))
    mean = sum(pairs) / m
    se = math.sqrt(sum((v - mean) ** 2 for v in pairs) / (m - 1) / m)
    return mean, se

true_val = math.e - 1.0
c_est, c_se = mc_crude(2000, 42)
a_est, a_se = mc_antithetic(2000, 42)
print(f"True e - 1: {true_val:.5f}")
print(f"Crude MC:      {c_est:.5f} (MCSE: {c_se:.5f})")
print(f"Antithetic MC: {a_est:.5f} (MCSE: {a_se:.5f})")
print(f"SE reduction factor: {c_se / a_se:.1f}x")
`,
    labChecks: [
      {
        id: 'w8-true',
        label: 'Estimates e - 1 ≈ 1.718 accurately with both methods',
        hint: 'True e - 1 should print 1.71828 and both estimates near 1.71–1.72.',
        verify: (_c, out) => out.includes('True e - 1: 1.71828') && out.includes('Antithetic MC: 1.71'),
      },
      {
        id: 'w8-reduce',
        label: 'Antithetic variates cut MCSE dramatically (> 4x reduction)',
        hint: 'Check SE reduction factor is at least 4.0x.',
        verify: (_c, out) => {
          const m = out.match(/SE reduction factor: ([\d.]+)x/);
          return Boolean(m && parseFloat(m[1]) >= 4.0);
        },
      },
      {
        id: 'w8-seed',
        label: 'Uses fixed random seed for reproducible Monte Carlo draws',
        hint: 'Ensure random.Random(seed) is used.',
        verify: (code) => code.includes('random.Random'),
      },
    ],
    quizzes: [
      {
        id: 'w8-q1',
        question: 'If a Monte Carlo simulation with `N = 1,000` draws has a standard error of `0.04`, roughly how many draws are needed to reduce the standard error to `0.02`?',
        options: ['2,000', '4,000', '8,000', '10,000'],
        correctIndex: 1,
        explanation: 'Standard error scales as `1 / √N`; cutting error by 2 requires `2² = 4` times as many samples (`4,000`).',
      },
      {
        id: 'w8-q2',
        question: 'Why do antithetic pairs `(u, 1 - u)` reduce variance when integrating a monotonic function like `exp(x)`?',
        options: [
          'They double the number of random numbers needed',
          '`g(u)` and `g(1 - u)` are negatively correlated, so high and low random errors cancel each other out',
          'They remove bias from the estimator',
          'They round `exp(x)` to an integer',
        ],
        correctIndex: 1,
        explanation: 'Since `Cov(g(U), g(1-U)) < 0`, `Var(0.5*(g(U) + g(1-U)))` is strictly smaller than independent sampling.',
      },
      {
        id: 'w8-q3',
        question: 'When is Importance Sampling most valuable?',
        options: [
          'When estimating the mean of a simple Uniform(0,1) variable',
          'When estimating rare-event probabilities where crude random draws almost never hit the event of interest',
          'When the sample size is 1',
          'When you want to avoid weights',
        ],
        correctIndex: 1,
        explanation: 'Importance sampling concentrates draws inside the rare region and reweights by `p(x)/q(x)` to remain unbiased.',
      },
      {
        id: 'w8-q4',
        question: 'What is the biggest advantage of Monte Carlo integration over 1D grid rules in high dimensions (e.g. `d = 20`)?',
        options: [
          'Monte Carlo has zero error',
          'Its `O(1/√N)` convergence rate does not suffer from the exponential curse of dimensionality',
          'It never uses floating-point numbers',
          'It works without a PRNG',
        ],
        correctIndex: 1,
        explanation: 'A 10-point grid per axis in 20D needs `10^20` points, while Monte Carlo still converges at `O(1/√N)`.',
      },
    ],
    proofNote:
      'Antithetic variance formula: for `Y = (g(U) + g(1-U)) / 2`, `Var(Y) = (Var(g(U)) + Cov(g(U), g(1-U))) / 2`. When `g` is monotonic, `Cov(g(U), g(1-U)) < 0`, guaranteeing strictly lower variance than two independent draws.',
  },

  9: {
    week: 9,
    summary:
      'Quantify uncertainty for ANY statistic—even skewed medians, trimmed means, or ratios—using non-parametric bootstrap resampling (sampling WITH replacement), percentile intervals, and leave-one-out jackknife estimation, while knowing clearly when bootstrap fails.',
    concepts: [
      {
        heading: 'The Bootstrap Idea in Simple English',
        body: 'In Week 6 we had a neat formula `s / √n` for the standard error of a sample MEAN. What if you want a 95% confidence interval for the sample MEDIAN, 90th percentile, or correlation on skewed data? There is no simple textbook formula! The **bootstrap** uses computer power instead: treat your observed sample as a mini-population and resample from it WITH replacement `B = 1,000` times.',
        bullets: [
          'Sampling WITH Replacement: each bootstrap resample has the SAME size `n` as your original data; some points appear twice or three times, while about `36.8%` (`(1 - 1/n)^n ≈ e⁻¹`) are left out each draw.',
          'Bootstrap Standard Error: simply compute the standard deviation of the `B` resampled statistics `θ*_1, ..., θ*_B`.',
          '95% Percentile CI: sort the `B` bootstrap statistics and read the `2.5%` and `97.5%` quantiles.',
        ],
        callout: 'Bootstrap trades hard algebra for 1,000 fast computer resamples—and works for medians, IQRs, ratios, and regression slopes alike!',
      },
      {
        heading: 'Jackknife Leave-One-Out Resampling & Bias Estimation',
        body: 'Before computers were fast enough for 10,000 bootstrap draws, statisticians invented the **jackknife**: systematically leave out one observation at a time (`n` subsamples of size `n - 1`) and see how much your estimate wiggles.',
        bullets: [
          'Deterministic & Fast: the jackknife requires NO random seed and only `n` recomputations.',
          'Jackknife SE Formula: `SE_jack = √(((n - 1) / n) · Σ (θ̂_(-i) - θ̄_(·))²)`.',
          'Jackknife Caution: the jackknife works great for smooth statistics like means and ratios, but FAILS on non-smooth statistics like the sample median—use the bootstrap for medians!',
        ],
      },
      {
        heading: 'When Bootstrap Fails (Critical Assumptions to Check)',
        body: 'Bootstrap is powerful, not magic. Always check its assumptions before trusting a bootstrap confidence interval.',
        bullets: [
          'Small Sample Trap: with only `n = 5` data points, resampling cannot invent information that is not in the data.',
          'Extreme Order Statistics: bootstrap FAILS for the sample maximum `max(x)` because a resample can NEVER exceed the observed maximum.',
          'Dependent / Time-Series Data: standard row-by-row bootstrap breaks time order and autocorrelation—use **block bootstrap** for time series or **cluster bootstrap** for grouped data!',
        ],
      },
    ],
    animationTitle: 'Step-by-Step Non-Parametric Bootstrap for the Sample Median',
    animationSubtitle: 'Build a 95% confidence interval for the median without any bell-curve formula',
    animationSteps: [
      {
        label: '1. Original Sample',
        nodes: ['Original Sample', 'Draw w/ Replacement', 'Compute B Medians', 'Read 2.5% & 97.5%'],
        active: 0,
        detail: 'Start with `n = 11` skewed bus delays. Observed median is `22.0 min`.',
        formula: 'x = [14, 17, 19, 20, 21, 22, 24, 26, 31, 45, 78]  ->  median = 22.0',
      },
      {
        label: '2. Draw w/ Replacement',
        nodes: ['Original Sample', 'Draw w/ Replacement', 'Compute B Medians', 'Read 2.5% & 97.5%'],
        active: 1,
        detail: 'Pick `n = 11` items WITH replacement using a fixed seed (`rng.choices(x, k=len(x))`).',
        formula: 'Resample #1 -> [14, 19, 19, 21, 22, 22, 24, 26, 26, 45, 78] -> med* = 22.0',
      },
      {
        label: '3. Compute B Medians',
        nodes: ['Original Sample', 'Draw w/ Replacement', 'Compute B Medians', 'Read 2.5% & 97.5%'],
        active: 2,
        detail: 'Repeat `B = 1,000` times to form the empirical bootstrap distribution of the median.',
        formula: '1,000 resampled medians -> Bootstrap SE ≈ 2.85 min',
      },
      {
        label: '4. Read 2.5% & 97.5%',
        nodes: ['Original Sample', 'Draw w/ Replacement', 'Compute B Medians', 'Read 2.5% & 97.5%'],
        active: 3,
        detail: 'Sort the 1,000 bootstrap medians and take the 25th and 975th values as the 95% percentile CI.',
        formula: '95% Bootstrap CI for Median = [19.0, 26.0] min',
      },
    ],
    labPrompt:
      'Compute a reproducible 95% bootstrap percentile CI and bootstrap SE for a skewed median (`B = 1,000`), and compare jackknife SE against analytic SE (`s / √n`) for the mean.',
    starterCode: `import math
import random
import statistics

def bootstrap_ci(xs: list[float], stat_fn, n_boot: int = 1000, seed: int = 42) -> tuple[float, float, float]:
    rng = random.Random(seed)
    n = len(xs)
    boots = sorted(stat_fn(rng.choices(xs, k=n)) for _ in range(n_boot))
    b_mean = sum(boots) / n_boot
    b_se = math.sqrt(sum((v - b_mean) ** 2 for v in boots) / (n_boot - 1))
    lo = boots[int(0.025 * n_boot)]
    hi = boots[int(0.975 * n_boot) - 1]
    return b_se, lo, hi

def jackknife_se(xs: list[float], stat_fn) -> float:
    n = len(xs)
    vals = [stat_fn(xs[:i] + xs[i + 1 :]) for i in range(n)]
    j_mean = sum(vals) / n
    return math.sqrt(((n - 1) / n) * sum((v - j_mean) ** 2 for v in vals))

delays = [14, 17, 19, 20, 21, 22, 24, 26, 31, 45, 78]
b_se, lo, hi = bootstrap_ci(delays, statistics.median, n_boot=1000, seed=42)
jk_se = jackknife_se(delays, statistics.mean)
analytic_se = statistics.stdev(delays) / math.sqrt(len(delays))

print(f"Median: {statistics.median(delays):.1f} | Boot SE: {b_se:.2f} | 95% CI: [{lo:.1f}, {hi:.1f}]")
print(f"Mean Jackknife SE: {jk_se:.4f} | Analytic SE (s/sqrt(n)): {analytic_se:.4f}")
`,
    labChecks: [
      {
        id: 'w9-boot',
        label: 'Computes bootstrap SE and 95% percentile CI for median 22.0',
        hint: 'Ensure Median: 22.0 and 95% CI appear in stdout.',
        verify: (_c, out) => out.includes('Median: 22.0') && out.includes('95% CI:'),
      },
      {
        id: 'w9-jack',
        label: 'Verifies jackknife SE matches analytic SE for the mean (5.5248)',
        hint: 'Both Jackknife SE and Analytic SE should equal 5.5248.',
        verify: (_c, out) => out.includes('Mean Jackknife SE: 5.5248') && out.includes('Analytic SE (s/sqrt(n)): 5.5248'),
      },
      {
        id: 'w9-repl',
        label: 'Samples WITH replacement using rng.choices(..., k=n)',
        hint: 'Verify rng.choices is used with k=n.',
        verify: (code) => code.includes('rng.choices'),
      },
    ],
    quizzes: [
      {
        id: 'w9-q1',
        question: 'In a non-parametric bootstrap of a dataset of size `n`, how is each bootstrap resample drawn?',
        options: [
          'Without replacement, size `n / 2`',
          'WITH replacement, same size `n` as the original sample',
          'From a Normal distribution with mean 0',
          'By deleting the largest and smallest values',
        ],
        correctIndex: 1,
        explanation: 'Sampling `n` observations WITH replacement mirrors drawing a fresh sample of size `n` from the empirical distribution.',
      },
      {
        id: 'w9-q2',
        question: 'For which statistic does the ordinary non-parametric bootstrap FAIL even for large `n`?',
        options: ['Sample mean', 'Sample median', 'Sample maximum `max(x)`', 'Difference of two means'],
        correctIndex: 2,
        explanation: 'No bootstrap resample can ever produce a value larger than the observed sample maximum, causing severe boundary failure.',
      },
      {
        id: 'w9-q3',
        question: 'Why does standard row-by-row bootstrap fail on daily time-series traffic data?',
        options: [
          'Because dates are strings',
          'Because shuffling individual days destroys autocorrelation (serial dependence) between consecutive days',
          'Because time series have no mean',
          'Because Python `random.choices` cannot handle dates',
        ],
        correctIndex: 1,
        explanation: 'Dependent observations require block bootstrap (resampling contiguous blocks of days) to preserve autocorrelation.',
      },
      {
        id: 'w9-q4',
        question: 'For the sample mean `x̄`, how does the leave-one-out jackknife standard error compare to the textbook `s / √n`?',
        options: [
          'They are mathematically identical!',
          'Jackknife is always twice as large',
          'Jackknife is always zero',
          'Jackknife requires a random seed',
        ],
        correctIndex: 0,
        explanation: 'Algebraically, the jackknife SE of the sample mean reduces to the exact unbiased standard error `s / √n`.',
      },
    ],
    proofNote:
      'Each observation has probability `(1 - 1/n)^n → e⁻¹ ≈ 0.3679` of being omitted from a given bootstrap sample—this out-of-bag fraction is also the mathematical foundation of Random Forest out-of-bag validation.',
  },

  10: {
    week: 10,
    summary:
      'Fit Ordinary Least Squares (OLS) regression lines from first principles, interpret slope, intercept, `R²`, and RMSE clearly, diagnose hidden violations using residual plots and leverage, and understand logistic regression for binary outcomes.',
    concepts: [
      {
        heading: 'Simple OLS Regression: Minimizing Squared Vertical Errors',
        body: 'Linear regression models how an outcome `y` (like trip duration) changes with a predictor `x` (like distance or rainfall): `ŷ = β₀ + β₁ x`. Ordinary Least Squares picks `β₀` and `β₁` to make the sum of squared vertical residuals `SSE = Σ (y_i - ŷ_i)²` as small as possible.',
        bullets: [
          'Closed-Form Slope: `β̂₁ = Σ(x_i - x̄)(y_i - ȳ) / Σ(x_i - x̄)²` (covariance divided by variance of `x`).',
          'Closed-Form Intercept: `β̂₀ = ȳ - β̂₁ · x̄` (the OLS line ALWAYS passes through `(x̄, ȳ)`!).',
          'Goodness of Fit: `R² = 1 - SSE / SST` is the fraction of `y`’s variance explained by the line; pair `R²` with `RMSE = √(SSE / n)` in the actual units of `y` (minutes!).',
          'Numerical Caution: for multiple regression (`XᵀX β = Xᵀy`), forming `XᵀX` directly squares the condition number—professional libraries use **QR decomposition** or **SVD** for stability.',
        ],
      },
      {
        heading: 'Residual Diagnostics: Never Trust `R²` Alone!',
        body: 'Anscombe’s Quartet famously showed four wildly different datasets—a clean line, a curve, a single extreme outlier, and a vertical cluster—that ALL share the exact same slope, intercept, and `R² = 0.67`! Plotting residuals `e_i = y_i - ŷ_i` against fitted values `ŷ_i` catches every hidden failure.',
        bullets: [
          'Healthy Residuals: look like a random horizontal cloud centered around `0` with constant vertical spread.',
          'Curved U-Shape: means the true relationship is non-linear—add a quadratic term or transform `x`.',
          'Funnel / Fan Shape (Heteroscedasticity): variance grows with `ŷ`, making ordinary standard errors untrustworthy (use robust SEs or log-transform `y`).',
          'High-Leverage Outliers: a point far out on the `x`-axis can tilt the entire regression line single-handedly; inspect Cook’s distance.',
        ],
        callout: 'High `R²` does NOT prove causation and does NOT guarantee a straight line is the right model—always inspect residuals!',
      },
      {
        heading: 'Logistic Regression for Yes/No (Binary) Outcomes',
        body: 'When your outcome `y` is binary (`0 = on time`, `1 = late`), a straight OLS line can predict nonsense probabilities like `-0.3` or `1.4`. Logistic regression passes the linear score `z = β₀ + β₁ x` through the S-shaped **sigmoid function** `σ(z) = 1 / (1 + exp(-z))` so predictions always stay cleanly inside `(0, 1)`.',
        bullets: [
          'Log-Odds Interpretation: `log(p / (1 - p)) = β₀ + β₁ x`; a 1-unit increase in `x` multiplies the odds of being late by `exp(β₁)`.',
          'Fitting Method: logistic regression has no closed-form solution—it is fitted by maximizing log-likelihood via numerical optimisation (Week 11)!',
        ],
      },
    ],
    animationTitle: 'OLS Fitting & Residual Audit Pipeline',
    animationSubtitle: 'Compute slope/intercept, check `R²` & RMSE, and verify zero-sum residuals',
    animationSteps: [
      {
        label: '1. Center x and y',
        nodes: ['Center x and y', 'Solve β₁ & β₀', 'Compute R² & RMSE', 'Audit Residuals'],
        active: 0,
        detail: 'Compute `x̄` and `ȳ`, then form centered deviations `(x_i - x̄)` and `(y_i - ȳ)`.',
        formula: 'x̄ = 6.0 km  |  ȳ = 21.0 min',
      },
      {
        label: '2. Solve β₁ & β₀',
        nodes: ['Center x and y', 'Solve β₁ & β₀', 'Compute R² & RMSE', 'Audit Residuals'],
        active: 1,
        detail: 'Divide cross-product `S_xy` by `S_xx` to get slope `β₁`, then `β₀ = ȳ - β₁ x̄`.',
        formula: 'β₁ = 2.40 min/km  |  β₀ = 6.60 min  (base boarding time)',
      },
      {
        label: '3. Compute R² & RMSE',
        nodes: ['Center x and y', 'Solve β₁ & β₀', 'Compute R² & RMSE', 'Audit Residuals'],
        active: 2,
        detail: 'Compare `SSE` against total variance `SST`: `R² = 0.96` and `RMSE = 1.41 min`.',
        formula: 'R² = 1 - SSE / SST = 0.960  |  RMSE = 1.41 min',
      },
      {
        label: '4. Audit Residuals',
        nodes: ['Center x and y', 'Solve β₁ & β₀', 'Compute R² & RMSE', 'Audit Residuals'],
        active: 3,
        detail: 'Check that residuals sum to `0` (`Σ e_i = 0`) and show no curve or funnel pattern.',
        formula: 'Σ e_i = 0.0000  |  Random cloud -> linear fit validated!',
      },
    ],
    labPrompt:
      'Fit a simple OLS regression model predicting trip time (minutes) from distance (km), verify `Σ e_i = 0`, compute `R²` and `RMSE`, and evaluate a logistic sigmoid probability.',
    starterCode: `import math

def fit_ols(x: list[float], y: list[float]) -> dict[str, float]:
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    s_xx = sum((xi - mx) ** 2 for xi in x)
    s_xy = sum((xi - mx) * (yi - my) for xi, yi in zip(x, y))
    slope = s_xy / s_xx
    intercept = my - slope * mx
    preds = [intercept + slope * xi for xi in x]
    residuals = [yi - pi for yi, pi in zip(y, preds)]
    sse = sum(e * e for e in residuals)
    sst = sum((yi - my) ** 2 for yi in y)
    r2 = 1.0 - (sse / sst)
    rmse = math.sqrt(sse / n)
    return {
        "intercept": intercept,
        "slope": slope,
        "r2": r2,
        "rmse": rmse,
        "resid_sum": sum(residuals),
    }

def sigmoid(z: float) -> float:
    return 1.0 / (1.0 + math.exp(-z))

dist_km = [2, 4, 6, 8, 10, 12]
time_min = [11.0, 16.5, 20.5, 26.0, 30.0, 36.0]
fit = fit_ols(dist_km, time_min)
print(f"OLS: y = {fit['intercept']:.2f} + {fit['slope']:.2f} * x")
print(f"R2: {fit['r2']:.4f} | RMSE: {fit['rmse']:.3f} | Sum(residuals): {fit['resid_sum']:.6f}")
print(f"Logistic P(late | z=1.5): {sigmoid(1.5):.4f}")
`,
    labChecks: [
      {
        id: 'w10-ols',
        label: 'Fits OLS intercept 6.23 and slope 2.44 min/km',
        hint: 'Check OLS: y = 6.23 + 2.44 * x.',
        verify: (_c, out) => out.includes('OLS: y = 6.23 + 2.44 * x'),
      },
      {
        id: 'w10-r2',
        label: 'Computes R² = 0.9974 and verifies zero-sum residuals',
        hint: 'Verify R2: 0.9974 and Sum(residuals): 0.000000.',
        verify: (_c, out) => out.includes('R2: 0.9974') && out.includes('Sum(residuals): 0.000000'),
      },
      {
        id: 'w10-sig',
        label: 'Evaluates logistic sigmoid(1.5) = 0.8176',
        hint: 'Check Logistic P(late | z=1.5): 0.8176.',
        verify: (_c, out) => out.includes('0.8176'),
      },
    ],
    quizzes: [
      {
        id: 'w10-q1',
        question: 'In Ordinary Least Squares with an intercept `β₀`, what must the sum of all residuals `Σ (y_i - ŷ_i)` ALWAYS equal?',
        options: ['`1`', '`0` (up to floating-point rounding)', '`R²`', '`n - 1`'],
        correctIndex: 1,
        explanation: 'Setting `∂SSE / ∂β₀ = -2 Σ (y_i - β₀ - β₁ x_i) = 0` forces `Σ e_i = 0` identically.',
      },
      {
        id: 'w10-q2',
        question: 'What does a clear U-shaped pattern in a Residuals-vs-Fitted plot warn you about?',
        options: [
          'The linear model is perfect',
          'The true relationship is non-linear, so a straight line is systematically missing curvature',
          'The sample size is too large',
          'You forgot to compute `R²`',
        ],
        correctIndex: 1,
        explanation: 'Healthy linear-model residuals scatter randomly around 0; a U-shape signals unmodelled non-linearity.',
      },
      {
        id: 'w10-q3',
        question: 'Why do numerical libraries solve multiple linear regression via QR decomposition or SVD instead of inverting `XᵀX` directly?',
        options: [
          'Because `XᵀX` cannot be multiplied in Python',
          'Forming `XᵀX` squares the condition number, amplifying floating-point rounding error on correlated predictors',
          'QR ignores the intercept',
          'SVD always increases `R²`',
        ],
        correctIndex: 1,
        explanation: '`cond(XᵀX) = cond(X)²`, so collinear features lose twice as many digits under naive normal equations.',
      },
      {
        id: 'w10-q4',
        question: 'Why is logistic regression preferred over plain linear regression for predicting a binary `0/1` probability?',
        options: [
          'Linear regression cannot accept numeric inputs',
          'The sigmoid link keeps predicted probabilities strictly inside `(0, 1)` instead of producing impossible values `< 0` or `> 1`',
          'Logistic regression always has `R² = 1`',
          'Logistic regression needs no data',
        ],
        correctIndex: 1,
        explanation: 'The sigmoid function maps any real linear score `z ∈ (-∞, +∞)` smoothly onto `(0, 1)`.',
      },
    ],
    proofNote:
      'Normal equations derivation: minimizing `SSE(β₀, β₁) = Σ(y_i - β₀ - β₁ x_i)²` sets `∂SSE/∂β₀ = 0 ⇒ β₀ = ȳ - β₁ x̄`, and substituting into `∂SSE/∂β₁ = 0` yields `β₁ = Σ(x_i - x̄)(y_i - ȳ) / Σ(x_i - x̄)²`.',
  },

  11: {
    week: 11,
    summary:
      'Turn statistical model fitting into numerical optimisation: distinguish convex bowls from tricky non-convex landscapes, implement gradient descent and Newton’s method with proper stopping rules, and compute numerical Maximum Likelihood Estimates cleanly.',
    concepts: [
      {
        heading: 'Optimisation in Statistics & Convex vs. Non-Convex Objectives',
        body: 'Almost every modern statistical estimator—OLS, logistic regression, Ridge/Lasso, and neural networks—is defined as minimizing a loss function `L(θ)` (or equivalently minimizing the **negative log-likelihood** `-ℓ(θ)`).',
        bullets: [
          'Convex Objective (Single Bowl): any local minimum is automatically the unique GLOBAL minimum (e.g., OLS squared error, logistic cross-entropy). Starting anywhere converges to the exact same answer!',
          'Non-Convex Objective (Many Valleys): can trap gradient descent in a shallow local minimum; requires multiple random restarts and careful diagnostics.',
          'Minimizing Negative Log-Likelihood: because standard optimisers minimize, we minimize `f(θ) = -Σ log p(x_i | θ)` rather than maximizing `ℓ(θ)`.',
        ],
      },
      {
        heading: 'Gradient Descent, Learning Rate (`η`) & Feature Scaling',
        body: 'Gradient descent is like walking downhill in thick fog: feel the slope `∇f(θ)` under your feet and take a step of size `η` in the opposite direction: `θ_{t+1} = θ_t - η · ∇f(θ_t)`.',
        bullets: [
          'Learning Rate (`η`) Balance: too tiny → crawls for thousands of steps; too large → leaps past the valley bottom and explodes to `inf`!',
          'Stopping Criteria: stop cleanly when `|∇f(θ)| < 1e-6` or step size `|θ_{t+1} - θ_t| < 1e-8`, with a hard `max_iter` cap to prevent infinite loops.',
          'Why Standardizing Features Helps: unscaled features (e.g., age `20..60` vs. income `10,000..500,000`) stretch the bowl into a narrow canyon where gradient descent zigzags painfully; z-scoring restores a round bowl!',
        ],
        callout: 'Always log loss every few iterations—if loss increases instead of decreasing, your learning rate `η` is too large!',
      },
      {
        heading: 'Newton’s Method & Second-Order Curvature',
        body: 'Gradient descent uses only the first derivative (slope). Newton’s optimisation uses the second derivative (curvature `f″(θ)` or Hessian matrix `H`) to scale step sizes automatically: `θ_{t+1} = θ_t - f′(θ_t) / f″(θ_t)`.',
        bullets: [
          'Quadratic Convergence: near a smooth minimum, Newton’s method often converges in 4–8 steps instead of 500 gradient-descent steps!',
          'Trade-Off: computing and inverting a `p × p` Hessian costs `O(p³)` per step—blazing fast for small-to-medium statistical models (`p <= 50`), while first-order methods scale better to millions of parameters.',
        ],
      },
    ],
    animationTitle: 'Gradient Descent vs. Newton Optimisation on a Convex Loss',
    animationSubtitle: 'Minimize `f(θ) = (θ - 3.5)² + 2` and watch Newton jump to the exact minimum in 1 step',
    animationSteps: [
      {
        label: '1. Start at θ₀ = 0.0',
        nodes: ['Start at θ₀ = 0.0', 'Compute Slope ∇f', 'Gradient Step', 'Newton Curvature'],
        active: 0,
        detail: 'Begin far from the true minimum `θ* = 3.5`. Initial loss is `f(0) = 14.25`.',
        formula: 'f(θ) = (θ - 3.5)² + 2  |  θ₀ = 0.0  ->  f(0) = 14.25',
      },
      {
        label: '2. Compute Slope ∇f',
        nodes: ['Start at θ₀ = 0.0', 'Compute Slope ∇f', 'Gradient Step', 'Newton Curvature'],
        active: 1,
        detail: 'First derivative is `f′(0) = 2(0 - 3.5) = -7.0` (negative slope means minimum lies to the right).',
        formula: 'f′(0) = -7.0  |  f″(0) = 2.0 (convex bowl!)',
      },
      {
        label: '3. Gradient Step',
        nodes: ['Start at θ₀ = 0.0', 'Compute Slope ∇f', 'Gradient Step', 'Newton Curvature'],
        active: 2,
        detail: 'With `η = 0.2`, gradient descent steps `0.0 - 0.2*(-7.0) = 1.4` and converges smoothly in ~25 steps.',
        formula: 'GD: 0.0 -> 1.40 -> 2.24 -> 2.74 -> ... -> 3.5000',
      },
      {
        label: '4. Newton Curvature',
        nodes: ['Start at θ₀ = 0.0', 'Compute Slope ∇f', 'Gradient Step', 'Newton Curvature'],
        active: 3,
        detail: 'Newton divides slope by curvature: `0.0 - (-7.0 / 2.0) = 3.5`—hitting the exact quadratic minimum in ONE step!',
        formula: 'Newton: θ₁ = 0.0 - (-7.0 / 2.0) = 3.5000 (1 step!)',
      },
    ],
    labPrompt:
      'Minimize the negative log-likelihood of an Exponential sample `f(λ) = λ·Σx - n·ln(λ)` using Gradient Descent and Newton’s method, verifying both converge to the exact MLE `λ̂ = 1 / x̄`.',
    starterCode: `import math

data = [4.2, 5.1, 3.8, 6.4, 5.5]
n = len(data)
s_x = sum(data)
true_mle = n / s_x  # exact 1 / mean = 0.2000

def grad_nll(lam: float) -> float:
    return s_x - n / lam

def hess_nll(lam: float) -> float:
    return n / (lam * lam)

# 1. Gradient Descent
lam_gd = 0.5
lr = 0.002
gd_steps = 0
for step in range(1, 2000):
    g = grad_nll(lam_gd)
    if abs(g) < 1e-7:
        gd_steps = step
        break
    lam_gd = max(1e-6, lam_gd - lr * g)

# 2. Newton's Method
lam_nt = 0.3
nt_steps = 0
for step in range(1, 50):
    g = grad_nll(lam_nt)
    if abs(g) < 1e-10:
        nt_steps = step
        break
    lam_nt = max(1e-6, lam_nt - g / hess_nll(lam_nt))

print(f"Exact MLE (1/mean): {true_mle:.6f}")
print(f"Gradient Descent:   {lam_gd:.6f} in {gd_steps} steps")
print(f"Newton's Method:    {lam_nt:.6f} in {nt_steps} steps")
`,
    labChecks: [
      {
        id: 'w11-exact',
        label: 'Exact Exponential MLE equals 0.200000',
        hint: 'Ensure Exact MLE (1/mean): 0.200000 appears.',
        verify: (_c, out) => out.includes('Exact MLE (1/mean): 0.200000'),
      },
      {
        id: 'w11-gd',
        label: 'Gradient descent converges to 0.200000',
        hint: 'Check Gradient Descent output is 0.200000.',
        verify: (_c, out) => out.includes('Gradient Descent:   0.200000'),
      },
      {
        id: 'w11-newton',
        label: 'Newton’s method converges to 0.200000 in <= 12 steps',
        hint: "Verify Newton's Method prints 0.200000 in a small number of steps.",
        verify: (_c, out) => /Newton's Method:\s+0\.200000 in ([1-9]|1[0-2]) steps/.test(out),
      },
    ],
    quizzes: [
      {
        id: 'w11-q1',
        question: 'Why is convexity such a desirable property in statistical optimisation?',
        options: [
          'Convex functions have no derivatives',
          'Every local minimum of a convex function is guaranteed to be a global minimum',
          'Convex functions require zero iterations',
          'Convex functions are always straight lines',
        ],
        correctIndex: 1,
        explanation: 'A convex bowl has no trap valleys, so gradient descent and Newton’s method converge to the global optimum.',
      },
      {
        id: 'w11-q2',
        question: 'What happens in gradient descent if the learning rate `η` is chosen far too large?',
        options: [
          'It finds a better global minimum',
          'Updates overshoot the valley floor, causing loss to bounce wildly or diverge to infinity',
          'The gradient becomes zero automatically',
          'It turns into Newton’s method',
        ],
        correctIndex: 1,
        explanation: 'For a quadratic with curvature `L`, stability requires `η < 2 / L`; larger steps amplify errors exponentially.',
      },
      {
        id: 'w11-q3',
        question: 'Why does standardizing predictors to mean 0 and SD 1 speed up gradient descent in multiple regression?',
        options: [
          'It deletes half the rows',
          'It balances curvature across axes so gradient descent steps straight toward the minimum instead of zigzagging',
          'It converts regression into classification',
          'It removes the need for a stopping criterion',
        ],
        correctIndex: 1,
        explanation: 'Equal feature scales reduce the Hessian condition number, turning narrow canyons into round bowls.',
      },
      {
        id: 'w11-q4',
        question: 'What extra information does Newton’s optimisation method use that plain gradient descent ignores?',
        options: [
          'Random seeds',
          'Second-order curvature (`f″(θ)` / Hessian matrix) to scale each step automatically',
          'The sample median',
          'Bootstrap resamples',
        ],
        correctIndex: 1,
        explanation: 'Dividing the gradient by curvature achieves quadratic convergence near smooth optima.',
      },
    ],
    proofNote:
      'For `f(λ) = λ Σx - n ln(λ)` on `λ > 0`, `f″(λ) = n / λ² > 0` everywhere—proving the negative log-likelihood is strictly convex with a unique global minimum at `f′(λ) = 0 ⇒ λ̂ = n / Σx = 1 / x̄`.',
  },

  12: {
    week: 12,
    summary:
      'Master computational Bayesian statistics in plain English: combine Prior belief and Data Likelihood into a Posterior distribution, apply exact Beta–Binomial conjugate updating, compare credible vs. confidence intervals, and sample complex posteriors with Metropolis–Hastings MCMC.',
    concepts: [
      {
        heading: 'Prior × Likelihood → Posterior (Bayesian Updating)',
        body: 'In Bayesian statistics, unknown parameters like a bus route’s on-time rate `θ` are described by probability distributions. You start with a **Prior** `p(θ)` (what you reasonably knew before seeing today’s data), multiply by the **Likelihood** `p(data | θ)` (how well each `θ` explains today’s data), and normalize to get the **Posterior** `p(θ | data)`.',
        bullets: [
          'Core Proportionality: `Posterior ∝ Likelihood × Prior`.',
          'Beta–Binomial Conjugate Magic: if your prior is `Beta(α, β)` and you observe `k` on-time trips out of `n` total trips, the EXACT posterior is simply `Beta(α + k, β + (n - k))`!',
          'Posterior Mean: `(α + k) / (α + β + n)`—smoothly blends prior pseudocounts `(α, β)` with observed data `(k, n - k)`. As `n` grows large, the data naturally dominate the prior!',
        ],
      },
      {
        heading: 'Credible Intervals vs. Frequentist Confidence Intervals',
        body: 'Because a Bayesian posterior is a real probability distribution over `θ`, you CAN make direct probability statements about the parameter itself!',
        bullets: [
          '95% Bayesian Credible Interval `[L, U]`: literally means "given our prior and observed data, there is a 95% probability that the true on-time rate `θ` lies between `L` and `U`."',
          'Prior Sensitivity Check: always test whether a weaker or different reasonable prior changes your conclusion—if it does, your dataset is still too small to be decisive.',
          'Grid Approximation: for 1D or 2D parameters without a neat conjugate formula, evaluate `Prior(θ) × Likelihood(θ)` on a fine grid of 1,000 points and normalize so the weights sum to `1`.',
        ],
      },
      {
        heading: 'Metropolis–Hastings MCMC & Trace Diagnostics',
        body: 'When a model has 5 or 50 parameters, a grid explodes (`1000^5` points!). **Markov Chain Monte Carlo (MCMC)** solves this by walking smartly through high-probability regions of the posterior using only unnormalized `Prior × Likelihood`!',
        bullets: [
          'Metropolis Rule: from current `θ`, propose `θ* = θ + step`. Compute acceptance ratio `r = [p(data|θ*)p(θ*)] / [p(data|θ)p(θ)]`. Always accept if `r >= 1`; otherwise accept with probability `r`!',
          'Burn-In & Mixing: discard the early warm-up steps (burn-in) before the chain settles; a healthy trace plot looks like a flat "fuzzy caterpillar" with no upward/downward drift.',
          'Step-Size Tuning: tiny steps accept ~95% yet crawl slowly; huge steps reject ~95% and freeze; aim for ~25%–50% acceptance in 1D.',
        ],
        callout: 'Always work with LOG-posteriors (`log_r = log_post(θ*) - log_post(θ)`) inside Metropolis–Hastings to prevent floating-point underflow!',
      },
    ],
    animationTitle: 'Metropolis–Hastings MCMC Single Step in Log-Space',
    animationSubtitle: 'See how MCMC explores a posterior without ever computing the hard normalizing integral',
    animationSteps: [
      {
        label: '1. Propose θ*',
        nodes: ['Propose θ*', 'Compute Log-Ratio', 'Accept or Stay', 'Discard Burn-In'],
        active: 0,
        detail: 'From current state `θ = 0.60`, add small Gaussian noise to propose `θ* = 0.68`. Reject immediately if outside `(0, 1)`.',
        formula: 'θ = 0.60  ->  proposal θ* = 0.68',
      },
      {
        label: '2. Compute Log-Ratio',
        nodes: ['Propose θ*', 'Compute Log-Ratio', 'Accept or Stay', 'Discard Burn-In'],
        active: 1,
        detail: 'Evaluate `log_r = log_post(θ*) - log_post(θ)`. Notice the unknown normalizing constant cancels out completely!',
        formula: 'log_r = log p(data, 0.68) - log p(data, 0.60) = +0.42',
      },
      {
        label: '3. Accept or Stay',
        nodes: ['Propose θ*', 'Compute Log-Ratio', 'Accept or Stay', 'Discard Burn-In'],
        active: 2,
        detail: 'Draw `u ~ Uniform(0, 1)`. If `math.log(u) < log_r`, move to `θ*`; otherwise record `θ` again.',
        formula: 'log_r >= 0 -> Always accept! Next state = 0.68',
      },
      {
        label: '4. Discard Burn-In',
        nodes: ['Propose θ*', 'Compute Log-Ratio', 'Accept or Stay', 'Discard Burn-In'],
        active: 3,
        detail: 'Drop the first 20% warm-up draws and summarize the remaining chain’s mean and 95% credible interval.',
        formula: 'MCMC posterior mean ≈ 0.727  (matches exact Beta(16, 6) = 16/22!)',
      },
    ],
    labPrompt:
      'Update a `Beta(2, 2)` prior with `14` on-time trips out of `18` using exact conjugate math AND a log-space Metropolis–Hastings MCMC sampler, verifying that both agree closely.',
    starterCode: `import math
import random

# Prior Beta(2, 2); Data: 14 successes in 18 trials -> Exact posterior Beta(16, 6)
alpha_prior, beta_prior = 2.0, 2.0
k, n = 14, 18
alpha_post, beta_post = alpha_prior + k, beta_prior + (n - k)
exact_mean = alpha_post / (alpha_post + beta_post)

def log_post(theta: float) -> float:
    if not (0.0 < theta < 1.0):
        return -math.inf
    return (alpha_post - 1.0) * math.log(theta) + (beta_post - 1.0) * math.log(1.0 - theta)

rng = random.Random(42)
theta = 0.5
chain = []
accepted = 0
steps = 6000
for _ in range(steps):
    prop = theta + rng.gauss(0.0, 0.12)
    log_r = log_post(prop) - log_post(theta)
    if log_r >= 0.0 or math.log(rng.random()) < log_r:
        theta = prop
        accepted += 1
    chain.append(theta)

post_samples = sorted(chain[1000:])  # discard 1,000 burn-in
mcmc_mean = sum(post_samples) / len(post_samples)
ci_lo = post_samples[int(0.025 * len(post_samples))]
ci_hi = post_samples[int(0.975 * len(post_samples))]

print(f"Exact Beta(16, 6) mean: {exact_mean:.4f}")
print(f"MCMC posterior mean:    {mcmc_mean:.4f} | 95% CrI: [{ci_lo:.3f}, {ci_hi:.3f}]")
print(f"Acceptance rate: {accepted / steps:.2%}")
`,
    labChecks: [
      {
        id: 'w12-exact',
        label: 'Computes exact Beta(16, 6) posterior mean = 0.7273',
        hint: '16 / 22 = 0.7273.',
        verify: (_c, out) => out.includes('Exact Beta(16, 6) mean: 0.7273'),
      },
      {
        id: 'w12-mcmc',
        label: 'MCMC posterior mean matches exact mean closely (0.71–0.74)',
        hint: 'Check MCMC posterior mean is near 0.727.',
        verify: (_c, out) => /MCMC posterior mean:\s+0\.7[1-4]/.test(out),
      },
      {
        id: 'w12-acc',
        label: 'Healthy MCMC acceptance rate reported',
        hint: 'Verify Acceptance rate percentage appears.',
        verify: (_c, out) => out.includes('Acceptance rate:'),
      },
    ],
    quizzes: [
      {
        id: 'w12-q1',
        question: 'If your prior for an on-time rate `θ` is `Beta(2, 2)` and you observe `8` on-time trips out of `10` total trips, what is the exact posterior distribution?',
        options: ['`Beta(8, 2)`', '`Beta(10, 4)`', '`Beta(10, 12)`', '`Beta(2, 10)`'],
        correctIndex: 1,
        explanation: 'Conjugate Beta–Binomial updating adds successes to `α` (`2 + 8 = 10`) and failures to `β` (`2 + 2 = 4`).',
      },
      {
        id: 'w12-q2',
        question: 'Why does Metropolis–Hastings MCMC NOT need to compute the difficult normalizing denominator `p(data)`?',
        options: [
          'Because `p(data)` is always equal to 1',
          'Because `p(data)` cancels out completely in the ratio `p(θ* | data) / p(θ | data)`',
          'Because MCMC ignores the likelihood',
          'Because MCMC only works for uniform priors',
        ],
        correctIndex: 1,
        explanation: 'Dividing `p(data|θ*)p(θ*)/p(data)` by `p(data|θ)p(θ)/p(data)` cancels `p(data)` identically.',
      },
      {
        id: 'w12-q3',
        question: 'Why do we discard the first portion of an MCMC chain ("burn-in")?',
        options: [
          'Because Python lists start at index 1000',
          'To remove early draws influenced by an arbitrary starting point before the chain reaches the stationary posterior distribution',
          'To increase the sample size',
          'To make acceptance rate 100%',
        ],
        correctIndex: 1,
        explanation: 'Burn-in prevents transient starting-value bias from distorting posterior averages and credible intervals.',
      },
      {
        id: 'w12-q4',
        question: 'What does a 95% Bayesian Credible Interval `[0.54, 0.89]` mean in plain English?',
        options: [
          '95% of future passengers will arrive between 0.54 and 0.89',
          'Given the prior and observed data, there is a 95% posterior probability that the true parameter `θ` lies inside `[0.54, 0.89]`',
          'The p-value is 0.95',
          'The prior had no effect',
        ],
        correctIndex: 1,
        explanation: 'Credible intervals make a direct probability statement about the unknown parameter conditional on the data and prior.',
      },
    ],
    proofNote:
      'Beta–Binomial conjugacy: `p(θ | k, n) ∝ [θ^k (1-θ)^(n-k)] · [θ^(α-1) (1-θ)^(β-1)] = θ^(α+k-1) (1-θ)^(β+n-k-1)`, which is the exact kernel of `Beta(α + k, β + n - k)`.',
  },

  13: {
    week: 13,
    summary:
      'Integrate statistical computing into an auditable question-to-report data-science pipeline: eliminate data leakage in preprocessing and K-fold cross-validation, evaluate probability calibration via Brier score, and report uncertainty honestly.',
    concepts: [
      {
        heading: 'Data Leakage & Leakage-Free Cross-Validation',
        body: 'Data leakage is the #1 reason models look like geniuses in notebooks and fail miserably in the real world. Leakage happens whenever information from the validation or test set sneaks into training—even subtly through scaling or missing-value imputation!',
        bullets: [
          'Classic Preprocessing Leak: computing `mean` and `sd` across the ENTIRE dataset BEFORE splitting into train and test lets test-set statistics leak into training.',
          'Golden Rule of Pipelines: fit every imputer, scaler, and model ONLY on the training fold, then apply those exact saved parameters (`train_mean`, `train_sd`) to transform the validation/test fold.',
          'Time-Ordered Data: for forecasting future delays, NEVER randomly shuffle future weeks into training—use chronological splits!',
        ],
        callout: 'Touch your final held-out Test Set ONCE at the very end—tuning hyperparameters on the test set turns it into a training set!',
      },
      {
        heading: 'Probability Calibration & Brier Score',
        body: 'In operational decisions (like warning commuters of a flood or major delay), raw classification accuracy is not enough—we need **calibrated probabilities**. When a model predicts a `70%` chance of delay, delays should actually happen roughly `70%` of the time!',
        bullets: [
          'Brier Score: `BS = (1/n) Σ (p_i - y_i)²` (mean squared error of predicted probabilities `p_i ∈ [0, 1]` against actual binary outcomes `y_i ∈ {0, 1}`). Lower is better (`0.0` is perfect, `0.25` is guessing `0.5` every time).',
          'Calibration Check: group predictions into bins (e.g., `0.0–0.2`, `0.2–0.4`, …) and compare average predicted probability against actual observed frequency.',
          'Threshold Selection: separate probability estimation from business cost—a costly false negative may justify alerting at `p >= 0.30` instead of `0.50`.',
        ],
      },
      {
        heading: 'Auditable Question-to-Report Workflow',
        body: 'A trustworthy data-science report answers a specific decision question, compares against a simple baseline (like predicting the historical mean), logs software versions and seeds, and states clearly where the model can fail.',
        bullets: [
          'Baseline First: always report how much your model improves over a naive baseline (e.g., constant mean predictor).',
          'Reproducibility Manifest: record dataset snapshot hash, random seed, preprocessing rules, and exact train/test split counts.',
          'Plain-English Limits: state clearly what the dataset did NOT cover (e.g., extreme holiday storms or unmonitored rural routes).',
        ],
      },
    ],
    animationTitle: 'Leakage-Free K-Fold Cross-Validation Loop',
    animationSubtitle: 'Fit scaler inside each fold so validation scores remain 100% honest',
    animationSteps: [
      {
        label: '1. Lock Test Set',
        nodes: ['Lock Test Set', 'Split K Folds', 'Fit Inside Fold', 'Aggregate CV RMSE'],
        active: 0,
        detail: 'Set aside 20% of data as an untouched final Test Set before any exploration or scaling.',
        formula: '100 rows -> 80 Train/CV rows + 20 Locked Test rows',
      },
      {
        label: '2. Split K Folds',
        nodes: ['Lock Test Set', 'Split K Folds', 'Fit Inside Fold', 'Aggregate CV RMSE'],
        active: 1,
        detail: 'Partition the 80 rows into `K = 5` equal folds (16 validation rows per fold).',
        formula: 'Each fold: 64 train rows + 16 validation rows',
      },
      {
        label: '3. Fit Inside Fold',
        nodes: ['Lock Test Set', 'Split K Folds', 'Fit Inside Fold', 'Aggregate CV RMSE'],
        active: 2,
        detail: 'Compute mean/SD and OLS weights using ONLY the 64 training rows, then predict the 16 validation rows.',
        formula: 'scaler.fit(train_64) -> transform(val_16) -> fold_RMSE',
      },
      {
        label: '4. Aggregate CV RMSE',
        nodes: ['Lock Test Set', 'Split K Folds', 'Fit Inside Fold', 'Aggregate CV RMSE'],
        active: 3,
        detail: 'Report mean ± SD of RMSE across all 5 folds and compare fairly against a naive baseline.',
        formula: '5-Fold CV RMSE = 1.48 ± 0.19 min  (Baseline = 7.82 min)',
      },
    ],
    labPrompt:
      'Run leakage-free 4-fold cross-validation comparing an OLS predictor against a naive mean baseline, and compute the Brier score for calibrated delay probabilities.',
    starterCode: `import math

def ols_predict(train_x, train_y, val_x):
    mx = sum(train_x) / len(train_x)
    my = sum(train_y) / len(train_y)
    slope = sum((x - mx) * (y - my) for x, y in zip(train_x, train_y)) / sum((x - mx) ** 2 for x in train_x)
    intercept = my - slope * mx
    return [intercept + slope * x for x in val_x]

xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
ys = [8.2, 10.5, 13.1, 15.8, 18.0, 20.4, 22.9, 25.1, 28.0, 30.2, 32.7, 35.1]

k = 4
fold_size = len(xs) // k
ols_rmses, base_rmses = [], []
for f in range(k):
    s, e = f * fold_size, (f + 1) * fold_size
    tr_x = xs[:s] + xs[e:]
    tr_y = ys[:s] + ys[e:]
    va_x, va_y = xs[s:e], ys[s:e]
    preds = ols_predict(tr_x, tr_y, va_x)
    base_mean = sum(tr_y) / len(tr_y)
    ols_rmses.append(math.sqrt(sum((p - y) ** 2 for p, y in zip(preds, va_y)) / len(va_y)))
    base_rmses.append(math.sqrt(sum((base_mean - y) ** 2 for y in va_y) / len(va_y)))

probs = [0.1, 0.2, 0.8, 0.9, 0.3, 0.7]
actual = [0, 0, 1, 1, 0, 1]
brier = sum((p - y) ** 2 for p, y in zip(probs, actual)) / len(actual)

print(f"4-Fold CV OLS RMSE:      {sum(ols_rmses) / k:.3f}")
print(f"4-Fold CV Baseline RMSE: {sum(base_rmses) / k:.3f}")
print(f"Brier score:             {brier:.4f}")
`,
    labChecks: [
      {
        id: 'w13-cv',
        label: '4-fold CV OLS RMSE (< 0.30) decisively beats baseline (> 9.0)',
        hint: 'Check CV OLS RMSE is around 0.14–0.22 and Baseline RMSE > 9.0.',
        verify: (_c, out) => /OLS RMSE:\s+0\.[12]/.test(out) && /Baseline RMSE:\s+(9|10)\./.test(out),
      },
      {
        id: 'w13-brier',
        label: 'Computes Brier calibration score = 0.0467',
        hint: 'Verify Brier score: 0.0467.',
        verify: (_c, out) => out.includes('Brier score:             0.0467'),
      },
      {
        id: 'w13-noleak',
        label: 'Fits baseline mean and OLS strictly on training fold `tr_x, tr_y`',
        hint: 'Ensure ols_predict and base_mean only read tr_x / tr_y.',
        verify: (code) => code.includes('ols_predict(tr_x, tr_y, va_x)') && code.includes('sum(tr_y) / len(tr_y)'),
      },
    ],
    quizzes: [
      {
        id: 'w13-q1',
        question: 'Which workflow causes data leakage during cross-validation?',
        options: [
          'Fitting a z-score scaler inside each training fold only',
          'Standardizing the entire dataset using global mean/SD BEFORE splitting into training and validation folds',
          'Comparing against a naive mean baseline',
          'Using a fixed random seed',
        ],
        correctIndex: 1,
        explanation: 'Global preprocessing leaks validation/test distribution statistics into the training phase, inflating reported performance.',
      },
      {
        id: 'w13-q2',
        question: 'What does a Brier score of `0.00` indicate for binary probability predictions?',
        options: [
          'Worst possible random guessing',
          'Perfectly accurate and perfectly calibrated probabilities (`p = 1` on every positive, `p = 0` on every negative)',
          'Severe data leakage',
          'All probabilities equal 0.5',
        ],
        correctIndex: 1,
        explanation: 'Brier score is `mean((p_i - y_i)²)`, so `0.00` is perfect and `0.25` corresponds to always predicting `0.5`.',
      },
      {
        id: 'w13-q3',
        question: 'Why should you NEVER randomly shuffle time-series data into K-fold cross-validation when forecasting future values?',
        options: [
          'Python cannot shuffle timestamps',
          'Random splits let future observations leak into training to predict the past, unrealistically inflating accuracy',
          'Time series have no variance',
          'Cross-validation only works for 2 folds',
        ],
        correctIndex: 1,
        explanation: 'Forecasting models must be validated chronologically (train on earlier periods, test on strictly later periods).',
      },
      {
        id: 'w13-q4',
        question: 'Why should every data-science report include a simple baseline (like predicting the training mean)?',
        options: [
          'To make the report longer',
          'To prove whether a complex statistical model actually adds meaningful predictive value over trivial guessing',
          'Because baselines never have error',
          'To avoid computing RMSE',
        ],
        correctIndex: 1,
        explanation: 'Without a baseline, an RMSE of `4.5` has no benchmark to judge whether the model is genuinely useful.',
      },
    ],
    proofNote:
      'Proper scoring rule property: the expected Brier score `E[(p - Y)²]` for `Y ~ Bernoulli(q)` is uniquely minimized at `p = q` (`d/dp [(p-1)²q + p²(1-q)] = 2(p - q) = 0`), rewarding honest, well-calibrated probabilities.',
  },

  14: {
    week: 14,
    summary:
      'Unite every skill from Weeks 1–13 into one end-to-end, defensible statistical computing study: raw data audit, numerically stable Welford summary, bootstrap 95% CI, OLS regression with residual check, permutation test, and plain-English executive reporting.',
    concepts: [
      {
        heading: 'Designing a Complete, Defensible Statistical Study',
        body: 'In real organizations, nobody asks "run Welford’s algorithm"—they ask "Is our new express bus schedule genuinely cutting commuter delays, and by how much?" A great statistical computing capstone turns that real question into a transparent, reproducible pipeline.',
        bullets: [
          'Step 1 — Audit & Visualise: count missing values, check impossible readings, plot histograms/scatter charts, and compare mean vs. median.',
          'Step 2 — Stable Estimation + Uncertainty: compute Welford variance, point estimates, and 95% bootstrap confidence intervals with a fixed seed.',
          'Step 3 — Hypothesis Test + Effect Size: run a permutation test for the schedule difference AND report practical minutes saved + Cohen’s `d`.',
          'Step 4 — Model & Critique: fit OLS regression controlling for route distance, check residuals, and state limitations honestly in plain English.',
        ],
      },
      {
        heading: 'Sensitivity Analysis & Reproducibility Defence',
        body: 'During a technical review or oral defence, reviewers love asking "What happens to your conclusion if you remove that one extreme traffic jam, or change the prior?" Running a quick sensitivity check upfront makes your report bulletproof.',
        bullets: [
          'Outlier Sensitivity: report results both WITH and WITHOUT extreme outliers so stakeholders see whether the conclusion is robust.',
          'Seed Stability: verify your Monte Carlo / bootstrap conclusions hold cleanly across two different random seeds (e.g., `42` and `101`).',
          'Automated Verification: include unit checks verifying zero missing leaks, zero-sum OLS residuals, and valid probability bounds.',
        ],
      },
      {
        heading: 'Final Exam Mastery: Connecting the 14-Week Map',
        body: 'See how every week fits together as one unified toolkit: Probability (W3) + PRNGs (W4) power Monte Carlo (W8), Bootstrap (W9), and Bayesian MCMC (W12); Numerical Stability (W5) and Optimisation (W11) power MLE (W6) and Regression (W10); and Leakage-Free Validation (W13) protects every decision.',
        bullets: [
          'Know the Trade-Offs: Mean+SD vs. Median+IQR; Bisection vs. Newton; Crude MC (`1/√N`) vs. Antithetic; Parametric vs. Permutation; Confidence vs. Credible Intervals.',
          'Spot Red Flags Instantly: `Σx² - n·x̄²` cancellation, global scaling before CV split, p-hacking 20 tests without Bonferroni, trusting `R²` without residual plots, or omitting MCSE/seeds.',
        ],
      },
    ],
    animationTitle: 'End-to-End Capstone Statistical Audit Flow',
    animationSubtitle: 'From raw transit CSV rows to a peer-review-ready plain-English conclusion',
    animationSteps: [
      {
        label: '1. Audit & Clean',
        nodes: ['Audit & Clean', 'Welford + Boot CI', 'Permute + OLS', 'Plain Report'],
        active: 0,
        detail: 'Filter `None`/`NaN`, log missing count, and check skewness before any modelling.',
        formula: '20 trips audited -> 18 valid, 2 missing logged cleanly',
      },
      {
        label: '2. Welford + Boot CI',
        nodes: ['Audit & Clean', 'Welford + Boot CI', 'Permute + OLS', 'Plain Report'],
        active: 1,
        detail: 'Compute numerically stable mean/SD and a 1,000-resample bootstrap 95% CI with fixed seed 42.',
        formula: 'Mean saving = 5.40 min | 95% Boot CI = [3.60, 7.20] min',
      },
      {
        label: '3. Permute + OLS',
        nodes: ['Audit & Clean', 'Welford + Boot CI', 'Permute + OLS', 'Plain Report'],
        active: 2,
        detail: 'Verify statistical significance via permutation test (`p = 0.002`) and check OLS distance slope + residuals.',
        formula: 'Permutation p = 0.0020  |  OLS R² = 0.94  |  Σe_i = 0',
      },
      {
        label: '4. Plain Report',
        nodes: ['Audit & Clean', 'Welford + Boot CI', 'Permute + OLS', 'Plain Report'],
        active: 3,
        detail: 'Deliver an honest plain-English recommendation with effect size, uncertainty band, and clear scope limits.',
        formula: 'Conclusion: Express schedule saves ~5.4 min/trip (95% CI 3.6–7.2, p=0.002).',
      },
    ],
    labPrompt:
      'Run an integrated statistical audit combining missing-value cleanup, Welford variance, bootstrap 95% CI for difference in means, and a permutation test comparing Old vs. Express schedules.',
    starterCode: `import math
import random

def welford_stats(xs: list[float]) -> tuple[float, float]:
    n, mean, m2 = 0, 0.0, 0.0
    for x in xs:
        n += 1
        d = x - mean
        mean += d / n
        m2 += d * (x - mean)
    return mean, math.sqrt(m2 / (n - 1))

old_raw = [28.0, 31.0, None, 29.5, 33.0, 30.0, 32.5, 27.5]
exp_raw = [22.0, 24.5, 23.0, None, 25.0, 21.5, 24.0, 23.5]
old = [x for x in old_raw if x is not None]
exp = [x for x in exp_raw if x is not None]

m_old, sd_old = welford_stats(old)
m_exp, sd_exp = welford_stats(exp)
obs_saving = m_old - m_exp

rng = random.Random(42)
boot_diffs = sorted(
    (sum(rng.choices(old, k=len(old))) / len(old)) - (sum(rng.choices(exp, k=len(exp))) / len(exp))
    for _ in range(1000)
)
ci_lo, ci_hi = boot_diffs[25], boot_diffs[974]

pooled = old + exp
extreme = 0
for _ in range(2000):
    rng.shuffle(pooled)
    diff = (sum(pooled[: len(old)]) / len(old)) - (sum(pooled[len(old) :]) / len(exp))
    if abs(diff) >= abs(obs_saving):
        extreme += 1
p_val = (extreme + 1) / 2001

print(f"Old: {m_old:.2f} ± {sd_old:.2f} min | Express: {m_exp:.2f} ± {sd_exp:.2f} min")
print(f"Mean saving: {obs_saving:.2f} min | 95% Boot CI: [{ci_lo:.2f}, {ci_hi:.2f}] min")
print(f"Permutation p-value: {p_val:.4f}")
`,
    labChecks: [
      {
        id: 'w14-means',
        label: 'Computes Welford means for Old (30.21) and Express (23.36)',
        hint: 'Check Old: 30.21 and Express: 23.36.',
        verify: (_c, out) => out.includes('Old: 30.21') && out.includes('Express: 23.36'),
      },
      {
        id: 'w14-saving',
        label: 'Reports mean saving = 6.86 min with positive 95% Bootstrap CI',
        hint: 'Ensure Mean saving: 6.86 min and 95% Boot CI appear.',
        verify: (_c, out) => out.includes('Mean saving: 6.86 min') && out.includes('95% Boot CI:'),
      },
      {
        id: 'w14-pval',
        label: 'Verifies strong permutation significance (p < 0.01)',
        hint: 'Check Permutation p-value: 0.0005 or < 0.01.',
        verify: (_c, out) => /Permutation p-value: 0\.00/.test(out),
      },
    ],
    quizzes: [
      {
        id: 'w14-q1',
        question: 'Why should an integrated statistical report include a sensitivity check with and without extreme outliers?',
        options: [
          'To hide outliers from the reader',
          'To show honestly whether the main conclusion still holds or depends heavily on one or two unusual data points',
          'Because outliers break Python’s `sum()` function',
          'To reduce the p-value artificially',
        ],
        correctIndex: 1,
        explanation: 'Sensitivity checks prove robustness and protect decision-makers from fragile findings driven by a single anomaly.',
      },
      {
        id: 'w14-q2',
        question: 'Which pair of metrics gives the clearest plain-English summary of an A/B schedule improvement?',
        options: [
          'Only a p-value with 10 decimal places',
          'Practical difference in minutes + 95% confidence/bootstrap interval + permutation p-value',
          'Only the maximum value of each group',
          'Only the raw CSV file size',
        ],
        correctIndex: 1,
        explanation: 'Decision-makers need magnitude (effect size), uncertainty (CI), and evidence against chance (p-value).',
      },
      {
        id: 'w14-q3',
        question: 'Which of the following is a major statistical computing red flag during code review?',
        options: [
          'Using Welford’s algorithm for streaming variance',
          'Computing `log_sum_exp` by subtracting `max(vals)`',
          'Scaling the full dataset before splitting into train/test folds and omitting random seeds',
          'Using `with open(..., encoding="utf-8")`',
        ],
        correctIndex: 2,
        explanation: 'Global pre-split scaling causes data leakage, and unseeded simulations cannot be audited or reproduced.',
      },
      {
        id: 'w14-q4',
        question: 'What is the single best reason to pair every numerical calculation with a visual chart or diagnostic plot?',
        options: [
          'Charts make code execute faster',
          'Charts immediately expose skewness, curves, clusters, and outliers that summary numbers like mean and `R²` can hide',
          'Charts replace the need for confidence intervals',
          'Charts eliminate sampling error',
        ],
        correctIndex: 1,
        explanation: 'As Anscombe’s Quartet demonstrates, identical summary numbers can mask wildly different underlying data shapes.',
      },
    ],
    proofNote:
      'Reproducible statistical computing rests on four verifiable pillars: clean data provenance, numerically stable algorithms, explicit uncertainty intervals, and leakage-free validation.',
  },
};
