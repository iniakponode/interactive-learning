import { WeekLessonContent } from './weeks1to7';

export const WEEKS_8_TO_14: Record<number, WeekLessonContent> = {
  8: {
    week: 8,
    summary:
      'Represent environmental observations spatially using latitude/longitude, Coordinate Reference Systems (CRS), vector geometry (points, lines, polygons), and rasters; compute great-circle Haversine distances; and prevent spatial autocorrelation bias via site-based evaluation splits.',
    concepts: [
      {
        heading: 'Coordinates, CRS & Vector vs. Raster Geospatial Models',
        body: 'Every geospatial dataset ties measurements to Earth coordinates governed by a Coordinate Reference System (CRS). Geographic CRS (WGS84 / `EPSG:4326`) stores angles in degrees `(lat, lon)`, whereas projected CRS (such as UTM zones) projects the curved Earth onto flat meters for accurate area and buffer calculations.',
        bullets: [
          'Vector data: discrete geometries—points (weather/water stations), lines (rivers/pipelines), polygons (watersheds/mangrove reserves).',
          'Raster data: regular 2D pixel grids storing continuous fields (satellite reflectance, elevation DEMs, gridded rainfall).',
          'Spatial join: matches station points to enclosing watershed or administrative polygons—requires identical CRS on both layers!',
        ],
      },
      {
        heading: 'Great-Circle Haversine Distance on a Spherical Earth',
        body: 'Because lines of longitude converge toward the poles, treating `(lat, lon)` degrees as flat Euclidean `(x, y)` coordinates distorts distances. The **Haversine formula** computes accurate great-circle surface distances (in km, using Earth radius `R = 6371.0 km`), where `1°` of latitude spans `~111.19 km`.',
      },
      {
        heading: 'Spatial Autocorrelation & Site-Based Validation Splits',
        body: 'Tobler\'s First Law of Geography states that everything is related to everything else, but near things are more related than distant things (**spatial autocorrelation**). Randomly splitting points puts near-identical neighboring sensors into BOTH train and test—massively inflating accuracy!',
        callout: 'Always hold out entire monitoring stations or geographic blocks (`site_based_split`) to measure true generalization to unmonitored locations.',
      },
    ],
    animationTitle: 'Spatial Autocorrelation Bias vs. Site-Based Evaluation',
    animationSubtitle: 'Comparing an inflated random split against an honest site-separated geospatial split.',
    animationSteps: [
      { label: '1. CRS Alignment', nodes: ['Stations (EPSG:4326)', 'Watersheds (EPSG:4326)', 'CRS Match ✓'], active: 2, detail: 'Verify both vector layers share the exact same CRS before spatial joins.', formula: 'crs_stations == crs_bounds' },
      { label: '2. Random Split Trap', nodes: ['Site A split 80/20', 'Train & Test 50m apart', 'Fake R² = 0.96!'], active: 2, detail: 'Adjacent readings share identical soil/weather, leaking spatial context.', formula: 'Spatial Leakage!' },
      { label: '3. Site-Based Split', nodes: ['Train: Sites S1, S3', 'Test: Site S2 (unseen)', 'Zero Site Overlap ✓'], active: 1, detail: 'Holding out Site S2 completely mimics deploying to a brand-new town.', formula: 'Sites(Train) ∩ Sites(Test) = ∅' },
      { label: '4. Honest Skill', nodes: ['True R² = 0.78', 'Haversine Distances', 'Trustworthy Map ✓'], active: 2, detail: 'Site-separated validation delivers honest error bars for unmonitored areas.', formula: '1° lat ≈ 111.19 km' },
    ],
    labPrompt:
      'Compute great-circle Haversine distances between coastal monitoring stations and verify a clean zero-overlap site-based train/test split.',
    starterCode: `import math

def haversine_km(lat1, lon1, lat2, lon2):
    R = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = math.radians(lat2 - lat1), math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * R * math.asin(math.sqrt(a)), 2)

rows = [
    {"site_id": "S1", "turb": 10}, {"site_id": "S2", "turb": 15},
    {"site_id": "S1", "turb": 12}, {"site_id": "S3", "turb": 19},
]
train = [r for r in rows if r["site_id"] != "S2"]
test  = [r for r in rows if r["site_id"] == "S2"]
overlap = set(r["site_id"] for r in train) & set(r["site_id"] for r in test)
print("1-deg lat (km):", haversine_km(0.0, 0.0, 1.0, 0.0))
print("Train:", len(train), "Test:", len(test), "Site overlap:", len(overlap))
`,
    labChecks: [
      { id: 'e8-c1', label: 'Computes 1-deg lat (km): 111.19', hint: 'Haversine with R=6371.0 gives 111.19 km.', verify: (_c, out) => out.includes('111.19') },
      { id: 'e8-c2', label: 'Produces Train: 3, Test: 1 with Site overlap: 0', hint: 'Hold out S2 completely.', verify: (_c, out) => out.includes('Train: 3 Test: 1 Site overlap: 0') },
      { id: 'e8-c3', label: 'Converts degrees to radians via math.radians', hint: 'Use math.radians().', verify: (c) => c.includes('math.radians') },
    ],
    quizzes: [
      {
        id: 'e8-q1',
        question: 'Why does a random 80/20 split often produce unrealistically high accuracy on geospatial sensor data?',
        options: ['Random splits delete longitude values', 'Spatial autocorrelation means adjacent test points share nearly identical local conditions with nearby training points', 'It converts vectors to rasters', 'It changes the CRS'],
        correctIndex: 1,
        explanation: 'Nearby observations are correlated in space; site-based or block splits prevent spatial leakage.',
      },
      {
        id: 'e8-q2',
        question: 'Which GIS model represents continuous gridded elevation or satellite reflectance values?',
        options: ['Vector point', 'Vector line', 'Raster', 'JSON array'],
        correctIndex: 2,
        explanation: 'Rasters store continuous spatial fields as regular pixel grids.',
      },
      {
        id: 'e8-q3',
        question: 'What must be verified before performing a spatial join between monitoring station points and watershed polygons in GeoPandas?',
        options: ['Both layers use the exact same Coordinate Reference System (CRS)', 'Both layers have identical row counts', 'All coordinates are positive integers', 'The polygons are triangles'],
        correctIndex: 0,
        explanation: 'Mismatched CRSs (e.g., WGS84 degrees vs UTM meters) cause spatial joins to miss every single match.',
      },
      {
        id: 'e8-q4',
        question: 'Approximately how many kilometers does 1 degree of latitude span on Earth?',
        options: ['10.0 km', '111.19 km', '1,000 km', '6,371 km'],
        correctIndex: 1,
        explanation: '(2 * π * 6371) / 360 ≈ 111.19 km per degree of latitude.',
      },
    ],
    proofNote: 'Match your validation split to your real deployment question: predicting at unseen sites requires site-separated splits.',
  },
  9: {
    week: 9,
    summary:
      'Interpret optical and radar (SAR) Earth-observation imagery, apply spectral band math for Normalized Difference Vegetation Index (NDVI), mask clouds and invalid pixels, perform multi-date change detection, and understand conceptual Convolutional Neural Networks.',
    concepts: [
      {
        heading: 'Optical vs. Radar (SAR) Imagery & Spectral Resolution',
        body: 'Earth-observation satellites measure electromagnetic energy across distinct wavelength bands. Optical missions (Sentinel-2, Landsat) capture Visible (Red, Green, Blue) and Near-Infrared (NIR) bands at 10–30 m resolution, but cannot see through clouds. Synthetic Aperture Radar (SAR, e.g., Sentinel-1) emits microwave pulses that penetrate tropical clouds day and night.',
        bullets: [
          'Spatial resolution: pixel size on the ground (e.g., 10 m vs 250 m).',
          'Temporal resolution (revisit time): how often the satellite passes over the same location.',
        ],
      },
      {
        heading: 'Normalized Difference Vegetation Index (NDVI) & Cloud Masking',
        body: 'Healthy green leaves strongly absorb Red light for photosynthesis while reflecting Near-Infrared (NIR) light. Thus `NDVI = (NIR - Red) / (NIR + Red)` maps pixels cleanly onto `[-1, +1]`: dense mangroves/forests (`+0.5` to `+0.85`), cropland (`+0.25` to `+0.5`), bare soil (`0.0` to `+0.2`), and open water (`< 0.0`).',
        bullets: [
          'ALWAYS mask cloud and cloud-shadow pixels (`None` / `NaN`) BEFORE averaging regional NDVI!',
          'Guard `(NIR + Red) == 0` on border/no-data pixels to avoid `ZeroDivisionError`.',
        ],
      },
      {
        heading: 'Multi-Date Change Detection & Conceptual CNNs',
        body: 'Comparing NDVI between Date 1 and Date 2 (`ΔNDVI = NDVI_t2 - NDVI_t1`) highlights mangrove clearing, crop stress, or post-flood recovery—PROVIDED both dates come from the SAME season so natural dry-season browning is not misread as deforestation! Conceptually, Convolutional Neural Networks (CNNs) slide learned spatial filters over multi-band image patches to classify complex land-cover textures.',
        callout: 'Remote sensing is indirect evidence: always verify dramatic satellite change alerts with cloud checks, seasonal matching, and local knowledge.',
      },
    ],
    animationTitle: 'Cloud-Masked NDVI & Multi-Date Vegetation Change Detection',
    animationSubtitle: 'Computing pixel-wise NDVI, excluding clouds, and flagging mangrove canopy decline.',
    animationSteps: [
      { label: '1. Mangrove Pixel', nodes: ['NIR = 0.80', 'Red = 0.20', 'NDVI = +0.60 ✓'], active: 2, detail: 'Strong NIR reflectance and Red absorption yield dense vegetation NDVI (+0.60).', formula: '(0.8 - 0.2) / 1.0 = +0.60' },
      { label: '2. Water Pixel', nodes: ['NIR = 0.10', 'Red = 0.30', 'NDVI = -0.50'], active: 2, detail: 'Open water absorbs NIR strongly, producing negative NDVI.', formula: '(0.1 - 0.3) / 0.4 = -0.50' },
      { label: '3. Cloud Masking', nodes: ['Cloudy = True', 'Mask -> None', 'Excluded from Mean ✓'], active: 1, detail: 'Cloud-contaminated pixels are masked so bright white clouds never corrupt NDVI.', formula: 'if cloudy: None' },
      { label: '4. Seasonal ΔNDVI', nodes: ['2024 Dry: +0.68', '2026 Dry: +0.34', 'ΔNDVI = -0.34 Alert!'], active: 2, detail: 'Same-season comparison flags genuine canopy loss (-0.34) for ground review.', formula: 'ΔNDVI = t2 - t1 = -0.34' },
    ],
    labPrompt:
      'Compute cloud-masked NDVI across two dates from supplied Red/NIR subsets, guard zero denominators, and compute mean vegetation change (`ΔNDVI`).',
    starterCode: `def compute_ndvi(nir, red, mask):
    return [None if (c or n + r == 0) else round((n - r) / (n + r), 4) for n, r, c in zip(nir, red, mask)]

d1 = compute_ndvi([0.8, 0.1, 0.7, 0.9], [0.2, 0.3, 0.2, 0.8], [False, False, False, True])
d2 = compute_ndvi([0.5, 0.1, 0.7, 0.9], [0.3, 0.3, 0.2, 0.8], [False, False, False, True])
deltas = [round(b - a, 4) for a, b in zip(d1, d2) if a is not None and b is not None]
print("Date 1 NDVI:", d1)
print("Valid ΔNDVI:", deltas)
`,
    labChecks: [
      { id: 'e9-c1', label: 'Computes Date 1 NDVI [0.6, -0.5, 0.5556, None]', hint: 'Mask 4th cloudy pixel as None.', verify: (_c, out) => out.includes('[0.6, -0.5, 0.5556, None]') },
      { id: 'e9-c2', label: 'Detects vegetation drop ΔNDVI = -0.35 on pixel 0', hint: '0.25 - 0.60 = -0.35.', verify: (_c, out) => out.includes('[-0.35, 0.0, 0.0]') },
      { id: 'e9-c3', label: 'Guards zero denominator (n + r == 0)', hint: 'Keep n + r == 0 guard.', verify: (c) => c.includes('n + r == 0') },
    ],
    quizzes: [
      {
        id: 'e9-q1',
        question: 'Why is Synthetic Aperture Radar (SAR) often paired with optical imagery in humid coastal regions?',
        options: ['SAR microwave pulses penetrate dense tropical cloud cover and work both day and night', 'SAR requires bright noon sunlight', 'SAR directly measures water pH', 'SAR has zero noise'],
        correctIndex: 0,
        explanation: 'Optical satellites are blocked by clouds, whereas SAR sees right through cloud decks.',
      },
      {
        id: 'e9-q2',
        question: 'What NDVI value is most typical of dense, healthy mangrove forest?',
        options: ['-0.65', '0.00', '+0.72', '+2.40'],
        correctIndex: 2,
        explanation: 'NDVI is bounded in `[-1, +1]`; dense healthy vegetation typically falls between `+0.5` and `+0.85`.',
      },
      {
        id: 'e9-q3',
        question: 'Why can comparing a peak wet-season image (August) to a peak dry-season image (February) produce false deforestation alerts?',
        options: ['Natural seasonal leaf senescence lowers dry-season NDVI even when the forest is intact', 'Satellites change orbits every month', 'NDVI is negative in August', 'Clouds only exist in February'],
        correctIndex: 0,
        explanation: 'Multi-year change detection must compare matched seasons (anniversary dates) to isolate real land-use change.',
      },
      {
        id: 'e9-q4',
        question: 'What happens if cloud pixels are left unmasked when computing mean NDVI over a watershed?',
        options: ['Bright clouds have near-zero NDVI and artificially drag down the estimated vegetation health', 'Clouds increase NDVI to +1.0', 'Python automatically deletes clouds', 'Cloud cover has zero effect on optical bands'],
        correctIndex: 0,
        explanation: 'Clouds reflect strongly in both Red and NIR (`NDVI ≈ 0`), biasing regional vegetation statistics downward.',
      },
    ],
    proofNote: 'Remote sensing provides powerful regional coverage, yet always requires cloud masks, seasonal matching, and ground corroboration.',
  },
  10: {
    week: 10,
    summary:
      'Analyze climate and flood time series (trends, seasonality, rainfall-river lags, forecast horizons), enforce chronological validation, benchmark against next-day persistence baselines, and communicate uncertainty without conflating prototypes with official flood warnings.',
    concepts: [
      {
        heading: 'Trends, Seasonality, Physical Lags & Forecast Horizons',
        body: 'Environmental time series decompose into long-term trends (warming temperatures), repeating seasonality (wet/dry monsoons), and short-term synoptic fluctuations. In hydrology, upstream rainfall produces a lagged downstream river peak—and forecast error expands rapidly as the forecast horizon stretches from 1 day to 7 days.',
      },
      {
        heading: 'Chronological Validation & The Persistence Baseline',
        body: 'Never shuffle a time series into random train/test splits! Random shuffling leaks future storm dynamics into training. Split strictly chronologically (train on earlier dates, test on later dates) and ALWAYS benchmark against the **persistence baseline** (`y_hat[t] = y[t-1]`, "tomorrow equals today").',
        bullets: [
          'If your regression model cannot beat persistence MAE on the held-out future period, it has no genuine forecasting skill.',
        ],
      },
      {
        heading: 'Flood Susceptibility vs. Event Prediction & Uncertainty Communication',
        body: 'Distinguish two very different products: **flood susceptibility maps** (static terrain/drainage zones prone to flooding) versus **real-time event prediction** (forecasting exact inundation depth tomorrow). Always communicate prediction intervals (e.g., `24 ± 5 mm`) and state clearly that educational prototypes are **NOT operational emergency warning systems**.',
        callout: 'Overconfident point forecasts erode public trust when extreme storms exceed historical training bounds.',
      },
    ],
    animationTitle: 'Chronological Split & Next-Day Persistence vs. Lag Model',
    animationSubtitle: 'Training strictly on Days 1–7 and evaluating on unseen future Days 8–10.',
    animationSteps: [
      { label: '1. Chronological Cut', nodes: ['Days 1..7 (Train)', 'Days 8..10 (Future Test)', 'Zero Shuffling ✓'], active: 0, detail: 'Respect the arrow of time: past trains, future tests.', formula: 'cut = int(0.7 * N)' },
      { label: '2. Persistence Bench', nodes: ['y_hat[t] = y[t-1]', 'No Fitting Required', 'Test MAE = 6.00 mm'], active: 1, detail: 'Persistence sets a strong, zero-parameter benchmark on autocorrelated weather.', formula: '(|21-25|+|29-21|)/2 = 6.0' },
      { label: '3. Lagged Model', nodes: ['Fit on rain[t-1]', 'Evaluate Days 8..10', 'Compare vs 6.00 mm'], active: 2, detail: 'Only adopt the ML model if held-out chronological error beats persistence.', formula: 'Skill = 1 - MAE / MAE_pers' },
      { label: '4. Uncertainty & Scope', nodes: ['Report ± Error Band', 'Educational Prototype', 'Not Official Warning ✓'], active: 2, detail: 'Communicate uncertainty and defer emergency alerts to meteorological agencies.', formula: 'Safe Communication ✓' },
    ],
    labPrompt:
      'Split a 10-day rainfall time series chronologically (70/30), compute the next-day persistence baseline MAE on the future test period, and compare against a simple lag-1 moving baseline.',
    starterCode: `series = [10.0, 12.0, 15.0, 14.0, 20.0, 18.0, 22.0, 25.0, 21.0, 29.0]
cut = int(len(series) * 0.7)
train, test = series[:cut], series[cut:]
pers_mae = sum(abs(test[i] - test[i - 1]) for i in range(1, len(test))) / (len(test) - 1)
train_mean = sum(train) / len(train)
mean_mae = sum(abs(y - train_mean) for y in test) / len(test)
print("Train len:", len(train), "Test len:", len(test))
print(f"Persistence MAE={pers_mae:.2f} | Mean Baseline MAE={mean_mae:.2f}")
`,
    labChecks: [
      { id: 'e10-c1', label: 'Splits strictly chronologically (7 train, 3 test)', hint: 'series[:cut] and series[cut:].', verify: (c, out) => c.includes('series[:cut]') && out.includes('Train len: 7 Test len: 3') },
      { id: 'e10-c2', label: 'Computes Persistence MAE=6.00', hint: '(|21-25|+|29-21|)/2 = 6.00.', verify: (_c, out) => out.includes('Persistence MAE=6.00') },
      { id: 'e10-c3', label: 'Computes Mean Baseline MAE=9.14 (showing persistence wins!)', hint: 'train_mean ≈ 15.86 -> MAE ≈ 9.14.', verify: (_c, out) => out.includes('Mean Baseline MAE=9.14') },
    ],
    quizzes: [
      {
        id: 'e10-q1',
        question: 'Why is random shuffling invalid when splitting daily rainfall/river-level series into train and test?',
        options: ['Random shuffling leaks adjacent future weather states into training, inflating apparent forecast skill', 'Python cannot shuffle floats', 'Persistence only works on sorted numbers', 'Shuffling removes rainfall units'],
        correctIndex: 0,
        explanation: 'Real operational forecasts never see tomorrow\'s weather; validation must mirror strict chronological time.',
      },
      {
        id: 'e10-q2',
        question: 'What does a next-day persistence baseline predict for `y[t]`?',
        options: ['Zero rainfall', 'The previous day\'s observation `y[t - 1]`', 'The next day\'s observation `y[t + 1]`', 'The maximum historical storm'],
        correctIndex: 1,
        explanation: 'Persistence assumes tomorrow equals today—a tough benchmark for autocorrelated weather series.',
      },
      {
        id: 'e10-q3',
        question: 'How does flood susceptibility mapping differ from real-time flood event forecasting?',
        options: ['Susceptibility maps static flood-prone terrain zones; event forecasting predicts specific upcoming water levels and timing', 'They are identical', 'Susceptibility uses only live radar', 'Event forecasting ignores rainfall'],
        correctIndex: 0,
        explanation: 'Susceptibility identifies where flooding is structurally likely; event prediction forecasts when and how severe.',
      },
      {
        id: 'e10-q4',
        question: 'Why must classroom flood-prediction prototypes carry an explicit non-operational warning disclaimer?',
        options: ['Because simplified educational models lack real-time hydrological calibration, redundancy, and agency authorization for life-safety alerts', 'To hide MAE metrics', 'Because Python is too slow', 'Only satellites can issue warnings'],
        correctIndex: 0,
        explanation: 'Life-safety emergency warnings belong to accredited meteorological and hydrological agencies.',
      },
    ],
    proofNote: 'In climate and flood AI, chronological validation against persistence and honest uncertainty bounds are non-negotiable.',
  },
  11: {
    week: 11,
    summary:
      'Interpret physical air/water pollution indicators (PM2.5, pH, dissolved oxygen, turbidity), explain optical/SAR oil-spill look-alike phenomena, tune probability thresholds under severe class imbalance, and pair automated alerts with field verification.',
    concepts: [
      {
        heading: 'Air & Water Pollution Indicators',
        body: 'Environmental health relies on concrete physical-chemical measurements rather than vague impressions:',
        bullets: [
          'Air: PM2.5 (`µg/m³`) — fine respirable particles penetrating deep into lungs.',
          'Water: pH (acidity/alkalinity, healthy freshwater ~`6.5–8.5`), Dissolved Oxygen (`mg/L`, low DO causes fish kills), and Turbidity (`NTU`, suspended sediment/oil emulsion).',
        ],
      },
      {
        heading: 'Satellite Oil-Spill Detection & Look-Alike Phenomena',
        body: 'Oil slicks dampen tiny wind-driven capillary waves on water, making them appear as dark patches in Synthetic Aperture Radar (SAR) imagery. However, **look-alikes**—calm low-wind shadows, natural algal/biogenic films, and localized rain cells—produce nearly identical dark signatures!',
        callout: 'Because look-alikes mimic oil slicks on radar, a satellite classifier flag is a CANDIDATE alert—never confirmed contamination without field or multi-sensor verification.',
      },
      {
        heading: 'Threshold Tuning, Precision-Recall Trade-Offs & Alert Reliability',
        body: 'Classifiers output continuous probabilities (`0.0` to `1.0`). Lowering the alert threshold (e.g., `0.30`) maximizes recall (catching almost every spill) at the cost of many false alarms; raising it (e.g., `0.75`) boosts precision (fewer false dispatches) while risking missed smaller slicks.',
      },
    ],
    animationTitle: 'Oil-Spill Alert Threshold Sweep & Field Confirmation Flow',
    animationSubtitle: 'Comparing threshold `0.50` vs `0.75` on simulated coastal spill probabilities.',
    animationSteps: [
      { label: '1. SAR Candidate', nodes: ['Dark Radar Patch', 'Model p = 0.60', 'Could be Look-Alike?'], active: 1, detail: 'A borderline dark patch scores probability 0.60—calm wind or oil?', formula: 'p = 0.60' },
      { label: '2. Threshold 0.50', nodes: ['TP=2, FP=1, FN=1', 'Prec = 66.7%', 'F1 = 0.6667'], active: 1, detail: 'At 0.50, the 0.60 look-alike triggers 1 false alarm.', formula: 'th=0.50 -> 1 False Alarm' },
      { label: '3. Threshold 0.75', nodes: ['TP=2, FP=0, FN=1', 'Prec = 100%', 'F1 = 0.8000 ✓'], active: 2, detail: 'Raising threshold to 0.75 eliminates the look-alike false alarm while holding recall steady.', formula: 'th=0.75 -> 0 False Alarms' },
      { label: '4. Field Verify', nodes: ['Prioritized Alert', 'Boat / Lab Sample', 'Confirmed Report ✓'], active: 2, detail: 'Field confirmation closes the loop before regulatory action.', formula: 'ML + Field Confirmation ✓' },
    ],
    labPrompt:
      'Sweep classification thresholds (`0.35`, `0.50`, `0.75`) on simulated pollution-event probabilities and report precision, recall, F1, and false-alarm counts.',
    starterCode: `probs = [0.90, 0.60, 0.40, 0.10, 0.80]
labels = [1, 0, 1, 0, 1]
for th in [0.35, 0.50, 0.75]:
    preds = [1 if p >= th else 0 for p in probs]
    tp = sum(1 for y, p in zip(labels, preds) if y == 1 and p == 1)
    fp = sum(1 for y, p in zip(labels, preds) if y == 0 and p == 1)
    fn = sum(1 for y, p in zip(labels, preds) if y == 1 and p == 0)
    prec = tp / (tp + fp) if (tp + fp) else 0.0
    rec = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = 2 * prec * rec / (prec + rec) if (prec + rec) else 0.0
    print(f"th={th:.2f} -> TP={tp}, FP={fp}, FN={fn}, Prec={prec:.2f}, Rec={rec:.2f}, F1={f1:.2f}")
`,
    labChecks: [
      { id: 'e11-c1', label: 'At th=0.35 catches 100% recall (Rec=1.00) with FP=1', hint: '0.40 >= 0.35 catches the 3rd spill.', verify: (_c, out) => out.includes('th=0.35 -> TP=3, FP=1, FN=0, Prec=0.75, Rec=1.00') },
      { id: 'e11-c2', label: 'At th=0.75 eliminates false alarms (FP=0, Prec=1.00)', hint: '0.60 < 0.75 -> FP=0.', verify: (_c, out) => out.includes('th=0.75 -> TP=2, FP=0, FN=1, Prec=1.00') },
      { id: 'e11-c3', label: 'Reports F1 across all three thresholds', hint: 'Compute F1 = 2*prec*rec/(prec+rec).', verify: (_c, out) => out.includes('F1=0.86') && out.includes('F1=0.80') },
    ],
    quizzes: [
      {
        id: 'e11-q1',
        question: 'In SAR satellite oil-spill monitoring, what is a "look-alike" phenomenon?',
        options: ['Natural features like calm wind shadows, biogenic films, or rain cells that dampen waves and appear dark like oil', 'A broken camera lens', 'Two identical filenames', 'High dissolved oxygen'],
        correctIndex: 0,
        explanation: 'Look-alikes mimic oil\'s wave-damping radar signature and are the main source of false positives.',
      },
      {
        id: 'e11-q2',
        question: 'What typically happens when you LOWER an alert threshold from `0.75` to `0.35`?',
        options: ['Recall increases (fewer missed spills), while false alarms (FP) usually increase', 'Precision jumps to 100%', 'Both FP and FN drop to zero', 'Ground-truth labels change'],
        correctIndex: 0,
        explanation: 'Lower thresholds flag more borderline candidates—catching more true spills at the cost of extra false alarms.',
      },
      {
        id: 'e11-q3',
        question: 'Why is critically low Dissolved Oxygen (DO) in a river or creek an urgent ecological warning?',
        options: ['Aquatic life (fish and invertebrates) suffocate when organic pollution or algal decay depletes dissolved oxygen', 'Low DO freezes the river', 'Low DO means zero turbidity', 'DO only affects air quality'],
        correctIndex: 0,
        explanation: 'Hypoxia (low DO) causes rapid fish kills and ecosystem collapse.',
      },
      {
        id: 'e11-q4',
        question: 'Why should an automated oil-spill classifier never be presented as "confirmed contamination"?',
        options: ['Look-alikes and sensor artifacts cause false positives, so field sampling or multi-source corroboration is required', 'Python cannot output strings', 'Classifiers have no probabilities', 'Oil never shows up on SAR'],
        correctIndex: 0,
        explanation: 'Automated alerts guide inspection priorities; physical field evidence confirms contamination.',
      },
    ],
    proofNote: 'Every pollution alert threshold is a policy trade-off between missed hazards and false-alarm fatigue—always backed by field confirmation.',
  },
  12: {
    week: 12,
    summary:
      'Apply interpretable classification to crop health, mangrove habitat mapping, fisheries, and waste management; diagnose per-class and per-site accuracy gaps; and account for ecological sampling bias.',
    concepts: [
      {
        heading: 'Agriculture, Mangrove Mapping, Fisheries & Waste AI',
        body: 'Machine learning supports sustainable resource stewardship across four high-impact domains: monitoring crop stress via NDVI time series, mapping coastal mangrove extent, analyzing sustainable fishery catches, and classifying municipal waste streams for recycling.',
        bullets: [
          'Interpretable decision trees over `(NDVI, moisture)` let ecologists inspect every habitat split directly.',
        ],
      },
      {
        heading: 'Per-Class & Per-Site Recall Auditing',
        body: 'In land-cover mapping, cropland or open water may cover 80% of pixels while vital coastal mangroves cover 6%. Overall accuracy can sit at 92% even if half of all mangrove pixels are misclassified as cropland—ALWAYS inspect per-class accuracy and per-site confusion!',
      },
      {
        heading: 'Ecological Sampling Bias & Species Observation Limits',
        body: 'Biodiversity records (such as citizen-science wildlife logs) cluster heavily near roads, towns, and dry-season trails. Treating "zero sightings" in a remote wetland as "species absent" confuses **sampling bias** with true ecological absence.',
        callout: 'Absence of observations is not evidence of absence in under-sampled habitats.',
      },
    ],
    animationTitle: 'Land-Cover Decision Tree & Per-Class Habitat Audit',
    animationSubtitle: 'Separating Water, Mangrove, Cropland, and Bare/Urban pixels and auditing recall per class.',
    animationSteps: [
      { label: '1. Split Water', nodes: ['NDVI < 0.0?', 'Yes -> Water', 'No -> Terrestrial'], active: 0, detail: 'Negative NDVI cleanly isolates open rivers and creeks.', formula: 'ndvi < 0.0 -> water' },
      { label: '2. Split Mangrove', nodes: ['NDVI >= 0.45', 'AND Moisture >= 0.5?', 'Yes -> Mangrove ✓'], active: 2, detail: 'Dense canopy paired with coastal wetland moisture identifies mangroves.', formula: 'ndvi>=0.45 & moist>=0.5' },
      { label: '3. Split Cropland', nodes: ['NDVI >= 0.25?', 'Yes -> Cropland', 'Else -> Bare/Urban'], active: 1, detail: 'Moderate-to-high vegetation with lower moisture classifies as cropland.', formula: 'ndvi >= 0.25 -> cropland' },
      { label: '4. Per-Class Audit', nodes: ['Water: 100%', 'Mangrove: 50% (LOW!)', 'Fix Feature/Threshold ✓'], active: 1, detail: 'Per-class auditing uncovers mangrove confusion hidden by high overall accuracy.', formula: 'Audit every habitat ✓' },
    ],
    labPrompt:
      'Classify land-cover pixels into water, mangrove, cropland, and bare/urban, then compute per-class accuracy to audit rare-habitat recall.',
    starterCode: `def classify(ndvi, moist):
    if ndvi < 0.0: return "water"
    if ndvi >= 0.45 and moist >= 0.5: return "mangrove"
    if ndvi >= 0.25: return "cropland"
    return "bare_urban"

samples = [(-0.2, 0.9), (0.65, 0.72), (0.50, 0.25), (0.10, 0.15)]
truth   = ["water", "mangrove", "mangrove", "bare_urban"]
preds   = [classify(n, m) for n, m in samples]
totals, hits = {}, {}
for t, p in zip(truth, preds):
    totals[t] = totals.get(t, 0) + 1
    if t == p: hits[t] = hits.get(t, 0) + 1
per_cls = {k: round(hits.get(k, 0) / v, 2) for k, v in totals.items()}
print("Predictions:", preds)
print("Per-class accuracy:", per_cls)
`,
    labChecks: [
      { id: 'e12-c1', label: 'Classifies all four ecosystems cleanly', hint: 'water, mangrove, cropland, bare_urban.', verify: (_c, out) => out.includes("['water', 'mangrove', 'cropland', 'bare_urban']") },
      { id: 'e12-c2', label: 'Exposes mangrove recall = 0.5 in per-class audit', hint: '1 of 2 true mangrove samples predicted as cropland.', verify: (_c, out) => out.includes("'mangrove': 0.5") },
      { id: 'e12-c3', label: 'Reports water and bare_urban accuracy = 1.0', hint: 'Both water and bare_urban match 100%.', verify: (_c, out) => out.includes("'water': 1.0") && out.includes("'bare_urban': 1.0") },
    ],
    quizzes: [
      {
        id: 'e12-q1',
        question: 'Why do citizen-science biodiversity databases often show dense sightings near highways and sparse sightings in deep wetlands?',
        options: ['Observer sampling bias—people log species where physical access is easiest', 'Wetlands contain zero biodiversity', 'Animals prefer asphalt', 'Satellites only scan roads'],
        correctIndex: 0,
        explanation: 'Accessibility bias concentrates records near roads and towns rather than reflecting true species density.',
      },
      {
        id: 'e12-q2',
        question: 'Why must a mangrove land-cover classifier report per-class accuracy in addition to overall accuracy?',
        options: ['High overall accuracy on dominant water/urban pixels can mask severe under-detection of rare mangrove habitats', 'Overall accuracy is always 0%', 'Decision trees cannot compute overall accuracy', 'Per-class metrics need no test labels'],
        correctIndex: 0,
        explanation: 'Rare ecologically vital classes must be audited individually.',
      },
      {
        id: 'e12-q3',
        question: 'In a `(NDVI, moisture)` decision tree, why does adding a moisture feature help separate coastal mangroves from upland cropland?',
        options: ['Both have high NDVI, but coastal mangroves sit in wet tidal soils with significantly higher moisture', 'Cropland has negative NDVI', 'Moisture replaces Red and NIR bands', 'Mangroves grow only in dry sand'],
        correctIndex: 0,
        explanation: 'Combining spectral greenness (NDVI) with wetland moisture resolves overlap between dense crops and mangroves.',
      },
      {
        id: 'e12-q4',
        question: 'What is the danger of treating zero recorded sightings in an under-surveyed forest as confirmed species absence?',
        options: ['Conservation planners may mistakenly de-prioritize a vital habitat that simply lacked observers', 'It speeds up training', 'It fixes class imbalance', 'It eliminates cloud cover'],
        correctIndex: 0,
        explanation: 'Absence of observations is not evidence of absence under uneven survey effort.',
      },
    ],
    proofNote: 'Effective conservation AI audits every habitat class individually and explicitly accounts for observer sampling bias.',
  },
  13: {
    week: 13,
    summary:
      'Audit regional fairness disparities across communities, protect sensitive species privacy, evaluate Green AI compute-energy trade-offs, anticipate climate distribution shift, and author transparent environmental Model Cards with human oversight.',
    concepts: [
      {
        heading: 'Regional Fairness, Consent & Sensitive-Species Privacy',
        body: 'Environmental datasets are unevenly distributed: wealthy urban centers often have dense sensor networks while rural coastal communities have sparse coverage. Always audit **regional fairness gaps** (`max(site_acc) - min(site_acc)`) so models do not silently under-serve vulnerable communities.',
        bullets: [
          'Privacy & biodiversity security: NEVER publish exact GPS coordinates of endangered or poached wildlife.',
          'Community consent: document data ownership and obtain informed permission for community-collected datasets.',
        ],
      },
      {
        heading: 'Green AI: Weighing Accuracy Against Energy & Carbon Footprint',
        body: 'Training and serving massive AI models consumes substantial electricity, water for datacenter cooling, and embodied hardware carbon. **Green AI** treats energy (`Wh`), model size (`MB`), and inference latency as first-class criteria alongside accuracy.',
        callout: 'Worked trade-off: if `SmallTree` reaches 86% accuracy at `0.4 Wh` while `HugeNet` reaches 88% at `45.0 Wh`, `SmallTree` uses **112× less energy** and runs offline on a student\'s phone!',
      },
      {
        heading: 'Distribution Shift, Model Cards & Responsible Generative AI',
        body: 'Climate change introduces **distribution shift**—unprecedented rainfall intensities outside historical training ranges can cause legacy models to extrapolate wildly. Every environmental model must ship with a transparent **Model Card** specifying intended use, provenance, baseline comparisons, regional errors, limitations, and human-in-the-loop review requirements.',
      },
    ],
    animationTitle: 'Green AI Efficiency & Regional Fairness Audit',
    animationSubtitle: 'Measuring site disparity and selecting the greenest model meeting an 85% accuracy floor.',
    animationSteps: [
      { label: '1. Audit Sites', nodes: ['Coastal: 0.91', 'Delta: 0.85', 'Upland: 0.78', 'Gap = 0.13'], active: 3, detail: 'Disaggregating accuracy by region reveals a 13% under-performance in Upland sites.', formula: '0.91 - 0.78 = 0.13' },
      { label: '2. Filter Floor', nodes: ['TinyRule (72% X)', 'SmallTree (86% ✓)', 'HugeNet (88% ✓)'], active: 1, detail: 'Keep only candidates meeting the minimum 85% accuracy floor.', formula: 'accuracy >= 0.85' },
      { label: '3. Green Choice', nodes: ['SmallTree: 0.4 Wh', 'HugeNet: 45.0 Wh', '112x Less Energy ✓'], active: 0, detail: 'SmallTree delivers near-identical accuracy with >100x lower energy footprint.', formula: 'min(energy_wh) -> SmallTree' },
      { label: '4. Model Card', nodes: ['Provenance & Limits', 'Shift Monitoring', 'Human Oversight ✓'], active: 2, detail: 'Publish an honest Model Card documenting ethics, energy, and review gates.', formula: 'Responsible AI ✓' },
    ],
    labPrompt:
      'Audit regional accuracy disparity across three monitoring zones and select the lowest-energy Green AI model meeting an 85% accuracy floor.',
    starterCode: `sites = {"Coastal": 0.91, "Upland": 0.78, "Delta": 0.85}
gap = round(max(sites.values()) - min(sites.values()), 4)
models = [
    {"name": "SmallTree", "accuracy": 0.86, "energy_wh": 0.4},
    {"name": "HugeNet",   "accuracy": 0.88, "energy_wh": 45.0},
    {"name": "TinyRule",  "accuracy": 0.72, "energy_wh": 0.05},
]
eligible = [m for m in models if m["accuracy"] >= 0.85]
best = min(eligible, key=lambda m: m["energy_wh"])
ratio = round(45.0 / best["energy_wh"], 1)
print("Regional fairness gap:", gap)
print(f"Selected Green AI model: {best['name']} ({ratio}x less energy than HugeNet)")
`,
    labChecks: [
      { id: 'e13-c1', label: 'Computes Regional fairness gap: 0.13', hint: '0.91 - 0.78 = 0.13.', verify: (_c, out) => out.includes('Regional fairness gap: 0.13') },
      { id: 'e13-c2', label: 'Selects SmallTree (112.5x less energy than HugeNet)', hint: '45.0 / 0.4 = 112.5x.', verify: (_c, out) => out.includes('SmallTree (112.5x less energy than HugeNet)') },
      { id: 'e13-c3', label: 'Filters models by accuracy >= 0.85', hint: 'Exclude TinyRule (0.72).', verify: (c) => c.includes('0.85') },
    ],
    quizzes: [
      {
        id: 'e13-q1',
        question: 'What is the core engineering principle of Green AI?',
        options: ['Evaluating compute energy, carbon cost, and model size alongside predictive accuracy', 'Always choosing the largest possible deep neural network', 'Coloring charts green', 'Skipping validation'],
        correctIndex: 0,
        explanation: 'Green AI weighs marginal accuracy improvements against environmental compute costs.',
      },
      {
        id: 'e13-q2',
        question: 'Why must exact GPS coordinates of endangered species be obfuscated before publishing an open biodiversity dataset?',
        options: ['To prevent wildlife poaching and habitat disturbance', 'To save 4 bytes per row', 'Because GeoPandas rejects GPS', 'To raise NDVI'],
        correctIndex: 0,
        explanation: 'Precise public coordinates of rare wildlife can be exploited by poachers.',
      },
      {
        id: 'e13-q3',
        question: 'What is "distribution shift" in climate and flood AI?',
        options: ['When future environmental conditions (e.g., unprecedented extreme rainfall) diverge from the historical distribution used to train the model', 'Moving a CSV to another folder', 'Renaming a column', 'Switching from MAE to RMSE'],
        correctIndex: 0,
        explanation: 'Under climate change, historical training distributions can become stale, requiring continuous monitoring.',
      },
      {
        id: 'e13-q4',
        question: 'What does a regional fairness gap of `0.24` (`92%` urban vs `68%` rural coastal accuracy) reveal?',
        options: ['The model performs unevenly across communities and needs targeted data collection or calibration for under-served rural sites', 'The model is ready for immediate city-wide deployment', 'Urban accuracy is too low', 'Fairness is irrelevant in hydrology'],
        correctIndex: 0,
        explanation: 'Disaggregating errors by region uncovers hidden inequalities masked by overall averages.',
      },
    ],
    proofNote: 'An environmental AI system is only truly sustainable when its fairness, privacy, and energy footprint are audited honestly.',
  },
  14: {
    week: 14,
    summary:
      'Deliver and defend a reproducible Environmental AI Capstone Prototype (12%) uniting data provenance, baselines, spatial/temporal validation, uncertainty, and a complete Model Card, and prepare for the 70% Final Examination.',
    concepts: [
      {
        heading: 'End-to-End Capstone Architecture & 5-Part Rubric',
        body: 'Select one focused application—flood-risk screening, pollution anomaly detection, mangrove/vegetation NDVI change, or waste classification—and build a reproducible Python prototype from raw data to Model Card.',
        bullets: [
          'Capstone Rubric: Problem & Data Provenance (20%) · Baselines & Methods (25%) · Spatial/Temporal Evaluation (25%) · Reproducibility (15%) · Communication & Ethics (15%).',
          'Unified Course Rubric: 12% Weekly Labs · 6% Mid-Course Exam · 12% Capstone · 70% Final Examination.',
        ],
      },
      {
        heading: 'Reproducibility, Model Card Checklist & Academic Integrity',
        body: 'A complete Model Card MUST document five non-negotiable items: clear problem framing, data provenance & license, baseline vs. model metric comparison, honest limitations & uncertainty, and an explicit statement that **teaching prototypes are NOT operational warning systems**.',
        bullets: [
          'Preserve untouched raw data subsets, seed random splits, and attribute every external dataset or library honestly.',
        ],
      },
      {
        heading: 'Oral Defense & Final Examination (70%) Preparation',
        body: 'For your live defense and 70% Final Exam, be ready to compute NDVI, Haversine distance, precision/recall/F1, and persistence MAE by hand; justify why you chose a site-based or chronological split; diagnose look-alikes and sampling bias; and explain Green AI trade-offs clearly.',
        callout: 'Complete the Capstone & Model Card Studio (12%) and Final Mock Exam (70%) in the left sidebar and export your Markdown Transcript from the Dashboard!',
      },
    ],
    animationTitle: 'Environmental AI Capstone & Oral Defense Verification',
    animationSubtitle: 'Auditing all five rubric pillars before final submission and examination.',
    animationSteps: [
      { label: '1. Data & Provenance', nodes: ['Raw Copy Intact', 'SI Units & License', 'Missingness Audited'], active: 0, detail: 'Document every dataset source, unit, sensor QA rule, and license.', formula: 'Problem/Data: 20%' },
      { label: '2. Honest Modeling', nodes: ['Persistence / Mean Base', 'Spatial / Temporal Split', 'Zero Leakage ✓'], active: 1, detail: 'Prove the model beats a simple baseline on unseen sites or future dates.', formula: 'Methods + Eval: 50%' },
      { label: '3. Reproducibility', nodes: ['Clean Python Script', 'Deterministic Output', 'Labelled Charts ✓'], active: 2, detail: 'Anyone can re-run the pipeline and reproduce every metric cleanly.', formula: 'Reproducibility: 15%' },
      { label: '4. Ethics & Defense', nodes: ['Complete Model Card', 'Not Official Warning', '70% Final Ready ✓'], active: 2, detail: 'Present limitations, Green AI cost, and defend design choices orally.', formula: '12/6/12/70 Ready ✓' },
    ],
    labPrompt:
      'Validate an Environmental AI Model Card dictionary against all five mandatory fields and compute the unified 12/6/12/70 weighted course score.',
    starterCode: `card = {
    "problem": "Coastal flood-risk screening",
    "data_provenance": "Open rain-gauge archive (CC-BY-4.0)",
    "baseline_metric": "Persistence MAE = 4.2 mm",
    "limitations": "Sparse rural gauges; requires hydrological agency validation",
    "not_operational_warning": True,
}
req = ["problem", "data_provenance", "baseline_metric", "limitations"]
valid = all(isinstance(card.get(k), str) and card[k].strip() for k in req) and card.get("not_operational_warning") is True
score = round(0.12 * 95 + 0.06 * 85 + 0.12 * 90 + 0.70 * 78, 2)
print("Model card valid:", valid)
print("Weighted course score:", score)
`,
    labChecks: [
      { id: 'e14-c1', label: 'Validates complete Model Card as True', hint: 'All 4 text fields + not_operational_warning=True.', verify: (_c, out) => out.includes('Model card valid: True') },
      { id: 'e14-c2', label: 'Computes unified 12/6/12/70 score = 81.9', hint: '11.4 + 5.1 + 10.8 + 54.6 = 81.9.', verify: (_c, out) => out.includes('Weighted course score: 81.9') },
      { id: 'e14-c3', label: 'Checks mandatory non-operational warning flag', hint: 'Keep not_operational_warning is True.', verify: (c) => c.includes('not_operational_warning') },
    ],
    quizzes: [
      {
        id: 'e14-q1',
        question: 'Which statement MUST appear in an Environmental AI flood-screening prototype Model Card?',
        options: ['Guaranteed 100% emergency accuracy', 'Teaching prototypes are educational tools and NOT operational early-warning systems', 'Random shuffling was used on time series', 'No baseline was evaluated'],
        correctIndex: 1,
        explanation: 'Explicit operational boundaries prevent unsafe misuse of classroom models.',
      },
      {
        id: 'e14-q2',
        question: 'Under the unified course grading rubric, what is the assessment weighting across all courses?',
        options: ['20% Labs, 10% Mid, 20% Capstone, 50% Final', '12% Labs, 6% Mid-Course Exam, 12% Capstone, 70% Final Exam', '30% Labs, 70% Final', '25% each'],
        correctIndex: 1,
        explanation: 'All courses share the unified 12% Labs, 6% Mid-Course Exam, 12% Capstone, and 70% Final Exam split.',
      },
      {
        id: 'e14-q3',
        question: 'Which five pillars make up the Environmental AI Capstone Project rubric?',
        options: ['Problem/Data 20%, Methods 25%, Evaluation 25%, Reproducibility 15%, Communication & Ethics 15%', 'Accuracy 100%', 'GPU size 50%, Charts 50%', 'Syntax 80%, Speed 20%'],
        correctIndex: 0,
        explanation: 'The capstone rubric balances provenance, methods, spatial/temporal evaluation, reproducibility, and ethics.',
      },
      {
        id: 'e14-q4',
        question: 'Why must a capstone prototype report BOTH its baseline score and its model score on the exact same held-out split?',
        options: ['Only a head-to-head comparison on identical unseen data proves whether the ML model adds genuine environmental skill', 'To double the number of charts', 'Baselines run only on training data', 'Because Python requires two metrics'],
        correctIndex: 0,
        explanation: 'Head-to-head held-out comparison against a transparent baseline is the foundation of scientific ML evaluation.',
      },
    ],
    proofNote: 'Reproducibility, honest baselines, spatial/temporal rigour, and ethical humility define great Environmental AI.',
  },
};
