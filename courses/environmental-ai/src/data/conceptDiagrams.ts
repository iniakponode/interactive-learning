import type { Diagram } from "../components/common/ConceptDiagram";

// The figures follow the concept card order for each week.
export const CONCEPT_DIAGRAMS: Record<number, [Diagram, Diagram, Diagram]> = {
  1: [
    {
      title: "From an environmental observation to a decision",
      caption: "A forecast informs a decision. The response also depends on safeguards, resources and local knowledge.",
      steps: ["Measure water level at a site","Estimate the chance of a high level","Compare with the decision rule","Ask the duty officer to confirm and act"],
    },
    {
      title: "Learning settings use different evidence",
      caption: "Choose the method by what observations and feedback you actually have.",
      headers: ["Approach","Input or feedback","Example"],
      rows: [
        ["Rule-based","Written condition and action","Flag an out-of-range sensor value"],
        ["Supervised","Measurements and known targets","Predict tomorrow’s water level"],
        ["Unsupervised","Measurements without labels","Group days by similar conditions"],
        ["Reinforcement learning","Rewards from decisions over time","Study a simulated control policy"],
      ],
    },
    {
      title: "Prediction and explanation answer different questions",
      caption: "For either task, log measurement units, times and the process that generated labels.",
      headers: ["Question","What supports the answer"],
      rows: [
        ["Will water level be high tomorrow?","Accurate forecasts evaluated on later dates"],
        ["Did an intervention change water level?","A study design that addresses alternative explanations"],
      ],
    },
  ],
  2: [
    {
      title: "Follow carbon through a coastal ecosystem",
      caption: "Processes can send carbon in more than one direction. This path shows one way carbon reaches long-lived storage.",
      steps: ["Atmospheric carbon dioxide","Plants fix carbon during growth","Organic matter enters sediment","Some carbon remains stored in soil"],
    },
    {
      title: "Scale a quantity across two identical plots",
      caption: "Extensive quantities add when plots are combined. Intensive measurements describe the condition per unit or at a point.",
      headers: ["Indicator","One plot","Two identical plots"],
      rows: [
        ["Area","1 hectare","2 hectares"],
        ["Total mass measured","20 kg","40 kg"],
        ["Mean concentration","5 mg/L","5 mg/L"],
      ],
    },
    {
      title: "Compare a baseline with an observation",
      caption: "A before-after comparison shows change. Attributing that change to a specific intervention needs stronger evidence.",
      headers: ["Observation","Coverage","Result"],
      rows: [
        ["Baseline year","Three sites, same season","8 records above threshold"],
        ["Follow-up year","Same sites, same season","5 records above threshold"],
      ],
    },
  ],
  3: [
    {
      title: "Separate predictors from the outcome",
      caption: "The model trains on historical features and known outcomes. Prediction uses only information available at the stated cutoff.",
      steps: ["Features: recent readings and rainfall","Training target: next day’s observed level","Fit on past examples","Predict before tomorrow’s level is known"],
    },
    {
      title: "Check a model against a simple forecast",
      caption: "Treat the final period as unseen data. The figures below are illustrative mean absolute errors.",
      headers: ["Method","Error on training period","Error on held-out period"],
      rows: [
        ["Use last observed level","0.33 m","0.35 m"],
        ["Complex model","0.14 m","0.41 m"],
      ],
    },
    {
      title: "Three model families for the same target",
      caption: "Compare held-out errors and explanation needs before choosing a model.",
      headers: ["Model","How a reading is made into a prediction"],
      rows: [
        ["Linear model","Weighted sum of features"],
        ["Decision tree","Follow rules ending at a leaf"],
        ["Neural network","Transform features through trainable layers"],
      ],
    },
  ],
  4: [
    {
      title: "Choose sensors by what they can observe",
      caption: "Combine data sources only after checking time, location, resolution and quality.",
      headers: ["Source","What it measures well","Limitation"],
      rows: [
        ["In-situ instrument","A local condition directly","Sparse site coverage"],
        ["Satellite","Repeated coverage across a region","Indirect measurement and resolution limits"],
        ["Citizen reports","Conditions observed by participants","Uneven reporting effort"],
      ],
    },
    {
      title: "Track a measurement from source to QA",
      caption: "Compare readings with reference checks over time. A shift may reflect an instrument issue rather than a change in the environment.",
      steps: ["Record instrument and timestamp","Compare with a reference reading","Log calibration and possible drift","Mark which values may be affected"],
    },
    {
      title: "Flag an unusual reading without silently discarding it",
      caption: "An out-of-range value may reflect a faulty sensor or a real event. Keep the raw value and its QA flag.",
      steps: ["Check the unit, timestamp and configured range"],
      outcomes: [
        { condition: "Passes QA", result: "Allow the reading into routine summaries" },
        { condition: "Fails QA", result: "Flag it and request independent confirmation" },
      ],
    },
  ],
  5: [
    {
      title: "Make data cleaning decisions auditable",
      caption: "Retain source records and document every transformation. A missing reading is different from a recorded zero.",
      headers: ["Issue","Example","Documented action"],
      rows: [
        ["Duplicate","Same station and timestamp repeated","Inspect provenance before keeping one"],
        ["Missing","No level reported","Keep a missingness flag"],
        ["Unit mismatch","One instrument reports centimetres","Convert to metres"],
        ["Unusual value","Abrupt spike","Flag for review before filtering"],
      ],
    },
    {
      title: "Which readings may inform a forecast?",
      caption: "A prediction made at the end of day 10 for day 11 can use only information available by that cutoff.",
      headers: ["Reading","Use at end of day 10?"],
      rows: [
        ["Observed rainfall on day 8","Yes"],
        ["Finalised water level on day 10","Yes, if available at cutoff"],
        ["Measured level on day 11","No; this is a future observation"],
      ],
    },
    {
      title: "Keep the test set outside the cleaning fit",
      caption: "A median for missing values or a scaling factor must be estimated using only training rows.",
      steps: ["Split train and test data","Fit cleaning and scaling on train","Apply those settings to test","Compare test predictions with outcomes"],
    },
  ],
  6: [
    {
      title: "Use three data partitions for different decisions",
      caption: "Once final test results have been inspected, avoid tuning to them.",
      steps: ["Training: fit candidate models","Validation: compare and tune models","Test: estimate performance on held-out data"],
    },
    {
      title: "Compare absolute and squared error",
      caption: "For absolute errors of 0, 0 and 6, MAE is 2 and RMSE is √12 ≈ 3.46. RMSE responds more strongly to the large miss.",
      headers: ["Measure","Calculation","Result"],
      rows: [
        ["MAE","(0 + 0 + 6) / 3","2"],
        ["RMSE","√((0² + 0² + 6²) / 3)","≈3.46"],
      ],
    },
    {
      title: "High accuracy can miss every event",
      caption: "A baseline that always predicts no event gets 95% accuracy here. Its event recall is zero.",
      headers: ["Actual class","Predicted event","Predicted no event"],
      rows: [
        ["Event","0","5"],
        ["No event","0","95"],
      ],
    },
  ],
  7: [
    {
      title: "One assignment and update step in k-means",
      caption: "Features with larger numerical scales can dominate distance. Scale features if comparable weighting is intended.",
      steps: ["Represent each site by its features","Assign it to the nearest centre","Recalculate each centre as the group mean","Repeat until the stopping rule"],
    },
    {
      title: "Different ways to identify unusual points",
      caption: "A flagged observation is a candidate for review. These methods can disagree.",
      headers: ["Method","What makes a point unusual"],
      rows: [
        ["Standardised score","Far from the baseline mean relative to its spread"],
        ["Isolation model","Separated after few random splits"],
        ["Rule-based check","Outside a predefined acceptable range"],
      ],
    },
    {
      title: "An anomaly score starts a review",
      caption: "Confirmation uses evidence independent of the anomaly score.",
      steps: ["Model flags a sudden rise","Check nearby sensors and instrument logs"],
      outcomes: [
        { condition: "Evidence supports a real event", result: "Record a confirmed event" },
        { condition: "Evidence is missing or inconsistent", result: "Keep the alert unconfirmed and investigate" },
      ],
    },
  ],
  8: [
    {
      title: "Choose vector or raster by the feature",
      caption: "Coordinate reference systems tell the software how to interpret locations and distances.",
      headers: ["Feature","Representation","Example"],
      rows: [
        ["Monitoring station","Vector point","One recorded location"],
        ["River centreline","Vector line","Ordered locations"],
        ["Rainfall surface","Raster grid","One reading or estimate per cell"],
      ],
    },
    {
      title: "Compute distance along the Earth’s surface",
      caption: "Haversine estimates the shortest great-circle distance on a sphere. Supply angular coordinates in radians.",
      steps: ["Read latitude and longitude for two sites","Convert degrees to radians","Find the central angle","Multiply by the Earth radius"],
    },
    {
      title: "Separate nearby measurements by site or region",
      caption: "A spatial split tests transfer to new locations. It can produce lower scores than a random split that mixes nearby observations.",
      headers: ["Split plan","Training group","Test group"],
      rows: [
        ["Random rows","Some observations from every site","Other observations from the same sites"],
        ["Site holdout","All observations from sites A and B","All observations from site C"],
      ],
    },
  ],
  9: [
    {
      title: "Two instruments, different measurements",
      caption: "Optical imagery records reflected sunlight in spectral bands. Radar measures returned microwave energy.",
      headers: ["Property","Optical","Synthetic aperture radar"],
      rows: [
        ["Illumination","Sunlight for reflected bands","Transmitted microwave pulse"],
        ["Cloud cover","Can hide the surface","Often less affected"],
        ["Interpretation","Colour or spectral indices","Backscatter affected by roughness, geometry and moisture"],
      ],
    },
    {
      title: "Mask clouds before comparing vegetation",
      caption: "Illustration with near-infrared reflectance 0.6 and red reflectance 0.2 gives NDVI = (0.6−0.2)/(0.6+0.2) = 0.5.",
      steps: ["Mask cloud and bad pixels","Read red and near-infrared values","Apply the NDVI ratio","Interpret with land cover and season"],
    },
    {
      title: "Compare registered imagery across two dates",
      caption: "A change detector or convolutional network needs comparable inputs. Seasonal or sensor differences can resemble land-cover change.",
      steps: ["Align both images to the same grid","Apply comparable masks and preprocessing","Measure change or predict classes","Verify candidate changes against independent evidence"],
    },
  ],
  10: [
    {
      title: "Identify patterns before setting a forecast horizon",
      caption: "A horizon states how far ahead a forecast is made. A lag states how far back a predictor is measured.",
      headers: ["Pattern","Example"],
      rows: [
        ["Trend","Slow rise in average annual temperature"],
        ["Seasonal cycle","Recurring monthly water-level pattern"],
        ["Physical lag","Upstream rainfall arrives at a station later"],
        ["Forecast horizon","Predict the level 24 hours ahead"],
      ],
    },
    {
      title: "Test later observations against persistence",
      caption: "The persistence baseline predicts the last observed value. Compare the model and baseline on the same forecast dates and horizon.",
      steps: ["Fit on the earliest periods","Choose settings on the next period","Forecast and score the final period","Compare with last-value forecasts"],
    },
    {
      title: "A susceptibility map and a forecast answer different questions",
      caption: "Both can support planning. Neither removes the need to report uncertainty and limits.",
      headers: ["Output","Question","Example"],
      rows: [
        ["Susceptibility map","Where could flooding occur under the modelled conditions?","Zones with higher relative susceptibility"],
        ["Event forecast","What is predicted for a particular time window?","Chance of exceeding a level in the next 24 hours"],
      ],
    },
  ],
  11: [
    {
      title: "A pollutant indicator needs its unit and context",
      caption: "An index or laboratory measure describes specific evidence. It is interpreted using the sampling method and baseline.",
      headers: ["Medium","Illustrative indicator","Record with the reading"],
      rows: [
        ["Air","Fine particulate concentration","Mass per volume and averaging period"],
        ["Water","Dissolved oxygen","Concentration, temperature and sampling time"],
        ["Water clarity","Turbidity","Unit, instrument and site conditions"],
      ],
    },
    {
      title: "A dark radar patch is an observation to investigate",
      caption: "Calm water and other features can resemble an oil slick. Corroborate a candidate with context and independent evidence.",
      steps: ["Find a candidate dark feature","Check wind, nearby activity and follow-up observations"],
      outcomes: [
        { condition: "Several sources support the same interpretation", result: "Escalate as a candidate spill" },
        { condition: "A look-alike is plausible", result: "Record uncertainty and seek verification" },
      ],
    },
    {
      title: "Tuning a threshold changes the alerts",
      caption: "When higher scores mean greater risk, lowering the threshold normally flags more observations. Evaluate trade-offs on validation data.",
      headers: ["Threshold","Typical consequence"],
      rows: [
        ["Higher","Fewer alerts; some true events can be missed"],
        ["Lower","More events may be caught; false alerts can rise"],
      ],
    },
  ],
  12: [
    {
      title: "Choose a model output that matches the task",
      caption: "Each application needs a sampling plan, an evaluation metric and a decision workflow.",
      headers: ["Task","Input","Model output"],
      rows: [
        ["Crop monitoring","Seasonal imagery","Map of vegetation stress indicators"],
        ["Mangrove mapping","Optical and radar features","Estimated mangrove extent"],
        ["Waste sorting","Images of labelled items","Material class prediction"],
        ["Fisheries monitoring","Survey or observation records","Predicted species or abundance indicator"],
      ],
    },
    {
      title: "Report recall for each site",
      caption: "Recall divides detections by actual positives. Compare coverage and sample size alongside the result.",
      headers: ["Site","Actual positives","Detected","Recall"],
      rows: [
        ["A","20","16","80%"],
        ["B","5","2","40%"],
      ],
    },
    {
      title: "Distinguish no report from absence",
      caption: "Observation effort can vary by route, access and time of day. Record effort when interpreting species reports.",
      steps: ["Choose sites and times","Record search effort","Log detections and non-detections","Check whether gaps reflect limited sampling"],
    },
  ],
  13: [
    {
      title: "Minimise risk when sharing environmental data",
      caption: "Before release, assess who may be affected and whether the same goal can be met with less detail.",
      headers: ["Data","Risk","Possible protection"],
      rows: [
        ["Rare species coordinates","Sensitive locations exposed","Aggregate to an appropriate region"],
        ["Survey participant data","Person identified","Remove direct identifiers and control access"],
        ["Model performance by region","Poor performance hidden by aggregate scores","Report region-level metrics and sample sizes"],
      ],
    },
    {
      title: "Compare model quality with operating cost",
      caption: "Illustrative figures show a trade-off. Use the same evaluation setup and measure energy rather than inferring it from accuracy.",
      headers: ["Model","F1 on the test set","Energy per batch"],
      rows: [
        ["Small model","0.81","1 unit"],
        ["Larger model","0.83","4 units"],
      ],
    },
    {
      title: "Review changes after deployment",
      caption: "A model card records intended use and limits. It should be revised after material changes. Treat generated explanations as drafts requiring verification.",
      steps: ["Record baseline data and error patterns","Monitor incoming conditions","Investigate drift and evaluate recent labels","Update limits, evidence or the model card"],
    },
  ],
  14: [
    {
      title: "Connect the capstone evidence from end to end",
      caption: "Keep uncertainty visible from data collection through to the decision. The final report should let someone check each stage.",
      steps: ["Define the environmental question","Audit the data and split","Build and compare models","Communicate uncertainty and limitations"],
    },
    {
      title: "Make a result reproducible and attributable",
      caption: "Version the evidence and credit the data and tools the project depends on.",
      headers: ["Item","What to record"],
      rows: [
        ["Data","Source, permissions, versions and exclusions"],
        ["Code","Commit, dependencies and random seed"],
        ["Model card","Use, performance, limitations and monitoring"],
        ["Attribution","Sources, tools and contributions"],
      ],
    },
    {
      title: "Explain why a result is defensible",
      caption: "Use one worked example and be prepared to distinguish what the evidence supports from assumptions.",
      steps: ["State your question","Show a baseline and measurement","Explain one trade-off","Answer a challenge using evidence"],
    },
  ],
};
