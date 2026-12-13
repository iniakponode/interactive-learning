export const LESSON_NOTES_WEEKS_1_TO_7: Record<number, string[][]> = {
  1: [
    [
      'Statistical computing is what happens when computer science and statistics work together as one team. In an older statistics class, you might solve a tiny five-number table on paper with a pocket calculator. In real life, datasets have thousands or millions of rows, messy missing values, and models that have no pen-and-paper formula at all. We write Python programs to handle that scale cleanly and reliably.',
      'As you work through this course, keep two completely different kinds of error separate in your mind. The first is computational error—mistakes caused by buggy code or computer rounding. The second is statistical uncertainty—the natural wobble that happens because we only observe a sample of trips or patients, not the entire population.',
      'A smart habit used by professional statistical programmers is testing every new function on synthetic (computer-generated) data first. Why? Because when we generate fake bus delays with a known true average of 25 minutes, we can check right away whether our Python code recovers 25 minutes accurately. Only after a method passes that sanity test do we trust it on real-world data where the true answer is unknown.',
      'Finally, always follow the reproducibility rule: never clean data by clicking around in a spreadsheet by hand. Put every step—loading, auditing, charting, and summarizing—inside a clean Python script so another person can run it tomorrow and reproduce every single digit.',
    ],
    [
      'Many real-world numbers—such as bus delays, hospital waiting times, or household incomes—are NOT symmetric bell curves. They are right-skewed: most trips are quick, while a few severe traffic jams stretch far out to the right tail. Look at Diagram 1 above and notice what happens when just one 95-minute jam enters the data.',
      'The ordinary average—the mean—adds every number together and divides by the count, so one extreme jam drags the mean far upward. If you tell commuters "the average delay is 35 minutes" when half of all buses actually arrive within 22 minutes, your summary misleads them. The median, which is simply the middle value after sorting, stays calm and refuses to panic when one extreme reading appears.',
      'The exact same lesson applies to measuring spread. Standard deviation squares every distance from the mean, so one giant outlier blows it up too. The Interquartile Range—IQR, which is the gap between the 75th percentile (Q3) and the 25th percentile (Q1)—measures the spread of the middle half of the data and ignores wild tails.',
      'So keep this simple rule of thumb ready for every project: when a chart looks symmetric and clean, report Mean and Standard Deviation; when a chart is skewed or has heavy outliers, report Median and IQR alongside the extreme values so nothing is hidden.',
    ],
    [
      'Before fitting any statistical model, run an automatic data audit every single time. Think of a data audit like a pilot walking around an aircraft before takeoff: five minutes of checking prevents a crash later.',
      'First, count missing values (`None` or `NaN`) explicitly. Never make the classic beginner mistake of replacing missing bus delays with `0`! A missing entry means the timer failed to record—it does NOT mean the bus teleported in zero minutes. Filling missing entries with zero silently pulls your average down and corrupts every test that follows.',
      'Second, check physical units and impossible bounds. A trip time of `-12 minutes` or `4,000 minutes` tells you immediately that a sensor glitched or someone mixed up seconds and minutes. Catching that in line five of your script saves hours of confusion.',
      'Third, apply Tukey’s fence (`Q3 + 1.5 * IQR` on the high side, `Q1 - 1.5 * IQR` on the low side) to flag unusual values for investigation. Flagging an outlier does NOT mean deleting it automatically—sometimes the extreme traffic jam is the exact risk the city needs to plan for! Investigate first, and document every decision.',
    ],
  ],
  2: [
    [
      'Good statistical code looks very different from messy scratchpad code. When you copy and paste the same variance formula into six different notebook cells and later spot a tiny mistake, you will almost certainly forget to fix one of those six copies. Wrapping each calculation in a small, pure Python function solves that problem permanently.',
      'A pure statistical function takes data in as parameters, checks edge cases right at the top, and returns a clean number or dictionary—without secretly reading global variables or printing directly to the screen. That separation makes your math easy to reuse in loops, easy to test automatically, and easy to read six months later.',
      'Always think carefully about boring edge cases that crash careless scripts: What if the input list is empty? What if every value is missing? What if every student got the exact same score so the standard deviation is zero? Guarding those cases explicitly turns fragile classroom code into dependable engineering software.',
      'Adding lightweight Python type hints like `def standardize(values: list[float]) -> list[float]:` acts as built-in documentation so you and your teammates know immediately what shape of data each function expects.',
    ],
    [
      'If you ever wonder why data scientists talk so much about vectorization and broadcasting, look at Chart 2 above. Standardizing one million numbers with a plain Python `for`-loop takes about 245 milliseconds, while a single vectorized array operation finishes in about 5 milliseconds—almost 50 times faster!',
      'Here is why in plain English. Inside a Python `for`-loop, the interpreter has to inspect each item one by one, check "is this an integer or a float?", allocate a new Python object, and repeat that ceremony one million times. A vectorized array (like NumPy) packs raw 64-bit numbers tightly side by side in memory and hands the entire block to a compiled C loop that processes them in one smooth sweep.',
      'Broadcasting makes vectorized code even cleaner to write. When you write `(x - mean) / sd`, Python does not waste memory creating a million copies of the single number `mean`—it virtually stretches that single scalar across every slot of `x` on the fly.',
      'That speedup stops being a luxury the moment we reach Weeks 8, 9, and 12. When you run 10,000 Monte Carlo or bootstrap trials, a 50× speedup is the difference between waiting half a second and waiting half a minute on every experiment.',
    ],
    [
      'Real datasets almost always arrive with gaps—represented in Python as `None` or floating-point `NaN` ("Not a Number"). One subtle IEEE-754 rule catches almost everyone the first time they meet it: `float("nan") == float("nan")` evaluates to `False`! If you try to filter out `NaN` by writing `if x != float("nan"):`, every single `NaN` slips right through and poisons your average into `nan`.',
      'The safe, reliable rule is always to test for missing numbers using `x is not None and not math.isnan(x)` (or boolean masks like `~np.isnan(x)` in NumPy).',
      'Once your data is clean, z-score standardization (`z = (x - mean) / sd`) is one of the most useful everyday transforms in statistics. Subtracting the mean shifts the center to zero; dividing by the standard deviation rescales the spread to one.',
      'Why is that so handy? Because z-scores remove physical units! Whether you are measuring bus delays in minutes, rainfall in millimeters, or exam marks out of 100, a z-score of `+2.5` always means the exact same plain-English thing: "this reading is 2.5 standard deviations higher than typical."',
    ],
  ],
  3: [
    [
      'Probability is simply a disciplined way to measure how likely an uncertain event is, on a clean scale from `0` (impossible) to `1` (certain). In computational probability, the first thing you check is whether your random variable is discrete (counted in whole steps) or continuous (measured on a smooth ruler).',
      'For a discrete variable—like counting 0, 1, 2, or 3 delayed buses in an hour—we use a Probability Mass Function, or PMF. Each whole number gets its own probability bar, every bar lies between 0 and 1, and all the bars add up to exactly 1.',
      'For a continuous variable—like exact arrival time in minutes—there are infinitely many possible decimal values, so the chance of hitting one exact number like `14.23819...` is zero. Instead, we draw a smooth Probability Density Function (PDF), like the Normal bell curve in Chart 3, where probability is the AREA shaded under the curve over an interval `[a, b]`.',
      'The Cumulative Distribution Function—CDF, written `F(x) = P(X <= x)`—unifies both worlds. It climbs smoothly from `0` on the left up to `1` on the right, and the probability of landing between `a` and `b` is always just one clean subtraction: `F(b) - F(a)`.',
    ],
    [
      'Two summary numbers capture the heart of almost any probability distribution: Expectation `E[X]` and Variance `Var(X)`. Think of expectation as the balance point of a seesaw loaded with probability weights: multiply every outcome by its probability and add them up (`Σ x · P(X = x)`).',
      'Notice that the expected value does NOT have to be one of the possible outcomes! If a bus route averages `0.80` delayed buses per hour, you will never see `0.80` of a bus—it simply means that over 100 hours, you expect about 80 total delayed buses.',
      'Variance `Var(X) = Σ (x - μ)² · P(X = x)` measures how widely outcomes scatter around that balance point, and taking its square root gives the standard deviation back in the original units.',
      'Finally, the Law of Large Numbers connects pure probability to computer simulation: if you repeat an independent random experiment `N` times and average the results, that running average settles closer and closer to the exact theoretical expectation `E[X]` as `N` grows large.',
    ],
    [
      'Conditional probability `P(A | B)` asks a targeted question: once we shrink our world to ONLY the cases where event `B` happened, how likely is `A`? Mixing up `P(A | B)` with `P(B | A)` is one of the most expensive mistakes in medicine, security, and engineering.',
      'Walk through the brake-sensor example we animated above. Suppose only 2% of buses in a 1,000-bus fleet actually have a brake fault (20 buses), while 980 buses are healthy. Even if a warning sensor is 95% accurate—catching 19 of the 20 real faults and only falsely flagging 5% of healthy buses—5% of 980 healthy buses is still 49 false alarms!',
      'So when the alarm bell rings, the mechanic is looking at 19 real faults plus 49 false alarms—68 alarms in total. The true chance of a real fault given an alarm is `19 / 68 ≈ 27.9%`, NOT 95%!',
      'Bayes’ rule (`P(A|B) = P(B|A)P(A) / P(B)`) protects you from that base-rate trap automatically. Whenever an event is rare, always combine test accuracy with the starting base rate before jumping to conclusions.',
    ],
  ],
  4: [
    [
      'Here is a surprising truth about computers: inside a normal CPU, there is nothing truly random at all. Every "random" number Python generates for a simulation actually comes from a deterministic math recipe called a Pseudorandom Number Generator, or PRNG.',
      'A classic teaching example is the Linear Congruential Generator (LCG): take a starting integer called a seed, multiply by a big constant `a`, add `c`, take the remainder modulo `m`, and divide by `m` to get a decimal between `0` and `1`. Modern tools like Python’s Mersenne Twister and NumPy’s PCG64 use far stronger bit-mixing math with huge periods so patterns never repeat in practice.',
      'That deterministic design is actually a superpower for scientists! When you create a local generator with a fixed seed—like `rng = random.Random(42)`—your entire simulation replays down to the sixteenth decimal place on any laptop anywhere in the world. Never leave simulations unseeded in a graded report.',
      'One vital security warning: because statistical PRNGs are deterministic, an attacker who observes enough outputs can predict future ones. Never use `random` or NumPy for passwords or tokens—use Python’s `secrets` module for security.',
    ],
    [
      'Once a PRNG hands you clean uniform numbers `u` evenly spread between `0` and `1`, how do you simulate realistic bus waiting times or skewed service durations? The most elegant method in all of statistical computing is inverse-transform sampling, shown in Diagram 4.',
      'Picture the S-shaped CDF curve `F(x)` climbing from `0` to `1` on the vertical axis. Pick a random height `u` between `0` and `1`, walk horizontally until you hit the curve, and drop straight down to the horizontal axis: `x = F⁻¹(u)`. Where the CDF is steep (high probability density), lots of `u` values land in a tight cluster of `x` values; where the CDF is flat (rare tails), few `u` values land there.',
      'For an Exponential waiting time with rate `λ`, the CDF is `F(x) = 1 - exp(-λx)`. Solving for `x` takes two lines of algebra and gives `x = -ln(1 - u) / λ`. Just make sure `u` stays strictly inside `(0, 1)` so `math.log` never receives `0`!',
      'Whenever you build a custom simulator, verify it right away: simulate 5,000 draws and check that the simulated mean matches the exact theoretical mean `1 / λ`!',
    ],
    [
      'Not every distribution has a neat closed-form inverse CDF `F⁻¹(u)`. The famous Normal bell curve, for instance, cannot be inverted with elementary algebra—so statistical programmers rely on two clever workarounds.',
      'First is the Box–Muller transform: take two independent uniform draws `u1` and `u2`, map them into polar radius `r = √(-2 ln u1)` and angle `θ = 2π u2`, and project onto `x` and `y` using `cos` and `sin`. Out pop two exact, independent standard Normal variables!',
      'Second is acceptance–rejection sampling, which works for almost ANY wacky shaped density `f(x)`. You wrap `f(x)` underneath an easy envelope `M · g(x)` that always stays above `f(x)`, draw a random point under the envelope, and keep it only if it lands below `f(x)`.',
      'Think of acceptance–rejection like throwing darts at a rectangle enclosing an irregular pond and keeping only the splashes that land in the water. The tighter your envelope `M`, the higher your acceptance rate `1 / M` and the less CPU time you waste.',
    ],
  ],
  5: [
    [
      'A formula that is 100% true in pure algebra can still fail badly on a real computer. Why? Because standard 64-bit IEEE-754 floating-point numbers only store about 15 to 17 significant decimal digits. Whenever your code subtracts two huge, nearly identical numbers, those leading matching digits cancel out and leave mostly rounding noise behind—a hazard called catastrophic cancellation.',
      'The textbook shortcut for variance, `Σx² - n·x̄²`, is the classic victim of this bug. Try it on three simple numbers shifted by a billion: `[1e9 + 1, 1e9 + 2, 1e9 + 3]`. Obviously the true sample variance is `1.0`—shifting all values by a constant never changes spread! Yet squaring `10^9` produces `10^18`, which exceeds 64-bit float precision, so the naive formula returns `0.0` (or even a negative number!).',
      'Donald Knuth and B. P. Welford popularized a brilliant fix: Welford’s one-pass algorithm. Instead of squaring huge raw values, Welford updates a running `mean` and sums tiny centered products `delta * (x - new_mean)` as each number streams in.',
      'Welford’s variance uses constant O(1) memory, never produces a negative variance, and recovers `1.0000` cleanly even on billion-scale inputs. Make it your default habit for streaming statistics.',
    ],
    [
      'A second silent floating-point trap happens whenever you multiply many probabilities together—for example, computing the likelihood of 1,000 coin flips or 1,000 sensor readings. Even `0.3` multiplied by itself 1,000 times is around `10^-523`, which is smaller than the tiniest 64-bit float (`~10^-308`), so the computer silently rounds it down to `0.0` (underflow)!',
      'The universal cure in statistical computing is working in LOG-SPACE. Taking the natural logarithm turns dangerous products `∏ p_i` into safe, ordinary sums `Σ log(p_i)`. Better yet, because `log` is strictly increasing, the parameter that maximizes the log-likelihood is IDENTICAL to the one that maximizes the raw likelihood.',
      'Sometimes, though, you still need to add probabilities that are stored in log-space—such as normalizing a Bayes posterior or computing a softmax: `log(exp(a_1) + ... + exp(a_n))`. Calling `math.exp(1000)` directly crashes with `OverflowError`!',
      'Enter the log-sum-exp trick: find the largest value `m = max(a)`, subtract `m` from every term before calling `exp`, take the `log` of the sum, and add `m` back at the end. Every shifted exponent is now `<= 0` (zero overflow) and at least one term equals `exp(0) = 1` (zero underflow)!',
    ],
    [
      'Many real statistical problems end with an equation `f(x) = 0` that has no simple algebra solution—like finding a quantile or solving where the derivative of a log-likelihood equals zero. Numerical root-finders solve these equations to 12 decimal places in milliseconds.',
      'The Bisection method is the safest workhorse: if `f(a)` and `f(b)` have opposite signs on a continuous curve, a root MUST lie between `a` and `b`. Check the midpoint, keep the half where the sign still flips, and repeat. Cutting the bracket in half 40 times shrinks the error by a factor of a trillion—slow and steady, guaranteed never to blow up.',
      'Newton–Raphson (shown in Diagram 5) is the sports car: at your current guess `x_k`, slide down the tangent line to where it crosses zero (`x_{k+1} = x_k - f(x_k) / f′(x_k)`). Near a smooth root, Newton doubles the number of accurate digits on EVERY single step—finding `√2` to 12 digits in just 4 steps!',
      'Just remember the trade-off: Newton needs a derivative and a sensible starting guess, whereas Bisection only needs a sign-change bracket. In production software, hybrid solvers combine both for speed AND safety.',
    ],
  ],
  6: [
    [
      'Clear statistical writing depends on keeping four closely related words strictly separate: Population, Estimand, Estimator, and Realised Estimate. Look at the summary box in Chart 6 whenever you want a quick refresher.',
      'The Population is the whole universe you care about—say, every commuter bus trip across the city all year. The Estimand is the single unknown true number you wish you knew about that population, such as the true average delay `μ`.',
      'Because you cannot measure every single trip, you collect a sample and apply a mathematical recipe called an Estimator—for example, the sample mean formula `x̄ = Σx / n`. Because different random samples give slightly different averages, an estimator is a random variable with its own sampling distribution.',
      'Finally, the Realised Estimate is the concrete number your Python script prints on today’s specific CSV file—say, `24.8 minutes`. Keeping "estimator" (the method) separate from "estimate" (one number) makes confidence intervals click immediately.',
    ],
    [
      'How do we judge whether one estimator is better than another? We measure its average squared distance from the true target `θ`, called Mean Squared Error (MSE). A clean mathematical identity splits MSE into two crystal-clear pieces: `MSE = Bias² + Variance`.',
      'Bias asks: "On average across many samples, does my method hit the center of the bullseye, or does it systematically drift high or low?" Variance asks: "How tightly clustered are my estimates from sample to sample?" Dividing sample variance by `n - 1` instead of `n` (Bessel’s correction) removes the slight downward bias caused by measuring spread around the sample mean `x̄` instead of the unknown true mean `μ`.',
      'One of the most widely used recipes for building estimators is Maximum Likelihood Estimation, or MLE. The idea is beautifully intuitive: among all possible parameter values `θ`, pick the `θ̂` that makes the actual data we observed as probable as possible.',
      'For Exponential waiting times, maximizing the log-likelihood gives `λ̂_MLE = 1 / x̄`; for Binomial coin flips or on-time trips, `p̂_MLE = k / n`. In large samples, MLEs are consistent and achieve the smallest possible variance.',
    ],
    [
      'Printing a bare point estimate like "average delay = 25.0 minutes" hides how noisy your sample is. A sample of 5 trips is far shakier than a sample of 500 trips! Standard Error (`SE = s / √n`) measures how much the sample mean wobbles from one random sample to the next.',
      'Notice that `√n` in the denominator—it is one of the most important scaling laws in all of data science. To cut your uncertainty margin in HALF, you cannot just double your data; you must collect FOUR times as much data.',
      'Wrapping `± 1.96 × SE` around the sample mean gives a 95% Confidence Interval (for large `n`). Look closely at Chart 6 to lock in what "95% confidence" truly means: if we repeated our sampling experiment 100 times, roughly 95 of the resulting intervals (green) would capture the fixed true mean `μ`, while about 5 unlucky intervals (red) would miss.',
      'Never tell a manager "95% of individual bus trips fall inside `[23.9, 26.1]`"—that confuses individual trip spread (SD) with uncertainty in the average (SE)!',
    ],
  ],
  7: [
    [
      'Hypothesis testing is a formal courtroom trial for data. Suppose a city tries a new bus schedule and sees average delays drop by 7 minutes on a small sample. A skeptic asks: "Could that 7-minute drop just be lucky random noise?" We put the skeptical claim—"there is NO real difference"—on trial as the Null Hypothesis `H₀`.',
      'Next, we compute a test statistic and ask: "IF `H₀` were true, how likely would it be to see a gap at least as big as 7 minutes purely by chance?" That exact tail probability—shaded red in Chart 7—is the **p-value**.',
      'Memorize what a p-value does NOT mean so you never embarrass yourself in a presentation: `p = 0.02` does NOT mean "there is a 2% chance `H₀` is true," and it does NOT tell you whether the effect is large or worth paying for! With 100,000 rows, a tiny 3-second difference can produce `p < 0.0001`.',
      'Always pair every p-value with a plain-English effect size—both the real-world difference (7.1 minutes saved) and a standardized effect like Cohen’s `d`—so readers know whether the result is both real AND practically meaningful.',
    ],
    [
      'Whenever you turn a p-value into a yes/no decision using a cutoff like `α = 0.05`, two opposite mistakes are possible. A Type I error (`α`, false positive) happens when you reject `H₀` even though nothing actually changed—like buying expensive software that does not really work.',
      'A Type II error (`β`, false negative) happens when a real improvement DOES exist, yet your test misses it because your sample was too small or too noisy. Statistical Power (`1 - β`) is the chance of catching a real effect when it is truly there—often targeted at 80% or higher.',
      'Notice the tug-of-war: shrinking `α` from `0.05` down to `0.001` makes false alarms rarer, but it also makes it harder to detect genuine effects (increasing `β` and lowering power) unless you collect more data.',
      'That is why smart analysts run a power simulation BEFORE collecting expensive field data—checking whether `n = 20` is even large enough to detect a realistic 5-minute improvement.',
    ],
    [
      'Classical t-tests assume your data behave reasonably like a Normal bell curve. What if your commuter delays are strongly skewed or have strange spikes? A **permutation test** frees you from bell-curve assumptions using pure computer power.',
      'Think about how simple and airtight the logic is: if `H₀` is true (Route A and Route B really behave identically), then the labels "Route A" and "Route B" are completely meaningless. So we throw all trips into one bag, randomly shuffle the labels 2,000 times, compute the mean gap each time, and count how often pure random shuffling matches or beats our real observed gap.',
      'We compute `p = (extreme_count + 1) / (B + 1)` so we never falsely report an impossible `p = 0.0`.',
      'Finally, watch out for the multiple-testing trap (p-hacking): if you test 20 different bus routes at `α = 0.05` on pure noise, you have a `64%` chance of getting at least one bogus "significant" alarm! Dividing `α` by the number of tests `m` (Bonferroni correction, `α / m`) keeps your overall false-alarm rate honestly controlled.',
    ],
  ],
};
