export interface LabTestCase {
  id: string;
  label: string;
  weight: number;
  hidden?: boolean;
  assertionCode: string;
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

export const DISCRETE_MATH_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {
  1: {
    week: 1,
    title: 'Graded Lab 01: Skewed Data Audit & Robust Summary',
    prompt:
      'Implement `audit_delays(raw)` where `raw` is a list of numbers and/or `None`. Ignore `None` and negative values as invalid. Return `{"valid_count": int, "invalid_count": int, "mean": float, "median": float, "iqr": float, "outliers": list[float]}` (rounding mean, median, iqr to 2 decimals; compute Q1/Q3 using `statistics.quantiles(valid, n=4)` and flag values `> Q3 + 1.5 * iqr` sorted ascending).',
    starterCode: `import statistics

def audit_delays(raw: list) -> dict:
    # TODO: filter valid (>=0, not None), compute mean, median, IQR, and high Tukey outliers
    return {"valid_count": 0, "invalid_count": 0, "mean": 0.0, "median": 0.0, "iqr": 0.0, "outliers": []}
`,
    referenceSolution: `import statistics

def audit_delays(raw: list) -> dict:
    valid = sorted(float(x) for x in raw if x is not None and x >= 0)
    invalid = len(raw) - len(valid)
    q1, _, q3 = statistics.quantiles(valid, n=4)
    iqr = q3 - q1
    fence = q3 + 1.5 * iqr
    outliers = [x for x in valid if x > fence]
    return {
        "valid_count": len(valid),
        "invalid_count": invalid,
        "mean": round(statistics.mean(valid), 2),
        "median": round(statistics.median(valid), 2),
        "iqr": round(iqr, 2),
        "outliers": outliers,
    }
`,
    hints: [
      'Filter with `valid = sorted(float(x) for x in raw if x is not None and x >= 0)` first.',
      'Use `q1, _, q3 = statistics.quantiles(valid, n=4)` and flag values strictly greater than `q3 + 1.5 * (q3 - q1)`.',
    ],
    testCases: [
      {
        id: 'w1-t1',
        label: 'Counts valid and invalid entries accurately',
        weight: 25,
        assertionCode: `res = audit_delays([14, 18, 20, None, -5, 22, 23, 25, 28, 95]); assert res["valid_count"] == 8 and res["invalid_count"] == 2`,
      },
      {
        id: 'w1-t2',
        label: 'Computes mean, median, and IQR accurately',
        weight: 25,
        assertionCode: `res = audit_delays([14, 18, 20, None, 22, 23, 25, 28, 95]); assert res["mean"] == 30.62 and res["median"] == 22.5 and res["iqr"] == 8.75`,
      },
      {
        id: 'w1-t3',
        label: 'Flags high Tukey outlier accurately',
        weight: 25,
        hidden: true,
        assertionCode: `res = audit_delays([14, 18, 20, None, 22, 23, 25, 28, 95]); assert res["outliers"] == [95.0]`,
      },
      {
        id: 'w1-t4',
        label: 'Returns empty outliers list on clean symmetric data',
        weight: 25,
        hidden: true,
        assertionCode: `res = audit_delays([10, 12, 14, 16, 18, 20]); assert res["outliers"] == [] and res["mean"] == 15.0 and res["median"] == 15.0`,
      },
    ],
  },

  2: {
    week: 2,
    title: 'Graded Lab 02: Missing-Value Masking & Z-Score Standardizer',
    prompt:
      'Implement `clean_and_standardize(raw)` taking a list that may contain `None` or `float("nan")`. Filter out `None` and `NaN`, raise `ValueError` if fewer than 2 valid values remain, and return a list of sample z-scores rounded to 4 decimals (returning `[0.0] * n` if sample SD is `0`).',
    starterCode: `import math

def clean_and_standardize(raw: list) -> list[float]:
    # TODO: remove None and NaN, raise ValueError if len < 2, return sample z-scores (ddof=1) rounded to 4 decimals
    return []
`,
    referenceSolution: `import math

def clean_and_standardize(raw: list) -> list[float]:
    clean = [float(x) for x in raw if x is not None and not math.isnan(float(x))]
    n = len(clean)
    if n < 2:
        raise ValueError("Need at least 2 valid values")
    mean = sum(clean) / n
    sd = math.sqrt(sum((x - mean) ** 2 for x in clean) / (n - 1))
    if sd == 0:
        return [0.0] * n
    return [round((x - mean) / sd, 4) for x in clean]
`,
    hints: [
      'Check `x is not None and not math.isnan(float(x))` because `nan == nan` is always `False`.',
      'Divide by `n - 1` for sample standard deviation and guard `if sd == 0: return [0.0] * n`.',
    ],
    testCases: [
      {
        id: 'w2-t1',
        label: 'Filters None and NaN and standardizes accurately',
        weight: 25,
        assertionCode: `assert clean_and_standardize([10, None, 20, float("nan"), 30]) == [-1.0, 0.0, 1.0]`,
      },
      {
        id: 'w2-t2',
        label: 'Returns zeros safely when all valid values are identical',
        weight: 25,
        assertionCode: `assert clean_and_standardize([5.0, 5.0, 5.0]) == [0.0, 0.0, 0.0]`,
      },
      {
        id: 'w2-t3',
        label: 'Raises ValueError when fewer than 2 valid values exist',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    clean_and_standardize([None, float("nan"), 42.0])
except ValueError:
    raised = True
assert raised
`,
      },
      {
        id: 'w2-t4',
        label: 'Verifies standardized output has mean 0 and SD 1 on asymmetric inputs',
        weight: 25,
        hidden: true,
        assertionCode: `z = clean_and_standardize([2, 4, 4, 4, 5, 5, 7, 9]); assert abs(sum(z) / len(z)) < 1e-3`,
      },
    ],
  },

  3: {
    week: 3,
    title: 'Graded Lab 03: Discrete Expectation/Variance, Normal CDF & Bayes Rule',
    prompt:
      'Implement `pmf_moments(pmf)` returning `(round(mean, 4), round(var, 4))` (raising `ValueError` if probabilities do not sum to 1 within `1e-6`), `normal_interval_prob(a, b, mu=0.0, sigma=1.0)` returning `round(P(a <= X <= b), 4)` using `math.erf`, and `bayes_posterior(prior, sens, fpr)` returning `round(P(Event | Positive), 4)`.',
    starterCode: `import math

def pmf_moments(pmf: dict[float, float]) -> tuple[float, float]:
    # TODO: validate sum(p)==1, return (round(E[X], 4), round(Var(X), 4))
    return (0.0, 0.0)

def normal_interval_prob(a: float, b: float, mu: float = 0.0, sigma: float = 1.0) -> float:
    # TODO: compute P(a <= X <= b) via math.erf rounded to 4 decimals
    return 0.0

def bayes_posterior(prior: float, sens: float, fpr: float) -> float:
    # TODO: compute P(Event | Alarm) rounded to 4 decimals
    return 0.0
`,
    referenceSolution: `import math

def pmf_moments(pmf: dict[float, float]) -> tuple[float, float]:
    total_p = sum(pmf.values())
    if not math.isclose(total_p, 1.0, abs_tol=1e-6) or any(p < 0 for p in pmf.values()):
        raise ValueError("Invalid PMF")
    mean = sum(x * p for x, p in pmf.items())
    var = sum(((x - mean) ** 2) * p for x, p in pmf.items())
    return (round(mean, 4), round(var, 4))

def normal_interval_prob(a: float, b: float, mu: float = 0.0, sigma: float = 1.0) -> float:
    cdf = lambda x: 0.5 * (1.0 + math.erf((x - mu) / (sigma * math.sqrt(2.0))))
    return round(cdf(b) - cdf(a), 4)

def bayes_posterior(prior: float, sens: float, fpr: float) -> float:
    num = sens * prior
    den = num + fpr * (1.0 - prior)
    return round(num / den, 4)
`,
    hints: [
      'Normal CDF is `0.5 * (1.0 + math.erf((x - mu) / (sigma * math.sqrt(2.0))))`.',
      'Bayes denominator is `sens * prior + fpr * (1 - prior)`.',
    ],
    testCases: [
      {
        id: 'w3-t1',
        label: 'Computes exact PMF expectation and variance',
        weight: 25,
        assertionCode: `assert pmf_moments({0: 0.45, 1: 0.35, 2: 0.15, 3: 0.05}) == (0.8, 0.76)`,
      },
      {
        id: 'w3-t2',
        label: 'Computes Normal interval probabilities via erf',
        weight: 25,
        assertionCode: `assert normal_interval_prob(-1, 1) == 0.6827 and normal_interval_prob(20, 30, 25, 5) == 0.6827`,
      },
      {
        id: 'w3-t3',
        label: 'Computes Bayes posterior avoiding base-rate fallacy',
        weight: 25,
        hidden: true,
        assertionCode: `assert bayes_posterior(0.02, 0.95, 0.05) == 0.2794`,
      },
      {
        id: 'w3-t4',
        label: 'Rejects invalid PMF whose probabilities do not sum to 1',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    pmf_moments({0: 0.5, 1: 0.3})
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  4: {
    week: 4,
    title: 'Graded Lab 04: Reproducible Exponential & Categorical Simulator',
    prompt:
      'Implement `simulate_exponential(lam, n, seed=42)` using `random.Random(seed)` and inverse-transform `-math.log(1.0 - u) / lam` returning a list of `n` positive floats (guarding `lam > 0`), and `sample_categorical(probs, n, seed=42)` using inverse-CDF buckets returning a list of `n` integer indices `0..len(probs)-1`.',
    starterCode: `import math
import random

def simulate_exponential(lam: float, n: int, seed: int = 42) -> list[float]:
    # TODO: raise ValueError if lam <= 0; use inverse-transform -ln(1 - u) / lam with random.Random(seed)
    return []

def sample_categorical(probs: list[float], n: int, seed: int = 42) -> list[int]:
    # TODO: use cumulative probability thresholds with random.Random(seed)
    return []
`,
    referenceSolution: `import math
import random

def simulate_exponential(lam: float, n: int, seed: int = 42) -> list[float]:
    if lam <= 0:
        raise ValueError("lam must be positive")
    rng = random.Random(seed)
    return [-math.log(1.0 - rng.random()) / lam for _ in range(n)]

def sample_categorical(probs: list[float], n: int, seed: int = 42) -> list[int]:
    rng = random.Random(seed)
    cdf = []
    acc = 0.0
    for p in probs:
        acc += p
        cdf.append(acc)
    out = []
    for _ in range(n):
        u = rng.random()
        for idx, thresh in enumerate(cdf):
            if u <= thresh or idx == len(cdf) - 1:
                out.append(idx)
                break
    return out
`,
    hints: [
      'Create a local `rng = random.Random(seed)` so repeated calls with the same seed match identically.',
      'In `sample_categorical`, precompute cumulative sums `[p0, p0+p1, ..., 1.0]` and pick the first index where `u <= thresh`.',
    ],
    testCases: [
      {
        id: 'w4-t1',
        label: 'Simulated Exponential(0.2) mean is close to 5.0',
        weight: 25,
        assertionCode: `xs = simulate_exponential(0.2, 4000, 42); assert len(xs) == 4000 and 4.7 <= sum(xs)/len(xs) <= 5.3`,
      },
      {
        id: 'w4-t2',
        label: 'Same seed produces bit-identical replay',
        weight: 25,
        assertionCode: `assert simulate_exponential(0.5, 10, 7) == simulate_exponential(0.5, 10, 7)`,
      },
      {
        id: 'w4-t3',
        label: 'Categorical sampler matches target probabilities closely',
        weight: 25,
        hidden: true,
        assertionCode: `draws = sample_categorical([0.2, 0.5, 0.3], 5000, 42); p1 = draws.count(1) / 5000; assert 0.47 <= p1 <= 0.53`,
      },
      {
        id: 'w4-t4',
        label: 'Raises ValueError for non-positive rate parameter',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    simulate_exponential(0.0, 10)
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  5: {
    week: 5,
    title: 'Graded Lab 05: Welford Variance, Log-Sum-Exp & Bisection Root Solver',
    prompt:
      'Implement `welford_sample_var(xs)` returning exact sample variance (`ddof=1`, accurate even on `1e9`-shifted data), `log_sum_exp(vals)` preventing overflow/underflow, and `bisect_root(f, a, b, tol=1e-9)` finding a root of `f(x) = 0` on `[a, b]` where `f(a)*f(b) <= 0`.',
    starterCode: `import math

def welford_sample_var(xs: list[float]) -> float:
    # TODO: Welford one-pass streaming sample variance (ddof=1)
    return 0.0

def log_sum_exp(vals: list[float]) -> float:
    # TODO: shift by max(vals) to prevent overflow/underflow
    return 0.0

def bisect_root(f, a: float, b: float, tol: float = 1e-9) -> float:
    # TODO: bisection root finder on bracket [a, b]
    return 0.0
`,
    referenceSolution: `import math

def welford_sample_var(xs: list[float]) -> float:
    n = 0
    mean = 0.0
    m2 = 0.0
    for x in xs:
        n += 1
        delta = x - mean
        mean += delta / n
        m2 += delta * (x - mean)
    if n < 2:
        raise ValueError("Need at least 2 observations")
    return m2 / (n - 1)

def log_sum_exp(vals: list[float]) -> float:
    m = max(vals)
    return m + math.log(sum(math.exp(v - m) for v in vals))

def bisect_root(f, a: float, b: float, tol: float = 1e-9) -> float:
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("Bracket must have opposite signs")
    for _ in range(200):
        mid = 0.5 * (a + b)
        fm = f(mid)
        if abs(fm) < tol or 0.5 * (b - a) < tol:
            return mid
        if fa * fm <= 0:
            b, fb = mid, fm
        else:
            a, fa = mid, fm
    return 0.5 * (a + b)
`,
    hints: [
      'In Welford’s loop: `delta = x - mean`, `mean += delta / n`, `m2 += delta * (x - mean)`, then return `m2 / (n - 1)`.',
      'In `bisect_root`, halve `[a, b]` by replacing whichever endpoint shares the same sign as `f(mid)`.',
    ],
    testCases: [
      {
        id: 'w5-t1',
        label: 'Welford stays exact on 1e9-shifted data',
        weight: 25,
        assertionCode: `assert abs(welford_sample_var([1e9 + 1, 1e9 + 2, 1e9 + 3]) - 1.0) < 1e-9`,
      },
      {
        id: 'w5-t2',
        label: 'Log-sum-exp handles +1000 and -1000 without overflow/underflow',
        weight: 25,
        assertionCode: `assert abs(log_sum_exp([1000.0, 1000.0]) - (1000.0 + math.log(2.0))) < 1e-9 and abs(log_sum_exp([-1000.0, -1000.0]) - (-1000.0 + math.log(2.0))) < 1e-9`,
      },
      {
        id: 'w5-t3',
        label: 'Bisection finds sqrt(2) accurately',
        weight: 25,
        hidden: true,
        assertionCode: `r = bisect_root(lambda x: x*x - 2.0, 1.0, 2.0); assert abs(r - math.sqrt(2.0)) < 1e-8`,
      },
      {
        id: 'w5-t4',
        label: 'Bisection raises ValueError on non-bracketing interval',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    bisect_root(lambda x: x*x + 1.0, 0.0, 2.0)
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  6: {
    week: 6,
    title: 'Graded Lab 06: MLE, Standard Error & Confidence Interval Calculator',
    prompt:
      'Implement `estimate_mean_ci(xs, z=1.96)` returning `{"mean": float, "se": float, "ci_low": float, "ci_high": float}` rounded to 4 decimals (using sample SD `ddof=1`), and `exp_mle_and_mse(true_lam, estimates)` returning `{"bias": float, "variance": float, "mse": float}` rounded to 6 decimals verifying `mse == bias^2 + variance`.',
    starterCode: `import math

def estimate_mean_ci(xs: list[float], z: float = 1.96) -> dict[str, float]:
    # TODO: compute mean, SE = s / sqrt(n), and z-based CI rounded to 4 decimals
    return {}

def exp_mle_and_mse(true_lam: float, estimates: list[float]) -> dict[str, float]:
    # TODO: compute bias, population variance of estimates, and mse = bias^2 + variance rounded to 6 decimals
    return {}
`,
    referenceSolution: `import math

def estimate_mean_ci(xs: list[float], z: float = 1.96) -> dict[str, float]:
    n = len(xs)
    mean = sum(xs) / n
    sd = math.sqrt(sum((x - mean) ** 2 for x in xs) / (n - 1))
    se = sd / math.sqrt(n)
    return {
        "mean": round(mean, 4),
        "se": round(se, 4),
        "ci_low": round(mean - z * se, 4),
        "ci_high": round(mean + z * se, 4),
    }

def exp_mle_and_mse(true_lam: float, estimates: list[float]) -> dict[str, float]:
    m = len(estimates)
    mean_est = sum(estimates) / m
    bias = mean_est - true_lam
    var = sum((e - mean_est) ** 2 for e in estimates) / m
    mse = sum((e - true_lam) ** 2 for e in estimates) / m
    return {"bias": round(bias, 6), "variance": round(var, 6), "mse": round(mse, 6)}
`,
    hints: [
      'Use `ddof=1` for `estimate_mean_ci` (`se = sd / math.sqrt(n)`).',
      'For the empirical bias–variance identity across `m` simulated estimates, use `/ m` for both `var` and `mse` so `mse == bias**2 + var` holds exactly.',
    ],
    testCases: [
      {
        id: 'w6-t1',
        label: 'Computes sample mean, SE, and 95% CI accurately',
        weight: 25,
        assertionCode: `res = estimate_mean_ci([22, 25, 27, 24, 26, 23, 28, 25, 24, 26]); assert res["mean"] == 25.0 and res["ci_low"] == 23.8684 and res["ci_high"] == 26.1316`,
      },
      {
        id: 'w6-t2',
        label: 'Verifies MSE = Bias^2 + Variance decomposition',
        weight: 25,
        assertionCode: `r = exp_mle_and_mse(0.2, [0.19, 0.21, 0.23, 0.21]); assert abs(r["mse"] - (r["bias"]**2 + r["variance"])) < 1e-5`,
      },
      {
        id: 'w6-t3',
        label: 'Supports custom z-critical value (e.g. 99% CI z=2.576)',
        weight: 25,
        hidden: true,
        assertionCode: `r95 = estimate_mean_ci([10, 12, 14, 16], 1.96); r99 = estimate_mean_ci([10, 12, 14, 16], 2.576); assert (r99["ci_high"] - r99["ci_low"]) > (r95["ci_high"] - r95["ci_low"])`,
      },
      {
        id: 'w6-t4',
        label: 'Detects zero bias and exact variance on centered estimates',
        weight: 25,
        hidden: true,
        assertionCode: `assert exp_mle_and_mse(0.5, [0.4, 0.6]) == {"bias": 0.0, "variance": 0.01, "mse": 0.01}`,
      },
    ],
  },

  7: {
    week: 7,
    title: 'Graded Lab 07: Permutation Test, Cohen’s d & Bonferroni Control',
    prompt:
      'Implement `permutation_p_value(a, b, n_perm=1000, seed=42)` returning `round((extreme + 1) / (n_perm + 1), 4)` for the two-sided difference in means; and `bonferroni_reject(p_values, alpha=0.05)` returning a list of booleans indicating which p-values are `<= alpha / len(p_values)`.',
    starterCode: `import random

def permutation_p_value(a: list[float], b: list[float], n_perm: int = 1000, seed: int = 42) -> float:
    # TODO: two-sided permutation test with (extreme + 1) / (n_perm + 1) rounded to 4 decimals
    return 1.0

def bonferroni_reject(p_values: list[float], alpha: float = 0.05) -> list[bool]:
    # TODO: return [p <= alpha / m for p in p_values]
    return []
`,
    referenceSolution: `import random

def permutation_p_value(a: list[float], b: list[float], n_perm: int = 1000, seed: int = 42) -> float:
    obs = abs((sum(b) / len(b)) - (sum(a) / len(a)))
    pooled = list(a) + list(b)
    na, nb = len(a), len(b)
    rng = random.Random(seed)
    extreme = 0
    for _ in range(n_perm):
        rng.shuffle(pooled)
        diff = abs((sum(pooled[na:]) / nb) - (sum(pooled[:na]) / na))
        if diff >= obs:
            extreme += 1
    return round((extreme + 1) / (n_perm + 1), 4)

def bonferroni_reject(p_values: list[float], alpha: float = 0.05) -> list[bool]:
    if not p_values:
        return []
    thresh = alpha / len(p_values)
    return [p <= thresh for p in p_values]
`,
    hints: [
      'Shuffle a pooled copy `pooled = list(a) + list(b)` using `rng = random.Random(seed)`.',
      'Always use `(extreme + 1) / (n_perm + 1)` so p-values stay strictly positive.',
    ],
    testCases: [
      {
        id: 'w7-t1',
        label: 'Detects strong difference between well-separated groups (p < 0.01)',
        weight: 25,
        assertionCode: `p = permutation_p_value([10, 11, 12, 13, 12], [22, 23, 24, 25, 24], 1000, 42); assert 0 < p < 0.01`,
      },
      {
        id: 'w7-t2',
        label: 'Applies Bonferroni adjustment accurately across 5 tests',
        weight: 25,
        assertionCode: `assert bonferroni_reject([0.004, 0.01, 0.02, 0.04, 0.50], 0.05) == [True, True, False, False, False]`,
      },
      {
        id: 'w7-t3',
        label: 'Returns large p-value (> 0.2) on identical groups',
        weight: 25,
        hidden: true,
        assertionCode: `assert permutation_p_value([10, 12, 14, 16], [10, 12, 14, 16], 500, 42) > 0.2`,
      },
      {
        id: 'w7-t4',
        label: 'Handles empty p-values list safely',
        weight: 25,
        hidden: true,
        assertionCode: `assert bonferroni_reject([], 0.05) == []`,
      },
    ],
  },

  8: {
    week: 8,
    title: 'Graded Lab 08: Antithetic Monte Carlo Integrator & MCSE',
    prompt:
      'Implement `mc_integrate_antithetic(f, n_pairs=1000, seed=42)` estimating `∫₀¹ f(x) dx` using `n_pairs` antithetic pairs `(u, 1 - u)` with `random.Random(seed)`. Return `{"estimate": float, "mcse": float}` rounded to 5 decimals.',
    starterCode: `import math
import random

def mc_integrate_antithetic(f, n_pairs: int = 1000, seed: int = 42) -> dict[str, float]:
    # TODO: draw u ~ Uniform(0,1), average 0.5*(f(u) + f(1-u)), compute mean and MCSE rounded to 5 decimals
    return {"estimate": 0.0, "mcse": 0.0}
`,
    referenceSolution: `import math
import random

def mc_integrate_antithetic(f, n_pairs: int = 1000, seed: int = 42) -> dict[str, float]:
    rng = random.Random(seed)
    vals = []
    for _ in range(n_pairs):
        u = rng.random()
        vals.append(0.5 * (f(u) + f(1.0 - u)))
    mean = sum(vals) / n_pairs
    var = sum((v - mean) ** 2 for v in vals) / (n_pairs - 1)
    mcse = math.sqrt(var / n_pairs)
    return {"estimate": round(mean, 5), "mcse": round(mcse, 5)}
`,
    hints: [
      'Each pair contributes one averaged sample `y_i = 0.5 * (f(u) + f(1.0 - u))`.',
      'Compute `mcse = math.sqrt(sample_var / n_pairs)` across the `n_pairs` pair averages.',
    ],
    testCases: [
      {
        id: 'w8-t1',
        label: 'Integrates exp(x) on [0,1] accurately near e - 1 = 1.71828',
        weight: 25,
        assertionCode: `r = mc_integrate_antithetic(math.exp, 1000, 42); assert abs(r["estimate"] - (math.e - 1)) < 0.01 and r["mcse"] < 0.005`,
      },
      {
        id: 'w8-t2',
        label: 'Achieves zero variance on linear function f(x) = 3*x + 2',
        weight: 25,
        assertionCode: `r = mc_integrate_antithetic(lambda x: 3*x + 2, 200, 42); assert r["estimate"] == 3.5 and r["mcse"] == 0.0`,
      },
      {
        id: 'w8-t3',
        label: 'Integrates x^2 on [0,1] close to 1/3',
        weight: 25,
        hidden: true,
        assertionCode: `r = mc_integrate_antithetic(lambda x: x*x, 1000, 42); assert abs(r["estimate"] - (1/3)) < 0.01`,
      },
      {
        id: 'w8-t4',
        label: 'Replays identically with the same seed',
        weight: 25,
        hidden: true,
        assertionCode: `assert mc_integrate_antithetic(math.exp, 300, 9) == mc_integrate_antithetic(math.exp, 300, 9)`,
      },
    ],
  },

  9: {
    week: 9,
    title: 'Graded Lab 09: Bootstrap Percentile CI & Leave-One-Out Jackknife SE',
    prompt:
      'Implement `bootstrap_median_ci(xs, n_boot=1000, seed=42)` returning `{"median": float, "boot_se": float, "ci_low": float, "ci_high": float}` rounded to 3 decimals (using 2.5% and 97.5% indices), and `jackknife_se(xs, stat_fn)` returning `round(SE_jack, 4)`.',
    starterCode: `import math
import random
import statistics

def bootstrap_median_ci(xs: list[float], n_boot: int = 1000, seed: int = 42) -> dict[str, float]:
    # TODO: resample with replacement n_boot times using random.Random(seed)
    return {}

def jackknife_se(xs: list[float], stat_fn) -> float:
    # TODO: leave-one-out jackknife standard error rounded to 4 decimals
    return 0.0
`,
    referenceSolution: `import math
import random
import statistics

def bootstrap_median_ci(xs: list[float], n_boot: int = 1000, seed: int = 42) -> dict[str, float]:
    rng = random.Random(seed)
    n = len(xs)
    boots = sorted(statistics.median(rng.choices(xs, k=n)) for _ in range(n_boot))
    b_mean = sum(boots) / n_boot
    b_se = math.sqrt(sum((v - b_mean) ** 2 for v in boots) / (n_boot - 1))
    lo = boots[int(0.025 * n_boot)]
    hi = boots[int(0.975 * n_boot) - 1]
    return {
        "median": round(statistics.median(xs), 3),
        "boot_se": round(b_se, 3),
        "ci_low": round(lo, 3),
        "ci_high": round(hi, 3),
    }

def jackknife_se(xs: list[float], stat_fn) -> float:
    n = len(xs)
    vals = [stat_fn(xs[:i] + xs[i + 1 :]) for i in range(n)]
    j_mean = sum(vals) / n
    se = math.sqrt(((n - 1) / n) * sum((v - j_mean) ** 2 for v in vals))
    return round(se, 4)
`,
    hints: [
      'Use `rng.choices(xs, k=len(xs))` to draw bootstrap samples WITH replacement.',
      'Jackknife SE is `math.sqrt(((n - 1) / n) * sum((v - j_mean)**2 for v in vals))`.',
    ],
    testCases: [
      {
        id: 'w9-t1',
        label: 'Computes bootstrap median CI enclosing observed median',
        weight: 25,
        assertionCode: `r = bootstrap_median_ci([14, 17, 19, 20, 21, 22, 24, 26, 31, 45, 78], 1000, 42); assert r["median"] == 22.0 and r["ci_low"] <= 22.0 <= r["ci_high"] and r["boot_se"] > 0`,
      },
      {
        id: 'w9-t2',
        label: 'Jackknife SE matches analytic s / sqrt(n) for the mean',
        weight: 25,
        assertionCode: `xs = [10, 14, 18, 22, 30]; assert jackknife_se(xs, statistics.mean) == round(statistics.stdev(xs) / math.sqrt(len(xs)), 4)`,
      },
      {
        id: 'w9-t3',
        label: 'Bootstrap produces deterministic results with fixed seed',
        weight: 25,
        hidden: true,
        assertionCode: `assert bootstrap_median_ci([1, 2, 3, 4, 5], 500, 11) == bootstrap_median_ci([1, 2, 3, 4, 5], 500, 11)`,
      },
      {
        id: 'w9-t4',
        label: 'Bootstrap SE is 0 on constant data',
        weight: 25,
        hidden: true,
        assertionCode: `r = bootstrap_median_ci([7, 7, 7, 7, 7], 200, 42); assert r["boot_se"] == 0.0 and r["ci_low"] == 7.0 and r["ci_high"] == 7.0`,
      },
    ],
  },

  10: {
    week: 10,
    title: 'Graded Lab 10: Simple OLS Fitter, R², RMSE & Logistic Sigmoid',
    prompt:
      'Implement `fit_simple_ols(x, y)` returning `{"intercept": float, "slope": float, "r2": float, "rmse": float}` rounded to 4 decimals (raising `ValueError` if `x` is constant or lengths mismatch), and `logistic_prob(z)` returning `1 / (1 + exp(-z))` safely without overflow even for `z = -1000` or `+1000`.',
    starterCode: `import math

def fit_simple_ols(x: list[float], y: list[float]) -> dict[str, float]:
    # TODO: fit OLS slope, intercept, R2, RMSE rounded to 4 decimals; guard constant x
    return {}

def logistic_prob(z: float) -> float:
    # TODO: numerically stable sigmoid handling extreme positive and negative z
    return 0.0
`,
    referenceSolution: `import math

def fit_simple_ols(x: list[float], y: list[float]) -> dict[str, float]:
    if len(x) != len(y) or len(x) < 2:
        raise ValueError("Invalid input lengths")
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    s_xx = sum((xi - mx) ** 2 for xi in x)
    if s_xx == 0:
        raise ValueError("x has zero variance")
    slope = sum((xi - mx) * (yi - my) for xi, yi in zip(x, y)) / s_xx
    intercept = my - slope * mx
    sse = sum((yi - (intercept + slope * xi)) ** 2 for xi, yi in zip(x, y))
    sst = sum((yi - my) ** 2 for yi in y)
    r2 = 1.0 - (sse / sst) if sst > 0 else 1.0
    rmse = math.sqrt(sse / n)
    return {
        "intercept": round(intercept, 4),
        "slope": round(slope, 4),
        "r2": round(r2, 4),
        "rmse": round(rmse, 4),
    }

def logistic_prob(z: float) -> float:
    if z >= 0:
        return 1.0 / (1.0 + math.exp(-z))
    ez = math.exp(z)
    return ez / (1.0 + ez)
`,
    hints: [
      'For `z < 0`, compute `ez = math.exp(z); return ez / (1.0 + ez)` so `math.exp(-z)` never overflows!',
      'Check `s_xx == 0` before dividing to guard against vertical/constant `x`.',
    ],
    testCases: [
      {
        id: 'w10-t1',
        label: 'Recovers exact line y = 3 + 2x with R² = 1.0 and RMSE = 0.0',
        weight: 25,
        assertionCode: `assert fit_simple_ols([1, 2, 3, 4], [5, 7, 9, 11]) == {"intercept": 3.0, "slope": 2.0, "r2": 1.0, "rmse": 0.0}`,
      },
      {
        id: 'w10-t2',
        label: 'Fits noisy trip data accurately',
        weight: 25,
        assertionCode: `r = fit_simple_ols([2, 4, 6, 8, 10, 12], [11.0, 16.5, 20.5, 26.0, 30.0, 36.0]); assert r["intercept"] == 6.2333 and r["slope"] == 2.4429 and r["r2"] == 0.9974`,
      },
      {
        id: 'w10-t3',
        label: 'Logistic sigmoid stays overflow-safe at z = -1000 and +1000',
        weight: 25,
        hidden: true,
        assertionCode: `assert logistic_prob(0.0) == 0.5 and logistic_prob(1000.0) == 1.0 and logistic_prob(-1000.0) == 0.0`,
      },
      {
        id: 'w10-t4',
        label: 'Raises ValueError when predictor x is constant',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    fit_simple_ols([5, 5, 5], [1, 2, 3])
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  11: {
    week: 11,
    title: 'Graded Lab 11: Gradient Descent & Newton 1D Optimiser',
    prompt:
      'Implement `gradient_descent_1d(grad_fn, x0, lr=0.1, tol=1e-7, max_iter=2000)` returning `round(x, 6)` when `abs(grad_fn(x)) < tol`, and `newton_minimize_1d(grad_fn, hess_fn, x0, tol=1e-9, max_iter=100)` returning `round(x, 6)` (raising `ValueError` if `hess_fn(x) <= 0`).',
    starterCode: `def gradient_descent_1d(grad_fn, x0: float, lr: float = 0.1, tol: float = 1e-7, max_iter: int = 2000) -> float:
    # TODO: iterate x = x - lr * grad_fn(x) until abs(grad) < tol
    return 0.0

def newton_minimize_1d(grad_fn, hess_fn, x0: float, tol: float = 1e-9, max_iter: int = 100) -> float:
    # TODO: iterate x = x - grad / hess; raise ValueError if hess <= 0
    return 0.0
`,
    referenceSolution: `def gradient_descent_1d(grad_fn, x0: float, lr: float = 0.1, tol: float = 1e-7, max_iter: int = 2000) -> float:
    x = float(x0)
    for _ in range(max_iter):
        g = grad_fn(x)
        if abs(g) < tol:
            break
        x -= lr * g
    return round(x, 6)

def newton_minimize_1d(grad_fn, hess_fn, x0: float, tol: float = 1e-9, max_iter: int = 100) -> float:
    x = float(x0)
    for _ in range(max_iter):
        g = grad_fn(x)
        if abs(g) < tol:
            break
        h = hess_fn(x)
        if h <= 0:
            raise ValueError("Non-positive curvature")
        x -= g / h
    return round(x, 6)
`,
    hints: [
      'Check `abs(g) < tol` BEFORE taking the next step.',
      'In Newton’s method, verify `h > 0` (local convexity) before dividing `g / h`.',
    ],
    testCases: [
      {
        id: 'w11-t1',
        label: 'Gradient descent minimizes (x - 3.5)^2 cleanly',
        weight: 25,
        assertionCode: `assert gradient_descent_1d(lambda x: 2*(x - 3.5), 0.0, 0.1) == 3.5`,
      },
      {
        id: 'w11-t2',
        label: 'Newton minimizes Exponential NLL to exact MLE 0.2',
        weight: 25,
        assertionCode: `assert newton_minimize_1d(lambda l: 25.0 - 5.0/l, lambda l: 5.0/(l*l), 0.3) == 0.2`,
      },
      {
        id: 'w11-t3',
        label: 'Newton minimizes quartic convex objective x^4 - 4x cleanly',
        weight: 25,
        hidden: true,
        assertionCode: `assert newton_minimize_1d(lambda x: 4*x**3 - 4, lambda x: 12*x**2, 2.0) == 1.0`,
      },
      {
        id: 'w11-t4',
        label: 'Newton raises ValueError on concave negative curvature',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    newton_minimize_1d(lambda x: -2*x, lambda x: -2.0, 1.0)
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  12: {
    week: 12,
    title: 'Graded Lab 12: Beta–Binomial Conjugate Update & Metropolis–Hastings',
    prompt:
      'Implement `beta_binomial_update(alpha, beta, successes, trials)` returning `{"alpha_post": float, "beta_post": float, "post_mean": float}` rounded to 4 decimals, and `metropolis_beta(alpha_post, beta_post, steps=4000, burn_in=800, seed=42)` returning `round(posterior_mean, 3)` via log-space Metropolis–Hastings.',
    starterCode: `import math
import random

def beta_binomial_update(alpha: float, beta: float, successes: int, trials: int) -> dict[str, float]:
    # TODO: conjugate Beta-Binomial update and posterior mean rounded to 4 decimals
    return {}

def metropolis_beta(alpha_post: float, beta_post: float, steps: int = 4000, burn_in: int = 800, seed: int = 42) -> float:
    # TODO: log-space Metropolis-Hastings sampler on (0, 1) returning posterior mean after burn-in rounded to 3 decimals
    return 0.0
`,
    referenceSolution: `import math
import random

def beta_binomial_update(alpha: float, beta: float, successes: int, trials: int) -> dict[str, float]:
    if successes < 0 or trials < successes:
        raise ValueError("Invalid trial counts")
    a_p = float(alpha + successes)
    b_p = float(beta + (trials - successes))
    return {
        "alpha_post": a_p,
        "beta_post": b_p,
        "post_mean": round(a_p / (a_p + b_p), 4),
    }

def metropolis_beta(alpha_post: float, beta_post: float, steps: int = 4000, burn_in: int = 800, seed: int = 42) -> float:
    def log_post(theta: float) -> float:
        if not (0.0 < theta < 1.0):
            return -math.inf
        return (alpha_post - 1.0) * math.log(theta) + (beta_post - 1.0) * math.log(1.0 - theta)

    rng = random.Random(seed)
    theta = 0.5
    chain = []
    for _ in range(steps):
        prop = theta + rng.gauss(0.0, 0.12)
        log_r = log_post(prop) - log_post(theta)
        if log_r >= 0.0 or math.log(rng.random()) < log_r:
            theta = prop
        chain.append(theta)
    kept = chain[burn_in:]
    return round(sum(kept) / len(kept), 3)
`,
    hints: [
      'Posterior parameters are `alpha + successes` and `beta + (trials - successes)`, with mean `a_p / (a_p + b_p)`.',
      'Return `-math.inf` from `log_post(prop)` whenever `prop <= 0` or `prop >= 1` so proposals outside `(0, 1)` are rejected automatically.',
    ],
    testCases: [
      {
        id: 'w12-t1',
        label: 'Computes exact Beta(2,2) + 14/18 -> Beta(16,6) update',
        weight: 25,
        assertionCode: `assert beta_binomial_update(2, 2, 14, 18) == {"alpha_post": 16.0, "beta_post": 6.0, "post_mean": 0.7273}`,
      },
      {
        id: 'w12-t2',
        label: 'Metropolis–Hastings matches Beta(16,6) posterior mean closely',
        weight: 25,
        assertionCode: `m = metropolis_beta(16, 6, 4000, 800, 42); assert 0.70 <= m <= 0.75`,
      },
      {
        id: 'w12-t3',
        label: 'Metropolis–Hastings matches symmetric Beta(5,5) mean near 0.50',
        weight: 25,
        hidden: true,
        assertionCode: `m = metropolis_beta(5, 5, 4000, 800, 42); assert 0.46 <= m <= 0.54`,
      },
      {
        id: 'w12-t4',
        label: 'Raises ValueError when successes exceed trials',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    beta_binomial_update(1, 1, 12, 10)
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  13: {
    week: 13,
    title: 'Graded Lab 13: Leakage-Free Scaler, K-Fold CV & Brier Score',
    prompt:
      'Implement `fit_transform_split(train, test)` that computes mean and sample SD (`ddof=1`) STRICTLY from `train` and returns `(z_train, z_test)` rounded to 4 decimals (zero leakage!), and `brier_score(probs, labels)` returning `round(mean((p - y)^2), 4)` (raising `ValueError` if any probability is outside `[0, 1]`).',
    starterCode: `import math

def fit_transform_split(train: list[float], test: list[float]) -> tuple[list[float], list[float]]:
    # TODO: fit mean/sd ONLY on train, then transform both train and test rounded to 4 decimals
    return ([], [])

def brier_score(probs: list[float], labels: list[int]) -> float:
    # TODO: validate probs in [0,1] and compute mean((p - y)^2) rounded to 4 decimals
    return 0.0
`,
    referenceSolution: `import math

def fit_transform_split(train: list[float], test: list[float]) -> tuple[list[float], list[float]]:
    n = len(train)
    mean = sum(train) / n
    sd = math.sqrt(sum((x - mean) ** 2 for x in train) / (n - 1))
    z_tr = [round((x - mean) / sd, 4) for x in train]
    z_te = [round((x - mean) / sd, 4) for x in test]
    return (z_tr, z_te)

def brier_score(probs: list[float], labels: list[int]) -> float:
    if len(probs) != len(labels) or not probs:
        raise ValueError("Mismatched or empty inputs")
    if any(not (0.0 <= p <= 1.0) for p in probs):
        raise ValueError("Probabilities must be in [0, 1]")
    return round(sum((p - y) ** 2 for p, y in zip(probs, labels)) / len(probs), 4)
`,
    hints: [
      'Never include `test` elements when computing `mean` and `sd`—apply `train`’s `mean` and `sd` to transform `test`.',
      'Guard `0.0 <= p <= 1.0` before computing `sum((p - y)**2 ...) / len(probs)`.',
    ],
    testCases: [
      {
        id: 'w13-t1',
        label: 'Transforms test strictly using train mean and SD (zero leakage)',
        weight: 25,
        assertionCode: `ztr, zte = fit_transform_split([10, 20, 30], [40, 50]); assert ztr == [-1.0, 0.0, 1.0] and zte == [2.0, 3.0]`,
      },
      {
        id: 'w13-t2',
        label: 'Computes Brier score accurately',
        weight: 25,
        assertionCode: `assert brier_score([0.1, 0.2, 0.8, 0.9, 0.3, 0.7], [0, 0, 1, 1, 0, 1]) == 0.0467`,
      },
      {
        id: 'w13-t3',
        label: 'Verifies Brier score = 0.0 for perfect predictions and 0.25 for 0.5 guessing',
        weight: 25,
        hidden: true,
        assertionCode: `assert brier_score([0.0, 1.0], [0, 1]) == 0.0 and brier_score([0.5, 0.5], [0, 1]) == 0.25`,
      },
      {
        id: 'w13-t4',
        label: 'Rejects out-of-range probability > 1.0 with ValueError',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    brier_score([1.2, 0.5], [1, 0])
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },

  14: {
    week: 14,
    title: 'Graded Lab 14: End-to-End Statistical Audit & Inference Kernel',
    prompt:
      'Implement `run_schedule_audit(old_raw, new_raw, n_boot=1000, seed=42)` that filters out `None`/`NaN`, computes Welford means for both groups, computes `mean_saving = mean(old) - mean(new)`, computes a 95% bootstrap percentile CI `[ci_low, ci_high]` for `mean(old) - mean(new)` using `random.Random(seed)`, and returns `{"n_old": int, "n_new": int, "mean_saving": float, "ci_low": float, "ci_high": float}` rounded to 3 decimals.',
    starterCode: `import math
import random

def run_schedule_audit(old_raw: list, new_raw: list, n_boot: int = 1000, seed: int = 42) -> dict:
    # TODO: clean None/NaN, compute mean_saving and 95% bootstrap CI with fixed seed rounded to 3 decimals
    return {}
`,
    referenceSolution: `import math
import random

def run_schedule_audit(old_raw: list, new_raw: list, n_boot: int = 1000, seed: int = 42) -> dict:
    old = [float(x) for x in old_raw if x is not None and not math.isnan(float(x))]
    new = [float(x) for x in new_raw if x is not None and not math.isnan(float(x))]
    if len(old) < 2 or len(new) < 2:
        raise ValueError("Each group needs at least 2 valid readings")
    saving = (sum(old) / len(old)) - (sum(new) / len(new))
    rng = random.Random(seed)
    diffs = sorted(
        (sum(rng.choices(old, k=len(old))) / len(old)) - (sum(rng.choices(new, k=len(new))) / len(new))
        for _ in range(n_boot)
    )
    lo = diffs[int(0.025 * n_boot)]
    hi = diffs[int(0.975 * n_boot) - 1]
    return {
        "n_old": len(old),
        "n_new": len(new),
        "mean_saving": round(saving, 3),
        "ci_low": round(lo, 3),
        "ci_high": round(hi, 3),
    }
`,
    hints: [
      'Clean both lists with `x is not None and not math.isnan(float(x))`.',
      'Inside each bootstrap iteration, resample `old` (size `len(old)`) and `new` (size `len(new)`) independently with `rng.choices(...)`.',
    ],
    testCases: [
      {
        id: 'w14-t1',
        label: 'Cleans None/NaN and computes exact mean_saving',
        weight: 25,
        assertionCode: `r = run_schedule_audit([28, 30, None, 32, float("nan")], [20, 22, 24, None], 1000, 42); assert r["n_old"] == 3 and r["n_new"] == 3 and r["mean_saving"] == 8.0`,
      },
      {
        id: 'w14-t2',
        label: 'Produces positive 95% bootstrap CI enclosing mean_saving',
        weight: 25,
        assertionCode: `r = run_schedule_audit([28, 31, 29, 33, 30], [22, 24, 23, 25, 21], 1000, 42); assert r["ci_low"] > 0 and r["ci_low"] <= r["mean_saving"] <= r["ci_high"]`,
      },
      {
        id: 'w14-t3',
        label: 'Replays identically with the same seed',
        weight: 25,
        hidden: true,
        assertionCode: `assert run_schedule_audit([10, 12, 14], [5, 7, 9], 500, 7) == run_schedule_audit([10, 12, 14], [5, 7, 9], 500, 7)`,
      },
      {
        id: 'w14-t4',
        label: 'Raises ValueError when a group has fewer than 2 valid values',
        weight: 25,
        hidden: true,
        assertionCode: `
raised = False
try:
    run_schedule_audit([10, None], [5, 6, 7])
except ValueError:
    raised = True
assert raised
`,
      },
    ],
  },
};
