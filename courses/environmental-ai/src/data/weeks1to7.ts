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
      'Analyze how environmental systems interact with human activity, distinguish rule-based monitoring from supervised/unsupervised/reinforcement learning, separate prediction from causal explanation, and frame measurable coastal, water, and agricultural AI problems.',
    concepts: [
      {
        heading: 'Environmental Systems, Human Impacts & Decision Support',
        body: 'Earth\'s atmosphere, hydrosphere, biosphere, and lithosphere form coupled feedback systems. Environmental AI acts as a practical decision-support instrument—helping scientists and communities screen flood risks, detect coastal oil spills, track mangrove loss, monitor drinking-water turbidity, and optimize crop irrigation.',
        bullets: [
          'Monitoring: continuous tracking of rainfall, river stage, PM2.5, turbidity, and satellite vegetation cover.',
          'Decision support vs. automation: models rank priorities and quantify risk; domain experts and agencies make final safety decisions.',
        ],
      },
      {
        heading: 'Rule-Based Systems vs. Supervised, Unsupervised & Reinforcement Learning',
        body: 'Not every environmental problem requires machine learning. Choose the simplest paradigm that fits the evidence and data availability:',
        bullets: [
          'Rule-based systems: encode explicit physical or regulatory thresholds (e.g., WHO turbidity > 5 NTU -> water-treatment alert).',
          'Supervised learning: learns mappings `X -> y` from labeled examples (predicting river level from rainfall or classifying land cover).',
          'Unsupervised learning: discovers hidden clusters or sensor anomalies when verified labels are scarce.',
          'Reinforcement learning: optimizes sequential control policies (e.g., smart reservoir release or microgrid dispatch).',
        ],
      },
      {
        heading: 'Prediction vs. Explanation & Data Quality Foundations',
        body: 'Predictive accuracy answers "what will tomorrow\'s runoff be?", while causal explanation answers "why did mangrove canopy decline in this creek?" Before fitting any model, inspect variable units, sampling intervals, and missing-data sentinels (`None`, `NaN`, `-999`).',
        callout: 'Worked check: in a 5-day rainfall log `[14.5, None, 22.0, -999, 8.5]`, failing to filter `-999` turns a true 45.0 mm total into a nonsense `-954.0 mm`!',
      },
    ],
    animationTitle: 'Environmental Question to Decision-Support Pipeline',
    animationSubtitle: 'Transforming raw rainfall station logs into a measurable, audited AI task.',
    animationSteps: [
      { label: '1. Raw Ingestion', nodes: ['Rain CSV', 'Units: mm/day', 'Sentinels (-999/None)', 'Audit First'], active: 2, detail: 'Inspect columns, verify SI units, and separate valid readings from missing sentinels.', formula: 'valid = r >= 0 and r is not None' },
      { label: '2. Task Framing', nodes: ['Inputs X (Rain, Temp)', 'Target y (Stage m)', 'Supervised Reg.'], active: 1, detail: 'Specify exact measurable features X, target y, and learning paradigm.', formula: 'y_hat = f(X)' },
      { label: '3. Baseline & Eval', nodes: ['Mean / Rule Baseline', 'Held-Out Metric', 'Error Analysis'], active: 1, detail: 'Benchmark every ML model against a transparent domain rule or naive baseline.', formula: 'MAE(ML) < MAE(Baseline)' },
      { label: '4. Decision Support', nodes: ['Risk Estimate', 'Uncertainty Band', 'Human Review ✓'], active: 2, detail: 'Communicate predictions with explicit uncertainty and operational limits.', formula: 'AI Assists Humans ✓' },
    ],
    labPrompt:
      'Inspect a multi-day coastal rainfall & temperature log, filter missing `None` and `-999` sentinels, compute valid totals and means, and verify zero corruption.',
    starterCode: `records = [
    {"date": "2026-07-01", "rain_mm": 14.5, "temp_c": 27.2},
    {"date": "2026-07-02", "rain_mm": None, "temp_c": 28.0},
    {"date": "2026-07-03", "rain_mm": 22.0, "temp_c": 26.4},
    {"date": "2026-07-04", "rain_mm": -999, "temp_c": 27.0},
    {"date": "2026-07-05", "rain_mm": 8.5,  "temp_c": 27.4},
]
valid_rain = [r["rain_mm"] for r in records if r["rain_mm"] is not None and r["rain_mm"] >= 0]
avg_temp = sum(r["temp_c"] for r in records) / len(records)
print("Valid:", len(valid_rain), "Missing:", len(records) - len(valid_rain))
print("Total rainfall (mm):", round(sum(valid_rain), 2), "| Mean temp (C):", round(avg_temp, 2))
`,
    labChecks: [
      { id: 'e1-c1', label: 'Counts Valid: 3 and Missing: 2', hint: 'Filter both None and negative sentinel -999.', verify: (_c, out) => out.includes('Valid: 3') && out.includes('Missing: 2') },
      { id: 'e1-c2', label: 'Computes Total rainfall (mm): 45.0', hint: '14.5 + 22.0 + 8.5 = 45.0.', verify: (_c, out) => out.includes('Total rainfall (mm): 45.0') },
      { id: 'e1-c3', label: 'Computes Mean temp (C): 27.2', hint: '(27.2+28.0+26.4+27.0+27.4)/5 = 27.2.', verify: (_c, out) => out.includes('Mean temp (C): 27.2') },
    ],
    quizzes: [
      {
        id: 'e1-q1',
        question: 'How does supervised machine learning differ from a rule-based environmental alert system?',
        options: ['Supervised ML learns patterns from labeled historical data rather than relying solely on hand-coded expert thresholds', 'ML requires zero historical data', 'Rule-based systems cannot monitor water quality', 'ML eliminates the need for human oversight'],
        correctIndex: 0,
        explanation: 'Rule-based systems apply fixed expert rules; supervised ML infers relationships from labeled input-output pairs.',
      },
      {
        id: 'e1-q2',
        question: 'Why must sentinel codes like `-999` be filtered out before calculating total or mean rainfall?',
        options: ['Python cannot sum negative numbers', 'Leaving `-999` in treats missing-data codes as physical negative rainfall, severely corrupting statistics', 'Negative rainfall represents evaporation', 'It compresses the CSV'],
        correctIndex: 1,
        explanation: 'Sentinel values encode missingness, not physical measurements, and must be separated before aggregation.',
      },
      {
        id: 'e1-q3',
        question: 'Which distinction correctly separates prediction from explanation in Environmental AI?',
        options: ['Prediction estimates unseen/future values accurately; explanation identifies underlying physical causes and mechanisms', 'They are identical terms', 'Explanation requires no domain knowledge', 'Prediction only works on satellite imagery'],
        correctIndex: 0,
        explanation: 'High predictive accuracy does not automatically reveal causal physical mechanisms.',
      },
      {
        id: 'e1-q4',
        question: 'Which learning paradigm is best suited for grouping unlabeled water-sensor profiles into distinct seasonal regimes?',
        options: ['Unsupervised learning (clustering)', 'Rule-based hard-coding only', 'Supervised regression', 'Compiler optimization'],
        correctIndex: 0,
        explanation: 'Unsupervised clustering discovers natural groupings when ground-truth labels are unavailable.',
      },
    ],
    proofNote: 'Physical literacy comes first: inspect units, missing sentinels, and decision boundaries before training any model.',
  },
  2: {
    week: 2,
    summary:
      'Connect ecosystems, biodiversity, water and carbon cycles, weather vs. climate, pollution pathways, and SDG sustainability indicators; aggregate extensive vs. intensive environmental metrics accurately without confusing correlation for causation.',
    concepts: [
      {
        heading: 'Ecosystems, Biodiversity & Water / Carbon Cycles',
        body: 'Environmental datasets are snapshots of physical conservation laws. In the hydrologic cycle, precipitation splits into infiltration, evapotranspiration, and surface runoff—driving river levels and coastal flooding. In the carbon cycle, coastal mangroves store up to 3–5× more carbon per hectare than upland terrestrial forests ("blue carbon").',
        bullets: [
          'Land-use change (deforestation, impervious pavement) reduces infiltration and accelerates flash flooding.',
          'Pollution pathways transport contaminants through atmospheric plumes, surface runoff, sediment deposition, and groundwater seepage.',
        ],
      },
      {
        heading: 'Weather vs. Climate & Extensive vs. Intensive Indicators',
        body: 'Weather describes short-term atmospheric state (hours to days); climate describes statistical norms and extremes over 30+ years. Equally critical is dimensional aggregation:',
        bullets: [
          'Extensive (cumulative) fluxes like daily rainfall (`mm/day`) or CO₂ emissions (`kg/day`) MUST be aggregated with `sum()`.',
          'Intensive state variables like temperature (`°C`), pH, or dissolved oxygen (`mg/L`) MUST be aggregated with `mean()` or percentiles.',
        ],
        callout: 'Summing daily temperatures over 30 days produces a meaningless 840°C; averaging daily rainfall hides whether 200 mm fell in one flood storm or gently over 30 days!',
      },
      {
        heading: 'SDG Baselines & Correlation vs. Causation',
        body: 'The UN Sustainable Development Goals—SDG 6 (Clean Water), SDG 13 (Climate Action), SDG 14 (Life Below Water), and SDG 15 (Life on Land)—rely on verifiable baselines to track progress. Never treat a high correlation coefficient `r` as proof of causation: shared seasonal cycles frequently drive spurious correlations between unrelated variables.',
        bullets: [
          'Confounding variable: a hidden third factor (like monsoon season) driving both X and Y simultaneously.',
        ],
      },
    ],
    animationTitle: 'Seasonal Baseline & Extensive vs. Intensive Aggregation',
    animationSubtitle: 'Aggregating daily logs into monthly climate baselines cleanly.',
    animationSteps: [
      { label: '1. Partition Months', nodes: ['Daily Logs', 'Group by Month', 'Dry (Jan) vs Wet (Aug)'], active: 1, detail: 'Group daily station observations into calendar-month buckets.', formula: 'by_month[m].append(row)' },
      { label: '2. Extensive Flux', nodes: ['rain_mm (mm/day)', 'Use sum()', 'Aug = 210.0 mm ✓'], active: 1, detail: 'Cumulative precipitation sums across all days in the month.', formula: 'rain_total = sum(r)' },
      { label: '3. Intensive State', nodes: ['temp_c (°C)', 'Use mean()', 'Aug = 25.5 °C ✓'], active: 1, detail: 'Intensive temperature averages cleanly across valid days.', formula: 'temp_mean = sum(t) / n' },
      { label: '4. Anomaly Check', nodes: ['Compare to 30-yr Norm', 'Flag Seasonal Departure', 'Check Confounders ✓'], active: 2, detail: 'Interpret departures against long-term climate baselines without assuming causation.', formula: 'Anomaly = Obs - Norm' },
    ],
    labPrompt:
      'Aggregate dry-season (Jan) and wet-season (Aug) daily records into monthly rainfall totals (sum) and mean temperatures (mean), and compute seasonal rainfall contrast.',
    starterCode: `rows = [
    {"month": "Jan", "rain_mm": 6.0, "temp_c": 31.0},
    {"month": "Jan", "rain_mm": 4.0, "temp_c": 32.0},
    {"month": "Aug", "rain_mm": 95.0, "temp_c": 25.0},
    {"month": "Aug", "rain_mm": 115.0, "temp_c": 26.0},
]
by_m = {}
for r in rows:
    by_m.setdefault(r["month"], []).append(r)
summary = {}
for m, grp in by_m.items():
    summary[m] = (round(sum(x["rain_mm"] for x in grp), 1), round(sum(x["temp_c"] for x in grp) / len(grp), 1))
    print(f"{m}: rain={summary[m][0]:.1f}mm, temp={summary[m][1]:.1f}C")
print("Wet/Dry rain ratio:", round(summary["Aug"][0] / summary["Jan"][0], 1))
`,
    labChecks: [
      { id: 'e2-c1', label: 'Computes Jan: rain=10.0mm, temp=31.5C', hint: 'Sum rain (6+4=10.0), average temp (31.5).', verify: (_c, out) => out.includes('Jan: rain=10.0mm, temp=31.5C') },
      { id: 'e2-c2', label: 'Computes Aug: rain=210.0mm, temp=25.5C', hint: 'Sum rain (210.0), average temp (25.5).', verify: (_c, out) => out.includes('Aug: rain=210.0mm, temp=25.5C') },
      { id: 'e2-c3', label: 'Reports Wet/Dry rain ratio: 21.0', hint: '210.0 / 10.0 = 21.0.', verify: (_c, out) => out.includes('Wet/Dry rain ratio: 21.0') },
    ],
    quizzes: [
      {
        id: 'e2-q1',
        question: 'Which statement accurately distinguishes weather from climate?',
        options: ['Weather is global; climate is local', 'Weather is short-term atmospheric state (hours/days); climate is multi-decade statistical patterns', 'Climate changes daily', 'They are interchangeable'],
        correctIndex: 1,
        explanation: 'Weather captures short-term fluctuations; climate captures 30+ year distributions and trends.',
      },
      {
        id: 'e2-q2',
        question: 'Why must monthly rainfall use `sum()` while monthly temperature uses `mean()`?',
        options: ['Rainfall is a cumulative flux (extensive); temperature is an intensive physical state', 'Python forbids summing temperatures', 'Rainfall cannot be averaged', 'Temperature has no units'],
        correctIndex: 0,
        explanation: 'Summing extensive fluxes gives total accumulation; averaging intensive states gives typical condition.',
      },
      {
        id: 'e2-q3',
        question: 'Two variables—mosquito counts and river discharge—show correlation `r = 0.89` across 12 months. What can you conclude?',
        options: ['River water creates mosquitoes directly', 'They co-vary strongly, likely driven by a shared seasonal confounder (rainfall), so causation is NOT proven', 'There is zero relationship', 'One variable must be deleted'],
        correctIndex: 1,
        explanation: 'Seasonal confounding creates high correlations without direct causation.',
      },
      {
        id: 'e2-q4',
        question: 'Why are coastal mangrove forests highlighted as "blue carbon" ecosystems under SDG 13 and SDG 15?',
        options: ['They sequester 3–5× more carbon per hectare than upland forests while buffering coastal storm surges', 'They grow only in deserts', 'They emit zero oxygen', 'They have negative NDVI'],
        correctIndex: 0,
        explanation: 'Mangroves trap organic carbon deeply in waterlogged soils and protect shorelines from erosion and flooding.',
      },
    ],
    proofNote: 'Respect physical dimensions and confounding cycles: correlation in seasonal environmental series never proves causation.',
  },
  3: {
    week: 3,
    summary:
      'Formulate features and targets, compare regression, classification, and clustering, fit ordinary least squares (OLS) and simple decision rules, benchmark against naive baselines, and diagnose overfitting via independent train/test separation.',
    concepts: [
      {
        heading: 'Features, Targets, Training & Inference',
        body: 'In supervised ML, each observation consists of measurable input features `X` (e.g., upstream rainfall, soil moisture) paired with a ground-truth target `y` (e.g., downstream river stage). During **training**, the algorithm fits internal parameters to minimize error on training pairs; during **inference**, those frozen parameters predict on unseen inputs.',
        bullets: [
          'Regression: continuous numeric target (`turbidity_ntu`, `river_stage_m`).',
          'Classification: discrete category (`safe` vs `polluted`, `mangrove` vs `water`).',
          'Clustering: grouping unlabeled sites by similarity.',
        ],
      },
      {
        heading: 'Naive Baselines, Overfitting & Train/Test Separation',
        body: 'A model that memorizes training noise achieves tiny training error yet collapses on unseen data (**overfitting**). Always separate an independent held-out test split BEFORE fitting, and verify your model genuinely beats a simple naive baseline (such as always predicting `mean(y_train)`).',
        bullets: [
          'Mean Absolute Error (MAE) = `mean(|y_true - y_pred|)` — directly interpretable in original physical units (e.g., mm or °C).',
          'Underfitting: high error on BOTH training and test sets (model too simple to capture the trend).',
        ],
        callout: 'If a complex model achieves MAE = 5.2 mm while the training-mean baseline achieves MAE = 5.0 mm, the complex model is adding zero real skill!',
      },
      {
        heading: 'Interpretable Linear Models, Trees & Conceptual Neural Networks',
        body: 'Ordinary Least Squares (`y = m*x + b`) and shallow decision trees are transparent workhorses in environmental science because scientists can inspect slope `m` (e.g., "+0.04 m river rise per mm rain") directly. Neural networks stack nonlinear layers to learn spatial/visual features from raw satellite imagery, yet require much larger labeled datasets and careful regularization.',
      },
    ],
    animationTitle: 'Held-Out Evaluation: Linear Regression vs. Mean Baseline',
    animationSubtitle: 'Proving OLS beats the training-mean MAE baseline on unseen held-out observations.',
    animationSteps: [
      { label: '1. Hold Out Test', nodes: ['Train (4 pts)', 'Test (2 unseen pts)', 'Strict Isolation ✓'], active: 0, detail: 'Lock away held-out observations before computing any parameter.', formula: 'Train ∩ Test = ∅' },
      { label: '2. Mean Baseline', nodes: ['mean(y_tr) = 5.0', 'Test y = [10.5, 12.5]', 'Baseline MAE = 6.50'], active: 1, detail: 'Constant mean prediction misses upward trend by 6.50 units on average.', formula: '(|10.5-5|+|12.5-5|)/2 = 6.5' },
      { label: '3. Fit OLS on Train', nodes: ['m = 2.0, b = 0.0', 'Preds: [10.0, 12.0]', 'OLS MAE = 0.50 ✓'], active: 2, detail: 'OLS trained strictly on train captures the physical slope and cuts error 13x.', formula: '(|10.5-10|+|12.5-12|)/2 = 0.5' },
      { label: '4. Audit Generalization', nodes: ['Train MAE = 0.00', 'Test MAE = 0.50', 'Low Gap -> No Overfit ✓'], active: 2, detail: 'Small train-to-test gap confirms genuine generalization rather than memorization.', formula: '0.50 << 6.50 ✓' },
    ],
    labPrompt:
      'Fit OLS (`y = m*x + b`) strictly on training observations and compare held-out test MAE and skill improvement (%) against the training-mean baseline.',
    starterCode: `x_tr, y_tr = [1, 2, 3, 4], [2.0, 4.0, 6.0, 8.0]
x_te, y_te = [5, 6], [10.5, 12.5]

mean_pred = sum(y_tr) / len(y_tr)
base_mae = sum(abs(y - mean_pred) for y in y_te) / len(y_te)

mx, my = sum(x_tr) / len(x_tr), sum(y_tr) / len(y_tr)
m = sum((x - mx) * (y - my) for x, y in zip(x_tr, y_tr)) / sum((x - mx) ** 2 for x in x_tr)
b = my - m * mx
ols_mae = sum(abs(y - (m * x + b)) for x, y in zip(x_te, y_te)) / len(y_te)
skill_pct = round((1.0 - ols_mae / base_mae) * 100, 1)

print(f"Slope m={m:.2f}, Intercept b={b:.2f}")
print(f"Baseline MAE={base_mae:.2f} | OLS MAE={ols_mae:.2f} | Skill={skill_pct}%")
`,
    labChecks: [
      { id: 'e3-c1', label: 'Fits Slope m=2.00, Intercept b=0.00 strictly on train', hint: 'Use x_tr and y_tr only.', verify: (c, out) => c.includes('zip(x_tr, y_tr)') && out.includes('Slope m=2.00, Intercept b=0.00') },
      { id: 'e3-c2', label: 'Computes Baseline MAE=6.50 and OLS MAE=0.50', hint: 'Compare on held-out x_te, y_te.', verify: (_c, out) => out.includes('Baseline MAE=6.50 | OLS MAE=0.50') },
      { id: 'e3-c3', label: 'Reports Skill=92.3% error reduction over baseline', hint: '(1 - 0.5/6.5)*100 = 92.3%.', verify: (_c, out) => out.includes('Skill=92.3%') },
    ],
    quizzes: [
      {
        id: 'e3-q1',
        question: 'A river-stage model achieves 0.05 m MAE on training data but 1.40 m MAE on held-out test data. What is occurring?',
        options: ['Underfitting', 'Overfitting', 'Feature scaling', 'Cloud masking'],
        correctIndex: 1,
        explanation: 'Near-zero training error paired with large held-out error is the signature of overfitting.',
      },
      {
        id: 'e3-q2',
        question: 'Why must every environmental regression model be benchmarked against a naive baseline (such as training mean)?',
        options: ['To prove the learned model delivers real predictive skill beyond trivial constant guessing', 'Because Python requires two models', 'To eliminate held-out testing', 'To guarantee 0% error'],
        correctIndex: 0,
        explanation: 'A baseline establishes the minimum performance bar any ML model must beat.',
      },
      {
        id: 'e3-q3',
        question: 'Why are linear regression and shallow decision trees often preferred over deep neural networks on small tabular environmental datasets?',
        options: ['They are interpretable, require less labeled data, and resist overfitting better on small tables', 'Neural networks cannot read numbers', 'Linear models always get 100% accuracy', 'Decision trees need no training data'],
        correctIndex: 0,
        explanation: 'Interpretable models expose physical slopes/thresholds cleanly and generalize reliably on small tabular datasets.',
      },
      {
        id: 'e3-q4',
        question: 'In `y_hat = 0.04 * rain_mm + 1.2`, what physical interpretation does the slope `0.04` carry?',
        options: ['Each additional 1 mm of rainfall is associated with a 0.04 m predicted increase in river stage', 'River stage is always 0.04 m', 'Rainfall drops by 4%', 'The model has 4% error'],
        correctIndex: 0,
        explanation: 'Linear regression coefficients express the predicted change in target per unit change in the feature.',
      },
    ],
    proofNote: 'Training error measures memorization; held-out test error against a naive baseline measures real scientific skill.',
  },
  4: {
    week: 4,
    summary:
      'Compare weather stations, IoT water sensors, satellites, and citizen science; design monitoring plans accounting for sampling frequency, calibration drift, UTC timestamps, uncertainty, and data provenance; and automate sensor QA range flagging.',
    concepts: [
      {
        heading: 'Multi-Modal Environmental Sensing: In-Situ, IoT, Satellite & Citizen Science',
        body: 'Environmental AI integrates four complementary observation streams, each with a sharp trade-off between spatial coverage and temporal resolution:',
        bullets: [
          'Weather stations & IoT water probes: high temporal frequency (1–15 min) at a single point; vulnerable to power loss and biofouling.',
          'Earth-observation satellites: continental spatial coverage; limited revisit interval (1–16 days) and optical cloud blockage.',
          'Citizen science: low-cost community monitoring (flood depth photos, rainfall gauges); requires protocol training and quality checks.',
        ],
      },
      {
        heading: 'Calibration Drift, Timestamps, Uncertainty & Provenance',
        body: 'Every physical measurement carries uncertainty (`±0.2°C`, `±5% NTU`). In warm, muddy coastal rivers, algae coating a turbidity lens causes gradual **calibration drift**—biasing readings upward until technicians clean and recalibrate the probe against standard solutions.',
        bullets: [
          'Always store timestamps in ISO-8601 UTC (`2026-07-04T14:00:00Z`) to prevent timezone and daylight-saving mismatches.',
          'Document data provenance: sensor ID, calibration date, units, and open-data license (e.g., CC-BY-4.0).',
        ],
      },
      {
        heading: 'Automated Sensor QA Range Checks & Safety Ethics',
        body: 'Automated QA gates catch hardware dropouts (`None`), sentinel codes (`-999`), and physically impossible spikes (ambient water > `55°C` or turbidity `< 0` / `> 1000 NTU`) BEFORE data enters downstream models.',
        callout: 'Classroom safety rule: never perform hazardous field sampling (floodwaters, contaminated oil sites)—use verified open archives or realistic simulated streams.',
      },
    ],
    animationTitle: 'IoT Sensor Stream Quality Assurance Gate',
    animationSubtitle: 'Separating valid calibrated readings from dropouts and impossible physical spikes.',
    animationSteps: [
      { label: '1. Ingest Packet', nodes: ['Sensor ID + UTC', 'Temp=88°C', 'Turb=12 NTU'], active: 1, detail: 'Sensor packet arrives with UTC timestamp and physical readings.', formula: 't4: temp=88.0, turb=12.0' },
      { label: '2. Missing Check', nodes: ['temp is None?', 'turb is None?', 'Flag t2 Dropout'], active: 2, detail: 'Null-check catches power/telemetry dropouts before numeric tests.', formula: 't2 -> Missing QA Flag' },
      { label: '3. Physical Bounds', nodes: ['-10 <= T <= 55', '0 <= NTU <= 1000', 'Flag t3 (-5), t4 (88)'], active: 2, detail: 'Domain plausibility bounds catch negative turbidity and impossible 88°C spike.', formula: 'Flagged: [t2, t3, t4]' },
      { label: '4. Provenance Log', nodes: ['Immutable Raw CSV', 'QA Flag Table', 'Clean Stream (t1) ✓'], active: 2, detail: 'Raw data remains untouched while flagged IDs are logged for technician review.', formula: 'Full Audit Trail ✓' },
    ],
    labPrompt:
      'Audit a timestamped IoT temperature and turbidity stream, flag missing or out-of-range records, and compute clean summary averages.',
    starterCode: `readings = [
    {"id": "t1", "temp_c": 27.4, "turbidity_ntu": 14.0},
    {"id": "t2", "temp_c": None, "turbidity_ntu": 18.0},
    {"id": "t3", "temp_c": 28.1, "turbidity_ntu": -5.0},
    {"id": "t4", "temp_c": 88.0, "turbidity_ntu": 12.0},
    {"id": "t5", "temp_c": 26.6, "turbidity_ntu": 16.0},
]
flagged = [
    r["id"] for r in readings
    if r["temp_c"] is None or r["turbidity_ntu"] is None
    or not (-10 <= r["temp_c"] <= 55) or not (0 <= r["turbidity_ntu"] <= 1000)
]
clean = [r for r in readings if r["id"] not in flagged]
print("Flagged IDs:", flagged)
print("Clean count:", len(clean), "| Mean temp:", round(sum(r["temp_c"] for r in clean) / len(clean), 2))
`,
    labChecks: [
      { id: 'e4-c1', label: 'Flags missing t2, negative t3, and 88C spike t4', hint: 't2, t3, t4 violate QA bounds.', verify: (_c, out) => out.includes("['t2', 't3', 't4']") },
      { id: 'e4-c2', label: 'Retains 2 clean readings (t1, t5) with Mean temp: 27.0', hint: '(27.4 + 26.6) / 2 = 27.0.', verify: (_c, out) => out.includes('Clean count: 2 | Mean temp: 27.0') },
      { id: 'e4-c3', label: 'Checks None before numeric range bounds', hint: 'Keep is None guards.', verify: (c) => c.includes('is None') },
    ],
    quizzes: [
      {
        id: 'e4-q1',
        question: 'What is calibration drift in an in-situ water-quality probe?',
        options: ['Gradual systematic measurement bias over time due to biofouling or electronics aging', 'Faster satellite orbit', 'Unit conversion from mm to cm', 'Data compression'],
        correctIndex: 0,
        explanation: 'Algae growth and sensor aging slowly shift readings until the probe is cleaned and recalibrated.',
      },
      {
        id: 'e4-q2',
        question: 'Why should environmental sensor logs store timestamps in ISO-8601 UTC format?',
        options: ['It eliminates timezone ambiguity and daylight-saving gaps when merging multi-station or satellite data', 'Python only reads UTC', 'It reduces sensor battery drain', 'It increases turbidity accuracy'],
        correctIndex: 0,
        explanation: 'Consistent UTC timestamps align ground stations, IoT probes, and satellite overpass times cleanly.',
      },
      {
        id: 'e4-q3',
        question: 'What is the primary trade-off between IoT water probes and Earth-observation satellites?',
        options: ['IoT probes give high temporal frequency at single points; satellites give wide spatial coverage at lower revisit frequency', 'Satellites measure underground pipes directly', 'IoT probes cover entire continents alone', 'There is no trade-off'],
        correctIndex: 0,
        explanation: 'Combining point IoT streams with wide-area satellite imagery balances temporal and spatial resolution.',
      },
      {
        id: 'e4-q4',
        question: 'Why must flagged sensor anomalies be logged rather than silently deleted from the raw file?',
        options: ['Preserving immutable raw data guarantees auditability, reproducibility, and maintenance tracking', 'Deleted rows crash Python', 'It boosts model accuracy automatically', 'Licenses forbid deleting text'],
        correctIndex: 0,
        explanation: 'Immutable raw archives preserve full data provenance and help technicians spot failing hardware.',
      },
    ],
    proofNote: 'Sensor QA and calibration hygiene routinely improve environmental predictions more than swapping ML algorithms.',
  },
  5: {
    week: 5,
    summary:
      'Clean tabular and time-series environmental datasets reproducibly, construct causal lag features without peeking into future timestamps, prevent preprocessing data leakage by fitting scalers strictly on training data, and produce clear, unit-labeled visualisations.',
    concepts: [
      {
        heading: 'Reproducible Cleaning: Missingness, Duplicates, Outliers & Units',
        body: 'Environmental records arrive with sensor gaps, duplicate transmissions, mixed units (`mm` vs `inches`, `°C` vs `°F`), and physical outliers. Always keep the raw CSV immutable and run a single deterministic cleaning script so anyone can reproduce your cleaned table from scratch.',
        bullets: [
          'Distinguish MCAR (random battery dropout) from systematic missingness (e.g., gauge washed away during the biggest flood!).',
          'Standardize all columns to SI units before merging tables.',
        ],
      },
      {
        heading: 'Causal Lag Features for Environmental Time Series',
        body: 'Physical systems have memory: yesterday\'s heavy rain (`rain[t-1]`) saturates soil and raises today\'s river level (`stage[t]`). When engineering lag features (`lag-1`, `lag-2`, 3-day rolling sum), EVERY feature predicting time `t` must use ONLY observations from `<= t-1`.',
        bullets: [
          'Using centered rolling averages (`[t-1, t, t+1]`) leaks future `t+1` information that does not exist during real-time forecasting!',
        ],
      },
      {
        heading: 'Preventing Preprocessing Leakage (Split First, Fit on Train Only)',
        body: 'If you compute `min`, `max`, `mean`, or `std` across the ENTIRE dataset before splitting into train and test, extreme values from the test period leak into training—artificially inflating evaluation scores.',
        callout: 'Golden Rule: Split FIRST -> Fit imputer & scaler on TRAIN ONLY -> Apply `.transform()` to validation and test!',
      },
    ],
    animationTitle: 'Train-Only Min-Max Scaling & Causal Lag-1 Construction',
    animationSubtitle: 'Demonstrating why test extremes can legitimately exceed 1.0 under leakage-free scaling.',
    animationSteps: [
      { label: '1. Causal Lags', nodes: ['[10, 20, 30, 25, 40]', 'X = [10,20,30,25]', 'y = [20,30,25,40]', 'No Future Peek ✓'], active: 1, detail: 'Each feature rain[t-1] predicts strictly future rain[t].', formula: 'X = s[:-1], y = s[1:]' },
      { label: '2. Split First', nodes: ['Train: [10, 20, 30]', 'Test: [25, 40]', 'Isolated Before Fit ✓'], active: 0, detail: 'Lock test split away before fitting any preprocessing statistics.', formula: 'lo=10, hi=30 (train only)' },
      { label: '3. Scale Train', nodes: ['10 -> 0.00', '20 -> 0.50', '30 -> 1.00'], active: 1, detail: 'Training observations map cleanly into [0, 1].', formula: '(v - 10) / 20' },
      { label: '4. Scale Test', nodes: ['25 -> 0.75', '40 -> 1.50 (>1 OK!)', 'Zero Leakage ✓'], active: 2, detail: 'Test storm 40 mm scales to 1.50 using training bounds—honest unseen-extreme test.', formula: '(40 - 10) / 20 = 1.50' },
    ],
    labPrompt:
      'Build causal lag-1 rainfall pairs, split train/test first, and apply train-only min-max scaling without leaking test extremes.',
    starterCode: `rain = [10.0, 20.0, 30.0, 25.0, 40.0]
X_lag, y_next = rain[:-1], rain[1:]
tr, te = rain[:3], rain[3:]
lo, hi = min(tr), max(tr)
tr_scaled = [round((v - lo) / (hi - lo), 2) for v in tr]
te_scaled = [round((v - lo) / (hi - lo), 2) for v in te]
print("Lag-1 X:", X_lag, "-> y:", y_next)
print("Train scaled:", tr_scaled, "| Test scaled:", te_scaled)
`,
    labChecks: [
      { id: 'e5-c1', label: 'Constructs causal lag-1 X and y pairs', hint: 'rain[:-1] predicts rain[1:].', verify: (_c, out) => out.includes('[10.0, 20.0, 30.0, 25.0]') },
      { id: 'e5-c2', label: 'Scales train to [0.0, 0.5, 1.0] and test to [0.75, 1.5]', hint: 'Fit lo=min(tr), hi=max(tr) on tr only.', verify: (_c, out) => out.includes('[0.0, 0.5, 1.0]') && out.includes('[0.75, 1.5]') },
      { id: 'e5-c3', label: 'Fits min/max strictly on training slice tr', hint: 'Use min(tr) and max(tr).', verify: (c) => c.includes('min(tr)') && c.includes('max(tr)') },
    ],
    quizzes: [
      {
        id: 'e5-q1',
        question: 'Why is fitting a min-max scaler on the combined train + test dataset a methodological error?',
        options: ['It leaks test-set extremes into training, producing artificially optimistic evaluation scores', 'Python cannot scale two lists', 'It turns floats into strings', 'It deletes missing values'],
        correctIndex: 0,
        explanation: 'All preprocessing parameters (scalers, imputers, encoders) must be fitted strictly on training data.',
      },
      {
        id: 'e5-q2',
        question: 'When predicting river level at day `t`, which feature introduces illegal future leakage?',
        options: ['rain[t - 1]', 'rain[t - 2]', '3-day centered average of rain[t - 1], rain[t], rain[t + 1]', 'Historical monthly climate norm'],
        correctIndex: 2,
        explanation: 'A centered window includes `rain[t + 1]`, which has not occurred yet at day `t`.',
      },
      {
        id: 'e5-q3',
        question: 'Under train-only min-max scaling (`lo = 10, hi = 30`), a test storm of `40 mm` scales to `1.5`. Is this a bug?',
        options: ['Yes—test values must always be clipped to 1.0', 'No—it honestly reflects that the test set contains a larger storm than seen during training', 'Yes—you should refit on test', 'No—because 40 / 30 = 1.5'],
        correctIndex: 1,
        explanation: 'Values outside `[0, 1]` on test data are normal and expected when training bounds are respected without leakage.',
      },
      {
        id: 'e5-q4',
        question: 'Why is a rain gauge going offline specifically during extreme floods an example of non-random missingness?',
        options: ['The probability of missingness depends on the extreme event itself, so dropping missing rows biases flood statistics downward', 'All missing data is random', 'Floods never affect gauges', 'It only happens in dry seasons'],
        correctIndex: 0,
        explanation: 'Ignoring systematic missingness during extreme events underestimates true flood risk.',
      },
    ],
    proofNote: 'Leakage-free pipelines split first, fit transformers strictly on training data, and use strictly causal time lags.',
  },
  6: {
    week: 6,
    summary:
      'Train and compare supervised models (linear/logistic regression, decision trees, random forests) using train/validation/test partitions, MAE/RMSE for regression, and precision, recall, F1, and confusion matrices under environmental class imbalance.',
    concepts: [
      {
        heading: 'Train / Validation / Test Partitions & Model Comparison',
        body: 'When tuning hyperparameters (such as decision-tree max depth) or comparing linear regression against a random forest, NEVER tune on the final test set! Use a three-way partition: **Train** fits weights, **Validation** compares candidate models, and **Test** is touched ONCE for final unbiased reporting.',
        bullets: [
          'Linear/Logistic Regression: smooth global trends, high interpretability, low variance.',
          'Decision Trees & Random Forests: capture nonlinear physical thresholds (e.g., sudden turbidity jumps after >30 mm rain).',
        ],
      },
      {
        heading: 'MAE vs. RMSE & Confusion Matrix Metrics',
        body: 'Metrics encode domain priorities. In flood or turbidity regression, RMSE squares errors before averaging, penalizing a single catastrophic miss far more heavily than MAE. In binary hazard classification, dissect the four confusion-matrix cells:',
        bullets: [
          'True Positive (TP): real contamination caught; False Negative (FN): real contamination MISSED (public-health danger!).',
          'False Positive (FP): false alarm on clean water (wasted inspection cost); True Negative (TN): clean water correctly cleared.',
          'Precision = `TP / (TP + FP)` (alert trustworthiness); Recall = `TP / (TP + FN)` (hazard coverage).',
        ],
      },
      {
        heading: 'The Accuracy Paradox Under Class Imbalance',
        body: 'In real environmental monitoring, hazardous events are rare (e.g., 2% of days). A trivial classifier that predicts "safe" 100% of the time scores **98% accuracy** while achieving **0% recall**—missing every single toxic event!',
        callout: 'Never judge an imbalanced environmental classifier by accuracy alone; always report precision, recall, F1, and the full confusion matrix.',
      },
    ],
    animationTitle: 'Regression RMSE vs. Imbalanced Confusion Matrix Audit',
    animationSubtitle: 'Evaluating turbidity errors and water-contamination alert reliability side by side.',
    animationSteps: [
      { label: '1. Regression Errors', nodes: ['Residuals: [0, -3, +4]', 'MAE = 2.33', 'RMSE = 2.89'], active: 2, detail: 'Squaring residuals makes RMSE (2.89) larger than MAE (2.33), highlighting bigger misses.', formula: 'sqrt((0+9+16)/3) = 2.8868' },
      { label: '2. Confusion Cells', nodes: ['TP = 2', 'FP = 1', 'FN = 1', 'TN = 1'], active: 0, detail: 'Inspect exact counts of caught events, false alarms, and missed events.', formula: 'N = 5 held-out sites' },
      { label: '3. Precision & Recall', nodes: ['Prec = 2/3 (66.7%)', 'Rec = 2/3 (66.7%)', 'F1 = 0.6667'], active: 2, detail: 'Both alert reliability and hazard coverage sit at 66.7%—clear room to improve.', formula: 'F1 = 2*P*R / (P+R)' },
      { label: '4. Error Review', nodes: ['Inspect 1 FN site', 'Inspect 1 FP site', 'Guide Feature Fix ✓'], active: 2, detail: 'Reviewing specific misclassified sites reveals missing physical features.', formula: 'Diagnostics > Guesswork ✓' },
    ],
    labPrompt:
      'Compute MAE, RMSE, confusion-matrix counts, precision, recall, and F1 on held-out water-quality predictions.',
    starterCode: `import math

y_true, y_pred = [10.0, 20.0, 30.0], [10.0, 23.0, 26.0]
mae = sum(abs(a - b) for a, b in zip(y_true, y_pred)) / len(y_true)
rmse = math.sqrt(sum((a - b) ** 2 for a, b in zip(y_true, y_pred)) / len(y_true))

cls_true = [1, 1, 0, 0, 1]
cls_pred = [1, 0, 1, 0, 1]
tp = sum(1 for a, b in zip(cls_true, cls_pred) if a == 1 and b == 1)
fp = sum(1 for a, b in zip(cls_true, cls_pred) if a == 0 and b == 1)
fn = sum(1 for a, b in zip(cls_true, cls_pred) if a == 1 and b == 0)
prec, rec = tp / (tp + fp), tp / (tp + fn)
f1 = 2 * prec * rec / (prec + rec)
print(f"MAE={mae:.4f} | RMSE={rmse:.4f}")
print(f"Precision={prec:.4f} | Recall={rec:.4f} | F1={f1:.4f}")
`,
    labChecks: [
      { id: 'e6-c1', label: 'Computes MAE=2.3333 and RMSE=2.8868', hint: 'MAE=7/3; RMSE=sqrt(25/3).', verify: (_c, out) => out.includes('MAE=2.3333 | RMSE=2.8868') },
      { id: 'e6-c2', label: 'Computes Precision, Recall, and F1 = 0.6667', hint: 'tp=2, fp=1, fn=1.', verify: (_c, out) => out.includes('Precision=0.6667 | Recall=0.6667 | F1=0.6667') },
      { id: 'e6-c3', label: 'Uses math.sqrt for RMSE', hint: 'Import math and compute sqrt(MSE).', verify: (c) => c.includes('math.sqrt') },
    ],
    quizzes: [
      {
        id: 'e6-q1',
        question: 'In a drinking-water dataset with 98% safe samples and 2% contaminated samples, why is accuracy misleading?',
        options: ['Predicting "safe" every day gives 98% accuracy while missing 100% of real contamination (0% recall)', 'Accuracy cannot be computed on binary labels', 'Accuracy ignores true positives', 'Precision always equals accuracy'],
        correctIndex: 0,
        explanation: 'Under severe imbalance, high accuracy hides total failure on the rare hazardous class.',
      },
      {
        id: 'e6-q2',
        question: 'Why is RMSE always greater than or equal to MAE on the same set of predictions?',
        options: ['Squaring errors amplifies large outlier residuals more than small ones before taking the square root', 'RMSE adds 1 to MAE', 'MAE ignores negative errors', 'RMSE divides by n - 1'],
        correctIndex: 0,
        explanation: 'By Cauchy–Schwarz / Jensen\'s inequality, quadratic weighting penalizes large misses more heavily than linear MAE.',
      },
      {
        id: 'e6-q3',
        question: 'What is the proper role of the VALIDATION partition in a train/validation/test workflow?',
        options: ['Selecting models and tuning hyperparameters without touching the final held-out test set', 'Training final model weights', 'Replacing the test set completely', 'Deleting outliers from test'],
        correctIndex: 0,
        explanation: 'Keeping the test set untouched during model selection prevents optimistic selection bias.',
      },
      {
        id: 'e6-q4',
        question: 'If a water-safety alert model has `TP = 8`, `FP = 2`, and `FN = 12`, what is its Recall?',
        options: ['0.80', '0.40', '0.67', '0.20'],
        correctIndex: 1,
        explanation: 'Recall = TP / (TP + FN) = 8 / (8 + 12) = 8 / 20 = 0.40 (it missed 60% of real events!).',
      },
    ],
    proofNote: 'Compare models on held-out sites or periods using domain-aligned metrics—never accuracy alone under class imbalance.',
  },
  7: {
    week: 7,
    summary:
      'Apply feature scaling, Euclidean distance, k-means clustering, and threshold/z-score/isolation-forest anomaly detection to unlabeled sensor streams; evaluate false alerts against injected anomalies without equating flags to confirmed pollution (plus Week 7 Mid-Course Exam!).',
    concepts: [
      {
        heading: 'Similarity, Feature Scaling & k-Means Clustering',
        body: 'Unsupervised learning discovers hidden structure in unlabeled environmental logs—for instance, separating dry-season baseflow, tidal salinity intrusion, and storm runoff regimes. Because k-means relies on Euclidean distance, **feature scaling is mandatory** before clustering.',
        bullets: [
          'Without scaling, electrical conductivity (`100–4000 µS/cm`) swamps pH (`6.5–8.2`) by 1000x inside Euclidean distance!',
          'Select `k` using elbow/silhouette curves AND physical domain interpretability.',
        ],
      },
      {
        heading: 'Statistical & Isolation-Based Anomaly Detection',
        body: 'When rare pollution spills have too few labeled examples for supervised learning, anomaly detectors flag observations that deviate sharply from normal baselines:',
        bullets: [
          'Z-score detector: flags points where `|x - μ| / σ >= z_thresh` (typically `2.5` or `3.0`).',
          'IQR rule: flags points outside `[Q1 - 1.5*IQR, Q3 + 1.5*IQR]` — more resistant to extreme outliers than mean/std.',
          'Isolation Forest: isolates rare multi-dimensional anomalies in short random-tree paths without assuming Gaussian distributions.',
        ],
      },
      {
        heading: 'False Alerts vs. Confirmed Environmental Events',
        body: 'A critical scientific distinction: an anomaly flag means **"statistically unusual reading—inspect promptly,"** NOT **"confirmed industrial pollution."** Sudden turbidity spikes can come from a passing ferry, lens biofouling, heavy rain runoff, or a loose cable.',
        callout: 'Benchmark anomaly detectors on known injected anomalies to measure detection rate vs. false-alarm rate before deploying.',
      },
    ],
    animationTitle: 'Scaled Clustering & Z-Score Anomaly Verification',
    animationSubtitle: 'Comparing z-score flags against an injected 95 NTU turbidity spike.',
    animationSteps: [
      { label: '1. Scale Features', nodes: ['pH: 6.5..8.2', 'Cond: 100..4000', 'Standardize Both ✓'], active: 2, detail: 'Z-scoring puts pH and conductivity on equal unitless footing.', formula: 'z = (x - μ) / σ' },
      { label: '2. Compute Z-Scores', nodes: ['Normal ~ 20 NTU (z<0.4)', 'Injected 95 NTU', 'z[9] = 3.00 >= 2.5'], active: 2, detail: 'Index 9 stands 3.0 standard deviations above the mean.', formula: '|95 - 27.5| / 22.5 = 3.0' },
      { label: '3. Audit Alerts', nodes: ['Flagged: [9]', 'Known Injected: [9]', '0 False Alerts ✓'], active: 2, detail: 'Comparing flags against known injected events quantifies alert precision.', formula: 'Precision = 1.0, Recall = 1.0' },
      { label: '4. Field Triage', nodes: ['Alert Issued', 'Check Probe / Sample', 'Verify Cause ✓'], active: 2, detail: 'Technicians confirm whether the spike is biofouling, runoff, or contamination.', formula: 'Flag -> Human Check ✓' },
    ],
    labPrompt:
      'Run the z-score anomaly detector against a sensor series containing an injected spike, verify precision/recall against the known ground truth, and inspect clean-series false-alert rate.',
    starterCode: `import math

def zscore_flags(vals, thresh=2.5):
    mean = sum(vals) / len(vals)
    std = math.sqrt(sum((v - mean) ** 2 for v in vals) / len(vals))
    return [] if std == 0 else [i for i, v in enumerate(vals) if abs(v - mean) / std >= thresh]

spiked = [20, 21, 19, 20, 21, 20, 19, 20, 21, 95]
clean  = [25.0, 25.2, 24.8, 25.1, 24.9]
print("Spiked flags:", zscore_flags(spiked, 2.5))
print("Clean false alerts:", len(zscore_flags(clean, 2.5)))
`,
    labChecks: [
      { id: 'e7-c1', label: 'Catches injected spike at index [9]', hint: '95 NTU at index 9 exceeds z=2.5.', verify: (_c, out) => out.includes('Spiked flags: [9]') },
      { id: 'e7-c2', label: 'Produces 0 false alerts on clean baseline series', hint: 'Clean series stays within 2.5 std.', verify: (_c, out) => out.includes('Clean false alerts: 0') },
      { id: 'e7-c3', label: 'Guards std == 0 constant series safely', hint: 'Keep if std == 0 guard.', verify: (c) => c.includes('std == 0') },
    ],
    quizzes: [
      {
        id: 'e7-q1',
        question: 'Why is feature scaling required before running k-means clustering on pH (6–8) and electrical conductivity (100–4000 µS/cm)?',
        options: ['Without scaling, conductivity\'s large numeric range completely dominates Euclidean distances', 'k-means only accepts integers', 'pH cannot be averaged', 'Scaling guarantees 100% accuracy'],
        correctIndex: 0,
        explanation: 'Unscaled high-magnitude features drown out small-magnitude features inside Euclidean distance.',
      },
      {
        id: 'e7-q2',
        question: 'A turbidity sensor flags an anomaly (`z = 3.4`) at 03:00 UTC. What is the scientifically responsible interpretation?',
        options: ['Confirmed illegal chemical dumping', 'An unusual reading that should trigger probe inspection or field sampling—not confirmed pollution alone', 'Guaranteed sensor breakdown', 'Proof of climate change'],
        correctIndex: 1,
        explanation: 'Statistical anomalies flag unusual deviations; human/field verification determines the physical cause.',
      },
      {
        id: 'e7-q3',
        question: 'What happens to a naive z-score formula `(x - mean) / std` if a sensor freezes and outputs `[10, 10, 10, 10]`?',
        options: ['`std == 0`, causing ZeroDivisionError unless guarded explicitly', 'It returns `10`', 'It flags all points', 'It converts to IQR'],
        correctIndex: 0,
        explanation: 'A flatlined sensor has zero variance; always guard `std == 0` (and separately check for flatline sensor faults!).',
      },
      {
        id: 'e7-q4',
        question: 'Why can Isolation Forests outperform simple 1D z-scores on multi-sensor water stations?',
        options: ['They detect unusual COMBINATIONS of variables (e.g., high temperature + sudden low dissolved oxygen) without assuming Gaussian distributions', 'They require zero features', 'They run only on satellites', 'They never produce false positives'],
        correctIndex: 0,
        explanation: 'Isolation Forests isolate multivariate anomalies directly across feature combinations.',
      },
    ],
    proofNote: 'Unsupervised anomalies prioritize human inspection; evaluate false-alert rates rigorously before deployment.',
  },
};
