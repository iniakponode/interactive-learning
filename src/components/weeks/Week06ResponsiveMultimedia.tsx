import React, { useEffect, useState } from 'react';
import { Film, Gauge, LayoutGrid, Pause, Play, Sliders } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { CodeEditor } from '../common/CodeEditor';
import { WebSandbox } from '../common/WebSandbox';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'CSS Cascade, Specificity & Box Model',
    plainEnglish:
      'Every element on a webpage sits inside a rectangular box made of Content, Padding (inner breathing room), Border, and Margin (outer spacing). When two CSS rules target the same element, the browser picks the one with higher specificity (ID > Class > Tag).',
    keyPoints: [
      'Always use box-sizing: border-box so padding and borders never unexpectedly stretch an element’s width.',
      'Worked Specificity Example: #header .nav a scores (1 ID, 1 Class, 1 Element) = (1,1,1), which beats .nav ul li a = (0,1,3) even though the second selector has more tags.',
    ],
    academicNote:
      'W3C CSS Cascading and Inheritance Level 4 defines origin, importance, specificity, and source order resolution.',
  },
  {
    title: 'Flexbox, CSS Grid & Mobile-First Media Queries',
    plainEnglish:
      'Use Flexbox when lining items up in one direction (a single row or column, like a navbar). Use CSS Grid when designing two-dimensional rows AND columns at once. Mobile-first design starts with a clean single-column layout and adds @media (min-width: ...) breakpoints for tablets and desktops.',
    keyPoints: [
      'Mobile-first CSS sends simpler rules to phones and avoids overriding desktop bloat.',
      'Relative units (rem, %, fr, vw) scale naturally when users zoom text for readability.',
    ],
    academicNote:
      'Intrinsic responsive sizing (Grid repeat(auto-fit, minmax(...))) reduces rigid breakpoint maintenance.',
  },
  {
    title: 'Raster vs. Vector Graphics, Codecs & Compression',
    plainEnglish:
      'Raster images (JPEG, PNG, WebP, AVIF) store a grid of pixels—great for photos, but blurry if stretched. Vector graphics (SVG) store math formulas—perfect for logos and diagrams because they stay razor-sharp at any size with tiny file sizes.',
    keyPoints: [
      'Modern lossy codecs (WebP/AVIF for images, H.264/VP9/AV1 for video, Opus/AAC for audio) cut file sizes by 50–80% with nearly identical visual quality.',
      'Responsive <img srcset="..." sizes="..."> lets browsers download a small image on phones instead of a giant 4K desktop hero.',
      'Always include text captions (<track kind="captions">) for deaf/hard-of-hearing viewers and muted mobile playback.',
    ],
    academicNote:
      'Perceptual video/image compression exploits human psychovisual redundancy (chroma subsampling, DCT/transform coding).',
  },
  {
    title: 'Adaptive Bitrate Streaming (HLS & MPEG-DASH)',
    plainEnglish:
      'Instead of forcing a student on 3G to buffer a huge 1080p lecture video for 30 seconds, adaptive streaming chops video into 2–6 second segments encoded at multiple qualities (360p, 720p, 1080p). The player measures your live speed and seamlessly steps quality up or down.',
    keyPoints: [
      'HLS (Apple) and MPEG-DASH (ISO standard) run over standard HTTP/HTTPS so videos pass cleanly through firewalls and CDN caches.',
      'Low-bandwidth design directly improves educational access and digital inclusion.',
    ],
    academicNote:
      'ABR algorithms balance playback quality, rebuffering ratio, and bitrate stability (QoE metrics).',
  },
];

const STARTER_CSS = `.grid-cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

/* Mobile-first breakpoint: 2 columns on wider screens */
@media (min-width: 520px) {
  .grid-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

.card {
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 14px;
  background: #f8fafc;
}

.caption-box {
  margin-top: 8px;
  padding: 6px 10px;
  background: #0f172a;
  color: #f8fafc;
  font-size: 12px;
  border-radius: 6px;
}`;

const STARTER_HTML = `<section class="grid-cards">
  <article class="card">
    <h2 style="margin:0 0 6px;font-size:16px;">Vector Graphic (SVG — 0.4 KB)</h2>
    <svg viewBox="0 0 200 70" style="width:100%;height:70px;background:#e0e7ff;border-radius:8px;">
      <circle cx="40" cy="35" r="20" fill="#4f46e5" />
      <text x="72" y="40" fill="#1e1b4b" font-size="14" font-weight="bold">Crisp at any size!</text>
    </svg>
  </article>
  <article class="card">
    <h2 style="margin:0 0 6px;font-size:16px;">Captioned Lecture Clip</h2>
    <video controls style="width:100%;border-radius:8px;background:#0f172a;" aria-label="Internet lecture preview">
      <track kind="captions" srclang="en" label="English" default />
    </video>
    <div class="caption-box">[CC] Welcome to Week 6: Mobile-First Responsive Design.</div>
  </article>
</section>`;

const NETWORK_PROFILES = [
  { id: 'slow3g', name: 'Slow 3G (0.4 Mbps)', mbps: 0.4 },
  { id: 'fast3g', name: 'Fast 3G (1.6 Mbps)', mbps: 1.6 },
  { id: '4g', name: '4G LTE (12 Mbps)', mbps: 12 },
  { id: 'fiber', name: 'Campus Fiber (100 Mbps)', mbps: 100 },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w6-q1',
    question: 'Which CSS selector has the highest specificity?',
    options: ['p', '.card', '#main-header', 'div p'],
    correctIndex: 2,
    explanation:
      'ID selectors (#main-header) carry weight (1,0,0), which outranks class selectors (0,1,0) and element selectors (0,0,1).',
  },
  {
    id: 'w6-q2',
    question: 'Why is SVG better than PNG for a university logo or technical diagram?',
    options: [
      'SVG is a vector format that stays razor-sharp at any screen resolution and usually has a tiny file size.',
      'PNG cannot show colours.',
      'SVG only works on desktop computers.',
      'Browsers cannot cache PNG files.',
    ],
    correctIndex: 0,
    explanation:
      'SVG describes shapes mathematically, scaling cleanly to retina displays with minimal bandwidth.',
  },
  {
    id: 'w6-q3',
    question: 'What is the purpose of the HTML <track kind="captions"> element inside a <video> tag?',
    options: [
      'It increases the video frame rate.',
      'It provides synchronized text captions for deaf/hard-of-hearing viewers and muted playback.',
      'It encrypts the video file.',
      'It disables mobile playback.',
    ],
    correctIndex: 1,
    explanation:
      'The <track> element attaches WebVTT caption/subtitle files to HTML5 audio and video elements for WCAG compliance.',
  },
  {
    id: 'w6-q4',
    question: 'How does Adaptive Bitrate Streaming (HLS / MPEG-DASH) prevent constant video buffering on fluctuating mobile networks?',
    options: [
      'It downloads the entire 2-hour movie before playing.',
      'It splits video into short HTTP segments at multiple bitrates and dynamically switches resolution (e.g., 1080p → 480p) as bandwidth changes.',
      'It removes the audio track permanently.',
      'It switches from HTTP to SMTP.',
    ],
    correctIndex: 1,
    explanation:
      'Chunked HTTP segments allow instant quality adaptation and standard CDN caching.',
  },
];

export const Week06ResponsiveMultimedia: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[5];
  const { state, recordQuizResult } = useProgress();

  // Visualizer 1: Flexbox + CSS Grid + Box Model
  const [justify, setJustify] = useState<'flex-start' | 'center' | 'space-between' | 'space-around'>('space-between');
  const [boxPadding, setBoxPadding] = useState(16);
  const [gridCols, setGridCols] = useState<1 | 2 | 3>(3);

  // Visualizer 2: Adaptive Bitrate Streaming (ABR)
  const [abrMbps, setAbrMbps] = useState(3.2);
  const [abrPlaying, setAbrPlaying] = useState(true);
  const [abrHistory, setAbrHistory] = useState<
    { id: number; res: string; color: string }[]
  >([
    { id: 1, res: '720p', color: 'bg-indigo-600' },
    { id: 2, res: '720p', color: 'bg-indigo-600' },
    { id: 3, res: '720p', color: 'bg-indigo-600' },
    { id: 4, res: '720p', color: 'bg-indigo-600' },
  ]);

  const abrTier =
    abrMbps < 1.2
      ? { short: '360p', res: '360p (Low Bandwidth)', bitrate: '0.6 Mbps', codec: 'AV1 / H.264', color: 'bg-amber-600' }
      : abrMbps < 4.5
      ? { short: '720p', res: '720p HD (Balanced)', bitrate: '2.5 Mbps', codec: 'H.264 / VP9', color: 'bg-indigo-600' }
      : { short: '1080p', res: '1080p Full HD', bitrate: '5.0 Mbps', codec: 'VP9 / AV1', color: 'bg-emerald-600' };

  useEffect(() => {
    if (!abrPlaying) return;
    const t = setInterval(() => {
      setAbrHistory((prev) => {
        const nextId = (prev[prev.length - 1]?.id ?? 0) + 1;
        return [...prev.slice(-7), { id: nextId, res: abrTier.short, color: abrTier.color }];
      });
    }, 950);
    return () => clearInterval(t);
  }, [abrPlaying, abrTier.short, abrTier.color]);

  // Live Lab state
  const [cssCode, setCssCode] = useState(STARTER_CSS);
  const [htmlCode, setHtmlCode] = useState(STARTER_HTML);
  const [netProfileId, setNetProfileId] = useState('slow3g');
  const [testedThrottle, setTestedThrottle] = useState(false);

  const profile =
    NETWORK_PROFILES.find((p) => p.id === netProfileId) ?? NETWORK_PROFILES[0];

  const unoptSec = ((4.8 * 8) / profile.mbps).toFixed(1);
  const optSec = ((0.18 * 8) / profile.mbps).toFixed(2);

  const hasMediaQuery = /@media\s*\(/i.test(cssCode);
  const hasTrackCaption = /<track[^>]+kind=["']captions["']/i.test(htmlCode);
  const hasGridOrFlex = /display:\s*(grid|flex)/i.test(cssCode);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w6-responsive-css',
      label: 'Use Flexbox/Grid with a mobile-first @media query',
      description: 'Keep display: grid or flex and a @media (min-width: ...) rule in your CSS.',
      passed: hasMediaQuery && hasGridOrFlex,
    },
    {
      id: 'w6-captions',
      label: 'Include accessible video captions (<track kind="captions">)',
      description: 'Ensure the multimedia element provides captions for accessibility.',
      passed: hasTrackCaption,
    },
    {
      id: 'w6-throttle-test',
      label: 'Compare unoptimized vs. optimized assets under network throttling',
      description: 'Switch the network throttling profile below to inspect load-time savings.',
      passed: testedThrottle,
      hint: 'Click any network profile button (e.g. Slow 3G, Fast 3G, 4G LTE) in the Bandwidth Comparison card.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      {/* Flexbox & Box Model Playground */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Interactive CSS Flexbox &amp; Box Model Playground
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Adjust <code className="font-mono">justify-content</code> and inner <code className="font-mono">padding</code> to see layout geometry update instantly.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              justify-content
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(['flex-start', 'center', 'space-between', 'space-around'] as const).map(
                (val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setJustify(val)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono cursor-pointer ${
                      justify === val
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {val}
                  </button>
                )
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              Card Padding: {boxPadding}px (Border-Box)
            </label>
            <input
              type="range"
              min={6}
              max={32}
              value={boxPadding}
              onChange={(e) => setBoxPadding(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        </div>

        <div
          className="rounded-xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 flex flex-wrap gap-3 min-h-[110px] items-center"
          style={{ justifyContent: justify }}
        >
          {['Box A', 'Box B', 'Box C'].map((label) => (
            <div
              key={label}
              style={{ padding: `${boxPadding}px` }}
              className="rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-xs border-2 border-indigo-300 transition-all duration-200"
            >
              {label}
            </div>
          ))}
        </div>

        {/* Interactive 2D CSS Grid Columns Visualizer */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              2D CSS Grid Responsive Columns (<code className="font-mono">grid-template-columns: repeat({gridCols}, 1fr)</code>)
            </p>
            <div className="flex gap-1.5">
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setGridCols(n)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono cursor-pointer ${
                    gridCols === n
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {n} Col{n > 1 ? 's' : ''} ({n === 1 ? 'Mobile' : n === 2 ? 'Tablet' : 'Desktop'})
                </button>
              ))}
            </div>
          </div>
          <div
            className="grid gap-2.5 transition-all duration-300"
            style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
          >
            {['Hero Module', 'Lecture Notes', 'Lab Sandbox', 'Quiz Check', 'Slides PDF', 'Grades'].map((cell) => (
              <div
                key={cell}
                className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-900 dark:text-emerald-200 text-center"
              >
                {cell}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Adaptive Bitrate Streaming (ABR) Simulator */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Adaptive Bitrate Streaming (HLS / MPEG-DASH) Simulator
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Drag the available network bandwidth slider to watch the player automatically pick the best video segment rendition without stalling.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Available Student Bandwidth: <span className="font-mono text-indigo-600 dark:text-indigo-400">{abrMbps.toFixed(1)} Mbps</span>
          </label>
          <input
            type="range"
            min={0.4}
            max={10}
            step={0.2}
            value={abrMbps}
            onChange={(e) => setAbrMbps(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </div>

        <div className="rounded-xl bg-slate-950 p-4 text-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${abrTier.color}`}>
                Selected Stream: {abrTier.res}
              </span>
              <p className="text-xs text-slate-300 font-mono mt-1.5">
                Segment Bitrate: {abrTier.bitrate} | Codec: {abrTier.codec} | Buffer Health: 100% (No Stall!)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAbrPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
            >
              {abrPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {abrPlaying ? 'Pause Stream' : 'Resume Stream'}
            </button>
          </div>
          <div className="flex gap-1.5 font-mono text-[11px] overflow-x-auto pb-1">
            {abrHistory.map((seg) => (
              <span
                key={seg.id}
                className={`px-2.5 py-1.5 rounded ${seg.color} transition-all duration-300 shrink-0`}
              >
                #{seg.id} ({seg.res})
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <LayoutGrid className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Practical Lab 6A: Mobile-First Multimedia Sandbox
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Use the Mobile / Tablet / Desktop buttons on the preview bar to test how your <code className="font-mono">@media</code> query adapts!
        </p>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-3">
            <CodeEditor
              value={cssCode}
              onChange={setCssCode}
              defaultValue={STARTER_CSS}
              language="css"
              title="styles.css"
              height="200px"
            />
            <CodeEditor
              value={htmlCode}
              onChange={setHtmlCode}
              defaultValue={STARTER_HTML}
              language="html"
              title="media.html"
              height="180px"
            />
          </div>
          <WebSandbox
            htmlCode={htmlCode}
            cssCode={cssCode}
            title="Responsive Multimedia Preview"
            height="360px"
            showConsole={false}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Gauge className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Practical Lab 6B: Network Throttling &amp; Asset Size Comparison
        </h2>
        <div className="flex flex-wrap gap-2">
          {NETWORK_PROFILES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setNetProfileId(p.id);
                setTestedThrottle(true);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                netProfileId === p.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              Unoptimized Page (4.8 MB raw PNGs)
            </p>
            <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
              {unoptSec} sec
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              High bounce rate on constrained student mobile data.
            </p>
          </div>
          <div className="rounded-xl p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Optimized Page (180 KB WebP + SVG)
            </p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {optSec} sec
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              96% smaller payload — loads smoothly even on 3G!
            </p>
          </div>
        </div>
      </div>

      <LabVerifier week={6} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 6 Knowledge Check"
      subtitle="Test your knowledge of CSS layout, responsive design, codecs, and adaptive streaming."
      questions={QUIZ}
      bestScore={state.weeks[6]?.quizBestScore}
      onComplete={(score) => recordQuizResult(6, score)}
    />
  );

  return (
    <LessonLayout
      meta={meta}
      concepts={CONCEPTS}
      visualizer={visualizer}
      lab={lab}
      quiz={quiz}
      onNavigateWeek={onNavigateWeek}
    />
  );
};
