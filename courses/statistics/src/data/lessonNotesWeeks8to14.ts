export const LESSON_NOTES_WEEKS_8_TO_14: Record<number, string[][]> = {
  8: [
    [
      'Monte Carlo methods solve tough math problems by turning them into games of chance. Look at the dartboard in Chart 8: if you toss random darts uniformly onto a unit square containing a quarter-circle of radius 1, the fraction of darts landing inside the green arc estimates `π / 4`. Multiply that fraction by 4 and you estimate `π` without using any trigonometry!',
      'More generally, any definite integral `∫_a^b g(x) dx` is simply `(b - a)` times the average value of `g(U)` for uniform random points `U` in `[a, b]`. In one dimension, Simpson’s rule beats Monte Carlo easily. So why do scientists rely on Monte Carlo every day?',
      'Because of the curse of dimensionality! Putting just 10 grid points along each axis in a 20-dimensional risk model needs `10^20` evaluations—completely impossible for any supercomputer. Monte Carlo’s standard error stays `O(σ / √N)` no matter whether your problem has 2 dimensions or 200!',
      'Just remember the two golden rules of Monte Carlo: first, cutting your error in half costs FOUR times as many draws (`1 / √N`); second, ALWAYS report the Monte Carlo Standard Error (`MCSE = s / √N`) alongside your estimate so readers know how many digits are trustworthy.',
    ],
    [
      'Waiting four times longer just to cut error in half gets expensive fast. Variance reduction asks a smarter question: "Instead of only increasing `N`, can we make each random draw much less noisy?"',
      'The easiest and most delightful variance-reduction trick is **antithetic variates**. Whenever your PRNG gives you a uniform number `u` between `0` and `1`, you immediately ALSO use its mirror twin `1 - u` and average the pair `0.5 * (g(u) + g(1 - u))`.',
      'Think about what happens when integrating an increasing curve like `exp(x)`: whenever `u` randomly lands high (overshooting the true mean), `1 - u` lands low (undershooting the true mean). Averaging the pair cancels out most of the random wobble automatically!',
      'With the exact same number of function calls, antithetic pairing often shrinks Monte Carlo variance by 10× to 30×—giving you an instant speedup for two extra lines of Python. Control variates push this even further by subtracting a correlated helper function whose exact average is already known.',
    ],
    [
      'Crude Monte Carlo hits a wall when you study rare events—for example, estimating the 1-in-10,000 chance that a flood wall overtops or a power grid fails. If you run 10,000 ordinary random simulations, you might see zero failures or just one, giving a wildly unreliable estimate.',
      'Importance sampling solves this by deliberately sampling from a shifted proposal distribution `q(x)` that lands inside the rare danger zone frequently—say 30% of the time instead of 0.01%.',
      'Of course, sampling too often from the danger zone would overestimate the risk unless we correct for it. So we multiply each sample by the exact likelihood ratio weight `w(x) = p(x) / q(x)`, where `p(x)` is the true density and `q(x)` is our proposal. That reweighting restores 100% unbiasedness while slashing variance dramatically.',
      'One vital safety check: always inspect the Effective Sample Size `ESS = (Σ w_i)² / Σ(w_i²)`. If one or two giant weights dominate the sum, your proposal `q` has tails that are too narrow and needs widening.',
    ],
  ],
  9: [
    [
      'Suppose your boss hands you 15 skewed commuter delay readings and asks for a 95% confidence interval for the MEDIAN delay—or the 90th percentile delay. In Week 6 we had a neat formula `s / √n` for the sample mean, but for a median on skewed data, there is no simple textbook formula!',
      'In 1979, Bradley Efron introduced a revolutionary computational idea called the **bootstrap** ("pulling yourself up by your own bootstraps"). Treat your observed sample of size `n` as a miniature stand-in for the whole population, and draw `B = 1,000` new samples of size `n` FROM IT WITH REPLACEMENT.',
      'Look at Diagram 9: in each bootstrap draw (`rng.choices(xs, k=n)`), some original rows get picked twice or three times and roughly 37% are skipped. Compute the median on each of the 1,000 resamples, and suddenly you have an entire histogram showing how much the sample median wobbles!',
      'The standard deviation of those 1,000 bootstrap medians is your Bootstrap Standard Error, and the 2.5th and 97.5th percentiles give a clean, assumption-free 95% confidence interval.',
    ],
    [
      'Before computers could run 10,000 bootstrap draws in a blink, statisticians developed a neat deterministic cousin called the **jackknife**. Instead of random resampling, the jackknife systematically drops one observation at a time—creating `n` leave-one-out subsets of size `n - 1`—and recomputes the statistic on each subset.',
      'Because the jackknife uses no random numbers at all, it requires no seed and runs in just `n` evaluations. In fact, for the ordinary sample mean, the jackknife standard error formula simplifies algebraically to the exact textbook `s / √n`—a wonderful sanity check we verify directly in this week’s lab!',
      'The jackknife can also estimate small-sample bias cleanly by comparing the average leave-one-out estimate against the full-sample estimate.',
      'Know its limitation, though: the jackknife relies on the statistic changing smoothly when one point is dropped. For bumpy, non-smooth statistics like the sample median, the jackknife fails—stick with the bootstrap for medians and quantiles.',
    ],
    [
      'Because bootstrap feels almost like magic, it is essential to know the three situations where plain bootstrap FAILS so you never misuse it in a real study.',
      'First, bootstrap cannot create information out of thin air: if you only have `n = 5` observations, resampling those 5 points 10,000 times still only knows about those 5 points and can produce intervals that are too narrow.',
      'Second, bootstrap fails completely on extreme boundary statistics like the sample maximum `max(x)` or minimum `min(x)`, because a resample drawn from your data can NEVER contain a value bigger than the biggest number you already saw.',
      'Third, plain row-by-row bootstrap assumes observations are independent! On daily time-series traffic or weather data—where Monday’s congestion carries over into Tuesday—shuffling individual days destroys that time correlation. For time series, resample contiguous multi-day chunks using **block bootstrap** instead.',
    ],
  ],
  10: [
    [
      'Linear regression is one of the most useful tools ever invented for linking a predictor `x` (such as route distance or rainfall) to an outcome `y` (such as bus trip duration). We draw a straight line `ŷ = β₀ + β₁ x`, where `β₀` is the baseline intercept and `β₁` tells us how many extra minutes each extra kilometer adds.',
      'Ordinary Least Squares (OLS) chooses the unique line that makes the sum of squared vertical errors `SSE = Σ (y_i - ŷ_i)²` as small as possible—shown as the orange vertical bars in Chart 10. Squaring errors keeps positives and negatives from cancelling out and makes the math smooth and convex.',
      'Notice two neat properties that help you sanity-check every OLS script: the fitted line ALWAYS passes through the exact center `(x̄, ȳ)`, and the residuals `e_i = y_i - ŷ_i` ALWAYS sum to `0`!',
      'When you move from one predictor to many predictors (`XᵀX β = Xᵀy`), resist inverting `XᵀX` directly in code—forming `XᵀX` squares numerical conditioning errors on correlated columns. Real statistical libraries solve OLS via QR decomposition or SVD to stay accurate.',
    ],
    [
      'Never judge a regression model by `R²` alone! A famous teaching example called Anscombe’s Quartet displays four completely different datasets—a clean straight line, a smooth curve, a line hijacked by one huge outlier, and a vertical stack—that ALL have the EXACT same slope, intercept, and `R² = 0.67`.',
      'Your single most important diagnostic is the Residuals-vs-Fitted plot (the right panel of Chart 10). When a linear model is genuinely healthy, the residuals form a boring, random horizontal cloud centered around zero with roughly equal vertical spread from left to right.',
      'If the residuals bend into a clear U-shape or arch, the true relationship is curved—a straight line is systematically wrong and needs a nonlinear feature or transform. If the residuals fan out into a megaphone or funnel shape (heteroscedasticity), error variance grows with `ŷ`, meaning ordinary standard errors cannot be trusted.',
      'Also watch for high-leverage points sitting far out at the edge of the `x`-axis: a single unusual point out there can yank the entire slope toward itself like a heavy weight on the end of a lever.',
    ],
    [
      'What happens when your target outcome `y` is NOT a continuous number of minutes, but a simple Yes/No binary event—like `1 = bus arrived late`, `0 = bus arrived on time`? If you fit a straight OLS line to `0`s and `1`s, it happily predicts impossible probabilities like `-0.25` or `+1.35`!',
      'Logistic regression solves this cleanly by wrapping the linear score `z = β₀ + β₁ x` inside the smooth S-shaped **sigmoid function** `σ(z) = 1 / (1 + exp(-z))`. No matter how huge or negative `z` gets, the predicted probability stays politely inside `(0, 1)`.',
      'The slope `β₁` has a clean odds interpretation: `log(p / (1 - p)) = β₀ + β₁ x`, so adding 1 unit to `x` multiplies the odds of being late by `exp(β₁)`.',
      'Unlike OLS, logistic regression has no closed-form algebra formula—we fit its weights by maximizing log-likelihood numerically, which leads straight into Week 11!',
    ],
  ],
  11: [
    [
      'Behind almost every modern statistical and machine-learning model sits an optimisation problem: define a loss function `f(θ)` that measures how badly parameters `θ` fit the data, and search for the `θ*` that makes `f(θ)` as small as possible. For Maximum Likelihood Estimation, we simply minimize the negative log-likelihood `-ℓ(θ)`.',
      'Before running any optimiser, ask one crucial geometric question: is my objective **convex** (shaped like a single smooth bowl, as in Chart 11) or **non-convex** (a bumpy mountain range with many separate valleys)?',
      'Convex problems—like OLS squared error, Ridge regression, and logistic regression—are a dream: every local minimum is guaranteed to be the single global minimum, so any sensible starting point reaches the exact same optimal parameters.',
      'Non-convex problems can trap an optimiser in a mediocre local valley, which is why practitioners run multiple random starting points and verify convergence carefully.',
    ],
    [
      'Gradient descent is the simplest, most scalable workhorse in numerical optimisation. Picture standing on the side of a foggy bowl: feel which way the ground slopes upward (the gradient `∇f(θ)`), and take a step of size `η` (the learning rate) in the OPPOSITE downhill direction: `θ_new = θ - η · ∇f(θ)`.',
      'Choosing the learning rate `η` is a classic Goldilocks problem, visible right in Chart 11. If `η` is too tiny, you crawl downhill at a snail’s pace. If `η` is too large, you leap clear across the bottom onto the higher opposite wall, bouncing wider and wider until your numbers explode to infinity!',
      'Always build clean stopping rules into your loop: stop when the slope magnitude `|∇f(θ)|` drops below a tight tolerance like `1e-6`, AND always enforce a `max_iter` ceiling so a bad learning rate can never hang your computer.',
      'One practical trick that saves hours: standardize your input features to mean 0 and SD 1 before running gradient descent. Unscaled features stretch the bowl into a steep narrow trench that forces tiny zigzags, while standardized features turn it back into a round bowl.',
    ],
    [
      'Gradient descent only looks at the slope (first derivative) under your feet, so it has to guess how far away the bottom might be. **Newton’s optimisation method** also measures the curvature—the second derivative `f″(θ)` (or Hessian matrix `H` in multiple dimensions)—to estimate exactly where the bowl bottoms out!',
      'On a gentle, shallow curve (`f″` small), Newton automatically takes a big confident stride; on a steep, narrow curve (`f″` large), Newton takes a careful short step: `θ_new = θ - f′(θ) / f″(θ)`.',
      'On a pure quadratic bowl, Newton jumps straight to the exact minimum in ONE single step! On smooth log-likelihoods like Exponential or logistic regression, Newton typically converges to 10+ decimal places in just 5 to 8 iterations instead of hundreds.',
      'Know the trade-off: computing and inverting a `p × p` Hessian costs `O(p³)` per step—unbeatable for statistical models with dozens of parameters, whereas first-order gradient methods scale better when models have millions of weights.',
    ],
  ],
  12: [
    [
      'Bayesian statistics approaches uncertainty in the most natural human way possible: start with a reasonable starting belief before seeing today’s data (the **Prior**), measure how well each candidate parameter value explains today’s observed data (the **Likelihood**), and multiply them together to form your updated belief (the **Posterior**).',
      'Look at the left panel of Chart 12: the grey dashed Prior is wide and modest, the orange Likelihood summarizes today’s trips, and the green Posterior sits neatly between them—and notice it is TALLER and NARROWER than either one alone, because combining prior knowledge with new evidence reduces uncertainty!',
      'For proportions—like the fraction of buses arriving on time—the **Beta–Binomial** conjugate pair makes updating effortless. Start with `Beta(α, β)` (think of `α` and `β` as prior "pseudo-counts" of on-time and late trips). After observing `k` on-time trips out of `n`, your exact posterior is literally `Beta(α + k, β + n - k)`!',
      'Notice how fair and self-correcting this is: with only 3 trips, a reasonable prior keeps you from wildly claiming "100% of buses are always on time." Once you observe 500 trips, the data naturally outweigh the prior completely.',
    ],
    [
      'One of the biggest practical wins of Bayesian inference is plain-English interpretation. Remember how tricky frequentist confidence intervals were to explain in Week 6? A Bayesian **95% Credible Interval** `[0.54, 0.89]` means exactly what every normal person wishes an interval meant: given our prior and data, there is a 95% probability that the true on-time rate `θ` lies between `0.54` and `0.89`.',
      'Good Bayesian practice always includes a **prior sensitivity check**: re-run your update with a flatter or slightly different reasonable prior and check whether your decision changes. If two reasonable priors lead to opposite decisions, your sample is still too small to be sure!',
      'When a 1D problem does not have a neat conjugate formula, **grid approximation** works wonders: evaluate `Prior(θ) × Likelihood(θ)` at 1,000 evenly spaced points, divide by their sum so they total `1.0`, and read the posterior mean and credible interval right off the grid.',
      'Grid approximation is simple, exact to high precision in 1D, and gives you a rock-solid benchmark to check more advanced samplers against.',
    ],
    [
      'Once a Bayesian model has 5, 20, or 100 parameters, grids collapse under the curse of dimensionality (`1000^10` grid points is impossible). That is where **Metropolis–Hastings MCMC** (Markov Chain Monte Carlo) revolutionizes modern statistics.',
      'Instead of visiting every corner of parameter space, MCMC takes a smart random walk that spends most of its time where posterior probability is high. From your current value `θ`, propose a nearby candidate `θ*`. If `θ*` has higher posterior density than `θ`, ALWAYS move there; if it is lower, still move there occasionally with probability `r = post(θ*) / post(θ)` so you map out the full bell shape instead of getting stuck at the peak!',
      'The magic trick: because we only ever compute the RATIO `post(θ*) / post(θ)`, the impossible normalizing integral `p(data)` cancels out completely! Always compute `log_r = log_post(θ*) - log_post(θ)` in log-space to avoid underflow.',
      'Finally, always inspect your MCMC trace plot (right panel of Chart 12): discard the initial warm-up steps (**burn-in**) and check that the remaining chain looks like a flat, fuzzy caterpillar with healthy mixing rather than a flat stuck line.',
    ],
  ],
  13: [
    [
      'In real data-science teams, the fastest way to get embarrassed in production is **data leakage**—accidentally letting information from the validation or test set sneak into training. A leaked model scores 99% on your laptop and then collapses on next week’s live data.',
      'The sneakiest form of leakage happens during preprocessing! If you compute the mean and standard deviation across your ENTIRE dataset to standardize features—and THEN split into train and test—test-set statistics have already leaked into your training scaler.',
      'Follow the iron pipeline rule illustrated in Diagram 13: lock away your final Test Set first, and inside EVERY training fold of K-fold cross-validation, fit your imputer, scaler, and model strictly on the blue training rows, then apply those saved training parameters to score the amber validation rows.',
      'And if your data are ordered in time (like forecasting next month’s delays from past months), NEVER randomly shuffle future dates into training—always validate chronologically!',
    ],
    [
      'When a model predicts probabilities—such as "70% chance this commuter route will be delayed"—plain yes/no accuracy misses half the story. You also need **calibration**: out of all the mornings where your model says "70% chance of delay," delays should actually happen roughly 70% of the time!',
      'An overconfident model that predicts `0.99` when the true chance is `0.60` causes expensive false alarms. The **Brier score** (`mean((p_i - y_i)²)`) measures both accuracy and calibration in one crisp number: `0.00` is perfection, `0.25` is uninformative 50/50 guessing, and lower is always better.',
      'Because the Brier score is a mathematically proper scoring rule, the only way to achieve the lowest possible expected Brier score is to output honest, well-calibrated true probabilities—no gaming the metric.',
      'Once probabilities are calibrated, separating probability estimation from the final alert threshold lets decision-makers balance false-alarm costs against missed-event costs transparently.',
    ],
    [
      'Technical brilliance counts for nothing if nobody can audit or trust your final report. An auditable question-to-report workflow starts with a clear plain-English question, documents data provenance and missingness, and ALWAYS benchmarks your model against a simple baseline.',
      'Why is a naive baseline—like always predicting the historical training average—so essential? Because telling a stakeholder "our model achieved an RMSE of 4.2 minutes" means nothing on its own! Showing that a naive baseline gets `9.4 minutes` while your cross-validated model gets `1.8 minutes` proves genuine, measurable value.',
      'Keep a reproducibility manifest right inside your code: fixed random seeds, exact fold counts, preprocessing rules, and package versions.',
      'End every report with a brief, honest Limitations section stating plainly where the data are thin—for instance, extreme holiday storms or unmonitored routes—so leaders never over-trust a model outside its valid range.',
    ],
  ],
  14: [
    [
      'Everything you practiced across the last thirteen weeks comes together in one cohesive picture. Real-world stakeholders never walk into your office and ask for "one Welford variance and a side of Metropolis–Hastings"—they ask practical questions like "Did our new express bus timetable truly cut commuter delays, by how much, and can we trust the result?"',
      'Look at Diagram 14 to see how all six stages lock together cleanly. First, audit the raw data—count missing entries, check units, and inspect histograms so skewness or outliers never blindside you. Second, compute numerically stable point estimates and standard errors (Welford, log-space).',
      'Third, test whether the observed difference could be pure luck using a permutation test—while reporting practical minutes saved and Cohen’s `d` so significance and usefulness stay clear. Fourth, model relationships with OLS or logistic regression and inspect residuals.',
      'Fifth, quantify uncertainty with bootstrap intervals, Monte Carlo error bars, or Bayesian posteriors using fixed seeds. Sixth, communicate the final answer in clear plain English alongside honest limitations.',
    ],
    [
      'What separates a good student project from a bulletproof professional audit? **Sensitivity analysis** and clean verification. Reviewers and examiners naturally ask: "Would your conclusion flip if we removed that single 95-minute traffic jam, or if you used a different random seed?"',
      'If you run that sensitivity check upfront—reporting your main result WITH all valid data AND showing in one sentence what happens without the extreme outlier or under a second seed—you answer the toughest criticism before it is even asked.',
      'Pair your analysis with lightweight automated sanity checks right inside your script: assert zero `NaN` leaks after cleaning, verify OLS residuals sum to `0.0`, confirm probabilities lie inside `[0, 1]`, and verify your fixed seed replays identically.',
      'That engineering discipline guarantees your numbers hold up under live questioning during your project presentation and oral defence.',
    ],
    [
      'As you prepare for the final examination, step back and see the whole 14-week course as one connected map rather than 14 isolated chapters. Probability (Week 3) and reproducible PRNGs (Week 4) are the engine underneath Monte Carlo (Week 8), Bootstrap (Week 9), and Bayesian MCMC (Week 12).',
      'Numerical stability (Week 5) and optimisation (Week 11) are the engine underneath Maximum Likelihood Estimation (Week 6) and Regression (Week 10). And leakage-free validation (Week 13) is the guardrail protecting every claim you publish.',
      'Focus your revision on choosing the RIGHT tool and spotting classic red flags instantly: Median+IQR over Mean+SD on skewed data; Welford over `Σx² - n·x̄²`; log-sum-exp over raw `exp`; antithetic pairs for monotonic Monte Carlo integrals; block bootstrap for time series; residual plots alongside `R²`; Bonferroni for multiple tests; and strictly in-fold scaling during cross-validation.',
      'Master those core ideas in plain English and you will not only ace the exam—you will write statistical software you can genuinely stand behind in industry and research.',
    ],
  ],
};
