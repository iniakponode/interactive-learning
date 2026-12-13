import type { Diagram } from "../components/common/ConceptDiagram";

// The figures follow the concept card order for each week.
export const CONCEPT_DIAGRAMS: Record<number, [Diagram, Diagram, Diagram]> = {
  1: [
    {
      title: "From a question to evidence",
      caption: "Record the data source, assumptions and uncertainty so a reader can check the result.",
      steps: ["Ask whether typical travel time changed","Check the trips and times","Summarise and compare","Explain the result and its limits"],
    },
    {
      title: "A large value moves the mean",
      caption: "Use the median alongside the mean when a few extreme observations could change the interpretation.",
      headers: ["Times (minutes)","Mean","Median"],
      rows: [
        ["10, 12, 14","12","12"],
        ["10, 12, 50","24","12"],
      ],
    },
    {
      title: "Audit three rows before analysis",
      caption: "Decide how to handle each issue and record that decision. A missing duration never automatically means zero.",
      headers: ["Example record","Issue","Check"],
      rows: [
        ["T01: 12 minutes","Complete","Confirm units"],
        ["T02: no duration","Missing","Check source and missingness"],
        ["T03: −4 minutes","Outside valid range","Verify or flag"],
      ],
    },
  ],
  2: [
    {
      title: "Separate calculation from input and output",
      caption: "A pure function gives the same result for the same input. This makes the calculation easy to test on known values.",
      steps: ["Read and validate values","Call mean([2, 4, 6])","Receive 4","Format the result for the report"],
    },
    {
      title: "Broadcast a scalar across an array",
      caption: "NumPy pairs the scalar with each entry. The same formula applies to all three values.",
      headers: ["Position","Original x","x − 10"],
      rows: [
        ["0","8","−2"],
        ["1","10","0"],
        ["2","15","5"],
      ],
    },
    {
      title: "Remove missing entries with a Boolean mask",
      caption: "Calculate the mean and standard deviation from the retained values before standardising them.",
      headers: ["Position","Value","Keep?"],
      rows: [
        ["0","10","True"],
        ["1","NaN","False"],
        ["2","14","True"],
      ],
    },
  ],
  3: [
    {
      title: "Use the right probability representation",
      caption: "A density at one point can exceed 1. The area under it gives probability for an interval.",
      headers: ["Representation","What it reports","Example"],
      rows: [
        ["PMF","Probability at a discrete outcome","P(die equals 2) = 1/6"],
        ["PDF","Density over a continuous range","Uniform 0–2 has density 0.5"],
        ["CDF","Probability up to x","P(X ≤ 1) = 0.5 for uniform 0–2"],
      ],
    },
    {
      title: "Contribution to the mean of a fair coin",
      caption: "Code tails as 0 and heads as 1. Weighted contributions sum to 0.5. The variance is 0.25.",
      headers: ["Outcome x","Probability","x × probability"],
      rows: [
        ["0","0.5","0"],
        ["1","0.5","0.5"],
      ],
    },
    {
      title: "Use the smaller group as the denominator",
      caption: "Among the 20 students who attended the workshop, 15 passed. P(pass given attendance) is 15/20. Reversing the condition gives 15/30.",
      headers: ["Group","Passed","Did not pass"],
      rows: [
        ["Attended","15","5"],
        ["Did not attend","15","15"],
      ],
    },
  ],
  4: [
    {
      title: "A seeded generator advances its state",
      caption: "The same generator, seed and call sequence reproduce the same draws. Save the seed with the experiment settings.",
      steps: ["Initialise seed 42","Draw a value and advance state","Draw again from the new state","Restart with seed 42 to repeat"],
    },
    {
      title: "Transform a uniform draw to a wait time",
      caption: "For an exponential model with rate 1, use x = −log(1 − u). Large uniform draws become long waits.",
      headers: ["Uniform u","Waiting time x (approx.)"],
      rows: [
        ["0.10","0.105"],
        ["0.50","0.693"],
        ["0.90","2.303"],
      ],
    },
    {
      title: "A proposal can be kept or discarded",
      caption: "In rejection sampling, use a valid envelope Mq(x) at least as large as the target density p(x).",
      steps: ["Draw x from the proposal q","Draw u uniformly from 0 to 1"],
      outcomes: [
        { condition: "u ≤ p(x)/(Mq(x))", result: "Keep x" },
        { condition: "u exceeds the ratio", result: "Reject x and draw again" },
      ],
    },
  ],
  5: [
    {
      title: "Track variance without subtracting large sums",
      caption: "Welford’s M₂ stores the sum of squared deviations from the current mean. Divide by n−1 for sample variance when n is at least 2.",
      headers: ["Values processed","Mean","M₂"],
      rows: [
        ["10","10","0"],
        ["10, 12","11","2"],
        ["10, 12, 14","12","8"],
      ],
    },
    {
      title: "Add tiny probabilities on the log scale",
      caption: "Subtracting the maximum gives a largest exponent of zero. The shifted sum can be computed without losing both original terms to underflow.",
      steps: ["Start with log values −1000 and −1001","Subtract max −1000 → 0 and −1","Calculate log(1 + exp(−1))","Add −1000 back → about −999.687"],
    },
    {
      title: "Two methods, two kinds of approximation",
      caption: "Bisection keeps a sign-changing interval around a root. The trapezoid rule estimates area by connecting sampled heights.",
      headers: ["Method","Small worked example"],
      rows: [
        ["Bisection","For x²−2 on [1,2], f(1.5) > 0; keep [1,1.5]."],
        ["Trapezoid","For f(x)=x on [0,2], area ≈ 2 × (0+2)/2 = 2."],
      ],
    },
  ],
  6: [
    {
      title: "An estimate is the number the rule gives",
      caption: "The estimator stays the same across samples. Its realised value can vary when the sample changes.",
      headers: ["Term","Question about commute time"],
      rows: [
        ["Population","All daily commutes in the study area"],
        ["Estimand","Population mean commute time"],
        ["Estimator","Arithmetic mean of sampled commute times"],
        ["Estimate","The observed mean of 24 minutes"],
      ],
    },
    {
      title: "Two ways an estimator can miss",
      caption: "At target 10, both B and C have mean squared error 1, but for different reasons. Averages here assume the listed outcomes are equally likely.",
      headers: ["Estimator","Repeated results","Bias","Variance"],
      rows: [
        ["A","10, 10","0","0"],
        ["B","11, 11","1","0"],
        ["C","9, 11","0","1"],
      ],
    },
    {
      title: "See what repeated intervals cover",
      caption: "This miniature illustration uses a fixed population mean of 20. Long-run coverage is about the interval method across repeated samples.",
      headers: ["Sample","Interval","Contains 20?"],
      rows: [
        ["A","[18, 22]","Yes"],
        ["B","[19, 23]","Yes"],
        ["C","[21, 25]","No"],
      ],
    },
  ],
  7: [
    {
      title: "Where a one-sided p-value comes from",
      caption: "The tail probability is calculated under the null model. It is not the probability that the null is true.",
      steps: ["Specify the null model","Calculate the observed statistic","Count outcomes at least as large under the null","Tail fraction gives the p-value"],
    },
    {
      title: "Decision versus the underlying situation",
      caption: "Power is the probability of rejecting when the alternative is true. It equals 1−β for a specified alternative.",
      headers: ["Decision","Null true","Alternative true"],
      rows: [
        ["Reject H₀","Type I error (α)","Power (1−β)"],
        ["Do not reject H₀","Correct non-rejection","Type II error (β)"],
      ],
    },
    {
      title: "Build the comparison distribution by swapping labels",
      caption: "Exchangeability must hold under the null. For four separate tests at family-wise α = 0.05, Bonferroni uses 0.0125 per test.",
      steps: ["Record observed group difference","Shuffle eligible labels","Recalculate the difference many times","Compare observed and shuffled differences"],
    },
  ],
  8: [
    {
      title: "More draws, slower improvement",
      caption: "If times per draw are similar, halving Monte Carlo standard error requires about four times as many draws.",
      headers: ["Draws","Relative standard error"],
      rows: [
        ["100","1"],
        ["400","1/2"],
        ["1,600","1/4"],
      ],
    },
    {
      title: "Use paired uniform draws",
      caption: "If the transformed draws are negatively correlated, averaging the pair can reduce variance.",
      steps: ["Draw u = 0.2","Pair it with 1−u = 0.8","Evaluate the integrand at both","Average the two evaluations"],
    },
    {
      title: "Sample more often where the event occurs",
      caption: "The proposal must cover relevant target outcomes. Weight each contribution by target density divided by proposal density.",
      steps: ["Choose a proposal rich in rare cases","Draw observations from the proposal","Apply weights p(x)/q(x)","Average the weighted event indicators"],
    },
  ],
  9: [
    {
      title: "Resample the same data with replacement",
      caption: "A value can appear more than once in a bootstrap sample. Repeat the process and examine the statistic’s spread.",
      headers: ["Sample","Values","Mean"],
      rows: [
        ["Original","2, 4, 6","4"],
        ["Bootstrap A","2, 2, 6","10/3"],
        ["Bootstrap B","4, 6, 6","16/3"],
      ],
    },
    {
      title: "Leave out one observation at a time",
      caption: "Compare the leave-one-out estimates with the original estimate to study sensitivity or estimate bias.",
      headers: ["Omit","Remaining values","Mean"],
      rows: [
        ["2","4, 6","5"],
        ["4","2, 6","4"],
        ["6","2, 4","3"],
      ],
    },
    {
      title: "Match resampling to the data structure",
      caption: "The resampling unit should reflect how observations were collected.",
      headers: ["Data pattern","Resampling approach to consider"],
      rows: [
        ["Independent rows","Draw rows with replacement"],
        ["Repeated rows per person","Resample people as clusters"],
        ["Related time points","Resample blocks of adjacent times"],
      ],
    },
  ],
  10: [
    {
      title: "Square each vertical residual",
      caption: "For a fixed fitted line, subtract predicted y from observed y. Ordinary least squares minimises the sum of squared residuals.",
      headers: ["Observation","Observed","Fitted","Squared residual"],
      rows: [
        ["A","5","4","1"],
        ["B","4","6","4"],
        ["C","8","7","1"],
      ],
    },
    {
      title: "Read the shape of a residual plot",
      caption: "Plot residuals against fitted values. A high R² alone cannot reveal these patterns.",
      headers: ["Pattern","What to investigate"],
      rows: [
        ["Curve","Missing nonlinear structure"],
        ["Widening spread","Changing residual variance"],
        ["Isolated far point","Unusual or influential observation"],
      ],
    },
    {
      title: "Convert a model score into a probability",
      caption: "The sigmoid maps any real logit into (0,1). A separate threshold converts the probability into a decision.",
      headers: ["Logit","Probability (approx.)","Decision at 0.5"],
      rows: [
        ["−2","0.12","Negative"],
        ["0","0.50","Positive if ≥0.5"],
        ["2","0.88","Positive"],
      ],
    },
  ],
  11: [
    {
      title: "Compare the shapes of objective functions",
      caption: "For a convex objective, any local minimum is a global minimum. A non-convex objective can have more than one basin.",
      headers: ["Example","Shape","What it means for the search"],
      rows: [
        ["x²","One bowl","The minimum is at x = 0"],
        ["(x²−1)²","Two wells","The start can affect which minimiser is reached"],
      ],
    },
    {
      title: "Follow three gradient steps",
      caption: "For f(x)=x² with learning rate 0.25, each step subtracts 0.25 × 2x from the current value.",
      headers: ["Step","Current x","Next x"],
      rows: [
        ["1","8","4"],
        ["2","4","2"],
        ["3","2","1"],
      ],
    },
    {
      title: "Use slope and curvature in a Newton step",
      caption: "For f(x)=x² the slope is 2x and the curvature is 2, so the quadratic example reaches the minimum in one update.",
      steps: ["Start at x = 4","Calculate slope 8 and curvature 2","Update x to 4 − 8/2 = 0"],
    },
  ],
  12: [
    {
      title: "Update a probability model after observing data",
      caption: "With a Beta(2, 2) prior and three successes out of four trials, the success and failure counts add to the prior parameters.",
      steps: ["Prior: Beta(2, 2)","Data: 3 successes and 1 failure","Posterior: Beta(5, 3)","Posterior mean: 5/8"],
    },
    {
      title: "Interpret the two types of interval",
      caption: "The percentage refers to a different quantity in each framework.",
      headers: ["Interval","How to read a 95% statement"],
      rows: [
        ["Bayesian credible","Given the model and data, posterior probability for the parameter in this interval is 95%."],
        ["Frequentist confidence","Across repeated samples, this interval procedure covers the fixed parameter 95% of the time under its assumptions."],
      ],
    },
    {
      title: "Keep or replace the current chain value",
      caption: "On rejection, write the current value again. Retaining repeats matters for the sampled distribution.",
      steps: ["Propose a new parameter value","Compare the acceptance probability with a uniform draw"],
      outcomes: [
        { condition: "Accept", result: "Record the proposal as the next state" },
        { condition: "Reject", result: "Record the current state again" },
      ],
    },
  ],
  13: [
    {
      title: "Fit preprocessing inside each training fold",
      caption: "Fitting a scaler on all rows would use information from the validation set. The held-out fold is only transformed with parameters learned on training rows.",
      steps: ["Split into training and validation folds","Fit preprocessing and model on training fold","Transform and predict validation fold","Aggregate validation scores"],
    },
    {
      title: "Calibration compares predicted and observed rates",
      caption: "The Brier score also measures individual squared probability errors. Lower is better.",
      headers: ["Prediction group","Observed event rate","Interpretation"],
      rows: [
        ["Around 0.20","About 20%","Close to calibrated"],
        ["Around 0.80","About 60%","Probabilities are too high"],
      ],
    },
    {
      title: "Make a result auditable",
      caption: "Record decisions at each step so another analyst can reproduce the calculation.",
      steps: ["Write the question and data criteria","Document cleaning and assumptions","Run analysis and checks","Save outputs, code and environment details"],
    },
  ],
  14: [
    {
      title: "Design the study before calculating",
      caption: "State the population, outcome and uncertainty method before inspecting the final results.",
      steps: ["Define the estimand","Plan the sample and exclusions","Choose the estimator and uncertainty method","Report the result with limitations"],
    },
    {
      title: "Vary one justified assumption at a time",
      caption: "A sensitivity check shows which choices materially affect the conclusion. Keep the raw inputs and analysis settings with the results.",
      headers: ["Run","Assumption","Estimated change"],
      rows: [
        ["Baseline","Keep all verified records","+4.0"],
        ["Alternative","Exclude pre-specified extreme values","+3.7"],
        ["Alternative 2","Restrict to complete records","+2.1"],
      ],
    },
    {
      title: "Link the question to a statistical tool",
      caption: "These questions use different tools. Explain the required assumptions alongside your choice.",
      headers: ["Question","Tool to consider"],
      rows: [
        ["How much uncertainty surrounds the mean?","Standard error or bootstrap interval"],
        ["Is a difference unusual under a null model?","Tail probability or permutation test"],
        ["Are probabilities systematically too high?","Calibration plot and Brier score"],
      ],
    },
  ],
};
