import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Cloud, Play, Wifi, WifiOff } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Cloud/Edge Computing, CDNs, IoT & HTTP/3/IPv6',
    plainEnglish:
      'Instead of making every student fetch static files from a server 6,000 km away, a Content Delivery Network (CDN) caches copies at a nearby edge node. Edge computing even runs lightweight serverless code close to users, while IPv6 and HTTP/3 (QUIC) modernize mobile and IoT connectivity.',
    keyPoints: [
      'CDNs slash propagation latency and absorb traffic spikes before they hit your origin database.',
      'IoT networks pair constrained edge sensors (MQTT/CoAP) with cloud ingestion pipelines.',
    ],
    academicNote:
      'Edge caching minimizes propagation delay (d/s) that bandwidth upgrades alone can never overcome.',
  },
  {
    title: 'Progressive Web Apps (PWAs) & Offline Synchronization',
    plainEnglish:
      'A Progressive Web App combines the reach of a normal website with the resilience of a native mobile app. Using a Service Worker and IndexedDB, students can keep reading notes or queueing submissions when campus Wi-Fi drops—and Background Sync uploads them automatically once online.',
    keyPoints: [
      'Cache-First strategy: instant offline loading for static app shells and course readings.',
      'Network-First with Cache Fallback: fresh API data when online, graceful last-known copy when offline.',
    ],
    academicNote:
      'Offline-first architecture directly addresses intermittent connectivity and digital inclusion.',
  },
  {
    title: 'Tail Latency (p50 vs. p95/p99), Availability & Scalability',
    plainEnglish:
      'An "average" response time hides terrible user freezes! Always measure median (p50) AND tail latencies (p95, p99), throughput (req/s), and availability ("three nines" 99.9% = 8.76 hrs downtime/year vs. "four nines" 99.99% = 52.6 min/year).',
    keyPoints: [
      'Vertical scaling (bigger CPU/RAM) is simple but hits hardware ceilings; Horizontal scaling (adding more stateless servers behind a load balancer) scales far higher.',
      'Worked Availability Example: 99.9% uptime allows 0.1% downtime per year → 0.001 × 365 days × 24 hrs = 8.76 hours/year; 99.99% cuts this 10× to 52.6 minutes/year.',
      'Caching is often the highest-leverage performance optimization before adding more servers.',
    ],
    academicNote:
      'Dean & Barroso ("The Tail at Scale") proved why p99 tail latency dominates perceived responsiveness in web systems.',
  },
  {
    title: 'Research Methodology: Baselines, Repeatability & Limitations',
    plainEnglish:
      'At MSc level, saying "caching made my app faster" is not enough. A rigorous experiment defines a clear research question, compares against an uncached baseline under identical controlled conditions, runs enough trials (N) to report p50/p95/p99, and honestly states limitations.',
    keyPoints: [
      'Always document hardware specs, network latency settings, cache warm-up state, and trial count.',
      'Reproducible scripts let peers re-run your exact benchmark and verify your conclusions.',
    ],
    academicNote:
      'Controlled comparative evaluation and threats-to-validity analysis anchor postgraduate systems research.',
  },
];

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Math.round(sorted[idx]);
}

const QUIZ: QuizQuestion[] = [
  {
    id: 'w13-q1',
    question: 'Why do Internet systems researchers report p95 and p99 tail latency instead of only the arithmetic mean?',
    options: [
      'Averages cannot be calculated on latency.',
      'Averages hide occasional slow outliers (tail latency) that make real applications feel sluggish to users.',
      'p99 is always smaller than p50.',
      'Tail latency only applies to CSS.',
    ],
    correctIndex: 1,
    explanation:
      'Latency distributions are heavily right-skewed; p95/p99 capture the worst-case user experience.',
  },
  {
    id: 'w13-q2',
    question: 'What browser technology enables a Progressive Web App (PWA) to serve cached pages while offline?',
    options: ['Service Worker', 'SMTP Relay', 'BGP Router', 'SQLite Foreign Key'],
    correctIndex: 0,
    explanation:
      'A Service Worker intercepts network fetch events and can serve cached responses from the Cache Storage API offline.',
  },
  {
    id: 'w13-q3',
    question: 'Approximately how much unplanned downtime per year does 99.9% ("three nines") availability allow?',
    options: ['~3.65 days', '~8.76 hours', '~5 minutes', 'Zero seconds'],
    correctIndex: 1,
    explanation:
      '0.1% of 365 days (8,760 hours) equals 8.76 hours per year (whereas 99.99% allows only ~52.6 minutes/year).',
  },
  {
    id: 'w13-q4',
    question: 'What makes a web performance benchmark academically valid and reproducible?',
    options: [
      'Running only 1 request and guessing the rest.',
      'Comparing against a clear baseline, documenting controlled latency/cache settings, running multiple trials, and reporting limitations.',
      'Deleting slow outliers before plotting.',
      'Testing only when nobody else is online.',
    ],
    correctIndex: 1,
    explanation:
      'Controlled baselines, sufficient trial counts, transparent methodology, and honest limitations define rigorous MSc evaluation.',
  },
];

export const Week13EmergingPerf: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[12];
  const { state, recordQuizResult } = useProgress();

  // Animated Multi-Tier Cache Visualizer
  const [cacheTier, setCacheTier] = useState<'sw' | 'cdn' | 'origin'>('cdn');

  // PWA Offline Sync Simulator
  const [isOnline, setIsOnline] = useState(true);
  const [queuedWrites, setQueuedWrites] = useState<string[]>([]);
  const [syncedWrites, setSyncedWrites] = useState<string[]>([]);

  // Controlled Benchmark Lab
  const [baseLatencyMs, setBaseLatencyMs] = useState(140);
  const [cacheHitRate, setCacheHitRate] = useState(85);
  const [trialsRun, setTrialsRun] = useState(0);
  const [metrics, setMetrics] = useState<{
    uncached: { p50: number; p95: number; p99: number; rps: number };
    cached: { p50: number; p95: number; p99: number; rps: number };
  } | null>(null);

  const toggleOnline = () => {
    const nextOnline = !isOnline;
    setIsOnline(nextOnline);
    if (nextOnline && queuedWrites.length > 0) {
      setSyncedWrites((prev) => [...queuedWrites, ...prev]);
      setQueuedWrites([]);
    }
  };

  const submitStudentNote = () => {
    const note = `Lab Note #${queuedWrites.length + syncedWrites.length + 1} (${new Date().toLocaleTimeString()})`;
    if (isOnline) {
      setSyncedWrites((prev) => [note, ...prev]);
    } else {
      setQueuedWrites((prev) => [note, ...prev]);
    }
  };

  const runBenchmark = () => {
    const N = 100;
    const uncachedSamples: number[] = [];
    const cachedSamples: number[] = [];

    for (let i = 0; i < N; i++) {
      const spike = Math.random() < 0.08 ? baseLatencyMs * 1.9 : 0;
      const u = baseLatencyMs + 45 + Math.random() * 55 + spike;
      uncachedSamples.push(u);

      const isHit = Math.random() * 100 < cacheHitRate;
      const c = isHit ? 12 + Math.random() * 14 : u;
      cachedSamples.push(c);
    }

    uncachedSamples.sort((a, b) => a - b);
    cachedSamples.sort((a, b) => a - b);

    const uAvg = uncachedSamples.reduce((a, b) => a + b, 0) / N;
    const cAvg = cachedSamples.reduce((a, b) => a + b, 0) / N;

    setMetrics({
      uncached: {
        p50: percentile(uncachedSamples, 50),
        p95: percentile(uncachedSamples, 95),
        p99: percentile(uncachedSamples, 99),
        rps: Math.round((1000 / uAvg) * 12),
      },
      cached: {
        p50: percentile(cachedSamples, 50),
        p95: percentile(cachedSamples, 95),
        p99: percentile(cachedSamples, 99),
        rps: Math.round((1000 / cAvg) * 12),
      },
    });
    setTrialsRun((t) => t + 1);
  };

  const chartData = metrics
    ? [
        { metric: 'Median (p50)', Uncached: metrics.uncached.p50, Cached: metrics.cached.p50 },
        { metric: 'Tail (p95)', Uncached: metrics.uncached.p95, Cached: metrics.cached.p95 },
        { metric: 'Extreme Tail (p99)', Uncached: metrics.uncached.p99, Cached: metrics.cached.p99 },
      ]
    : [];

  const labChecks: LabCheckItem[] = [
    {
      id: 'w13-run-benchmark',
      label: 'Run a controlled Uncached vs. Cached latency benchmark (N=100)',
      description: 'Generate median (p50) and tail latency (p95/p99) metrics.',
      passed: trialsRun >= 1,
      hint: 'Click "Run 100-Request Experiment" below.',
    },
    {
      id: 'w13-repeat-experiment',
      label: 'Test repeatability across at least 2 network/cache configurations',
      description: 'Adjust the Base Latency or Cache Hit Rate slider and run a second controlled trial.',
      passed: trialsRun >= 2,
      hint: 'Move either slider and click Run Experiment a second time.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Cloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Animated Multi-Tier Caching: Cache HIT vs. Cache MISS
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'sw', label: 'SW Offline Hit (~2 ms)' },
              { id: 'cdn', label: 'CDN Edge Hit (~18 ms)' },
              { id: 'origin', label: 'Origin DB Miss (~185 ms)' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCacheTier(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  cacheTier === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 740 120" className="w-full min-w-[540px] h-28">
            <line
              x1="125"
              y1="60"
              x2={cacheTier === 'sw' ? 255 : cacheTier === 'cdn' ? 450 : 620}
              y2="60"
              stroke={cacheTier === 'origin' ? '#fb7185' : '#10b981'}
              strokeWidth="4"
              className="animate-packet-flow"
            />
            {[
              { x: 70, label: 'Browser', sub: 'User Click', fill: '#4f46e5', active: true },
              { x: 255, label: 'Service Worker', sub: '~2 ms (Offline)', fill: cacheTier === 'sw' ? '#10b981' : '#1e293b', active: true },
              { x: 450, label: 'CDN Edge Node', sub: '~18 ms (Regional)', fill: cacheTier === 'cdn' ? '#10b981' : '#1e293b', active: cacheTier !== 'sw' },
              { x: 645, label: 'Origin + SQL DB', sub: '~185 ms (Miss)', fill: cacheTier === 'origin' ? '#f43f5e' : '#1e293b', active: cacheTier === 'origin' },
            ].map((node) => (
              <g key={node.label} transform={`translate(${node.x}, 60)`} opacity={node.active ? 1 : 0.35}>
                <rect x="-56" y="-24" width="112" height="48" rx="10" fill={node.fill} stroke="#94a3b8" strokeWidth="1.5" />
                <text y="-3" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">{node.label}</text>
                <text y="13" textAnchor="middle" fill="#e2e8f0" fontSize="9">{node.sub}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Interactive PWA Offline Sync Simulator */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {isOnline ? <Wifi className="w-5 h-5 text-emerald-500" /> : <WifiOff className="w-5 h-5 text-rose-500" />}
              Interactive PWA Offline Queue &amp; Background Sync Demo
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Switch Offline, save notes into IndexedDB, then reconnect Online to watch Background Sync flush the queue!
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={toggleOnline}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                isOnline ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {isOnline ? 'Simulate Wi-Fi Drop (Go Offline)' : 'Reconnect Wi-Fi (Trigger Sync)'}
            </button>
            <button
              type="button"
              onClick={submitStudentNote}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              Save Student Note
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 font-mono text-xs">
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
            <p className="font-sans font-bold text-amber-800 dark:text-amber-300 mb-1">
              Offline IndexedDB Sync Queue ({queuedWrites.length})
            </p>
            {queuedWrites.length === 0 ? (
              <p className="text-slate-500 italic">No pending offline items.</p>
            ) : (
              queuedWrites.map((n, i) => <div key={i}>⏳ {n}</div>)
            )}
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
            <p className="font-sans font-bold text-emerald-800 dark:text-emerald-300 mb-1">
              Synced on Origin Server ({syncedWrites.length})
            </p>
            {syncedWrites.length === 0 ? (
              <p className="text-slate-500 italic">Click &quot;Save Student Note&quot; to test.</p>
            ) : (
              syncedWrites.slice(0, 5).map((n, i) => <div key={i}>✓ {n}</div>)
            )}
          </div>
        </div>
      </div>

      {/* Availability "Nines" Reference Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          System Availability (&quot;Nines&quot;) &amp; Allowed Downtime Reference
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono text-xs">
          {[
            { pct: '99% (Two Nines)', down: '3.65 days / yr', use: 'Internal lab tool' },
            { pct: '99.9% (Three Nines)', down: '8.76 hrs / yr', use: 'Campus portal' },
            { pct: '99.99% (Four Nines)', down: '52.6 min / yr', use: 'E-commerce / LMS' },
            { pct: '99.999% (Five Nines)', down: '5.26 min / yr', use: 'Banking / Core DNS' },
          ].map((row) => (
            <div key={row.pct} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <p className="font-bold text-indigo-700 dark:text-indigo-300">{row.pct}</p>
              <p className="font-extrabold text-slate-900 dark:text-white mt-0.5">{row.down}</p>
              <p className="font-sans text-[10px] text-slate-500 mt-0.5">{row.use}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Practical Lab 13: Controlled Caching &amp; Tail-Latency Experiment
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Compare uncached origin requests vs. edge-cached responses across 100 simulated trials.
            </p>
          </div>
          <button
            type="button"
            onClick={runBenchmark}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Run 100-Request Experiment
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Controlled Origin Base Latency: {baseLatencyMs} ms
            </label>
            <input
              type="range"
              min={40}
              max={350}
              value={baseLatencyMs}
              onChange={(e) => setBaseLatencyMs(Number(e.target.value))}
              className="w-full accent-indigo-600 mt-1"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              CDN / Cache Hit Rate: {cacheHitRate}%
            </label>
            <input
              type="range"
              min={30}
              max={98}
              value={cacheHitRate}
              onChange={(e) => setCacheHitRate(Number(e.target.value))}
              className="w-full accent-emerald-600 mt-1"
            />
          </div>
        </div>

        {metrics && (
          <div className="space-y-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="metric" />
                  <YAxis unit=" ms" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Uncached" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Cached" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
                <p className="font-sans font-bold text-rose-800 dark:text-rose-200 mb-1">Uncached Baseline (N=100)</p>
                <p>p50: {metrics.uncached.p50} ms | p95: {metrics.uncached.p95} ms | p99: {metrics.uncached.p99} ms</p>
                <p>Est. Throughput: {metrics.uncached.rps} req/s</p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
                <p className="font-sans font-bold text-emerald-800 dark:text-emerald-200 mb-1">Cached Edge ({cacheHitRate}% Hit Rate)</p>
                <p>p50: {metrics.cached.p50} ms | p95: {metrics.cached.p95} ms | p99: {metrics.cached.p99} ms</p>
                <p>Est. Throughput: {metrics.cached.rps} req/s</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <LabVerifier week={13} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 13 Knowledge Check"
      subtitle="Verify CDNs, PWAs, availability nines, tail latency (p95/p99), and reproducible research."
      questions={QUIZ}
      bestScore={state.weeks[13]?.quizBestScore}
      onComplete={(score) => recordQuizResult(13, score)}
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
