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
  proofNote: string;
}

export const WEEKS_1_TO_7: Record<number, WeekLessonContent> = {
  1: {
    week: 1,
    summary:
      'Learn what statistical computing does in plain English: turning raw, messy numbers into trustworthy decisions by combining clean code, visual charts, robust summaries (median and IQR), and clear uncertainty checks.',
    concepts: [
      {
        heading: 'What Statistical Computing Really Means',
        body: 'Statistical computing sits where computer science meets statistics. Instead of solving tiny textbook formulas by hand, we write reproducible Python programs to inspect real data, simulate random events, fit models, and measure how unsure our answers are.',
        bullets: [
          'Two Kinds of Error: computational error comes from rounding or buggy code; statistical uncertainty comes from looking at a sample instead of the whole population.',
          'Synthetic vs. Real Data: synthetic (computer-generated) data has a known true answer so we can test whether our code actually works before running it on real-world data.',
          'Reproducibility Rule: any other person running your script on the same data must get the exact same numbers—no manual spreadsheet clicks.',
          'Charts First: always look at a histogram or scatter plot before trusting a single average, because hidden outliers can fool any single number.',
        ],
        callout: 'A fast program that gives the wrong statistical answer is worse than a slow one—accuracy and uncertainty always come first.',
      },
      {
        heading: 'Mean vs. Median & Spread (SD vs. IQR) on Skewed Data',
        body: 'Real-world numbers like bus delays, hospital waiting times, or incomes are rarely symmetrical. A few huge values pull the ordinary average (mean) upward, while the median stays calm in the middle.',
        bullets: [
          'Mean (x̄ = Σx / n): adds all values and divides by count; sensitive to extreme outliers.',
          'Median (50th percentile): the middle value after sorting; unaffected even if the largest value jumps from 60 to 6,000.',
          'Standard Deviation (SD): measures average distance from the mean; also inflated by extreme outliers.',
          'Interquartile Range (IQR = Q3 - Q1): the spread of the middle 50% of the data; pair Median + IQR for skewed data, and Mean + SD for symmetric data.',
        ],
      },
      {
        heading: 'Data Audit Checklist Before Any Analysis',
        body: 'Garbage in produces garbage out. Every statistical computing script should start with an automatic data audit that counts rows, spots missing values, checks units, and flags impossible readings.',
        bullets: [
          'Missing Values: check how many entries are `None` or `NaN`—never silently replace missing delays with `0`, which biases the average downward!',
          'Range & Unit Checks: a trip time of `-12 minutes` or `4,000 minutes` signals a sensor glitch or unit mix-up (seconds vs. minutes).',
          'Outlier Fence (Tukey Rule): flag values above `Q3 + 1.5 * IQR` or below `Q1 - 1.5 * IQR` for inspection—never delete outliers without investigating and documenting why.',
        ],
      },
    ],
    animationTitle: 'Four-Stage Statistical Computing Workflow',
    animationSubtitle: 'Follow raw commuter trip delays from audit to a clear, honest report',
    animationSteps: [
      {
        label: '1. Audit Raw Data',
        nodes: ['Audit Raw Data', 'Robust Summary', 'Check Outliers', 'Honest Report'],
        active: 0,
        detail: 'Check counts, missing entries, and impossible negative times before computing any average. Never silently turn missing values into 0.',
        formula: 'raw = [18, 22, None, 25, 19, 95]  ->  valid = [18, 22, 25, 19, 95] (1 missing)',
      },
      {
        label: '2. Robust Summary',
        nodes: ['Audit Raw Data', 'Robust Summary', 'Check Outliers', 'Honest Report'],
        active: 1,
        detail: 'Compare mean vs. median. Here one 95-minute jam pulls the mean to 35.8 min while the median stays at 22.0 min.',
        formula: 'Mean = 35.8 min  |  Median = 22.0 min  (Right-skewed!)',
      },
      {
        label: '3. Check Outliers',
        nodes: ['Audit Raw Data', 'Robust Summary', 'Check Outliers', 'Honest Report'],
        active: 2,
        detail: 'Use Tukey’s rule (Q3 + 1.5 * IQR) to flag extreme delays for investigation rather than deleting them blindly.',
        formula: 'Q1 = 19, Q3 = 25, IQR = 6  ->  Upper fence = 25 + 9 = 34 min (95 flagged)',
      },
      {
        label: '4. Honest Report',
        nodes: ['Audit Raw Data', 'Robust Summary', 'Check Outliers', 'Honest Report'],
        active: 3,
        detail: 'Report both typical delay (median 22 min, IQR 6 min) and extreme jam risk (max 95 min) in plain English.',
        formula: 'Report: Typical delay 22 min (IQR 6); 1 severe jam (95 min) logged.',
      },
    ],
    labPrompt:
      'Audit a commuter delay list containing `None` and an extreme traffic jam, compute mean, median, IQR, and flag Tukey outliers.',
    starterCode: `import statistics

raw_delays = [14, 18, 20, None, 22, 23, 25, 28, 95]
valid = sorted(x for x in raw_delays if x is not None and x >= 0)
missing = len(raw_delays) - len(valid)

mean_val = statistics.mean(valid)
median_val = statistics.median(valid)
q1, _, q3 = statistics.quantiles(valid, n=4)
iqr = q3 - q1
upper_fence = q3 + 1.5 * iqr
outliers = [x for x in valid if x > upper_fence]

print(f"Valid: {len(valid)} | Missing: {missing}")
print(f"Mean: {mean_val:.2f} | Median: {median_val:.2f} | IQR: {iqr:.2f}")
print(f"Upper fence: {upper_fence:.2f} | Outliers: {outliers}")
`,
    labChecks: [
      {
        id: 'w1-audit',
        label: 'Counts 8 valid values and 1 missing entry',
        hint: 'Ensure Valid: 8 | Missing: 1 appears.',
        verify: (_c, out) => out.includes('Valid: 8 | Missing: 1'),
      },
      {
        id: 'w1-center',
        label: 'Shows mean (30.62) pulled above median (22.50)',
        hint: 'Check Mean: 30.62 and Median: 22.50.',
        verify: (_c, out) => out.includes('Mean: 30.62') && out.includes('Median: 22.50'),
      },
      {
        id: 'w1-outlier',
        label: 'Flags the 95-minute jam using Tukey upper fence',
        hint: 'Outliers list should contain [95].',
        verify: (_c, out) => out.includes('Outliers: [95]'),
      },
    ],
    quizzes: [{"id":"w1-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
    proofNote:
      'The breakdown point of the sample mean is `1/n` (a single arbitrarily large value can send the mean to infinity), whereas the sample median has a breakdown point of `50%`—half the dataset would have to be corrupted to move the median arbitrarily far.',
  },

  2: {
    week: 2,
    summary:
      'Build clean, reusable Python foundations for statistical work: modular pure functions, vectorized array thinking and broadcasting, boolean masking for missing values, and z-score standardization.',
    concepts: [
      {
        heading: 'Modular Statistical Functions & Pure Computation',
        body: 'Copy-pasting the same formula across ten notebook cells invites silent typos. Instead, write small, reusable functions that take data in, validate edge cases (empty lists, all-missing data), and return clean numbers or dictionaries.',
        bullets: [
          'Single Responsibility: keep data loading separate from calculation, and calculation separate from printing or plotting.',
          'Guard Empty & Constant Inputs: computing z-scores when `std == 0` (all values identical) causes division by zero unless you guard it explicitly.',
          'Type Hints & Docstrings: stating `def z_scores(xs: list[float]) -> list[float]:` tells teammates exactly what goes in and comes out.',
        ],
      },
      {
        heading: 'Vectorization & Broadcasting Explained Simply',
        body: 'Think of a Python `for`-loop like stamping 1,000 envelopes one by one by hand, checking the stamp type each time. Vectorization (as in NumPy arrays) hands the whole stack to a fast compiled C machine that stamps all 1,000 in one sweep.',
        bullets: [
          'Contiguous Memory: typed arrays store raw 64-bit numbers side-by-side in RAM with no Python object overhead per number.',
          'Broadcasting: writing `(x - mean) / std` automatically stretches the single number `mean` across every element of array `x` without copying memory.',
          'Speed Payoff: vectorized math runs 20× to 60× faster than Python loops—crucial when running 10,000 bootstrap or Monte Carlo trials later in this course.',
        ],
        callout: 'Even when using pure Python lists in small scripts, think in whole-vector transforms (map, filter, comprehensions) so moving to NumPy is effortless.',
      },
      {
        heading: 'Boolean Masks, Missing-Value Filtering & Z-Scores',
        body: 'Real tables mix valid numbers with `None` or `float("nan")`. Remember one tricky IEEE-754 rule: `nan == nan` is ALWAYS `False`! Always detect `NaN` using `math.isnan(x)`.',
        bullets: [
          'Safe Masking: `clean = [x for x in raw if x is not None and not math.isnan(x)]` filters out both `None` and `NaN` cleanly.',
          'Z-Score Standardization: `z_i = (x_i - mean) / std` converts any unit (minutes, dollars, kilometers) into "how many standard deviations above or below average."',
          'Why Z-Scores Matter: a z-score of `+2.5` immediately tells you a trip was 2.5 standard deviations slower than normal, regardless of route length.',
        ],
      },
    ],
    animationTitle: 'Clean Statistical Pipeline: Mask → Center → Scale',
    animationSubtitle: 'Watch raw numbers with `NaN` turn into clean standardized z-scores',
    animationSteps: [
      {
        label: '1. Filter Missing/NaN',
        nodes: ['Filter Missing/NaN', 'Compute Mean & SD', 'Broadcast Subtract', 'Scale to Z-Scores'],
        active: 0,
        detail: 'Remove `None` and `float("nan")` using `math.isnan()` before computing any statistic. Remember `nan == nan` is False!',
        formula: '[10.0, nan, 20.0, 30.0]  ->  [10.0, 20.0, 30.0]',
      },
      {
        label: '2. Compute Mean & SD',
        nodes: ['Filter Missing/NaN', 'Compute Mean & SD', 'Broadcast Subtract', 'Scale to Z-Scores'],
        active: 1,
        detail: 'Find the center (mean = 20.0) and spread (sample SD = 10.0). Guard against SD == 0.',
        formula: 'mean = 20.0  |  sd = 10.0  (ddof = 1)',
      },
      {
        label: '3. Broadcast Subtract',
        nodes: ['Filter Missing/NaN', 'Compute Mean & SD', 'Broadcast Subtract', 'Scale to Z-Scores'],
        active: 2,
        detail: 'Subtract the scalar mean from every element so the centered data has mean exactly 0.',
        formula: '[10, 20, 30] - 20  =  [-10.0, 0.0, +10.0]',
      },
      {
        label: '4. Scale to Z-Scores',
        nodes: ['Filter Missing/NaN', 'Compute Mean & SD', 'Broadcast Subtract', 'Scale to Z-Scores'],
        active: 3,
        detail: 'Divide every centered value by SD so the final z-scores have mean 0 and SD 1.',
        formula: 'z = [-1.0, 0.0, +1.0]  ->  unit-free comparison!',
      },
    ],
    labPrompt:
      'Clean a dataset containing `None` and `float("nan")`, compute sample mean/SD, standardize to z-scores, and verify that the z-scores have mean 0 and SD 1.',
    starterCode: `import math

def clean_numeric(values: list) -> list[float]:
    return [float(x) for x in values if x is not None and not math.isnan(float(x))]

def standardize(values: list[float]) -> list[float]:
    n = len(values)
    if n < 2:
        raise ValueError("Need at least 2 values")
    mean = sum(values) / n
    sd = math.sqrt(sum((x - mean) ** 2 for x in values) / (n - 1))
    if sd == 0:
        return [0.0] * n
    return [(x - mean) / sd for x in values]

raw = [12.0, None, 18.0, float("nan"), 24.0, 30.0, 36.0]
cleaned = clean_numeric(raw)
zs = standardize(cleaned)
z_mean = sum(zs) / len(zs)
z_sd = math.sqrt(sum((z - z_mean) ** 2 for z in zs) / (len(zs) - 1))

print("Cleaned:", cleaned)
print("Z-scores:", [round(z, 3) for z in zs])
print(f"Z mean: {z_mean:.4f} | Z sd: {z_sd:.4f}")
`,
    labChecks: [
      {
        id: 'w2-clean',
        label: 'Removes both None and NaN leaving 5 valid numbers',
        hint: 'Cleaned should be [12.0, 18.0, 24.0, 30.0, 36.0].',
        verify: (_c, out) => out.includes('Cleaned: [12.0, 18.0, 24.0, 30.0, 36.0]'),
      },
      {
        id: 'w2-z',
        label: 'Computes symmetric z-scores centered around 0.0',
        hint: 'Check middle z-score is 0.0 and endpoints are +-1.265.',
        verify: (_c, out) => out.includes('[-1.265, -0.632, 0.0, 0.632, 1.265]'),
      },
      {
        id: 'w2-verify',
        label: 'Verifies standardized mean = 0.0000 and SD = 1.0000',
        hint: 'Ensure Z mean: 0.0000 | Z sd: 1.0000 appears.',
        verify: (_c, out) => out.includes('Z mean: 0.0000 | Z sd: 1.0000'),
      },
    ],
    quizzes: [{"id":"w2-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
    proofNote:
      'For any non-constant sample `x_1, ..., x_n`, the standardized vector `z_i = (x_i - x̄) / s` satisfies `z̄ = (1/n) Σ(x_i - x̄)/s = 0` and `Var(z) = (1/(n-1)) Σ(x_i - x̄)² / s² = s² / s² = 1`.',
  },

  3: {
    week: 3,
    summary:
      'Turn probability theory into working code: discrete PMFs versus continuous PDFs and CDFs, exact expectation and variance, the Law of Large Numbers in action, and Bayes’ rule for updating probabilities when new evidence arrives.',
    concepts: [
      {
        heading: 'Discrete PMF vs. Continuous PDF & Cumulative CDF',
        body: 'Probability assigns a number between 0 and 1 to how likely an outcome is. How we read that probability depends on whether the outcome is counted in whole steps (discrete) or measured on a smooth scale (continuous).',
        bullets: [
          'Discrete PMF `P(X = k)`: gives the exact probability of each counted outcome (e.g., 0, 1, 2 delayed buses); all probabilities sum to `1`.',
          'Continuous PDF `f(x)`: for smooth measurements like arrival time, the probability at a single exact point is `0`; probability is the AREA under the curve over an interval `[a, b]`.',
          'Cumulative CDF `F(x) = P(X <= x)`: climbs smoothly from `0` to `1` and works for BOTH discrete and continuous variables. Interval probability is simply `F(b) - F(a)`.',
        ],
      },
      {
        heading: 'Expectation E[X], Variance Var(X) & Law of Large Numbers',
        body: 'The expected value `E[X]` is the long-run average you would see if you repeated a random experiment millions of times. Variance `Var(X)` measures how widely individual outcomes scatter around `E[X]`.',
        bullets: [
          'Discrete Expectation: `E[X] = Σ x · P(X = x)` (weighted average using probabilities as weights).',
          'Variance Formula: `Var(X) = E[(X - μ)²] = Σ (x - μ)² · P(X = x)`; standard deviation is `√Var(X)` in the original units.',
          'Law of Large Numbers (LLN): as the number of independent trials `N` grows large, the sample average converges steadily toward the true expectation `E[X]`.',
        ],
      },
      {
        heading: 'Conditional Probability & Bayes’ Rule in Plain English',
        body: 'Conditional probability `P(A | B)` means "the chance of A, GIVEN that we already know B happened." Bayes’ rule flips `P(B | A)` into `P(A | B)`—preventing the famous base-rate fallacy.',
        bullets: [
          'Bayes’ Formula: `P(A | B) = [P(B | A) · P(A)] / P(B)`, where `P(B) = P(B|A)P(A) + P(B|not A)P(not A)`.',
          'Why Base Rate Matters: if a rare fault affects only 1% of buses and a sensor has a 5% false-alarm rate, most alarms are actually false alarms!',
          'Computational Verification: we can always double-check a Bayes formula by simulating 100,000 random trials and counting what fraction of alarms were true faults.',
        ],
        callout: 'Never confuse `P(Fault | Alarm)` with `P(Alarm | Fault)`—ignoring the base rate `P(Fault)` leads to costly false conclusions.',
      },
    ],
    animationTitle: 'Bayes’ Rule: Why a 95%-Accurate Sensor Still Has False Alarms',
    animationSubtitle: 'Follow 1,000 buses when true faults are rare (2% base rate)',
    animationSteps: [
      {
        label: '1. Base Rate (Prior)',
        nodes: ['Base Rate (Prior)', 'Sensor Alerts', 'Count All Alarms', 'True Fault Chance'],
        active: 0,
        detail: 'Out of 1,000 buses, 2% (20 buses) truly have a brake fault, while 980 buses are healthy.',
        formula: 'P(Fault) = 0.02 (20 buses)  |  P(Healthy) = 0.98 (980 buses)',
      },
      {
        label: '2. Sensor Alerts',
        nodes: ['Base Rate (Prior)', 'Sensor Alerts', 'Count All Alarms', 'True Fault Chance'],
        active: 1,
        detail: 'The sensor catches 95% of real faults (19 true alarms) and falsely flags 5% of healthy buses (49 false alarms).',
        formula: 'True Alarms = 19  |  False Alarms = 49',
      },
      {
        label: '3. Count All Alarms',
        nodes: ['Base Rate (Prior)', 'Sensor Alerts', 'Count All Alarms', 'True Fault Chance'],
        active: 2,
        detail: 'In total, the mechanic sees 19 + 49 = 68 alarms across the fleet.',
        formula: 'Total Alarms = 68  (P(Alarm) = 0.068)',
      },
      {
        label: '4. True Fault Chance',
        nodes: ['Base Rate (Prior)', 'Sensor Alerts', 'Count All Alarms', 'True Fault Chance'],
        active: 3,
        detail: 'Given an alarm rang, the chance of a real fault is only 19 / 68 ≈ 27.9%—not 95%!',
        formula: 'P(Fault | Alarm) = 19 / 68 = 0.2794 (27.9%)',
      },
    ],
    labPrompt:
      'Compute exact expectation and variance of a discrete PMF, evaluate the Normal CDF using `math.erf`, and verify Bayes’ rule for a rare-event sensor alarm.',
    starterCode: `import math

# 1. Discrete PMF of delayed buses per hour
pmf = {0: 0.45, 1: 0.35, 2: 0.15, 3: 0.05}
expected = sum(x * p for x, p in pmf.items())
variance = sum(((x - expected) ** 2) * p for x, p in pmf.items())
print(f"E[X] = {expected:.2f} | Var(X) = {variance:.4f} | SD = {math.sqrt(variance):.4f}")

# 2. Normal CDF via math.erf: P(X <= 1.0) for N(0, 1)
def normal_cdf(x: float, mu: float = 0.0, sigma: float = 1.0) -> float:
    return 0.5 * (1.0 + math.erf((x - mu) / (sigma * math.sqrt(2.0))))

p_within_1sd = normal_cdf(1.0) - normal_cdf(-1.0)
print(f"P(-1 <= Z <= 1) = {p_within_1sd:.4f}")

# 3. Bayes' rule: P(Fault)=0.02, P(Alarm|Fault)=0.95, P(Alarm|Healthy)=0.05
p_fault = 0.02
p_alarm_given_fault = 0.95
p_alarm_given_healthy = 0.05
p_alarm = p_alarm_given_fault * p_fault + p_alarm_given_healthy * (1 - p_fault)
p_fault_given_alarm = (p_alarm_given_fault * p_fault) / p_alarm
print(f"Bayes P(Fault | Alarm) = {p_fault_given_alarm:.4f}")
`,
    labChecks: [
      {
        id: 'w3-exp',
        label: 'Computes exact E[X] = 0.80 and Var(X) = 0.7600',
        hint: 'Verify E[X] = 0.80 | Var(X) = 0.7600.',
        verify: (_c, out) => out.includes('E[X] = 0.80') && out.includes('Var(X) = 0.7600'),
      },
      {
        id: 'w3-cdf',
        label: 'Computes Normal 1-SD interval probability = 0.6827',
        hint: 'P(-1 <= Z <= 1) should equal 0.6827.',
        verify: (_c, out) => out.includes('P(-1 <= Z <= 1) = 0.6827'),
      },
      {
        id: 'w3-bayes',
        label: 'Computes Bayes posterior P(Fault | Alarm) = 0.2794',
        hint: 'Ensure Bayes P(Fault | Alarm) = 0.2794 appears.',
        verify: (_c, out) => out.includes('Bayes P(Fault | Alarm) = 0.2794'),
      },
    ],
    quizzes: [{"id":"w3-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
    proofNote:
      'Bayes’ theorem follows directly from the definition of conditional probability: `P(A ∩ B) = P(A | B) P(B) = P(B | A) P(A)`, so dividing by `P(B) > 0` yields `P(A | B) = P(B | A) P(A) / P(B)`.',
  },

  4: {
    week: 4,
    summary:
      'Understand how computers generate reproducible "random" numbers using deterministic pseudorandom generators (PRNGs) and seeds, transform Uniform(0, 1) draws into Exponential and Normal variables via inverse-transform and Box–Muller methods, and simulate queues.',
    concepts: [
      {
        heading: 'Deterministic PRNGs, Seeds & State Control',
        body: 'Computers do not roll physical dice—they run fast deterministic math formulas called Pseudorandom Number Generators (PRNGs). Starting from a single integer called a SEED, a PRNG produces a long stream of numbers that LOOK random yet replay identically every time you reuse that seed.',
        bullets: [
          'Linear Congruential Generator (LCG): `X_{n+1} = (a·X_n + c) mod m`, returning `u = X_n / m` in `[0, 1)`. Simple to study, though short-period LCGs fail modern statistical tests.',
          'Modern PRNGs: Python’s `random.Random(seed)` uses Mersenne Twister (period `2^19937 - 1`); NumPy’s `default_rng(seed)` uses PCG64 (faster, statistically stronger).',
          'Why Fix Seeds: fixing `rng = random.Random(42)` makes every simulation, bootstrap, and test 100% reproducible for teammates and examiners.',
          'Security Warning: statistical PRNGs are predictable and must NEVER be used for passwords or encryption keys—use Python’s `secrets` module for security.',
        ],
      },
      {
        heading: 'Inverse-Transform Sampling (`x = F⁻¹(u)`)',
        body: 'Once a PRNG gives you `u ~ Uniform(0, 1)`, how do you turn it into bus waiting times (Exponential) or discrete categories? Inverse-transform sampling feeds `u` into the inverse of the target CDF: `x = F⁻¹(u)`.',
        bullets: [
          'Exponential Distribution (rate `λ`): CDF is `F(x) = 1 - exp(-λx)`. Solving `u = 1 - exp(-λx)` gives `x = -ln(1 - u) / λ` (and since `1 - u` has the same distribution as `u`, avoid `u == 0` so `ln(u)` never crashes).',
          'Discrete Categorical Sampling: stack cumulative probabilities (e.g., `[0.5, 0.8, 1.0]`) and pick the first bucket whose cumulative probability exceeds `u`.',
          'Why It Works: `P(F⁻¹(U) <= x) = P(U <= F(x)) = F(x)`—meaning the transformed draws follow the exact target distribution!',
        ],
        callout: 'One clean Uniform(0, 1) generator is all you need to simulate almost any probability distribution on Earth.',
      },
      {
        heading: 'Box–Muller Normal Draws & Acceptance–Rejection Sampling',
        body: 'Some distributions—like the Normal bell curve—do not have a simple closed-form `F⁻¹(u)`. Two clever computational tricks solve this cleanly.',
        bullets: [
          'Box–Muller Transform: turns two independent uniforms `(u1, u2)` into exact standard Normal draws `z1 = √(-2 ln u1) · cos(2π u2)` and `z2 = √(-2 ln u1) · sin(2π u2)`.',
          'Acceptance–Rejection: draw a candidate `x` from an easy envelope `g(x)` scaled by `M` (`M·g(x) >= f(x)`), and accept `x` with probability `f(x) / (M·g(x))`.',
          'Efficiency Check: acceptance rate equals `1 / M`—tighter envelopes waste fewer random draws.',
        ],
      },
    ],
    animationTitle: 'From Integer Seed to Simulated Waiting Times',
    animationSubtitle: 'Step through LCG state updates and inverse-transform Exponential mapping',
    animationSteps: [
      {
        label: '1. Initialize Seed',
        nodes: ['Initialize Seed', 'LCG State Step', 'Scale to U(0,1)', 'Inverse-Transform'],
        active: 0,
        detail: 'Pick a fixed integer seed (e.g. `state = 42`) so anyone can replay the exact simulation stream.',
        formula: 'state_0 = 42  |  a = 1664525, c = 1013904223, m = 2^32',
      },
      {
        label: '2. LCG State Step',
        nodes: ['Initialize Seed', 'LCG State Step', 'Scale to U(0,1)', 'Inverse-Transform'],
        active: 1,
        detail: 'Multiply, add increment, and take modulo `m` to jump to the next integer state.',
        formula: 'state_1 = (a * 42 + c) mod 2^32 = 1083814273',
      },
      {
        label: '3. Scale to U(0,1)',
        nodes: ['Initialize Seed', 'LCG State Step', 'Scale to U(0,1)', 'Inverse-Transform'],
        active: 2,
        detail: 'Divide by `m` to get a uniform decimal `u` strictly inside `(0, 1)`.',
        formula: 'u_1 = state_1 / 2^32 = 0.2523...',
      },
      {
        label: '4. Inverse-Transform',
        nodes: ['Initialize Seed', 'LCG State Step', 'Scale to U(0,1)', 'Inverse-Transform'],
        active: 3,
        detail: 'Apply `x = -ln(1 - u) / λ` to produce an exact Exponential(λ) bus waiting time.',
        formula: 'λ = 0.2/min -> x = -ln(1 - 0.2523) / 0.2 = 1.45 min',
      },
    ],
    labPrompt:
      'Implement a reproducible LCG generator, use inverse-transform sampling to simulate 5,000 Exponential(λ=0.2) waiting times (true mean = 5.0 min), and verify Box–Muller Normal draws.',
    starterCode: `import math

class SimpleLCG:
    def __init__(self, seed: int = 42) -> None:
        self.state = seed % (2**32)

    def uniform(self) -> float:
        self.state = (1664525 * self.state + 1013904223) % (2**32)
        return (self.state + 0.5) / (2**32)  # strictly in (0, 1)

rng = SimpleLCG(seed=42)
lam = 0.2  # true mean = 1 / 0.2 = 5.0 minutes
waits = [-math.log(1.0 - rng.uniform()) / lam for _ in range(5000)]
sim_mean = sum(waits) / len(waits)

# Box-Muller standard normal sample
normals = []
for _ in range(2500):
    u1, u2 = rng.uniform(), rng.uniform()
    r = math.sqrt(-2.0 * math.log(u1))
    normals.append(r * math.cos(2.0 * math.pi * u2))
    normals.append(r * math.sin(2.0 * math.pi * u2))
n_mean = sum(normals) / len(normals)
n_sd = math.sqrt(sum((z - n_mean) ** 2 for z in normals) / len(normals))

print(f"Exp(0.2) simulated mean: {sim_mean:.3f} (true: 5.000)")
print(f"Normal(0,1) simulated mean: {n_mean:.3f} | sd: {n_sd:.3f}")
# Reproducibility check
r1, r2 = SimpleLCG(99), SimpleLCG(99)
print("Exact seed replay:", [round(r1.uniform(), 6) for _ in range(3)] == [round(r2.uniform(), 6) for _ in range(3)])
`,
    labChecks: [
      {
        id: 'w4-exp',
        label: 'Simulated Exponential(0.2) mean is close to 5.0',
        hint: 'Check Exp(0.2) simulated mean is near 5.000.',
        verify: (_c, out) => /Exp\(0\.2\) simulated mean: (4\.[89]|5\.[01])/.test(out),
      },
      {
        id: 'w4-norm',
        label: 'Box-Muller Normal draws have mean near 0 and SD near 1',
        hint: 'Check Normal(0,1) simulated mean and sd in stdout.',
        verify: (_c, out) => out.includes('Normal(0,1) simulated mean:') && /sd: (0\.9[6-9]|1\.0[0-4])/.test(out),
      },
      {
        id: 'w4-replay',
        label: 'Confirms exact deterministic replay with identical seed',
        hint: 'Ensure Exact seed replay: True appears.',
        verify: (_c, out) => out.includes('Exact seed replay: True'),
      },
    ],
    quizzes: [{"id":"w4-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
    proofNote:
      'Inverse-transform proof: for continuous strictly increasing `F` and `U ~ Uniform(0, 1)`, `P(F⁻¹(U) <= x) = P(U <= F(x)) = F(x)` because `P(U <= t) = t` for every `t ∈ [0, 1]`.',
  },

  5: {
    week: 5,
    summary:
      'Protect statistical code from hidden floating-point disasters: catastrophic cancellation in naive variance, overflow/underflow in likelihoods (solved by log-sum-exp), bisection and Newton–Raphson root-finding, and numerical integration.',
    concepts: [
      {
        heading: 'Floating-Point Cancellation & Welford’s One-Pass Variance',
        body: 'In textbook algebra, `Σ(x - x̄)²` equals `Σx² - n·x̄²`. On a real computer with 64-bit IEEE-754 floats, that textbook shortcut can fail catastrophically when values are large with small spread (like `[1e9 + 1, 1e9 + 2, 1e9 + 3]`)!',
        bullets: [
          'Catastrophic Cancellation: subtracting two huge, nearly equal numbers (`Σx²` and `n·x̄²`) wipes out almost all significant digits—sometimes returning `0` or even a NEGATIVE variance!',
          'Welford’s Algorithm: updates running `mean` and `M2` in one streaming pass using small differences `delta = x - mean` and `M2 += delta * (x - new_mean)`.',
          'Guaranteed Safety: Welford’s `M2` is always non-negative, uses O(1) memory, and stays accurate even at `10^9 + [1, 2, 3]`.',
        ],
        callout: 'Never compute variance via `Σx² - n·x̄²` in production code—always use Welford’s algorithm or a two-pass centered sum.',
      },
      {
        heading: 'Log-Probabilities & the Log-Sum-Exp Trick',
        body: 'Multiplying 1,000 probabilities like `0.3^1000` underflows straight to `0.0` in 64-bit floating-point arithmetic. Statistical computing works in LOG-SPACE (`Σ log p_i`) instead, turning tiny products into safe sums.',
        bullets: [
          'Overflow/Underflow Hazard: `math.exp(800)` overflows to `OverflowError`, while `math.exp(-800)` underflows silently to `0.0`.',
          'Log-Sum-Exp Identity: to compute `log(Σ exp(a_i))` safely, shift by `m = max(a)`: `m + log(Σ exp(a_i - m))`.',
          'Why It Works: every shifted exponent `a_i - m <= 0`, so `exp(a_i - m) ∈ (0, 1]` NEVER overflows, and at least one term equals `exp(0) = 1`, preventing underflow!',
        ],
      },
      {
        heading: 'Root-Finding (Bisection & Newton–Raphson) & Numerical Integration',
        body: 'Many statistical equations—like finding a distribution quantile or solving a score equation `ℓ′(θ) = 0`—cannot be solved by hand algebra. Numerical solvers find them to 12 decimal places in microseconds.',
        bullets: [
          'Bisection Method: given `[a, b]` where `f(a)` and `f(b)` have opposite signs, repeatedly halve the interval. Guaranteed to converge (linearly) and never diverges.',
          'Newton–Raphson: steps along the tangent line `x_{k+1} = x_k - f(x_k) / f′(x_k)`. Converges quadratically (doubling accurate digits each step!) near a smooth root, though it needs a good starting guess and non-zero derivative.',
          'Simpson’s Rule: approximates smooth definite integrals (like PDF areas) using parabolas, achieving O(h⁴) accuracy—far tighter than basic rectangles.',
        ],
      },
    ],
    animationTitle: 'Preventing Floating-Point Failure: Welford & Log-Sum-Exp',
    animationSubtitle: 'Watch how shifting and centering rescue accuracy when naive formulas break',
    animationSteps: [
      {
        label: '1. Shifted Data Trap',
        nodes: ['Shifted Data Trap', 'Welford Delta', 'Log-Sum-Exp Shift', 'Newton Root Step'],
        active: 0,
        detail: 'Data `x = [1e9+1, 1e9+2, 1e9+3]` has true sample variance `1.0`. Naive `Σx² - n·x̄²` loses precision when squaring `10^9`.',
        formula: 'Naive Σx² - n·x̄² on 1e9+[1,2,3]  ->  0.0 (WRONG! Lost all digits)',
      },
      {
        label: '2. Welford Delta',
        nodes: ['Shifted Data Trap', 'Welford Delta', 'Log-Sum-Exp Shift', 'Newton Root Step'],
        active: 1,
        detail: 'Welford tracks tiny deltas around the running mean, recovering `1.000000` exactly in one pass.',
        formula: 'delta = x - mean; mean += delta/n; M2 += delta*(x - mean)  ->  Var = 1.0',
      },
      {
        label: '3. Log-Sum-Exp Shift',
        nodes: ['Shifted Data Trap', 'Welford Delta', 'Log-Sum-Exp Shift', 'Newton Root Step'],
        active: 2,
        detail: 'Subtract `m = max(a)` before exponentiating so `log(exp(1000) + exp(1000))` returns `1000.6931` without overflow.',
        formula: 'm = 1000  ->  1000 + ln(exp(0) + exp(0)) = 1000 + ln(2) = 1000.6931',
      },
      {
        label: '4. Newton Root Step',
        nodes: ['Shifted Data Trap', 'Welford Delta', 'Log-Sum-Exp Shift', 'Newton Root Step'],
        active: 3,
        detail: 'Solve `x² - 2 = 0` starting at `x₀ = 1.5`: hits `1.414213562373` in just 4 iterations.',
        formula: '1.5 -> 1.41667 -> 1.414216 -> 1.414213562373 (12 digits!)',
      },
    ],
    labPrompt:
      'Compare naive variance vs. Welford’s algorithm on `[1e9 + 1, 1e9 + 2, 1e9 + 3]`, compute a safe `log_sum_exp`, and solve `x² - 2 = 0` with Newton–Raphson.',
    starterCode: `import math

def welford_variance(xs: list[float]) -> float:
    n = 0
    mean = 0.0
    m2 = 0.0
    for x in xs:
        n += 1
        delta = x - mean
        mean += delta / n
        m2 += delta * (x - mean)
    return m2 / (n - 1)

def log_sum_exp(vals: list[float]) -> float:
    m = max(vals)
    return m + math.log(sum(math.exp(v - m) for v in vals))

def newton_sqrt2(x0: float = 1.5, tol: float = 1e-12) -> tuple[float, int]:
    x = x0
    for step in range(1, 50):
        fx = x * x - 2.0
        if abs(fx) < tol:
            return x, step
        x = x - fx / (2.0 * x)
    return x, 50

big = [1e9 + 1.0, 1e9 + 2.0, 1e9 + 3.0]
naive_var = (sum(x * x for x in big) - len(big) * (sum(big) / len(big)) ** 2) / (len(big) - 1)
print(f"Naive var on 1e9+[1,2,3]: {naive_var:.4f} | Welford var: {welford_variance(big):.4f}")
print(f"log_sum_exp([1000, 1000]): {log_sum_exp([1000.0, 1000.0]):.4f}")
root, steps = newton_sqrt2()
print(f"Newton sqrt(2): {root:.10f} in {steps} steps")
`,
    labChecks: [
      {
        id: 'w5-welford',
        label: 'Welford recovers exact sample variance 1.0000 on 1e9-shifted data',
        hint: 'Ensure Welford var: 1.0000 appears.',
        verify: (_c, out) => out.includes('Welford var: 1.0000'),
      },
      {
        id: 'w5-lse',
        label: 'Log-sum-exp evaluates [1000, 1000] = 1000.6931 without overflow',
        hint: 'Check log_sum_exp([1000, 1000]): 1000.6931.',
        verify: (_c, out) => out.includes('log_sum_exp([1000, 1000]): 1000.6931'),
      },
      {
        id: 'w5-newton',
        label: 'Newton–Raphson reaches 1.4142135624 in <= 6 steps',
        hint: 'Verify Newton sqrt(2): 1.4142135624 appears.',
        verify: (_c, out) => out.includes('1.4142135624'),
      },
    ],
    quizzes: [{"id":"w5-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
    proofNote:
      'Log-sum-exp identity proof: `log(Σ exp(a_i)) = log(exp(m) · Σ exp(a_i - m)) = m + log(Σ exp(a_i - m))`. Choosing `m = max_i a_i` ensures `0 < exp(a_i - m) <= 1` for all `i` and at least one term equals `1`, bounding the sum inside `[1, n]`.',
  },

  6: {
    week: 6,
    summary:
      'Separate population, estimand, estimator, and realised estimate clearly; understand the bias–variance trade-off (`MSE = Bias² + Variance`); compute Maximum Likelihood Estimates (MLEs); and interpret standard errors and 95% confidence intervals honestly.',
    concepts: [
      {
        heading: 'Population, Estimand, Estimator & Realised Estimate',
        body: 'Clear thinking in statistics starts by separating four terms that people mix up all the time. Keeping them sharp prevents major misinterpretations in reports.',
        bullets: [
          'Population: the entire group we care about (e.g., every commuter bus trip this year).',
          'Estimand (Target `θ`): the true unknown population number we want to learn (e.g., true mean delay `μ`).',
          'Estimator (`θ̂`): the mathematical rule/function applied to a random sample (e.g., `x̄ = Σx / n`); because the sample is random, the estimator has a sampling distribution!',
          'Realised Estimate: the concrete number your script prints on TODAY’S dataset (e.g., `24.8 minutes`).',
        ],
      },
      {
        heading: 'Bias–Variance Decomposition (`MSE = Bias² + Variance`) & MLE',
        body: 'An estimator can miss the target in two ways: systematic drift (Bias) or noisy scatter across samples (Variance). Mean Squared Error combines both cleanly: `MSE(θ̂) = Bias(θ̂)² + Var(θ̂)`.',
        bullets: [
          'Unbiasedness & Bessel’s Correction: dividing sample variance by `n - 1` instead of `n` fixes the slight downward bias when estimating `σ²` around the sample mean `x̄`.',
          'Maximum Likelihood Estimation (MLE): picks the parameter `θ̂` that makes the observed data most probable—e.g., for Exponential waiting times, `λ̂_MLE = 1 / x̄`; for Binomial successes `k` out of `n`, `p̂_MLE = k / n`.',
          'Consistency: a good estimator gets closer and closer to the true target `θ` as sample size `n` grows.',
        ],
      },
      {
        heading: 'Standard Error & What a 95% Confidence Interval Actually Means',
        body: 'A single estimate like `24.8 min` without uncertainty hides how noisy your sample is. Standard Error (`SE = s / √n`) tells you how much the sample mean wobbles from sample to sample.',
        bullets: [
          '95% Confidence Interval (large `n`): `x̄ ± 1.96 × (s / √n)` (use `t`-critical value for small `n`).',
          'Correct Plain-English Interpretation: "If we repeated this sampling procedure many times, about 95% of the resulting intervals would contain the true unknown mean `μ`."',
          'Common Myth to Avoid: it does NOT mean "95% of individual bus trips fall inside this interval"—that is a data range, not a confidence interval for the mean!',
        ],
        callout: 'To cut your Confidence Interval width in HALF, you must collect FOUR times as much data (`1 / √(4n) = 0.5 / √n`).',
      },
    ],
    animationTitle: 'How Confidence Interval Coverage Works in Simulation',
    animationSubtitle: 'Watch repeated samples generate intervals around a fixed unknown true mean μ',
    animationSteps: [
      {
        label: '1. Fix True Target μ',
        nodes: ['Fix True Target μ', 'Draw Sample (n)', 'Build 95% CI', 'Check Coverage'],
        active: 0,
        detail: 'In a synthetic experiment we know the true population mean `μ = 25.0 min` and SD `σ = 6.0 min`.',
        formula: 'True population: Normal(μ = 25.0, σ = 6.0)',
      },
      {
        label: '2. Draw Sample (n)',
        nodes: ['Fix True Target μ', 'Draw Sample (n)', 'Build 95% CI', 'Check Coverage'],
        active: 1,
        detail: 'Draw `n = 36` trips. Standard error is `SE = s / √36 ≈ 1.0 min`.',
        formula: 'Sample mean x̄ = 24.4 min  |  SE = 6.0 / 6 = 1.0 min',
      },
      {
        label: '3. Build 95% CI',
        nodes: ['Fix True Target μ', 'Draw Sample (n)', 'Build 95% CI', 'Check Coverage'],
        active: 2,
        detail: 'Compute `x̄ ± 1.96 * SE = [22.44, 26.36]`. Notice `25.0` is inside this interval!',
        formula: '95% CI = [22.44, 26.36]  ->  Captures μ = 25.0 (HIT)',
      },
      {
        label: '4. Check Coverage',
        nodes: ['Fix True Target μ', 'Draw Sample (n)', 'Build 95% CI', 'Check Coverage'],
        active: 3,
        detail: 'Repeat 1,000 times with new samples: roughly 950 of the 1,000 intervals capture `25.0`.',
        formula: 'Empirical coverage ≈ 94.8%  (matches nominal 95%!)',
      },
    ],
    labPrompt:
      'Compute a sample mean, SE, 95% confidence interval, Exponential MLE `λ̂ = 1/x̄`, and run a 500-trial simulation verifying 95% CI coverage.',
    starterCode: `import math
import random

def mean_ci_95(xs: list[float]) -> tuple[float, float, float]:
    n = len(xs)
    mean = sum(xs) / n
    sd = math.sqrt(sum((x - mean) ** 2 for x in xs) / (n - 1))
    se = sd / math.sqrt(n)
    margin = 1.96 * se
    return mean, mean - margin, mean + margin

sample = [22, 25, 27, 24, 26, 23, 28, 25, 24, 26]
m, lo, hi = mean_ci_95(sample)
print(f"Estimate: {m:.2f} | 95% CI: [{lo:.2f}, {hi:.2f}]")
print(f"Exponential MLE rate (1/mean): {1.0 / m:.4f}")

# Verify 95% CI empirical coverage across 500 synthetic samples (true mu = 25.0)
rng = random.Random(42)
hits = 0
for _ in range(500):
    s = [rng.gauss(25.0, 6.0) for _ in range(40)]
    _, c_lo, c_hi = mean_ci_95(s)
    if c_lo <= 25.0 <= c_hi:
        hits += 1
print(f"Empirical 95% CI coverage (500 trials): {hits / 500:.3f}")
`,
    labChecks: [
      {
        id: 'w6-ci',
        label: 'Computes sample mean 25.00 and 95% CI [23.87, 26.13]',
        hint: 'Check Estimate: 25.00 | 95% CI: [23.87, 26.13].',
        verify: (_c, out) => out.includes('Estimate: 25.00') && out.includes('[23.87, 26.13]'),
      },
      {
        id: 'w6-mle',
        label: 'Computes Exponential MLE rate = 0.0400',
        hint: '1 / 25.0 = 0.0400.',
        verify: (_c, out) => out.includes('0.0400'),
      },
      {
        id: 'w6-cov',
        label: 'Verifies empirical 95% CI coverage near 0.94–0.96',
        hint: 'Coverage should be between 0.92 and 0.97.',
        verify: (_c, out) => /Empirical 95% CI coverage \(500 trials\): 0\.9[2-7]/.test(out),
      },
    ],
    quizzes: [{"id":"w6-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
    proofNote:
      'Bias–Variance identity: `MSE(θ̂) = E[(θ̂ - θ)²] = E[((θ̂ - E[θ̂]) + (E[θ̂] - θ))²] = Var(θ̂) + (E[θ̂] - θ)² = Var(θ̂) + Bias(θ̂)²` because the cross-term vanishes.',
  },

  7: {
    week: 7,
    summary:
      'Make defensible statistical decisions under uncertainty: frame null and alternative hypotheses, compute parametric and permutation p-values, balance Type I (α) and Type II (β) errors with statistical power, pair p-values with effect sizes, and guard against multiple-testing false positives.',
    concepts: [
      {
        heading: 'Null Hypothesis (H₀), Test Statistics & Plain-English p-Values',
        body: 'Hypothesis testing asks a sharp question: "Could the difference I see between Route A and Route B just be random luck?" We start by assuming NO real difference (`H₀`) and check how surprising our observed data would be under `H₀`.',
        bullets: [
          'p-Value Definition: the probability of seeing a result AT LEAST as extreme as our observed data, ASSUMING `H₀` is true.',
          'What p-Value Is NOT: it is NOT "the probability that `H₀` is true," and a tiny p-value does NOT prove the effect is large or practically useful!',
          'Always Pair p-Value with Effect Size: with `n = 100,000`, a meaningless `0.05`-minute delay difference can have `p < 0.001`. Report practical difference and Cohen’s `d` alongside `p`.',
        ],
        callout: 'Statistical significance (`p < 0.05`) tells you a difference is unlikely to be pure luck; effect size tells you whether anyone should care.',
      },
      {
        heading: 'Type I Error (α), Type II Error (β) & Statistical Power',
        body: 'Every yes/no test risks two opposite mistakes. Understanding both helps you choose sample sizes before collecting data.',
        bullets: [
          'Type I Error (`α`, False Positive): rejecting `H₀` when there is actually NO real effect (e.g., claiming a new bus timetable helps when it does not).',
          'Type II Error (`β`, False Negative): failing to reject `H₀` when a real effect DOES exist (missing a genuine improvement).',
          'Statistical Power (`1 - β`): the probability of detecting a real effect of a given size; power rises when sample size `n` increases or noise `σ` drops.',
        ],
      },
      {
        heading: 'Permutation Tests & Multiple-Testing Control (Bonferroni)',
        body: 'When data are skewed or do not follow a bell curve, a **permutation test** needs ZERO bell-curve assumptions: simply pool both groups, shuffle group labels 2,000 times, and see how often the shuffled difference beats the observed difference!',
        bullets: [
          'Permutation Logic: if `H₀` is true (group labels do not matter), any random reassignment of labels is equally likely.',
          'Exact Plus-One Formula: `p = (count(|diff_perm| >= |diff_obs|) + 1) / (B + 1)` prevents reporting an impossible `p = 0.0`.',
          'Multiple-Testing Trap: running 20 independent tests at `α = 0.05` gives a `1 - 0.95^20 ≈ 64%` chance of at least ONE false alarm! Bonferroni divides the threshold by `m` (`α_adj = α / m`) to keep family-wise error safe.',
        ],
      },
    ],
    animationTitle: 'How a Two-Sample Permutation Test Works',
    animationSubtitle: 'Test Route A vs. Route B without assuming a Normal bell curve',
    animationSteps: [
      {
        label: '1. Observed Gap',
        nodes: ['Observed Gap', 'Pool & Shuffle', 'Repeat B=2,000×', 'Compute p-Value'],
        active: 0,
        detail: 'Compute the real difference in means: Route B averages 29.0 min vs. Route A 22.0 min (`obs_diff = 7.0 min`).',
        formula: 'obs_diff = mean(B) - mean(A) = 7.0 min',
      },
      {
        label: '2. Pool & Shuffle',
        nodes: ['Observed Gap', 'Pool & Shuffle', 'Repeat B=2,000×', 'Compute p-Value'],
        active: 1,
        detail: 'Under H₀ (routes are identical), put all trips in one bag, shuffle randomly, and split back into groups A* and B*.',
        formula: 'Shuffled split #1 -> diff* = -1.4 min',
      },
      {
        label: '3. Repeat B=2,000×',
        nodes: ['Observed Gap', 'Pool & Shuffle', 'Repeat B=2,000×', 'Compute p-Value'],
        active: 2,
        detail: 'Count how many shuffled splits produce `|diff*| >= 7.0` purely by chance.',
        formula: 'Extreme shuffles = 8 out of 2,000',
      },
      {
        label: '4. Compute p-Value',
        nodes: ['Observed Gap', 'Pool & Shuffle', 'Repeat B=2,000×', 'Compute p-Value'],
        active: 3,
        detail: 'Apply `(8 + 1) / (2000 + 1) = 0.0045 < 0.05`: strong evidence Route B is genuinely slower.',
        formula: 'p = 0.0045  |  Effect = +7.0 min  ->  Reject H₀',
      },
    ],
    labPrompt:
      'Run a reproducible two-sample permutation test comparing Route A and Route B delays, compute Cohen’s d effect size, and apply Bonferroni adjustment for 10 simultaneous route comparisons.',
    starterCode: `import math
import random

def permutation_test(a: list[float], b: list[float], n_perm: int = 2000, seed: int = 42) -> tuple[float, float]:
    obs_diff = (sum(b) / len(b)) - (sum(a) / len(a))
    pooled = list(a) + list(b)
    n_a = len(a)
    rng = random.Random(seed)
    extreme = 0
    for _ in range(n_perm):
        rng.shuffle(pooled)
        diff = (sum(pooled[n_a:]) / len(b)) - (sum(pooled[:n_a]) / n_a)
        if abs(diff) >= abs(obs_diff):
            extreme += 1
    p_val = (extreme + 1) / (n_perm + 1)
    return obs_diff, p_val

def cohens_d(a: list[float], b: list[float]) -> float:
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    va = sum((x - ma) ** 2 for x in a) / (len(a) - 1)
    vb = sum((x - mb) ** 2 for x in b) / (len(b) - 1)
    pooled_sd = math.sqrt(((len(a) - 1) * va + (len(b) - 1) * vb) / (len(a) + len(b) - 2))
    return (mb - ma) / pooled_sd

route_a = [18, 20, 21, 22, 23, 24, 25, 22]
route_b = [26, 28, 30, 29, 32, 27, 31, 29]
diff, p = permutation_test(route_a, route_b)
d = cohens_d(route_a, route_b)
bonf_alpha = 0.05 / 10

print(f"Observed diff: {diff:.2f} min | Permutation p-value: {p:.4f}")
print(f"Cohen's d: {d:.2f} | Bonferroni alpha (10 tests): {bonf_alpha:.4f}")
print("Significant after Bonferroni:", p < bonf_alpha)
`,
    labChecks: [
      {
        id: 'w7-diff',
        label: 'Computes observed gap = 7.12 min and small permutation p-value',
        hint: 'Observed diff should be 7.12 min and p-value < 0.005.',
        verify: (_c, out) => out.includes('Observed diff: 7.12 min') && /p-value: 0\.00/.test(out),
      },
      {
        id: 'w7-effect',
        label: 'Computes large Cohen’s d effect size alongside p-value',
        hint: "Ensure Cohen's d: 3.35 (or > 3.0) appears.",
        verify: (_c, out) => /Cohen's d: 3\.\d\d/.test(out),
      },
      {
        id: 'w7-bonf',
        label: 'Applies Bonferroni threshold 0.0050 for 10 tests',
        hint: 'Verify Significant after Bonferroni: True.',
        verify: (_c, out) => out.includes('Bonferroni alpha (10 tests): 0.0050') && out.includes('Significant after Bonferroni: True'),
      },
    ],
    quizzes: [{"id":"w7-q1","question":"","options":[],"correctIndex":-1,"explanation":""}],
    proofNote:
      'Bonferroni inequality proof: by Boole’s union bound, `P(⋃_{i=1}^m {p_i <= α/m}) <= Σ_{i=1}^m P(p_i <= α/m) <= m · (α/m) = α`, bounding the family-wise Type I error rate under any dependence structure.',
  },
};
