import React from 'react';
import { BarChart3 } from 'lucide-react';

interface StatChartVisualProps {
  week: number;
}

interface VisualMeta {
  title: string;
  caption: string;
  render: () => React.ReactNode;
}

const CHART_META: Record<number, VisualMeta> = {
  1: {
    title: 'Diagram 1: Right-Skewed Commuter Delay Distribution & Statistical Workflow',
    caption:
      'Why we look at a chart before trusting a single average: a few very long delays pull the mean (29.4 min) above the median (22.0 min).',
    render: () => (
      <svg viewBox="0 0 640 230" className="w-full h-auto" role="img" aria-label="Right-skewed histogram comparing median and mean">
        <rect x="0" y="0" width="640" height="230" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {/* Axes */}
        <line x1="60" y1="185" x2="400" y2="185" className="stroke-slate-400" strokeWidth="1.5" />
        <line x1="60" y1="28" x2="60" y2="185" className="stroke-slate-400" strokeWidth="1.5" />
        {/* Histogram bars (right-skewed) */}
        {[
          { x: 70, h: 48, lbl: '10' },
          { x: 112, h: 122, lbl: '18' },
          { x: 154, h: 138, lbl: '24' },
          { x: 196, h: 86, lbl: '30' },
          { x: 238, h: 46, lbl: '38' },
          { x: 280, h: 24, lbl: '48' },
          { x: 322, h: 14, lbl: '60' },
          { x: 360, h: 10, lbl: '75' },
        ].map((b) => (
          <g key={b.x}>
            <rect x={b.x} y={185 - b.h} width="32" height={b.h} rx="4" className="fill-indigo-500/80 dark:fill-indigo-400/80" />
            <text x={b.x + 16} y="201" textAnchor="middle" className="fill-slate-500 text-[10px]">{b.lbl}</text>
          </g>
        ))}
        {/* Median & Mean markers */}
        <line x1="168" y1="30" x2="168" y2="185" stroke="#10b981" strokeWidth="2.2" strokeDasharray="5 3" />
        <text x="168" y="22" textAnchor="middle" fill="#10b981" className="text-[11px] font-bold">Median = 22 min</text>
        <line x1="212" y1="44" x2="212" y2="185" stroke="#f59e0b" strokeWidth="2.2" strokeDasharray="4 2" />
        <text x="255" y="42" textAnchor="middle" fill="#f59e0b" className="text-[11px] font-bold">Mean = 29.4 min →</text>
        <text x="230" y="218" textAnchor="middle" className="fill-slate-500 text-[11px]">Trip Delay (minutes) — Long Right Tail</text>

        {/* Workflow boxes on right */}
        {['1. Audit Raw Data', '2. Compute Summary', '3. Quantify Uncertainty', '4. Clear Decision'].map((step, i) => (
          <g key={step} transform={`translate(432, ${24 + i * 48})`}>
            <rect width="186" height="34" rx="8" className="fill-white dark:fill-slate-900 stroke-indigo-400" strokeWidth="1.4" />
            <text x="93" y="21" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">{step}</text>
            {i < 3 && <line x1="93" y1="34" x2="93" y2="48" className="stroke-indigo-400" strokeWidth="1.5" />}
          </g>
        ))}
      </svg>
    ),
  },

  2: {
    title: 'Chart 2: Vectorized Array Computing vs. Python For-Loop Speed',
    caption:
      'Running one vectorized operation on contiguous numbers in memory is often 20× to 60× faster than looping one item at a time in Python.',
    render: () => (
      <svg viewBox="0 0 640 215" className="w-full h-auto" role="img" aria-label="Bar chart comparing Python loop time vs vectorized array time">
        <rect x="0" y="0" width="640" height="215" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        <text x="28" y="30" className="fill-slate-700 dark:fill-slate-200 text-[12px] font-bold">Time to Standardize 1,000,000 Numbers (Lower is Faster)</text>
        {/* Bars */}
        <text x="28" y="74" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold">Python for-loop</text>
        <rect x="160" y="58" width="410" height="26" rx="6" className="fill-rose-500/85" />
        <text x="578" y="75" className="fill-rose-600 dark:fill-rose-400 text-[11px] font-bold">245 ms</text>

        <text x="28" y="118" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold">List comprehension</text>
        <rect x="160" y="102" width="215" height="26" rx="6" className="fill-amber-500/85" />
        <text x="383" y="119" className="fill-amber-600 dark:fill-amber-400 text-[11px] font-bold">128 ms</text>

        <text x="28" y="162" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold">Vectorized (NumPy)</text>
        <rect x="160" y="146" width="14" height="26" rx="4" className="fill-emerald-500" />
        <text x="182" y="163" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-bold">5.2 ms (47× faster!)</text>

        <text x="28" y="198" className="fill-slate-500 text-[10.5px]">
          Broadcasting rule: a vector x (length n) minus a scalar mean μ automatically subtracts μ from every slot in one C loop.
        </text>
      </svg>
    ),
  },

  3: {
    title: 'Chart 3: Probability Density (PDF) vs. Cumulative Probability (CDF)',
    caption:
      'Left: the Bell Curve (PDF) shows where values cluster; the shaded area gives probability. Right: the S-shaped CDF accumulates area from 0 up to 1.',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Normal PDF bell curve and S-shaped CDF curve">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {/* Left: PDF */}
        <text x="165" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">Normal PDF f(x) — Area = Probability</text>
        <line x1="35" y1="175" x2="295" y2="175" className="stroke-slate-400" strokeWidth="1.5" />
        {/* Shaded -1..+1 sigma (68.3%) */}
        <path d="M 118 175 L 118 112 Q 165 25 212 112 L 212 175 Z" className="fill-sky-500/35" />
        {/* Bell curve */}
        <path d="M 45 173 C 85 172, 105 135, 125 95 C 145 52, 155 42, 165 42 C 175 42, 185 52, 205 95 C 225 135, 245 172, 285 173" fill="none" stroke="#0284c7" strokeWidth="2.6" />
        <text x="165" y="138" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-bold">68.3%</text>
        <text x="118" y="191" textAnchor="middle" className="fill-slate-500 text-[10px]">μ - σ</text>
        <text x="165" y="191" textAnchor="middle" className="fill-slate-500 text-[10px]">μ</text>
        <text x="212" y="191" textAnchor="middle" className="fill-slate-500 text-[10px]">μ + σ</text>

        {/* Right: CDF */}
        <text x="480" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">Cumulative CDF F(x) = P(X ≤ x)</text>
        <line x1="355" y1="175" x2="605" y2="175" className="stroke-slate-400" strokeWidth="1.5" />
        <line x1="355" y1="45" x2="355" y2="175" className="stroke-slate-400" strokeWidth="1.5" />
        <line x1="355" y1="48" x2="605" y2="48" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="4 4" />
        <text x="346" y="52" textAnchor="end" className="fill-slate-500 text-[10px]">1.0</text>
        <text x="346" y="114" textAnchor="end" className="fill-slate-500 text-[10px]">0.5</text>
        <text x="346" y="178" textAnchor="end" className="fill-slate-500 text-[10px]">0.0</text>
        <path d="M 365 172 C 420 171, 445 155, 480 111 C 515 67, 540 50, 595 49" fill="none" stroke="#8b5cf6" strokeWidth="2.6" />
        <circle cx="480" cy="111" r="4" fill="#8b5cf6" />
        <text x="530" y="118" className="fill-violet-600 dark:fill-violet-400 text-[10px] font-bold">Median (0.50)</text>
      </svg>
    ),
  },

  4: {
    title: 'Diagram 4: Inverse-Transform Sampling — Turning Uniform(0,1) into Exponential',
    caption:
      'Pick a random height u between 0 and 1 on the vertical axis, walk across to the CDF curve, and drop down to x = -ln(1 - u) / λ.',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Inverse transform sampling diagram from U(0,1) to Exponential">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        <line x1="80" y1="180" x2="390" y2="180" className="stroke-slate-400" strokeWidth="1.5" />
        <line x1="80" y1="35" x2="80" y2="180" className="stroke-slate-400" strokeWidth="1.5" />
        <text x="70" y="42" textAnchor="end" className="fill-slate-500 text-[10px]">1.0</text>
        <text x="70" y="100" textAnchor="end" fill="#0284c7" className="text-[11px] font-bold">u = 0.63</text>
        <text x="70" y="183" textAnchor="end" className="fill-slate-500 text-[10px]">0.0</text>
        {/* Exponential CDF: 1 - exp(-x) */}
        <path d="M 80 180 C 120 105, 190 55, 380 40" fill="none" stroke="#6366f1" strokeWidth="2.6" />
        {/* Mapping arrows */}
        <line x1="80" y1="96" x2="152" y2="96" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />
        <circle cx="152" cy="96" r="4.5" fill="#0284c7" />
        <line x1="152" y1="96" x2="152" y2="180" stroke="#10b981" strokeWidth="2" strokeDasharray="5 3" />
        <text x="152" y="198" textAnchor="middle" fill="#10b981" className="text-[11px] font-bold">x = F⁻¹(0.63) ≈ 1.0</text>
        {/* Seed pipeline box */}
        <rect x="425" y="34" width="192" height="150" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
        <text x="521" y="58" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">Reproducible PRNG Flow</text>
        <text x="440" y="84" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">1. Fix seed (e.g. seed=42)</text>
        <text x="440" y="108" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">2. Generate u ~ Uniform(0,1)</text>
        <text x="440" y="132" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">3. Transform x = F⁻¹(u)</text>
        <text x="440" y="156" className="fill-emerald-600 dark:fill-emerald-400 text-[10.5px] font-semibold">Same seed → Exact replay</text>
      </svg>
    ),
  },

  5: {
    title: 'Diagram 5: Newton–Raphson Tangent Steps vs. Stable Welford Variance',
    caption:
      'Newton–Raphson follows the tangent line straight to the root f(x)=0 in just 3–5 steps, while Welford’s algorithm prevents floating-point cancellation.',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Newton-Raphson root finding tangent diagram">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        <line x1="45" y1="165" x2="375" y2="165" className="stroke-slate-400" strokeWidth="1.5" />
        {/* Curve y = x^2 - 2 */}
        <path d="M 75 190 Q 210 175 340 35" fill="none" stroke="#6366f1" strokeWidth="2.6" />
        {/* Tangent from x0 */}
        <circle cx="320" cy="60" r="4.5" fill="#f59e0b" />
        <line x1="320" y1="60" x2="232" y2="165" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="232" cy="165" r="4" fill="#10b981" />
        <circle cx="176" cy="165" r="5" fill="#ef4444" />
        <text x="326" y="56" fill="#f59e0b" className="text-[10.5px] font-bold">Start x₀</text>
        <text x="235" y="182" fill="#10b981" className="text-[10.5px] font-bold">x₁ = x₀ - f(x₀)/f′(x₀)</text>
        <text x="165" y="154" fill="#ef4444" className="text-[10.5px] font-bold">Root √2</text>

        {/* Right comparison box */}
        <rect x="400" y="30" width="218" height="162" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
        <text x="509" y="54" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">Variance Stability Check</text>
        <text x="414" y="80" className="fill-rose-600 dark:fill-rose-400 text-[10.5px] font-semibold">Naive: Σx² - n·x̄²</text>
        <text x="414" y="96" className="fill-slate-500 text-[10px]">Subtracts two huge numbers →</text>
        <text x="414" y="110" className="fill-slate-500 text-[10px]">loses digits (even negative!)</text>
        <line x1="414" y1="124" x2="604" y2="124" className="stroke-slate-200 dark:stroke-slate-800" />
        <text x="414" y="144" className="fill-emerald-600 dark:fill-emerald-400 text-[10.5px] font-semibold">Welford One-Pass Update</text>
        <text x="414" y="160" className="fill-slate-500 text-[10px]">Tracks small deltas (x - mean)</text>
        <text x="414" y="174" className="fill-slate-500 text-[10px]">→ always non-negative &amp; exact</text>
      </svg>
    ),
  },

  6: {
    title: 'Chart 6: 95% Confidence Intervals Across Repeated Samples & Bias–Variance',
    caption:
      'A 95% confidence interval means: if we repeated sampling many times, about 95% of intervals capture the true unknown mean μ (green), while ~5% miss (red).',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Confidence interval coverage plot across 8 repeated samples">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {/* True mean line */}
        <line x1="220" y1="24" x2="220" y2="195" stroke="#6366f1" strokeWidth="2.2" strokeDasharray="5 3" />
        <text x="220" y="18" textAnchor="middle" fill="#6366f1" className="text-[11px] font-bold">True Population Mean μ</text>
        {/* 8 CI intervals */}
        {[
          { y: 42, l: 170, r: 262, hit: true },
          { y: 62, l: 192, r: 280, hit: true },
          { y: 82, l: 155, r: 245, hit: true },
          { y: 102, l: 242, r: 332, hit: false },
          { y: 122, l: 178, r: 268, hit: true },
          { y: 142, l: 165, r: 255, hit: true },
          { y: 162, l: 185, r: 274, hit: true },
          { y: 182, l: 160, r: 248, hit: true },
        ].map((ci, i) => (
          <g key={ci.y}>
            <text x="40" y={ci.y + 4} className="fill-slate-500 text-[10px]">Sample {i + 1}</text>
            <line x1={ci.l} y1={ci.y} x2={ci.r} y2={ci.y} stroke={ci.hit ? '#10b981' : '#ef4444'} strokeWidth="2.5" />
            <circle cx={(ci.l + ci.r) / 2} cy={ci.y} r="3.5" fill={ci.hit ? '#10b981' : '#ef4444'} />
          </g>
        ))}
        {/* Right summary */}
        <rect x="385" y="34" width="232" height="156" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
        <text x="501" y="58" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">Four Core Terms</text>
        <text x="400" y="84" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">• Population: all trips in the city</text>
        <text x="400" y="106" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">• Estimand: true mean μ (unknown)</text>
        <text x="400" y="128" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">• Estimator: formula x̄ = Σx / n</text>
        <text x="400" y="150" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">• Estimate: number 24.8 min</text>
        <text x="400" y="174" className="fill-indigo-600 dark:fill-indigo-400 text-[10.5px] font-semibold">MSE = Bias² + Variance</text>
      </svg>
    ),
  },

  7: {
    title: 'Chart 7: Two-Tailed Hypothesis Test — Rejection Regions (α = 0.05) & p-Value',
    caption:
      'Under H₀ (no real difference), extreme test statistics fall inside the shaded red tails. If p-value < α, the result is unlikely to be pure luck.',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Two-tailed hypothesis test curve with shaded rejection regions">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        <line x1="60" y1="172" x2="580" y2="172" className="stroke-slate-400" strokeWidth="1.5" />
        {/* Left & Right shaded tails */}
        <path d="M 85 172 L 155 172 L 155 148 C 130 162, 110 170, 85 172 Z" className="fill-rose-500/65" />
        <path d="M 485 172 L 555 172 C 530 170, 510 162, 485 148 Z" className="fill-rose-500/65" />
        {/* Null distribution curve */}
        <path d="M 85 171 C 145 168, 190 135, 230 85 C 270 35, 295 28, 320 28 C 345 28, 370 35, 410 85 C 450 135, 495 168, 555 171" fill="none" stroke="#0284c7" strokeWidth="2.6" />
        {/* Critical cutoffs */}
        <line x1="155" y1="110" x2="155" y2="172" stroke="#ef4444" strokeWidth="1.8" strokeDasharray="4 3" />
        <line x1="485" y1="110" x2="485" y2="172" stroke="#ef4444" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="155" y="190" textAnchor="middle" fill="#ef4444" className="text-[10.5px] font-bold">-1.96</text>
        <text x="320" y="190" textAnchor="middle" className="fill-slate-500 text-[10.5px]">0 (H₀ true)</text>
        <text x="485" y="190" textAnchor="middle" fill="#ef4444" className="text-[10.5px] font-bold">+1.96</text>
        <text x="112" y="140" textAnchor="middle" fill="#ef4444" className="text-[10px] font-bold">α/2 = 2.5%</text>
        <text x="528" y="140" textAnchor="middle" fill="#ef4444" className="text-[10px] font-bold">α/2 = 2.5%</text>
        <text x="320" y="112" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-bold">95% Fail-to-Reject Region</text>
        <text x="320" y="210" textAnchor="middle" className="fill-slate-500 text-[10.5px]">
          Observed |z| = 2.45 → falls inside red tail → p = 0.014 &lt; 0.05 → Reject H₀
        </text>
      </svg>
    ),
  },

  8: {
    title: 'Chart 8: Monte Carlo Unit-Circle Dartboard & 1/√N Error Decay',
    caption:
      'Random darts estimate π = 4 × (hits / N). To cut Monte Carlo error in half, you must multiply the number of random draws N by 4.',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Monte Carlo quarter circle dartboard and 1 over sqrt N error curve">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {/* Quarter circle square */}
        <rect x="42" y="32" width="150" height="150" className="fill-white dark:fill-slate-900 stroke-slate-400" strokeWidth="1.5" />
        <path d="M 42 182 L 42 32 A 150 150 0 0 1 192 182 Z" className="fill-emerald-500/20 stroke-emerald-500" strokeWidth="2" />
        {/* Sample darts */}
        {[
          [68, 150, true], [92, 118, true], [120, 140, true], [148, 155, true], [80, 75, true],
          [112, 88, true], [156, 122, true], [174, 60, false], [160, 46, false], [182, 92, false],
        ].map(([x, y, hit], i) => (
          <circle key={i} cx={x as number} cy={y as number} r="3.5" fill={hit ? '#10b981' : '#ef4444'} />
        ))}
        <text x="117" y="202" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-semibold">Green = Inside (x²+y² ≤ 1)</text>

        {/* Right: 1/sqrt(N) error curve */}
        <text x="430" y="26" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">Standard Error Shrinks as O(1 / √N)</text>
        <line x1="275" y1="182" x2="605" y2="182" className="stroke-slate-400" strokeWidth="1.5" />
        <line x1="275" y1="40" x2="275" y2="182" className="stroke-slate-400" strokeWidth="1.5" />
        <path d="M 285 48 C 325 110, 405 152, 595 170" fill="none" stroke="#8b5cf6" strokeWidth="2.8" />
        <circle cx="315" cy="95" r="4" fill="#8b5cf6" />
        <text x="325" y="92" className="fill-violet-600 dark:fill-violet-400 text-[10px] font-bold">N = 100 (SE ≈ 0.16)</text>
        <circle cx="430" cy="150" r="4" fill="#8b5cf6" />
        <text x="440" y="146" className="fill-violet-600 dark:fill-violet-400 text-[10px] font-bold">N = 400 (SE ≈ 0.08 — half!)</text>
        <text x="440" y="202" textAnchor="middle" className="fill-slate-500 text-[10.5px]">Number of Random Samples N →</text>
      </svg>
    ),
  },

  9: {
    title: 'Diagram 9: Non-Parametric Bootstrap Resampling & 95% Percentile Interval',
    caption:
      'Draw B=1,000 samples WITH replacement from your observed data, compute the statistic each time, and read the 2.5% and 97.5% cutoffs.',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Bootstrap resampling pipeline and percentile confidence interval">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {/* Left pipeline */}
        <rect x="24" y="34" width="175" height="36" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-500" strokeWidth="1.5" />
        <text x="111" y="56" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">Original Sample (size n)</text>
        <line x1="111" y1="70" x2="111" y2="92" className="stroke-sky-500" strokeWidth="1.5" />
        <rect x="24" y="92" width="175" height="36" rx="8" className="fill-white dark:fill-slate-900 stroke-indigo-500" strokeWidth="1.5" />
        <text x="111" y="114" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">Resample B=1,000× w/ repl.</text>
        <line x1="111" y1="128" x2="111" y2="150" className="stroke-indigo-500" strokeWidth="1.5" />
        <rect x="24" y="150" width="175" height="36" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-500" strokeWidth="1.5" />
        <text x="111" y="172" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">Compute θ*₁, θ*₂, …, θ*_B</text>

        {/* Arrow to histogram */}
        <line x1="205" y1="110" x2="245" y2="110" className="stroke-slate-400" strokeWidth="2" />
        <text x="432" y="26" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">Bootstrap Distribution of Sample Median θ*</text>
        <line x1="260" y1="176" x2="610" y2="176" className="stroke-slate-400" strokeWidth="1.5" />
        {[18, 36, 68, 108, 128, 114, 78, 42, 20].map((h, i) => (
          <rect
            key={i}
            x={275 + i * 36}
            y={176 - h}
            width="28"
            height={h}
            rx="4"
            className={i === 0 || i === 8 ? 'fill-rose-400/80' : 'fill-emerald-500/80'}
          />
        ))}
        <line x1="309" y1="38" x2="309" y2="176" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 3" />
        <line x1="561" y1="38" x2="561" y2="176" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 3" />
        <text x="309" y="194" textAnchor="middle" fill="#ef4444" className="text-[10px] font-bold">2.5% (Low)</text>
        <text x="435" y="194" textAnchor="middle" fill="#10b981" className="text-[10.5px] font-bold">Middle 95% Bootstrap CI</text>
        <text x="561" y="194" textAnchor="middle" fill="#ef4444" className="text-[10px] font-bold">97.5% (High)</text>
      </svg>
    ),
  },

  10: {
    title: 'Chart 10: OLS Regression Line, Vertical Residuals & Residual Diagnostic Plot',
    caption:
      'OLS chooses intercept β₀ and slope β₁ to minimize the sum of squared vertical errors eᵢ = yᵢ - ŷᵢ. Always check residuals for hidden patterns.',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="OLS scatter plot with fitted line and vertical residuals">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {/* Left: Regression scatter */}
        <text x="175" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">Fitted Line: ŷ = β₀ + β₁x</text>
        <line x1="45" y1="182" x2="305" y2="182" className="stroke-slate-400" strokeWidth="1.5" />
        <line x1="45" y1="36" x2="45" y2="182" className="stroke-slate-400" strokeWidth="1.5" />
        {/* Fitted line */}
        <line x1="58" y1="165" x2="292" y2="52" stroke="#6366f1" strokeWidth="2.5" />
        {/* Points + vertical residual bars */}
        {[
          { x: 75, y: 142, yh: 157 },
          { x: 112, y: 152, yh: 139 },
          { x: 150, y: 108, yh: 120 },
          { x: 192, y: 116, yh: 100 },
          { x: 235, y: 66, yh: 79 },
          { x: 274, y: 72, yh: 61 },
        ].map((p, i) => (
          <g key={i}>
            <line x1={p.x} y1={p.y} x2={p.x} y2={p.yh} stroke="#f59e0b" strokeWidth="2" />
            <circle cx={p.x} cy={p.y} r="4" fill="#0284c7" />
          </g>
        ))}
        <text x="175" y="202" textAnchor="middle" className="fill-slate-500 text-[10px]">Orange bars = vertical residuals eᵢ = yᵢ - ŷᵢ</text>

        {/* Right: Residual plot */}
        <text x="485" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">Healthy Residual Plot (Random Cloud)</text>
        <line x1="355" y1="110" x2="610" y2="110" stroke="#10b981" strokeWidth="1.8" strokeDasharray="5 3" />
        <line x1="355" y1="40" x2="355" y2="182" className="stroke-slate-400" strokeWidth="1.5" />
        {[
          [380, 92], [412, 128], [448, 88], [486, 126], [528, 94], [568, 122], [595, 102],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill="#10b981" />
        ))}
        <text x="485" y="202" textAnchor="middle" className="fill-slate-500 text-[10px]">No U-shape or funnel → linear model assumptions hold</text>
      </svg>
    ),
  },

  11: {
    title: 'Chart 11: Convex Loss Bowl & Gradient Descent Step Sizes (η)',
    caption:
      'Gradient descent moves downhill opposite the slope: θ_new = θ - η·∇f(θ). Too small is slow; too large overshoots and diverges!',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Convex bowl showing gradient descent convergence vs overshooting">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {/* Convex parabola */}
        <path d="M 60 36 Q 210 295 360 36" fill="none" stroke="#6366f1" strokeWidth="2.8" />
        {/* Smooth convergence steps */}
        <circle cx="95" cy="96" r="4.5" fill="#10b981" />
        <line x1="95" y1="96" x2="142" y2="144" stroke="#10b981" strokeWidth="2" />
        <circle cx="142" cy="144" r="4.5" fill="#10b981" />
        <line x1="142" y1="144" x2="180" y2="162" stroke="#10b981" strokeWidth="2" />
        <circle cx="180" cy="162" r="4.5" fill="#10b981" />
        <circle cx="210" cy="166" r="5.5" fill="#0284c7" />
        <text x="210" y="190" textAnchor="middle" fill="#0284c7" className="text-[11px] font-bold">Global Minimum θ* (∇f = 0)</text>

        {/* Overshoot zigzag */}
        <line x1="312" y1="108" x2="112" y2="115" stroke="#ef4444" strokeWidth="1.8" strokeDasharray="4 3" />
        <circle cx="312" cy="108" r="4" fill="#ef4444" />
        <text x="320" y="96" fill="#ef4444" className="text-[10px] font-bold">η too big → bounces!</text>

        {/* Right rules card */}
        <rect x="405" y="32" width="212" height="156" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
        <text x="511" y="56" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">Optimisation Toolkit</text>
        <text x="420" y="82" className="fill-emerald-600 dark:fill-emerald-400 text-[10.5px] font-semibold">1. Gradient Descent</text>
        <text x="420" y="98" className="fill-slate-500 text-[10px]">Uses slope ∇f(θ); simple &amp; scalable</text>
        <text x="420" y="124" className="fill-indigo-600 dark:fill-indigo-400 text-[10.5px] font-semibold">2. Newton’s Method</text>
        <text x="420" y="140" className="fill-slate-500 text-[10px]">Uses curvature f″(θ) → faster steps</text>
        <text x="420" y="166" className="fill-slate-600 dark:fill-slate-300 text-[10px]">Stop when |∇f(θ)| &lt; 1e-6</text>
      </svg>
    ),
  },

  12: {
    title: 'Chart 12: Bayesian Updating (Prior × Likelihood → Posterior) & MCMC Trace',
    caption:
      'Bayes’ rule combines your starting belief (Prior) with observed data (Likelihood) to form a sharper, updated belief (Posterior).',
    render: () => (
      <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Bayesian prior likelihood posterior curves and MCMC trace plot">
        <rect x="0" y="0" width="640" height="220" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {/* Left: Prior -> Posterior */}
        <text x="180" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">Beta–Binomial Belief Update</text>
        <line x1="42" y1="180" x2="320" y2="180" className="stroke-slate-400" strokeWidth="1.5" />
        {/* Flat-ish Prior */}
        <path d="M 48 178 Q 130 95 312 178" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="5 3" />
        {/* Likelihood */}
        <path d="M 110 178 Q 220 55 310 178" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
        {/* Sharp Posterior */}
        <path d="M 125 178 Q 202 24 282 178" fill="none" stroke="#10b981" strokeWidth="3" />
        <text x="86" y="124" className="fill-slate-500 text-[10px] font-bold">Prior</text>
        <text x="275" y="106" fill="#f59e0b" className="text-[10px] font-bold">Likelihood</text>
        <text x="202" y="42" textAnchor="middle" fill="#10b981" className="text-[10.5px] font-bold">Posterior</text>

        {/* Right: MCMC Trace */}
        <text x="485" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">Healthy MCMC Trace ("Fuzzy Caterpillar")</text>
        <rect x="355" y="40" width="260" height="140" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
        <polyline
          fill="none"
          stroke="#6366f1"
          strokeWidth="1.8"
          points="362,162 374,132 386,115 398,104 410,118 422,96 434,114 446,101 458,119 470,98 482,115 494,102 506,117 518,95 530,112 542,100 554,116 566,99 578,114 590,104 606,112"
        />
        <line x1="395" y1="40" x2="395" y2="180" stroke="#ef4444" strokeDasharray="4 3" />
        <text x="375" y="56" textAnchor="middle" fill="#ef4444" className="text-[9.5px] font-bold">Burn-in</text>
        <text x="505" y="198" textAnchor="middle" className="fill-slate-500 text-[10px]">Stable mixing around posterior mean</text>
      </svg>
    ),
  },

  13: {
    title: 'Diagram 13: Leakage-Free 5-Fold Cross-Validation & Held-Out Test Split',
    caption:
      'Fit scalers and imputers ONLY inside each blue training fold—never on the amber validation fold or untouched final test set.',
    render: () => (
      <svg viewBox="0 0 640 215" className="w-full h-auto" role="img" aria-label="5-fold cross validation diagram with untouched test set">
        <rect x="0" y="0" width="640" height="215" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        <text x="320" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11.5px] font-bold">5-Fold Cross-Validation (Fit Preprocessing Inside Each Fold)</text>
        {[0, 1, 2, 3, 4].map((fold) => (
          <g key={fold} transform={`translate(34, ${38 + fold * 28})`}>
            <text x="0" y="15" className="fill-slate-500 text-[10px] font-semibold">Fold {fold + 1}</text>
            {[0, 1, 2, 3, 4].map((blk) => (
              <rect
                key={blk}
                x={56 + blk * 82}
                y="0"
                width="76"
                height="20"
                rx="4"
                className={blk === fold ? 'fill-amber-500/85' : 'fill-sky-500/80'}
              />
            ))}
            <rect x="480" y="0" width="102" height="20" rx="4" className="fill-slate-300 dark:fill-slate-700" />
            <text x="531" y="14" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[9.5px] font-bold">Locked Test</text>
          </g>
        ))}
        <text x="320" y="198" textAnchor="middle" className="fill-slate-500 text-[10.5px]">
          Blue = Train Fold (fit scaler + model) · Amber = Validation Fold (score only) · Gray = Final Test Set (touched once)
        </text>
      </svg>
    ),
  },

  14: {
    title: 'Diagram 14: Complete 6-Stage Auditable Statistical Computing Architecture',
    caption:
      'A trustworthy statistical report connects raw data audit, stable computation, uncertainty quantification, and plain-English decision limits.',
    render: () => (
      <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="End-to-end 6-stage statistical computing workflow diagram">
        <rect x="0" y="0" width="640" height="205" rx="12" className="fill-slate-50 dark:fill-slate-950" />
        {[
          { n: '1. Audit', sub: 'Missing, Outliers,\nUnits & Plots', x: 20, y: 26, c: 'stroke-sky-500' },
          { n: '2. Estimate', sub: 'MLE, Welford SE,\nPoint & CI', x: 226, y: 26, c: 'stroke-indigo-500' },
          { n: '3. Test', sub: 'Permutation p-val,\nPower & Effect Size', x: 432, y: 26, c: 'stroke-violet-500' },
          { n: '4. Model', sub: 'OLS / Logistic,\nResidual Checks', x: 20, y: 118, c: 'stroke-emerald-500' },
          { n: '5. Simulate', sub: 'Bootstrap, MC,\nBayes / MCMC', x: 226, y: 118, c: 'stroke-amber-500' },
          { n: '6. Defend', sub: 'Fixed Seeds, Tests,\nClear Limits', x: 432, y: 118, c: 'stroke-rose-500' },
        ].map((b) => (
          <g key={b.n} transform={`translate(${b.x}, ${b.y})`}>
            <rect width="186" height="66" rx="10" className={`fill-white dark:fill-slate-900 ${b.c}`} strokeWidth="1.8" />
            <text x="93" y="24" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[12px] font-bold">{b.n}</text>
            {b.sub.split('\n').map((line, idx) => (
              <text key={idx} x="93" y={42 + idx * 14} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">{line}</text>
            ))}
          </g>
        ))}
        {/* Connecting arrows */}
        <line x1="206" y1="59" x2="226" y2="59" className="stroke-slate-400" strokeWidth="2" />
        <line x1="412" y1="59" x2="432" y2="59" className="stroke-slate-400" strokeWidth="2" />
        <line x1="206" y1="151" x2="226" y2="151" className="stroke-slate-400" strokeWidth="2" />
        <line x1="412" y1="151" x2="432" y2="151" className="stroke-slate-400" strokeWidth="2" />
      </svg>
    ),
  },
};

export const StatChartVisual: React.FC<StatChartVisualProps> = ({ week }) => {
  const meta = CHART_META[week];
  if (!meta) return null;

  return (
    <section
      aria-label={meta.title}
      className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 shadow-xs"
    >
      <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
        <BarChart3 className="w-4 h-4 shrink-0" />
        <h3 className="text-sm font-bold">{meta.title}</h3>
      </div>
      <div className="overflow-x-auto">{meta.render()}</div>
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{meta.caption}</p>
    </section>
  );
};
