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
    title: 'Graded Lab 01: Environmental Dataset Inspector & Missing-Value Summary',
    prompt:
      'Implement `inspect_rainfall(records)` where `records` is a list of dicts `{"date": str, "rain_mm": float | None}`. Return a dict `{"valid_count": int, "missing_count": int, "total_mm": float}` rounding `total_mm` to 2 decimals (ignoring `None` or negative values as missing).',
    starterCode: `def inspect_rainfall(records):
    # TODO: count valid (>= 0) vs missing (None or < 0) readings and sum valid rain_mm
    return {"valid_count": 0, "missing_count": 0, "total_mm": 0.0}
`,
    referenceSolution: `def inspect_rainfall(records):
    valid = [r["rain_mm"] for r in records if r.get("rain_mm") is not None and r["rain_mm"] >= 0]
    missing = len(records) - len(valid)
    return {
        "valid_count": len(valid),
        "missing_count": missing,
        "total_mm": round(sum(valid), 2),
    }
`,
    hints: [
      'Filter `records` for entries where `r.get("rain_mm") is not None and r["rain_mm"] >= 0`.',
      'Missing count is `len(records) - len(valid)`; round `sum(valid)` to 2 decimal places.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes valid count and total rainfall cleanly',
        weight: 40,
        assertionCode:
          'res = inspect_rainfall([{"date":"d1","rain_mm":12.4},{"date":"d2","rain_mm":0.0},{"date":"d3","rain_mm":7.6}])\nassert res == {"valid_count": 3, "missing_count": 0, "total_mm": 20.0}',
      },
      {
        id: 't2',
        label: 'Counts None entries as missing without crashing',
        weight: 30,
        assertionCode:
          'res = inspect_rainfall([{"date":"d1","rain_mm":5.5},{"date":"d2","rain_mm":None},{"date":"d3","rain_mm":4.5}])\nassert res == {"valid_count": 2, "missing_count": 1, "total_mm": 10.0}',
      },
      {
        id: 't3',
        label: 'Hidden: treats negative sentinel (-999) as missing and handles empty input',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert inspect_rainfall([{"date":"d1","rain_mm":-999},{"date":"d2","rain_mm":3.25}]) == {"valid_count": 1, "missing_count": 1, "total_mm": 3.25}\nassert inspect_rainfall([]) == {"valid_count": 0, "missing_count": 0, "total_mm": 0.0}',
      },
    ],
  },
  2: {
    week: 2,
    title: 'Graded Lab 02: Monthly Rainfall Aggregation & Seasonal Climate Baseline',
    prompt:
      'Implement `monthly_climate_summary(rows)` where each row is `{"month": str, "rain_mm": float, "temp_c": float}`. Return a dict mapping each `month` to `{"rain_total": float, "temp_mean": float}` rounded to 2 decimal places.',
    starterCode: `def monthly_climate_summary(rows):
    # TODO: aggregate rain_total and temp_mean per month (rounded to 2 decimals)
    return {}
`,
    referenceSolution: `def monthly_climate_summary(rows):
    grouped = {}
    for r in rows:
        m = r["month"]
        grouped.setdefault(m, {"rains": [], "temps": []})
        grouped[m]["rains"].append(r["rain_mm"])
        grouped[m]["temps"].append(r["temp_c"])
    out = {}
    for m, g in grouped.items():
        out[m] = {
            "rain_total": round(sum(g["rains"]), 2),
            "temp_mean": round(sum(g["temps"]) / len(g["temps"]), 2),
        }
    return out
`,
    hints: [
      'Group rows by `r["month"]`, collecting lists of `rain_mm` and `temp_c`.',
      'For each month, compute `round(sum(rains), 2)` and `round(sum(temps) / len(temps), 2)`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Aggregates monthly rainfall totals and mean temperature',
        weight: 40,
        assertionCode:
          'rows = [{"month":"Jul","rain_mm":40.0,"temp_c":26.0},{"month":"Jul","rain_mm":60.0,"temp_c":28.0}]\nassert monthly_climate_summary(rows) == {"Jul": {"rain_total": 100.0, "temp_mean": 27.0}}',
      },
      {
        id: 't2',
        label: 'Handles multiple distinct wet and dry months',
        weight: 30,
        assertionCode:
          'rows = [{"month":"Jan","rain_mm":5.0,"temp_c":31.0},{"month":"Aug","rain_mm":120.5,"temp_c":25.0},{"month":"Aug","rain_mm":80.5,"temp_c":26.0}]\nres = monthly_climate_summary(rows)\nassert res["Jan"] == {"rain_total": 5.0, "temp_mean": 31.0} and res["Aug"] == {"rain_total": 201.0, "temp_mean": 25.5}',
      },
      {
        id: 't3',
        label: 'Hidden: handles rounding and empty dataset',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert monthly_climate_summary([{"month":"May","rain_mm":10.11,"temp_c":27.0},{"month":"May","rain_mm":10.12,"temp_c":28.0},{"month":"May","rain_mm":10.13,"temp_c":29.5}]) == {"May": {"rain_total": 30.36, "temp_mean": 28.17}}\nassert monthly_climate_summary([]) == {}',
      },
    ],
  },
  3: {
    week: 3,
    title: 'Graded Lab 03: Held-Out Linear Regression vs. Mean Baseline (MAE)',
    prompt:
      'Implement `mean_baseline_mae(y_train, y_test)` (predicting `mean(y_train)` for every test point) and `simple_ols_mae(x_train, y_train, x_test, y_test)` fitting ordinary least squares `y = m*x + b` strictly on training data and returning held-out MAE rounded to 4 decimals.',
    starterCode: `def mean_baseline_mae(y_train, y_test):
    # TODO: predict mean(y_train) on y_test and return MAE rounded to 4 decimals
    return -1.0

def simple_ols_mae(x_train, y_train, x_test, y_test):
    # TODO: fit y = m*x + b on train only and return MAE on test rounded to 4 decimals
    return -1.0
`,
    referenceSolution: `def mean_baseline_mae(y_train, y_test):
    pred = sum(y_train) / len(y_train)
    mae = sum(abs(y - pred) for y in y_test) / len(y_test)
    return round(mae, 4)

def simple_ols_mae(x_train, y_train, x_test, y_test):
    mx = sum(x_train) / len(x_train)
    my = sum(y_train) / len(y_train)
    num = sum((x - mx) * (y - my) for x, y in zip(x_train, y_train))
    den = sum((x - mx) ** 2 for x in x_train)
    m = num / den if den != 0 else 0.0
    b = my - m * mx
    mae = sum(abs(y - (m * x + b)) for x, y in zip(x_test, y_test)) / len(y_test)
    return round(mae, 4)
`,
    hints: [
      'For OLS: `m = sum((x - mx)*(y - my)) / sum((x - mx)**2)` and `b = my - m * mx`, using ONLY `x_train, y_train`.',
      'Compute MAE on held-out pairs `(x_test, y_test)` and return `round(mae, 4)`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes held-out mean baseline MAE accurately',
        weight: 35,
        assertionCode: 'assert abs(mean_baseline_mae([10.0, 20.0, 30.0], [15.0, 25.0]) - 5.0) < 1e-6',
      },
      {
        id: 't2',
        label: 'Fits exact linear relationship on train and achieves 0 MAE on clean test',
        weight: 35,
        assertionCode: 'assert simple_ols_mae([1, 2, 3, 4], [3, 5, 7, 9], [5, 6], [11, 13]) == 0.0',
      },
      {
        id: 't3',
        label: 'Hidden: beats mean baseline on noisy environmental trend without test leakage',
        hidden: true,
        weight: 30,
        assertionCode:
          'b_mae = mean_baseline_mae([2, 4, 6, 8], [10.5, 12.5])\no_mae = simple_ols_mae([1, 2, 3, 4], [2, 4, 6, 8], [5, 6], [10.5, 12.5])\nassert abs(b_mae - 6.5) < 1e-6 and abs(o_mae - 0.5) < 1e-6',
      },
    ],
  },
  4: {
    week: 4,
    title: 'Graded Lab 04: IoT Sensor Quality Assurance & Range Flagging',
    prompt:
      'Implement `flag_sensor_readings(readings)` where each item is `{"id": str, "temp_c": float | None, "turbidity_ntu": float | None}`. Return a list of `id`s whose reading is invalid: missing (`None`), temperature outside `[-10.0, 55.0]`, or turbidity outside `[0.0, 1000.0]`.',
    starterCode: `def flag_sensor_readings(readings):
    # TODO: return list of IDs with missing or out-of-range temp_c/turbidity_ntu
    return []
`,
    referenceSolution: `def flag_sensor_readings(readings):
    flagged = []
    for r in readings:
        t = r.get("temp_c")
        tb = r.get("turbidity_ntu")
        if t is None or tb is None or not (-10.0 <= t <= 55.0) or not (0.0 <= tb <= 1000.0):
            flagged.append(r["id"])
    return flagged
`,
    hints: [
      'Check `t is None or tb is None` first before numeric range comparisons.',
      'Valid bounds are `-10.0 <= t <= 55.0` and `0.0 <= tb <= 1000.0`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Flags missing None and negative turbidity readings',
        weight: 40,
        assertionCode:
          'data = [{"id":"s1","temp_c":28.5,"turbidity_ntu":12.0},{"id":"s2","temp_c":None,"turbidity_ntu":5.0},{"id":"s3","temp_c":29.0,"turbidity_ntu":-2.0}]\nassert flag_sensor_readings(data) == ["s2", "s3"]',
      },
      {
        id: 't2',
        label: 'Flags extreme impossible sensor spikes (>55°C or >1000 NTU)',
        weight: 30,
        assertionCode:
          'data = [{"id":"s1","temp_c":99.0,"turbidity_ntu":10.0},{"id":"s2","temp_c":25.0,"turbidity_ntu":1500.0}]\nassert flag_sensor_readings(data) == ["s1", "s2"]',
      },
      {
        id: 't3',
        label: 'Hidden: accepts exact boundary values (-10, 55, 0, 1000)',
        hidden: true,
        weight: 30,
        assertionCode:
          'data = [{"id":"b1","temp_c":-10.0,"turbidity_ntu":0.0},{"id":"b2","temp_c":55.0,"turbidity_ntu":1000.0},{"id":"b3","temp_c":-10.1,"turbidity_ntu":10.0}]\nassert flag_sensor_readings(data) == ["b3"]',
      },
    ],
  },
  5: {
    week: 5,
    title: 'Graded Lab 05: Leakage-Free Lag Features & Train-Only Min-Max Scaling',
    prompt:
      'Implement `build_lag_pairs(series)` returning `(X_lag1, y_next)` where `X_lag1 = series[:-1]` and `y_next = series[1:]` (no future leakage!), and `scale_train_test(train_vals, test_vals)` fitting min-max scaling strictly on `train_vals` and applying it to both `train_vals` and `test_vals` (rounded to 4 decimals).',
    starterCode: `def build_lag_pairs(series):
    # TODO: return (series[:-1], series[1:]) so each feature uses only past values
    return ([], [])

def scale_train_test(train_vals, test_vals):
    # TODO: fit min & max on train_vals ONLY, then scale both train and test (4 decimals)
    return ([], [])
`,
    referenceSolution: `def build_lag_pairs(series):
    if len(series) < 2:
        return ([], [])
    return (list(series[:-1]), list(series[1:]))

def scale_train_test(train_vals, test_vals):
    lo = min(train_vals)
    hi = max(train_vals)
    span = hi - lo
    if span == 0:
        return ([0.0 for _ in train_vals], [0.0 for _ in test_vals])
    tr = [round((v - lo) / span, 4) for v in train_vals]
    te = [round((v - lo) / span, 4) for v in test_vals]
    return (tr, te)
`,
    hints: [
      'Lag-1 uses `series[t-1]` to predict `series[t]`, i.e. `(list(series[:-1]), list(series[1:]))`.',
      'Compute `lo = min(train_vals)` and `hi = max(train_vals)` strictly on `train_vals` — test values outside `[lo, hi]` may scale below 0 or above 1, which is expected without leakage!',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Constructs causal lag-1 feature/target pairs',
        weight: 35,
        assertionCode: 'assert build_lag_pairs([10, 15, 25, 20]) == ([10, 15, 25], [15, 25, 20])',
      },
      {
        id: 't2',
        label: 'Fits min-max scaler strictly on training split without test leakage',
        weight: 35,
        assertionCode: 'tr, te = scale_train_test([10.0, 20.0, 30.0], [25.0, 40.0])\nassert tr == [0.0, 0.5, 1.0] and te == [0.75, 1.5]',
      },
      {
        id: 't3',
        label: 'Hidden: handles constant training series and short input safely',
        hidden: true,
        weight: 30,
        assertionCode: 'assert build_lag_pairs([5]) == ([], [])\nassert scale_train_test([7.0, 7.0], [9.0]) == ([0.0, 0.0], [0.0])',
      },
    ],
  },
  6: {
    week: 6,
    title: 'Graded Lab 06: Supervised Environmental Metrics (RMSE, Precision, Recall)',
    prompt:
      'Implement `compute_rmse(y_true, y_pred)` returning RMSE rounded to 4 decimals, and `binary_metrics(y_true, y_pred)` returning `{"tp", "fp", "fn", "tn", "precision", "recall"}` (with `precision`/`recall` rounded to 4 decimals, `0.0` if denominator is 0).',
    starterCode: `import math

def compute_rmse(y_true, y_pred):
    # TODO: return sqrt(mean((y_true - y_pred)^2)) rounded to 4 decimals
    return -1.0

def binary_metrics(y_true, y_pred):
    # TODO: compute tp, fp, fn, tn, precision, recall
    return {}
`,
    referenceSolution: `import math

def compute_rmse(y_true, y_pred):
    mse = sum((a - b) ** 2 for a, b in zip(y_true, y_pred)) / len(y_true)
    return round(math.sqrt(mse), 4)

def binary_metrics(y_true, y_pred):
    tp = sum(1 for a, b in zip(y_true, y_pred) if a == 1 and b == 1)
    fp = sum(1 for a, b in zip(y_true, y_pred) if a == 0 and b == 1)
    fn = sum(1 for a, b in zip(y_true, y_pred) if a == 1 and b == 0)
    tn = sum(1 for a, b in zip(y_true, y_pred) if a == 0 and b == 0)
    prec = round(tp / (tp + fp), 4) if (tp + fp) > 0 else 0.0
    rec = round(tp / (tp + fn), 4) if (tp + fn) > 0 else 0.0
    return {"tp": tp, "fp": fp, "fn": fn, "tn": tn, "precision": prec, "recall": rec}
`,
    hints: [
      'RMSE = `math.sqrt(sum((a - b)**2 for a, b in zip(y_true, y_pred)) / len(y_true))`.',
      'Precision = `tp / (tp + fp)` and Recall = `tp / (tp + fn)` (guard zero denominators!).',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes RMSE accurately',
        weight: 35,
        assertionCode: 'assert compute_rmse([10, 20, 30], [10, 23, 26]) == round((25/3)**0.5, 4)',
      },
      {
        id: 't2',
        label: 'Computes confusion counts, precision, and recall',
        weight: 35,
        assertionCode:
          'm = binary_metrics([1, 1, 0, 0, 1], [1, 0, 1, 0, 1])\nassert m == {"tp": 2, "fp": 1, "fn": 1, "tn": 1, "precision": 0.6667, "recall": 0.6667}',
      },
      {
        id: 't3',
        label: 'Hidden: guards zero positive predictions without ZeroDivisionError',
        hidden: true,
        weight: 30,
        assertionCode:
          'm = binary_metrics([1, 0, 0], [0, 0, 0])\nassert m["precision"] == 0.0 and m["recall"] == 0.0 and m["fn"] == 1',
      },
    ],
  },
  7: {
    week: 7,
    title: 'Graded Lab 07: Z-Score Sensor Anomaly Detector & Alert Evaluation',
    prompt:
      'Implement `detect_zscore_anomalies(values, z_thresh=2.5)` computing population mean and std of `values` and returning sorted indices `i` where `abs(values[i] - mean) / std >= z_thresh` (return `[]` if `std == 0`).',
    starterCode: `import math

def detect_zscore_anomalies(values, z_thresh=2.5):
    # TODO: return indices whose absolute z-score >= z_thresh (empty if std == 0)
    return []
`,
    referenceSolution: `import math

def detect_zscore_anomalies(values, z_thresh=2.5):
    if not values:
        return []
    mean = sum(values) / len(values)
    var = sum((v - mean) ** 2 for v in values) / len(values)
    std = math.sqrt(var)
    if std == 0:
        return []
    return [i for i, v in enumerate(values) if abs(v - mean) / std >= z_thresh]
`,
    hints: [
      'Compute population standard deviation: `std = math.sqrt(sum((v - mean)**2 for v in values) / len(values))`.',
      'Return `[i for i, v in enumerate(values) if abs(v - mean) / std >= z_thresh]`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Detects injected sensor spike accurately',
        weight: 40,
        assertionCode: 'assert detect_zscore_anomalies([20, 21, 19, 20, 21, 20, 19, 20, 21, 95], 2.5) == [9]',
      },
      {
        id: 't2',
        label: 'Returns empty list on clean stable sensor series',
        weight: 30,
        assertionCode: 'assert detect_zscore_anomalies([25.0, 25.2, 24.8, 25.1, 24.9], 2.5) == []',
      },
      {
        id: 't3',
        label: 'Hidden: handles constant series (std == 0) and custom threshold',
        hidden: true,
        weight: 30,
        assertionCode: 'assert detect_zscore_anomalies([10, 10, 10], 2.0) == []\nassert detect_zscore_anomalies([10, 10, 10, 10, 10, 40], 2.0) == [5]',
      },
    ],
  },
  8: {
    week: 8,
    title: 'Graded Lab 08: Geospatial Haversine Distance & Site-Based Split',
    prompt:
      'Implement `haversine_km(lat1, lon1, lat2, lon2)` using Earth radius `6371.0` km (rounded to 2 decimals), and `site_based_split(records, test_sites)` returning `(train_rows, test_rows)` separated strictly by `r["site_id"] in test_sites` to avoid spatial leakage.',
    starterCode: `import math

def haversine_km(lat1, lon1, lat2, lon2):
    # TODO: compute great-circle distance in km (R = 6371.0) rounded to 2 decimals
    return -1.0

def site_based_split(records, test_sites):
    # TODO: partition records into (train, test) where test has site_id in test_sites
    return ([], [])
`,
    referenceSolution: `import math

def haversine_km(lat1, lon1, lat2, lon2):
    R = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * R * math.asin(math.sqrt(a)), 2)

def site_based_split(records, test_sites):
    tset = set(test_sites)
    train = [r for r in records if r["site_id"] not in tset]
    test = [r for r in records if r["site_id"] in tset]
    return (train, test)
`,
    hints: [
      'Convert degrees to radians with `math.radians(...)` before applying the Haversine formula.',
      'Convert `test_sites` to a `set` so `site_id` membership checks are O(1) and zero sites overlap between train and test.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes 0 km for identical points and ~111.19 km per degree latitude',
        weight: 40,
        assertionCode: 'assert haversine_km(5.0, 6.0, 5.0, 6.0) == 0.0\nassert abs(haversine_km(0.0, 0.0, 1.0, 0.0) - 111.19) < 0.2',
      },
      {
        id: 't2',
        label: 'Separates monitoring stations cleanly by site_id with zero overlap',
        weight: 30,
        assertionCode:
          'rows = [{"site_id":"A","v":1},{"site_id":"B","v":2},{"site_id":"A","v":3}]\ntr, te = site_based_split(rows, ["B"])\nassert len(tr) == 2 and len(te) == 1 and all(r["site_id"]=="A" for r in tr)',
      },
      {
        id: 't3',
        label: 'Hidden: verifies long-distance Haversine accuracy',
        hidden: true,
        weight: 30,
        assertionCode: 'assert abs(haversine_km(4.97, 6.10, 6.52, 3.38) - 347.1) < 2.0',
      },
    ],
  },
  9: {
    week: 9,
    title: 'Graded Lab 09: Cloud-Masked NDVI & Vegetation Change Detection',
    prompt:
      'Implement `compute_ndvi(nir, red, cloud_mask)` returning a list where masked pixels (`cloud_mask[i] == True`) or zero-sum pixels (`nir + red == 0`) yield `None`, and valid pixels yield `round((nir - red) / (nir + red), 4)`.',
    starterCode: `def compute_ndvi(nir, red, cloud_mask):
    # TODO: return None for cloud-masked or (nir+red==0) pixels, else round((nir-red)/(nir+red), 4)
    return []
`,
    referenceSolution: `def compute_ndvi(nir, red, cloud_mask):
    out = []
    for n, r, cloudy in zip(nir, red, cloud_mask):
        if cloudy or (n + r) == 0:
            out.append(None)
        else:
            out.append(round((n - r) / (n + r), 4))
    return out
`,
    hints: [
      'Iterate in lockstep with `zip(nir, red, cloud_mask)`.',
      'If `cloudy or (n + r) == 0`, append `None`; otherwise append `round((n - r) / (n + r), 4)`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes NDVI accurately for dense vegetation and water pixels',
        weight: 40,
        assertionCode: 'assert compute_ndvi([0.8, 0.1], [0.2, 0.3], [False, False]) == [0.6, -0.5]',
      },
      {
        id: 't2',
        label: 'Masks cloudy pixels as None',
        weight: 30,
        assertionCode: 'assert compute_ndvi([0.7, 0.9], [0.2, 0.8], [False, True]) == [0.5556, None]',
      },
      {
        id: 't3',
        label: 'Hidden: guards zero denominator (nir == 0 and red == 0)',
        hidden: true,
        weight: 30,
        assertionCode: 'assert compute_ndvi([0.0, 0.5], [0.0, 0.5], [False, False]) == [None, 0.0]',
      },
    ],
  },
  10: {
    week: 10,
    title: 'Graded Lab 10: Chronological Persistence Baseline for Flood / Rainfall',
    prompt:
      'Implement `chronological_split(series, train_ratio=0.7)` splitting in strict time order (no shuffling!), and `persistence_mae(series)` evaluating the naive next-day persistence forecast `y_hat[t] = series[t-1]` rounded to 4 decimals.',
    starterCode: `def chronological_split(series, train_ratio=0.7):
    # TODO: split series in strict chronological order using int(len(series) * train_ratio)
    return ([], [])

def persistence_mae(series):
    # TODO: compute MAE of predicting series[t-1] for series[t] (rounded to 4 decimals)
    return -1.0
`,
    referenceSolution: `def chronological_split(series, train_ratio=0.7):
    cut = int(len(series) * train_ratio)
    return (list(series[:cut]), list(series[cut:]))

def persistence_mae(series):
    if len(series) < 2:
        return 0.0
    errs = [abs(series[i] - series[i - 1]) for i in range(1, len(series))]
    return round(sum(errs) / len(errs), 4)
`,
    hints: [
      'Use `cut = int(len(series) * train_ratio)` and slice `series[:cut], series[cut:]` without shuffling.',
      'Persistence error at step `i` is `abs(series[i] - series[i - 1])` for `i` in `1..len-1`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Preserves strict chronological order in train/test split',
        weight: 35,
        assertionCode: 'tr, te = chronological_split([1,2,3,4,5,6,7,8,9,10], 0.7)\nassert tr == [1,2,3,4,5,6,7] and te == [8,9,10]',
      },
      {
        id: 't2',
        label: 'Computes next-day persistence baseline MAE accurately',
        weight: 35,
        assertionCode: 'assert persistence_mae([10.0, 14.0, 12.0, 18.0]) == 4.0',
      },
      {
        id: 't3',
        label: 'Hidden: handles constant series (0 MAE) and single-element series',
        hidden: true,
        weight: 30,
        assertionCode: 'assert persistence_mae([5.0, 5.0, 5.0]) == 0.0 and persistence_mae([5.0]) == 0.0',
      },
    ],
  },
  11: {
    week: 11,
    title: 'Graded Lab 11: Imbalanced Oil-Spill Alert Threshold & F1 Evaluator',
    prompt:
      'Implement `evaluate_alert_threshold(probs, labels, threshold)` converting probabilities `>= threshold` into positive spill alerts (`1`) and returning `{"precision", "recall", "f1", "false_alarms"}` rounded to 4 decimals.',
    starterCode: `def evaluate_alert_threshold(probs, labels, threshold):
    # TODO: classify p >= threshold as 1, compute precision, recall, f1, false_alarms
    return {}
`,
    referenceSolution: `def evaluate_alert_threshold(probs, labels, threshold):
    preds = [1 if p >= threshold else 0 for p in probs]
    tp = sum(1 for y, p in zip(labels, preds) if y == 1 and p == 1)
    fp = sum(1 for y, p in zip(labels, preds) if y == 0 and p == 1)
    fn = sum(1 for y, p in zip(labels, preds) if y == 1 and p == 0)
    prec = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    rec = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
    return {
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1": round(f1, 4),
        "false_alarms": fp,
    }
`,
    hints: [
      'Generate `preds = [1 if p >= threshold else 0 for p in probs]` and count `tp`, `fp`, `fn`.',
      'F1 = `2 * prec * rec / (prec + rec)` when `prec + rec > 0`, else `0.0`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes precision, recall, F1, and false alarms at threshold 0.5',
        weight: 40,
        assertionCode:
          'res = evaluate_alert_threshold([0.9, 0.6, 0.4, 0.1, 0.8], [1, 0, 1, 0, 1], 0.5)\nassert res == {"precision": 0.6667, "recall": 0.6667, "f1": 0.6667, "false_alarms": 1}',
      },
      {
        id: 't2',
        label: 'Shows trade-off when raising threshold to 0.75 (0 false alarms)',
        weight: 30,
        assertionCode:
          'res = evaluate_alert_threshold([0.9, 0.6, 0.4, 0.1, 0.8], [1, 0, 1, 0, 1], 0.75)\nassert res["precision"] == 1.0 and res["false_alarms"] == 0 and res["recall"] == 0.6667',
      },
      {
        id: 't3',
        label: 'Hidden: handles zero alerts gracefully (all metrics 0.0)',
        hidden: true,
        weight: 30,
        assertionCode:
          'res = evaluate_alert_threshold([0.1, 0.2], [1, 0], 0.9)\nassert res == {"precision": 0.0, "recall": 0.0, "f1": 0.0, "false_alarms": 0}',
      },
    ],
  },
  12: {
    week: 12,
    title: 'Graded Lab 12: Land-Cover Rule Classifier & Per-Class Recall Audit',
    prompt:
      'Implement `classify_landcover(ndvi, moisture)` returning `"water"` if `ndvi < 0.0`, `"mangrove"` if `ndvi >= 0.45 and moisture >= 0.5`, `"cropland"` if `ndvi >= 0.25`, else `"bare_urban"`. Also implement `per_class_accuracy(y_true, y_pred)` returning `{cls: round(correct/total, 4)}`.',
    starterCode: `def classify_landcover(ndvi, moisture):
    # TODO: classify water / mangrove / cropland / bare_urban using NDVI & moisture thresholds
    return ""

def per_class_accuracy(y_true, y_pred):
    # TODO: return dict mapping each unique true class to its recall/accuracy (4 decimals)
    return {}
`,
    referenceSolution: `def classify_landcover(ndvi, moisture):
    if ndvi < 0.0:
        return "water"
    if ndvi >= 0.45 and moisture >= 0.5:
        return "mangrove"
    if ndvi >= 0.25:
        return "cropland"
    return "bare_urban"

def per_class_accuracy(y_true, y_pred):
    totals = {}
    correct = {}
    for t, p in zip(y_true, y_pred):
        totals[t] = totals.get(t, 0) + 1
        if t == p:
            correct[t] = correct.get(t, 0) + 1
    return {cls: round(correct.get(cls, 0) / tot, 4) for cls, tot in totals.items()}
`,
    hints: [
      'Check `ndvi < 0.0` first, then `ndvi >= 0.45 and moisture >= 0.5` for `"mangrove"`, then `ndvi >= 0.25` for `"cropland"`, else `"bare_urban"`.',
      'Track total and correct counts per true class label to spot underperforming ecosystems.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Classifies all four land-cover ecosystems accurately',
        weight: 40,
        assertionCode:
          'assert classify_landcover(-0.2, 0.9) == "water"\nassert classify_landcover(0.6, 0.7) == "mangrove"\nassert classify_landcover(0.5, 0.3) == "cropland"\nassert classify_landcover(0.1, 0.2) == "bare_urban"',
      },
      {
        id: 't2',
        label: 'Computes per-class accuracy dictionary cleanly',
        weight: 30,
        assertionCode:
          'res = per_class_accuracy(["mangrove","mangrove","water","water"], ["mangrove","cropland","water","water"])\nassert res == {"mangrove": 0.5, "water": 1.0}',
      },
      {
        id: 't3',
        label: 'Hidden: verifies exact threshold boundaries (0.0, 0.45/0.5, 0.25)',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert classify_landcover(0.0, 0.5) == "bare_urban" and classify_landcover(0.45, 0.5) == "mangrove" and classify_landcover(0.25, 0.1) == "cropland"',
      },
    ],
  },
  13: {
    week: 13,
    title: 'Graded Lab 13: Green AI Efficiency & Regional Fairness Gap Audit',
    prompt:
      'Implement `regional_fairness_gap(site_scores)` returning `round(max(site_scores.values()) - min(site_scores.values()), 4)` (0.0 if empty), and `select_green_model(candidates, min_accuracy)` returning the `name` of the model with `accuracy >= min_accuracy` that has the LOWEST `energy_wh` (or `None` if none qualify).',
    starterCode: `def regional_fairness_gap(site_scores):
    # TODO: return max(site_scores) - min(site_scores) rounded to 4 decimals (0.0 if empty)
    return -1.0

def select_green_model(candidates, min_accuracy):
    # TODO: pick model name with lowest energy_wh among those with accuracy >= min_accuracy
    return None
`,
    referenceSolution: `def regional_fairness_gap(site_scores):
    if not site_scores:
        return 0.0
    vals = list(site_scores.values())
    return round(max(vals) - min(vals), 4)

def select_green_model(candidates, min_accuracy):
    eligible = [c for c in candidates if c["accuracy"] >= min_accuracy]
    if not eligible:
        return None
    best = min(eligible, key=lambda c: (c["energy_wh"], -c["accuracy"]))
    return best["name"]
`,
    hints: [
      'Fairness disparity across monitoring sites is `round(max(vals) - min(vals), 4)`.',
      'Filter `candidates` by `c["accuracy"] >= min_accuracy`, then select `min(eligible, key=lambda c: c["energy_wh"])["name"]`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes regional accuracy disparity across sites',
        weight: 35,
        assertionCode: 'assert regional_fairness_gap({"Coastal": 0.91, "Upland": 0.78, "Delta": 0.85}) == 0.13',
      },
      {
        id: 't2',
        label: 'Selects lowest-energy Green AI model meeting accuracy threshold',
        weight: 35,
        assertionCode:
          'models = [{"name":"SmallTree","accuracy":0.86,"energy_wh":0.4},{"name":"HugeNet","accuracy":0.88,"energy_wh":45.0},{"name":"TinyRule","accuracy":0.72,"energy_wh":0.05}]\nassert select_green_model(models, 0.85) == "SmallTree"',
      },
      {
        id: 't3',
        label: 'Hidden: handles no qualifying models and empty site dict',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert regional_fairness_gap({}) == 0.0\nassert select_green_model([{"name":"A","accuracy":0.7,"energy_wh":1.0}], 0.9) is None',
      },
    ],
  },
  14: {
    week: 14,
    title: 'Graded Lab 14: Capstone Model Card Validator & Course Weighted Score',
    prompt:
      'Implement `validate_model_card(card)` returning `True` iff `card` contains non-empty strings for `"problem"`, `"data_provenance"`, `"baseline_metric"`, `"limitations"`, and `card.get("not_operational_warning") is True`. Also implement `weighted_course_score(lab, mid, capstone, final)` using `12% / 6% / 12% / 70%` rounded to 2 decimals.',
    starterCode: `def validate_model_card(card):
    # TODO: verify required non-empty fields and not_operational_warning is True
    return False

def weighted_course_score(lab, mid, capstone, final):
    # TODO: return round(0.12*lab + 0.06*mid + 0.12*capstone + 0.70*final, 2)
    return 0.0
`,
    referenceSolution: `def validate_model_card(card):
    req = ["problem", "data_provenance", "baseline_metric", "limitations"]
    for k in req:
        if not isinstance(card.get(k), str) or not card[k].strip():
            return False
    return card.get("not_operational_warning") is True

def weighted_course_score(lab, mid, capstone, final):
    return round(0.12 * lab + 0.06 * mid + 0.12 * capstone + 0.70 * final, 2)
`,
    hints: [
      'Ensure each of the 4 string keys exists and has `card[k].strip() != ""`, AND `card.get("not_operational_warning") is True`.',
      'Apply the unified rubric: `0.12 * lab + 0.06 * mid + 0.12 * capstone + 0.70 * final`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Validates complete Environmental AI model card with warning disclaimer',
        weight: 40,
        assertionCode:
          'ok = {"problem":"Flood screening","data_provenance":"Open rain gauges","baseline_metric":"MAE=4.1mm","limitations":"Sparse gauges","not_operational_warning":True}\nassert validate_model_card(ok) is True',
      },
      {
        id: 't2',
        label: 'Applies unified 12% / 6% / 12% / 70% course grading weights',
        weight: 30,
        assertionCode: 'assert weighted_course_score(100, 50, 100, 70) == 76.0 and weighted_course_score(90, 80, 85, 75) == 78.3',
      },
      {
        id: 't3',
        label: 'Hidden: rejects model card missing limitations or operational warning flag',
        hidden: true,
        weight: 30,
        assertionCode:
          'bad1 = {"problem":"X","data_provenance":"Y","baseline_metric":"Z","limitations":"  ","not_operational_warning":True}\nbad2 = {"problem":"X","data_provenance":"Y","baseline_metric":"Z","limitations":"L","not_operational_warning":False}\nassert validate_model_card(bad1) is False and validate_model_card(bad2) is False',
      },
    ],
  },
};
