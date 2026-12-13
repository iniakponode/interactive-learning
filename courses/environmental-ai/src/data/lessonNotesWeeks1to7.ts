// Deep Spoken-Style Lecturer Lesson Notes for Environmental Artificial Intelligence (Weeks 1–7, 21 cards)
// 4 rich spoken paragraphs per card, zero salutations, zero institutional branding.

export const LESSON_NOTES_WEEKS_1_TO_7: Record<number, string[][]> = {
  1: [
    // 0: Environmental Systems, Human Impacts & Decision Support
    [
      'Environmental systems—rivers, coastal wetlands, atmosphere, soils, and forests—do not behave like isolated textbooks; they are coupled physical networks where upstream deforestation alters downstream flooding, and industrial runoff cascades through fisheries and drinking water.',
      'Environmental Artificial Intelligence treats data and algorithms as practical decision-support instruments for these exact challenges. Whether screening flood-prone communities, flagging suspicious water-turbidity spikes, tracking coastal mangrove loss from orbit, or guiding climate-smart agriculture, AI helps humans see patterns across thousands of observations.',
      'Keep one core principle front and center throughout all 14 weeks: AI in environmental science is a decision-support tool, NEVER an autonomous replacement for domain scientists, hydrologists, or public-safety agencies.',
      'A responsible environmental AI engineer pairs clean Python modelling with physical literacy—always asking what real decision the output informs, what happens when the model is wrong, and what human review must sit in the loop.',
    ],
    // 1: Rule-Based Systems vs Supervised, Unsupervised & Reinforcement Learning
    [
      'One of the first architectural choices you face on any environmental project is whether you even need machine learning at all. If a water-treatment plant has a clear legal safety limit—say, turbidity above 5 NTU triggers filtration review—a transparent rule-based threshold is simpler, faster, and easier to audit than a neural network.',
      'Machine learning earns its place when relationships are too nonlinear or multi-dimensional to write by hand. Supervised learning maps labeled inputs `X` to known targets `y`—predicting tomorrow\'s river stage from multi-station rainfall (regression) or classifying satellite pixels into mangrove, cropland, and water (classification).',
      'Unsupervised learning steps in when verified labels are scarce, clustering unlabeled sensor profiles into seasonal regimes or flagging statistical anomalies for field inspection. Reinforcement learning goes further, learning sequential control policies such as optimizing reservoir gates or renewable microgrid storage.',
      'Always start with the simplest paradigm that fits your data and domain constraints, and earn every layer of added complexity through honest held-out evaluation.',
    ],
    // 2: Prediction vs Explanation & Data Quality Foundations
    [
      'Scientists and engineers constantly need to distinguish two very different goals: prediction and explanation. Prediction asks "what will tomorrow\'s PM2.5 or river height be?", whereas explanation asks "which physical mechanism actually caused mangrove die-off in this estuary?" A black-box model can predict accurately while offering zero causal explanation.',
      'Before writing a single modeling line, formulate your environmental question with exact measurable inputs, physical units, and target outputs. Inspecting a humble rainfall CSV—checking whether measurements are in millimeters or inches, spotting `None` gaps, and catching sentinel codes like `-999`—is where real environmental data science begins.',
      'Look at a concrete example: in a 5-day coastal rain log `[14.5, None, 22.0, -999, 8.5]`, if you forget to filter out the `-999` missing-data sentinel, your script reports `-954.0 mm` of total rainfall instead of the true `45.0 mm`!',
      'Developing the habit of auditing units, missingness, and physical plausibility on Day 1 protects every model you will build for the rest of the semester.',
    ],
  ],
  2: [
    // 0: Ecosystems, Biodiversity & Water / Carbon Cycles
    [
      'You cannot build trustworthy environmental AI if you treat rainfall, turbidity, and satellite reflectance as anonymous columns of numbers. Every environmental dataset is a window into physical conservation laws and living ecosystems.',
      'In the hydrologic cycle, rain falls on a catchment and splits between soil infiltration, plant evapotranspiration, and surface runoff into rivers. When urban concrete or deforestation strips away vegetation, infiltration drops and runoff surges—turning the exact same rainstorm into a far more severe downstream flood.',
      'Similarly, the carbon cycle moves carbon continuously between the atmosphere, oceans, soils, and biomass. Coastal mangrove wetlands are extraordinary "blue carbon" sinks, locking away three to five times more carbon per hectare in waterlogged soils than upland forests while buffering shorelines against storm surges.',
      'Tracing pollution pathways—whether airborne particulate plumes, surface oil slicks, or dissolved agricultural nitrates—tells you WHICH upstream sensors and spatial variables actually matter as model features.',
    ],
    // 1: Weather vs Climate & Extensive vs Intensive Indicators
    [
      'Two foundational distinctions save environmental analysts from embarrassing mistakes. First, keep weather and climate strictly separate: weather describes short-term atmospheric conditions over hours or days ("it rained 45 mm today"), whereas climate describes statistical norms, seasonality, and extremes averaged over 30 or more years.',
      'Second, respect the physical difference between extensive (cumulative) fluxes and intensive state variables when aggregating daily data into monthly or annual summaries.',
      'Daily rainfall in `mm/day` is an extensive flux: to summarize August, you MUST `sum()` daily totals (e.g., `95 + 115 = 210.0 mm`). Daily temperature in `°C` or water `pH` is an intensive state variable: to summarize August, you MUST take the `mean()` (e.g., `(25 + 26) / 2 = 25.5°C`).',
      'Summing temperatures produces a nonsense `840°C`, while averaging daily rainfall hides whether 210 mm fell gently across 30 days or dumped in one catastrophic 48-hour flood storm!',
    ],
    // 2: SDG Baselines & Correlation vs Causation
    [
      'Global sustainability frameworks like the UN Sustainable Development Goals—SDG 6 for Clean Water, SDG 13 for Climate Action, SDG 14 for Life Below Water, and SDG 15 for Life on Land—rely on measurable environmental baselines so communities can track genuine improvement rather than noise.',
      'When exploring environmental indicators, always guard against the oldest statistical trap in science: mistaking correlation for causation.',
      'Suppose a dataset shows a 0.89 correlation between monthly river discharge and mosquito-borne illness across a year. Does faster river flow directly create mosquitoes? Not necessarily—a hidden third variable (the wet-season rainfall cycle) drives both standing-water breeding sites and high river flow simultaneously.',
      'Recognizing seasonal confounders keeps you from making unfounded policy claims and guides you toward physically grounded models and domain collaboration.',
    ],
  ],
  3: [
    // 0: Features, Targets, Training & Inference
    [
      'Every supervised machine learning workflow rests on two ingredients: features `X` (the measurable inputs available when making a decision, like upstream rainfall and humidity) and targets `y` (the outcome you want to estimate, like downstream water level or water-quality class).',
      'Keep the two lifecycle phases cleanly separated: during **training**, the algorithm adjusts internal parameters to minimize error on labeled historical pairs `(X_train, y_train)`. During **inference**, those parameters are frozen and applied to brand-new, unseen inputs.',
      'Choosing the right task framing matters immediately: predicting continuous turbidity in NTU is regression; flagging safe versus contaminated samples is binary classification; grouping unlabeled river stations into hydrological regimes is unsupervised clustering.',
      'A crisp task definition ensures your choice of algorithm, loss function, and evaluation metric all point in the exact same scientific direction.',
    ],
    // 1: Naive Baselines, Overfitting & Train/Test Separation
    [
      'How do you know if a machine learning model is actually useful? Never judge it in a vacuum—ALWAYS benchmark it against a dead-simple naive baseline, such as predicting the training average `mean(y_train)` for every held-out test point.',
      'Consider a concrete held-out test: our training target values `[2, 4, 6, 8]` have mean `5.0`, giving a baseline Mean Absolute Error (MAE) of `6.50` on held-out test targets `[10.5, 12.5]`. An Ordinary Least Squares line fitted strictly on training data predicts `[10.0, 12.0]`, slashing held-out MAE to `0.50`—a 92.3% skill gain over the baseline!',
      'Notice why that held-out test split is non-negotiable. A flexible model can easily memorize every training point down to 0.00 error while completely failing on new sites—the classic **overfitting** trap.',
      'Only error measured on independent, held-out observations tells you whether your model learned a genuine environmental pattern rather than memorizing sensor noise.',
    ],
    // 2: Interpretable Linear Models, Trees & Conceptual Neural Networks
    [
      'In modern AI hype, students sometimes assume deep neural networks are the answer to every problem. In environmental science, the opposite is often true on small and medium tabular datasets.',
      'Ordinary Least Squares linear regression (`y = m*x + b`) and shallow decision trees are transparent workhorses: a hydrologist can inspect slope `m = 0.04` directly ("+0.04 m predicted river rise per mm of rain") and verify whether it makes physical sense!',
      'Deep neural networks—especially Convolutional Neural Networks—shine when inputs are raw, unstructured high-dimensional grids like multi-band satellite imagery or acoustic biodiversity recordings, where hand-crafting features is difficult and thousands of labeled examples exist.',
      'Master interpretable baselines and trees first; use deep learning purposefully when the data modality and sample size genuinely warrant it.',
    ],
  ],
  4: [
    // 0: Multi-Modal Environmental Sensing
    [
      'Environmental data comes from four complementary observation layers, and understanding their trade-offs is essential for designing any real monitoring plan.',
      'Ground weather stations and automated Internet of Things (IoT) water probes deliver high temporal frequency—recording temperature, pH, dissolved oxygen, or turbidity every 5 minutes—yet each probe only sees a single point in space and faces harsh field hazards like power loss, lightning, and silt.',
      'Earth-observation satellites flip that trade-off: they observe entire watersheds and coastlines at once, yet revisit only every few days and optical bands are blocked by tropical cloud cover.',
      'Citizen science adds community scale—local volunteers logging rainfall gauges or flood-depth photos—provided clear protocols and quality checks are in place. Strong environmental AI often fuses multiple sources rather than relying on just one.',
    ],
    // 1: Calibration Drift, Timestamps, Uncertainty & Provenance
    [
      'Every physical instrument has finite measurement accuracy (such as ±0.2°C or ±5% NTU) and drifts gradually over weeks in the field. In warm, sediment-rich rivers, algae and silt coat optical turbidity lenses—causing **calibration drift** where readings creep steadily upward even though the water itself has not changed!',
      'Without documented calibration schedules and periodic re-zeroing against certified reference solutions, an ML model can easily mistake gradual sensor biofouling for an escalating industrial pollution crisis.',
      'Equally important are synchronized ISO-8601 UTC timestamps (`2026-07-04T14:00:00Z`), explicit SI units, and complete **data provenance**—documenting who collected the data, with what exact probe model, under what open license (such as CC-BY-4.0), and with what stated uncertainty bounds.',
      'Rigorous metadata is what transforms a raw CSV dump from a field logger into trustworthy, reproducible scientific evidence.',
    ],
    // 2: Automated Sensor QA Range Checks & Safety Ethics
    [
      'Before any IoT sensor stream feeds a dashboard or machine learning pipeline, it must pass through an automated Quality Assurance (QA) gate.',
      'That QA gate checks for missing telemetry dropouts (`None`), sentinel error codes (`-999`), and physically impossible values—such as ambient river water reading `88°C` (above the `[-10, 55]°C` environmental range) or negative turbidity (`-5 NTU`).',
      'Crucially, never silently overwrite or delete corrupted rows inside your original raw file: keep the raw log immutable, record flagged IDs in a QA audit list for field technicians, and pass only verified records to downstream analytics.',
      'Finally, prioritize physical safety in all educational work: never conduct hazardous field sampling in floodwaters or contaminated spill zones—rely on open verified archives or realistic simulated streams.',
    ],
  ],
  5: [
    // 0: Reproducible Cleaning: Missingness, Duplicates, Outliers & Units
    [
      'Real environmental datasets almost never arrive clean. Expect timestamp gaps when solar batteries drain, duplicate rows when IoT gateways retry packets, mixed units across agencies (`mm` versus `inches`), and occasional sensor spikes.',
      'Treat data cleaning as reproducible software engineering: lock an untouched original copy of the raw file, write a single deterministic Python cleaning script, and document every rule so another researcher can regenerate your exact cleaned table.',
      'Always ask WHY data is missing. Random telemetry loss (MCAR) behaves very differently from systematic missingness—such as a river gauge getting knocked offline during the worst flood of the decade!',
      'If you blindly drop missing rows during extreme floods, your dataset silently erases the exact high-impact events you most wanted to model.',
    ],
    // 1: Causal Lag Features for Environmental Time Series
    [
      'Unlike independent coin flips, environmental systems carry physical memory. Heavy rain falling upstream yesterday saturates soil and takes hours or days to reach a downstream town—making lagged features like `rain[t - 1]`, `rain[t - 2]`, and past 3-day cumulative rainfall extraordinarily informative.',
      'When engineering time-series features, enforce strict causality: EVERY feature used to predict day `t` must come strictly from timestamps `<= t - 1` (or concurrent exogenous variables legitimately known at forecast time).',
      'Watch out for a subtle leakage trap: computing a centered 3-day moving average `(rain[t-1] + rain[t] + rain[t+1]) / 3` peeks one day into the future (`t + 1`)—information that simply does not exist in real-time operation!',
      'Using clean causal slicing `X_lag = series[:-1], y_next = series[1:]` guarantees zero future peeking.',
    ],
    // 2: Preventing Preprocessing Leakage
    [
      'Data leakage during preprocessing is one of the most common—and most invisible—errors in applied machine learning. Suppose you have a 5-day rainfall sequence `[10, 20, 30, 25, 40]` where Days 1–3 are training and Days 4–5 are held-out test.',
      'If you compute min-max scaling across all 5 days first (`min = 10, max = 40`), information about the unseen `40 mm` test storm leaks backward into your training transformation!',
      'The disciplined pipeline ALWAYS splits FIRST, fits `lo = min(train)` and `hi = max(train)` (`10` and `30`) strictly on training data, and then transforms test values using those frozen training bounds—yielding `0.75` for `25 mm` and `1.50` for `40 mm`.',
      'Seeing a scaled test value above `1.0` is NOT a bug—it is the honest signature of a leakage-free pipeline encountering a larger storm than it saw during training.',
    ],
  ],
  6: [
    // 0: Train / Validation / Test Partitions & Model Comparison
    [
      'When building supervised environmental models, you will frequently compare multiple candidates—say, a linear regression baseline against a decision tree and a random forest—while tuning settings like tree depth.',
      'If you tune those choices repeatedly on your test set, you indirectly overfit to the test set and lose an honest estimate of real-world accuracy. That is why disciplined engineers use a three-way partition: **Train** fits model parameters, **Validation** compares candidates and tunes hyperparameters, and **Test** stays locked away until final evaluation.',
      'Match model family to data structure: linear and logistic regression provide smooth, easily audited global trends, while decision trees and random forests capture sharp nonlinear thresholds—such as water turbidity jumping abruptly once rainfall exceeds 30 mm.',
      'Always evaluate models on held-out sites or held-out future periods so your comparison reflects genuine deployment conditions.',
    ],
    // 1: MAE vs RMSE & Confusion Matrix Metrics
    [
      'Choosing an evaluation metric is choosing what kinds of mistakes hurt most. For continuous targets like river stage or turbidity, Mean Absolute Error (MAE) averages absolute misses linearly, whereas Root Mean Squared Error (RMSE) squares each residual first—penalizing one large 4-unit miss much more severely than four small 1-unit misses.',
      'On our worked residual vector `[0, -3, +4]`, MAE is `2.33` while RMSE rises to `2.89` specifically because the 4-unit miss gets squared to `16`.',
      'For binary hazard classification (such as safe vs. contaminated drinking water), always inspect all four cells of the confusion matrix: True Positives (real hazards caught), False Negatives (real hazards MISSED—the most dangerous error for public health), False Positives (false alarms wasting inspection resources), and True Negatives.',
      'Precision (`TP / (TP + FP)`) measures how trustworthy your alerts are; Recall (`TP / (TP + FN)`) measures what fraction of true hazards you actually caught; and F1 balances both cleanly.',
    ],
    // 2: The Accuracy Paradox Under Class Imbalance
    [
      'Environmental hazards—oil spills, flash floods, toxic algal blooms, sewage leaks—are thankfully rare relative to normal days. If contamination occurs on just 2% of days in a year, standard classification accuracy becomes actively deceptive.',
      'A completely useless dummy classifier that ignores every sensor and simply predicts "safe" 365 days a year achieves **98% accuracy**—yet its Recall on real contamination is **0.0%**!',
      'That is the Accuracy Paradox. Whenever classes are imbalanced, treat overall accuracy as a vanity number and evaluate precision, recall, F1, and the full confusion matrix instead.',
      'Pair those aggregate metrics with concrete inspection of every missed event (False Negative) and false alarm (False Positive) so you understand exactly where your model needs better features or threshold tuning.',
    ],
  ],
  7: [
    // 0: Similarity, Feature Scaling & k-Means Clustering
    [
      'In many environmental monitoring networks, you have thousands of unlabeled hourly sensor logs and very few verified incident reports. Unsupervised learning helps you uncover the natural operating regimes hidden inside that data.',
      'k-Means clustering partitions observations into `k` groups by assigning each point to its nearest centroid using Euclidean distance. Here lies a classic scaling pitfall: imagine clustering water samples described by `pH` (ranging `6.5` to `8.2`) and electrical conductivity (ranging `100` to `4000 µS/cm`).',
      'Without feature scaling, a 500-unit difference in conductivity contributes `250,000` to squared distance while a dramatic 1.5-unit pH shift contributes just `2.25`—completely blinding k-means to pH!',
      'Always standardize or min-max scale every feature before distance-based clustering, and choose `k` using both quantitative elbow/silhouette diagnostics and domain interpretability.',
    ],
    // 1: Statistical & Isolation-Based Anomaly Detection
    [
      'Once normal seasonal baselines are understood, anomaly detection flags sudden readings that break away from expected behavior. Three complementary techniques cover most practical environmental scenarios.',
      'First, statistical z-score detection flags any point where `|x - μ| / σ >= 2.5` (or `3.0`). On a stable 20 NTU stream with an injected 95 NTU spike, the spike scores `z = 3.00`, lighting up immediately while normal readings stay below `0.4`. Always guard `std == 0` so a flatlined sensor never crashes your script with division by zero!',
      'Second, Interquartile Range (IQR) thresholds use medians and quartiles, resisting distortion when multiple severe outliers appear in the same window.',
      'Third, Isolation Forests isolate rare multivariate anomalies in just a few random splits—catching suspicious combinations (like warm water suddenly paired with plunging dissolved oxygen) without assuming bell-curve normality.',
    ],
    // 2: False Alerts vs Confirmed Environmental Events
    [
      'Never blur the scientific boundary between a statistical anomaly flag and a confirmed environmental contamination event. An algorithm only observes numbers jumping abruptly across time; it cannot physically see what happened in the river.',
      'A sharp turbidity spike at 2:00 AM could reflect upstream industrial discharge, OR a passing barge stirring bottom silt, OR intense localized storm runoff, OR biofouling and debris brushing an optical probe lens.',
      'If a monitoring agency cries wolf with dozens of unverified false alarms every month, field teams suffer alert fatigue and begin ignoring dashboards right when a genuine ecological emergency strikes.',
      'Always benchmark anomaly detectors against known injected or historically verified events to quantify detection recall alongside false-alert rate, and frame every automated flag transparently as a priority cue for technician and field verification.',
    ],
  ],
};
