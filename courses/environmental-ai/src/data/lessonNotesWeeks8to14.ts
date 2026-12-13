// Deep Spoken-Style Lecturer Lesson Notes for Environmental Artificial Intelligence (Weeks 8–14, 21 cards)
// 4 rich spoken paragraphs per card, zero salutations, zero institutional branding.

export const LESSON_NOTES_WEEKS_8_TO_14: Record<number, string[][]> = {
  8: [
    // 0: Coordinates, CRS & Vector vs Raster Geospatial Models
    [
      'Environmental processes do not live in abstract tables—they unfold across real geography: rivers flow downhill through watersheds, mangroves hug tidal coastlines, and industrial plumes drift downwind. Geographic Information Systems (GIS) anchor every data row to an exact position on Earth.',
      'To map two datasets together cleanly, both MUST share a known Coordinate Reference System (CRS). Geographic coordinates like WGS84 (`EPSG:4326`) record latitude and longitude in degrees, which is great for GPS storage; projected systems like UTM flatten a local zone into meters so you can compute accurate polygon areas and buffer zones.',
      'GIS uses two complementary data models: **vector** layers represent discrete features as points (monitoring stations), lines (streams and pipelines), and polygons (watersheds and reserves), while **raster** layers represent continuous spatial fields as regular pixel grids (elevation DEMs, satellite bands, gridded rainfall).',
      'Whenever you run a spatial join in GeoPandas to link water-quality stations to their enclosing watersheds, inspect `.crs` first—a mismatched CRS is the single most common reason a spatial join returns zero matches!',
    ],
    // 1: Great-Circle Haversine Distance on a Spherical Earth
    [
      'Students coming from introductory geometry often try to compute the distance between two monitoring stations using plain Pythagoras on latitude and longitude degrees. That fails on a curved planet because lines of longitude converge from ~111 km apart at the equator all the way down to zero at the poles!',
      'The Haversine formula solves this cleanly by computing the true great-circle arc along Earth\'s curved surface (using mean Earth radius `R = 6371.0 km`). Converting degrees to radians with `math.radians()` first, you can immediately verify a useful sanity check: `1.0°` of latitude spans roughly `111.19 km`.',
      'Accurate inter-station distances matter directly in geospatial AI—whether finding the nearest upstream rain gauge, interpolating spatial rainfall, or checking whether two "independent" monitoring sites are actually sitting just 50 meters apart.',
      'Knowing how to verify great-circle distances in pure Python gives you a fast, zero-dependency sanity check before running heavy GIS libraries.',
    ],
    // 2: Spatial Autocorrelation & Site-Based Validation Splits
    [
      'Tobler\'s First Law of Geography is one of the most important principles in all of geospatial AI: "everything is related to everything else, but near things are more related than distant things." That property is called **spatial autocorrelation**.',
      'Now see what happens when an analyst ignores spatial autocorrelation and runs a standard random 80/20 train/test split on 500 water samples collected across five river stations. Samples taken 20 meters apart at the same station land on BOTH sides of the split—so the model looks like a genius (`R² = 0.96`) simply by memorizing local site conditions!',
      'The moment you deploy that model to a brand-new, unmonitored town 40 km away, accuracy collapses. The scientific fix is **site-based (or spatial-block) splitting**: hold out entire monitoring stations (`Sites(Train) ∩ Sites(Test) = ∅`) so every test evaluation genuinely measures generalization to unseen locations.',
      'An honest `R² = 0.78` on a site-separated split is infinitely more valuable to decision-makers than a leaked `0.96` on a random split.',
    ],
  ],
  9: [
    // 0: Optical vs Radar (SAR) Imagery & Spectral Resolution
    [
      'Satellites give environmental scientists eyes over vast, roadless wetlands and forests that field teams could never survey weekly. To interpret satellite products responsibly, understand the two major sensor families orbiting Earth today.',
      'Optical satellites—such as Sentinel-2 and Landsat—measure reflected sunlight across Visible (Red, Green, Blue) and Near-Infrared (NIR) spectral bands at 10 to 30 meter pixel resolution. Their weakness is physical: optical light cannot pass through clouds, which cover humid tropical coastlines for much of the wet season.',
      'Synthetic Aperture Radar (SAR)—such as Sentinel-1—solves that exact limitation by emitting its own microwave pulses and measuring surface backscatter. Microwaves penetrate thick tropical cloud decks and work day and night, making SAR indispensable for wet-season flood mapping and coastal oil-spill screening.',
      'Always evaluate a satellite source along three axes: spatial resolution (meters per pixel), spectral bands available, and temporal revisit frequency (days between overpasses).',
    ],
    // 1: Normalized Difference Vegetation Index (NDVI) & Cloud Masking
    [
      'Healthy green vegetation leaves a dramatic optical fingerprint: chlorophyll absorbs Red sunlight to drive photosynthesis, while internal leaf structure strongly reflects Near-Infrared (NIR) light. The Normalized Difference Vegetation Index captures that contrast in one elegant ratio: `NDVI = (NIR - Red) / (NIR + Red)`.',
      'Because it is normalized, NDVI always lies in `[-1, +1]`: dense healthy mangroves and forests score `+0.50` to `+0.85`, active cropland scores `+0.25` to `+0.50`, bare soil sits near `0.0` to `+0.20`, and open water absorbs NIR strongly to produce negative values (such as `-0.50`).',
      'Two practical safeguards are mandatory in every NDVI script. First, guard `(NIR + Red) == 0` on border/no-data pixels so your code never crashes with `ZeroDivisionError`.',
      'Second, ALWAYS apply the satellite\'s cloud and shadow quality mask BEFORE computing regional averages—bright white clouds have near-zero NDVI and will silently drag down your forest-health metrics if left unmasked!',
    ],
    // 2: Multi-Date Change Detection & Conceptual CNNs
    [
      'Subtracting NDVI across two dates (`ΔNDVI = NDVI_t2 - NDVI_t1`) lets you detect mangrove clearing, wildfire scars, or crop drought across hundreds of square kilometers. On our worked pixel, a drop from `+0.60` to `+0.25` (`ΔNDVI = -0.35`) immediately flags severe canopy loss.',
      'However, remote sensing evidence requires careful seasonal discipline: comparing a lush peak-rain image from August against a dry-season image from February will show large negative `ΔNDVI` simply from natural seasonal browning—NOT deforestation! Always match anniversary dates from the same season.',
      'When classifying complex textures across multi-band imagery—such as distinguishing oil-palm plantations from natural swamp forest—Convolutional Neural Networks (CNNs) slide learned spatial filters over pixel neighborhoods to capture shapes and patterns automatically.',
      'Even with deep vision models, satellite alerts remain indirect evidence that should be corroborated with cloud-free checks and local domain knowledge.',
    ],
  ],
  10: [
    // 0: Trends, Seasonality, Physical Lags & Forecast Horizons
    [
      'Weather, climate, and flood datasets are ordered in time, and three intertwined components drive their behavior: long-term trends (such as multi-decade warming), repeating seasonal cycles (wet and dry monsoons), and short-term storm dynamics.',
      'In catchment hydrology, physical travel time creates natural lags—heavy rain falling upstream today takes hours or days to drain through tributaries and raise river levels downstream. That physical lag is why past rainfall features carry genuine predictive signal.',
      'Be realistic about forecast horizons: predicting tomorrow\'s rainfall or river stage (1-day horizon) is far more accurate than predicting 7 or 14 days ahead, where atmospheric chaos causes uncertainty to expand rapidly.',
      'Matching your lag window and forecast horizon to the real physical response time of the watershed is good hydrological modeling.',
    ],
    // 1: Chronological Validation & The Persistence Baseline
    [
      'Evaluating a time-series model requires respecting the arrow of time. If you randomly shuffle 100 days of rainfall into 70 training days and 30 test days, your model gets to peek at Day 51 and Day 53 while "predicting" Day 52—producing fake forecast accuracy that collapses in real life!',
      'Always use **chronological validation**: train strictly on earlier dates (e.g., Days 1–7) and evaluate strictly on unseen later dates (Days 8–10).',
      'Just as important, never celebrate an ML model until it beats the **persistence baseline** (`y_hat[t] = y[t-1]`, predicting tomorrow equals today). Look at our worked 10-day rainfall test: the naive training-mean baseline gets `MAE = 9.14 mm`, whereas persistence drops MAE immediately to `6.00 mm` with zero parameters!',
      'In autocorrelated weather and river data, persistence is a surprisingly tough opponent—beating it chronologically proves real forecasting skill.',
    ],
    // 2: Flood Susceptibility vs Event Prediction & Uncertainty Communication
    [
      'When communicating flood-modeling results to communities or local planners, draw an unmistakable boundary between **flood susceptibility mapping** and **real-time event forecasting**.',
      'A susceptibility map uses static elevation, slope, soil drainage, and historical flood footprints to highlight which neighborhoods sit in high-risk floodplains over the long term. Operational event forecasting requires live telemetry, calibrated hydrodynamic models, and 24/7 meteorological agency oversight.',
      'Always report uncertainty ranges (for example, predicted rise `± 0.35 m`) rather than a single deceptive point number, and state explicitly on every chart and report that classroom prototypes are **educational tools, NOT operational emergency warning systems**.',
      'Honest uncertainty communication builds trust and protects lives.',
    ],
  ],
  11: [
    // 0: Air & Water Pollution Indicators
    [
      'Monitoring pollution begins with measurable physical and chemical indicators tied directly to human and ecosystem health. For air quality, fine particulate matter `PM2.5` (particles smaller than 2.5 micrometers, measured in `µg/m³`) penetrates deep into lungs and bloodstreams from traffic, flaring, and biomass burning.',
      'For surface water, three core parameters tell a coherent ecological story: `pH` tracks acidity or alkalinity (healthy freshwater generally sits between `6.5` and `8.5`), **Dissolved Oxygen (DO)** in `mg/L` sustains fish and aquatic invertebrates (when organic pollution or algal decay consumes oxygen, hypoxia causes rapid fish kills), and **Turbidity** in `NTU` measures cloudiness from suspended silt or oil emulsions.',
      'Knowing normal physical ranges lets you spot genuine ecological distress immediately instead of treating numbers as abstract scores.',
      'Combining continuous sensor parameters with spatial context helps separate natural storm-driven silt from chemical or industrial discharges.',
    ],
    // 1: Satellite Oil-Spill Detection & Look-Alike Phenomena
    [
      'Coastal oil-spill monitoring is one of the highest-impact applications of satellite radar AI. Oil floating on water dampens tiny wind-driven capillary waves, smoothing the surface so radar pulses bounce away instead of returning to the satellite—making oil slicks appear as distinct dark patches on SAR imagery.',
      'Here is the scientific catch that every Environmental AI practitioner must know: oil is NOT the only thing that creates dark patches on radar! **Look-alike phenomena**—including calm low-wind zones, natural biological algal films, and heavy localized rain cells—also smooth water ripples and mimic oil slicks closely.',
      'If a naive classifier flags every dark radar patch as an oil spill, response agencies drown in false alarms.',
      'That is why robust oil-spill workflows combine shape/texture features, wind-speed context, and multi-date imagery—and ALWAYS treat model detections as prioritized candidates requiring field or aerial confirmation rather than confirmed contamination.',
    ],
    // 2: Threshold Tuning, Precision-Recall Trade-Offs & Alert Reliability
    [
      'When a pollution classifier outputs event probabilities between `0.0` and `1.0`, you must choose a decision threshold—and that threshold is a real-world policy trade-off, not a fixed mathematical constant.',
      'Trace our worked coastal spill probabilities `[0.90, 0.60, 0.40, 0.10, 0.80]` against true labels `[1, 0, 1, 0, 1]`. At a lenient threshold of `0.35`, you catch 100% of true spills (`Recall = 1.00`, zero missed events), yet the `0.60` look-alike triggers 1 false alarm (`Precision = 0.75`).',
      'Raise the threshold to `0.75` and false alarms drop to zero (`Precision = 1.00`, `F1 = 0.80`), yet the subtler `0.40` spill is missed (`Recall = 0.67`).',
      'Reviewing both False Negatives (missed real spills) and False Positives (wasted dispatches) with environmental managers ensures your chosen threshold matches the true cost of each error.',
    ],
  ],
  12: [
    // 0: Agriculture, Mangrove Mapping, Fisheries & Waste AI
    [
      'Beyond hazards and pollution, Environmental AI supports day-to-day sustainable resource management across agriculture, coastal conservation, fisheries, and municipal waste sorting.',
      'In agriculture, tracking crop-field NDVI curves across the growing season spots localized water stress or pest outbreaks weeks before visible wilting. In coastal conservation, mapping mangrove canopy against moisture indices tracks whether restoration projects are truly succeeding.',
      'In fisheries and municipal waste management, lightweight vision and tabular classifiers help monitor catch composition and separate recyclable plastics from organic waste.',
      'Notice how an interpretable decision tree over `(NDVI, moisture)` lets ecologists audit every single split threshold—separating open water (`NDVI < 0`), coastal mangroves (`NDVI >= 0.45` and `moisture >= 0.5`), upland cropland (`NDVI >= 0.25`), and bare/urban land cleanly.',
    ],
    // 1: Per-Class & Per-Site Recall Auditing
    [
      'A recurring pitfall in land-cover and biodiversity AI is trusting a single headline accuracy number. Suppose open water and urban zones make up 80% of a study area while threatened coastal mangroves make up just 6%.',
      'If a classifier nails water and urban pixels (100% each) while misclassifying HALF of all mangrove pixels as cropland (`mangrove recall = 0.50`), overall accuracy still looks impressive—hiding a catastrophic conservation blind spot!',
      'Always compute per-class accuracy (recall for each ecosystem class) AND disaggregate performance by geographic site so weak habitats stand out immediately.',
      'When per-class auditing reveals mangrove-cropland confusion, you know exactly where to invest effort: adding wetland moisture or radar backscatter features rather than blindly tweaking hyperparameters.',
    ],
    // 2: Ecological Sampling Bias & Species Observation Limits
    [
      'Unlike controlled physics labs, ecological field datasets almost always carry severe **sampling bias**. Citizen-science biodiversity logs cluster heavily along paved highways, university towns, and dry-season walking trails, while remote tidal swamps and dense forests go largely unvisited.',
      'If you feed raw presence-only sightings into a naive species-distribution model, the algorithm happily learns a "map of where humans drive" rather than a map of where wildlife actually lives!',
      'Remember a foundational rule of field ecology: **absence of observations is not evidence of absence**. Zero recorded sightings in an unvisited wetland means nobody looked there—not that the habitat is empty.',
      'Explicitly documenting sampling bias and survey effort keeps conservation AI scientifically honest and ecologically sound.',
    ],
  ],
  13: [
    // 0: Regional Fairness, Consent & Sensitive-Species Privacy
    [
      'Responsible Environmental AI asks not just "how accurate is my model?" but "for WHOM is it accurate, and who bears the risk when it fails?"',
      'Monitoring infrastructure is rarely distributed equally: major urban centers often have dense rain gauges and air monitors, while rural coastal or upland communities have sparse coverage. Computing the **regional fairness gap** (`max(site_acc) - min(site_acc)`—such as `0.91 - 0.78 = 0.13`) exposes disparities that an overall average completely hides.',
      'Ethical stewardship also demands strict privacy and biodiversity protection: never publish exact GPS coordinates of endangered, rare, or poached wildlife species (fuzz or aggregate locations to coarse grid cells), and document informed community consent for locally collected data.',
      'Fairness audits and privacy safeguards belong inside the core engineering loop, not as an afterthought at submission time.',
    ],
    // 1: Green AI: Weighing Accuracy Against Energy & Carbon Footprint
    [
      'There is an ironic contradiction if an "environmental" AI project burns megawatt-hours of fossil-fueled datacenter electricity just to squeeze out half a percent of extra accuracy. **Green AI** resolves this by measuring compute energy (`Wh`), model size, and runtime alongside predictive accuracy.',
      'Look at our concrete Week 13 benchmark: `TinyRule` misses our 85% accuracy floor (`72%`), `SmallTree` achieves `86%` accuracy using just `0.4 Wh` of energy, and `HugeNet` reaches `88%` accuracy using `45.0 Wh`—consuming **112.5× more energy** for a 2% gain!',
      'Choosing `SmallTree` not only slashes carbon footprint by over two orders of magnitude, it also runs instantaneously offline on low-cost laptops and smartphones in low-resource environments.',
      'Reporting energy and model size alongside accuracy turns sustainability from a slogan into measurable engineering practice.',
    ],
    // 2: Distribution Shift, Model Cards & Responsible Generative AI
    [
      'Even a well-validated environmental model will degrade over time under **distribution shift**—as climate change produces rainfall extremes or heatwaves outside historical training bounds, or as urban growth alters watershed runoff.',
      'That is why every responsible environmental model ships with a transparent **Model Card**: a concise document detailing intended use, data provenance and licensing, baseline comparisons, disaggregated regional performance, known limitations under shift, Green AI footprint, and explicit human-in-the-loop review gates.',
      'When using generative AI tools to assist with code or documentation, apply the exact same scientific rigour: verify every formula, test every script independently, never fabricate data or citations, and disclose assistance transparently.',
      'Clear Model Cards empower policymakers and communities to use AI wisely—and to know exactly when NOT to rely on it.',
    ],
  ],
  14: [
    // 0: End-to-End Capstone Architecture & 5-Part Rubric
    [
      'Week 14 weaves every skill from Weeks 1 through 13 into one reproducible Environmental AI Capstone Prototype. Whether you choose flood-risk screening, water/pollution anomaly detection, mangrove NDVI change, or waste classification, your prototype demonstrates complete scientific and engineering discipline.',
      'Notice how every rubric pillar maps directly to what you practiced all semester: Problem Definition & Data Provenance (20%), Baselines & Modelling Methods (25%), Spatial/Temporal Evaluation & Metrics (25%), Reproducibility & Code Quality (15%), and Communication, Uncertainty & Ethics (15%).',
      'That capstone contributes 12% toward your unified course grade—12% Weekly Labs, 6% Mid-Course Exam, 12% Capstone, and 70% Final Examination.',
      'A crisp, reproducible, well-audited prototype using clean Python and honest baselines will always outscore a bloated black-box notebook with leaked test data.',
    ],
    // 1: Reproducibility, Model Card Checklist & Academic Integrity
    [
      'Before finalizing your capstone report and Model Card, run a strict reproducibility audit. Does your script run cleanly top-to-bottom from an untouched copy of the raw data subset? Are all physical units, licenses, and sensor QA flags explicitly documented?',
      'Verify all five mandatory Model Card pillars: clear problem framing, data provenance, head-to-head baseline versus model metrics on the exact same held-out spatial or chronological split, candid limitations and uncertainty ranges, and the explicit non-operational warning disclaimer.',
      'Equally non-negotiable is academic integrity: never fabricate sensor readings, never tune hyperparameters on the final test split, and attribute every open dataset and library clearly.',
      'Science advances on verifiable, reproducible evidence—never on cherry-picked numbers.',
    ],
    // 2: Oral Defense & Final Examination (70%) Preparation
    [
      'Your Final Examination carries 70% of the course grade, testing both quantitative fluency and scientific judgment across all 14 weeks. Practice computing core formulas cleanly by hand: monthly sum vs. mean aggregation, MAE vs. RMSE, precision/recall/F1 from a confusion matrix, z-score anomaly thresholds, Haversine sanity checks (`1° ≈ 111.19 km`), NDVI `(NIR - Red) / (NIR + Red)`, and persistence baseline MAE.',
      'Just as important are conceptual design defenses: explaining WHY random splits fail under spatial autocorrelation or time series, WHY look-alikes require field confirmation in SAR oil-spill detection, WHY per-class auditing matters for rare mangroves, and WHY Green AI favors lightweight models when accuracy is comparable.',
      'During your individual oral check, be prepared to walk through your own prototype\'s worst errors honestly and explain what additional data or domain features would address them.',
      'Complete the Capstone & Model Card Studio (12%) and Comprehensive Final Mock Exam (70%) here in the course and export your Markdown Transcript from the Dashboard.',
    ],
  ],
};
