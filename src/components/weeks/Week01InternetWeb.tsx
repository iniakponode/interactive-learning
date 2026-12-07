import React, { useEffect, useState } from 'react';
import { Globe, Layers, Play, RotateCcw, Server, Wifi } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Internet vs. World Wide Web (and Intranets / Extranets)',
    plainEnglish:
      'Think of the Internet as the global network of roads, bridges, and fiber cables. The World Wide Web (websites, browsers, and links) is just one type of vehicle driving on those roads—alongside email, video calls, SSH, and messaging apps.',
    keyPoints: [
      'The Internet is the physical and logical network of interconnected networks (routers, fiber, wireless links, and IP).',
      'The World Wide Web is an application built on top of the Internet using URLs, HTTP/HTTPS, and HTML.',
      'Intranets are private internal networks (like a university staff portal); Extranets safely expose selected intranet services to authenticated external partners.',
    ],
    academicNote:
      'Kurose & Ross (Ch. 1) distinguish the network edge/core infrastructure from application-layer services such as HTTP.',
  },
  {
    title: 'Packet Switching vs. Circuit Switching',
    plainEnglish:
      'Older telephone networks used circuit switching: they reserved an entire dedicated wire for your call even when nobody was speaking. The Internet uses packet switching—chopping messages into small numbered packets so millions of bursty users share the same fiber link efficiently.',
    keyPoints: [
      'Circuit switching gives guaranteed constant bandwidth but wastes capacity during silent pauses.',
      'Packet switching achieves statistical multiplexing: 10× more bursty web users can share one link.',
      'Trade-off: if too many packets arrive at a router at once, they wait in a buffer (queuing delay) or get dropped (packet loss).',
    ],
    academicNote:
      'ARPANET (1969) proved packet-switched store-and-forward networks could survive link failures and scale globally.',
  },
  {
    title: 'The Four Sources of Packet Delay',
    plainEnglish:
      'Whenever a packet passes through a router, its delay comes from four simple parts: checking the address (processing), waiting in line (queuing), pushing the bits onto the wire (transmission = packet size L ÷ link speed R), and travelling at light speed along the cable (propagation = distance d ÷ speed s).',
    keyPoints: [
      'Transmission delay (L / R) shrinks when you buy higher bandwidth (e.g., 10 Mbps → 100 Mbps).',
      'Propagation delay (d / s) depends ONLY on physical distance—faster bandwidth cannot beat the speed of light!',
      'Worked Example: Sending a 1,500-byte (12,000-bit) packet over a 10 Mbps link across 6,000 km of fiber (s = 2×10^8 m/s): d_trans = 12,000 / 10,000,000 = 1.2 ms; d_prop = 6,000,000 / 200,000,000 = 30 ms (one-way) → ~62.4 ms RTT.',
      'Round-Trip Time (RTT) is the total time for a small packet to travel from client to server and return.',
    ],
    academicNote:
      'Total nodal delay: d_nodal = d_proc + d_queue + d_trans + d_prop (Kurose & Ross, Section 1.4).',
  },
  {
    title: 'Clients, Servers, Peers, IXPs & Submarine Cables',
    plainEnglish:
      'Your browser is usually a client requesting data from a server, while peer-to-peer nodes act as both client and server. Regional Internet Exchange Points (IXPs) let local ISPs swap traffic directly instead of sending it overseas through submarine fiber-optic cables.',
    keyPoints: [
      'Over 95% of intercontinental Internet traffic travels through undersea fiber-optic cables—not satellites.',
      'Regional IXPs (such as IXPN in Nigeria) keep local campus/bank traffic local, slashing RTT from ~180 ms down to ~15–35 ms.',
      'Open governance (ICANN, IETF, W3C, AFRINIC) and low-bandwidth engineering advance global digital inclusion.',
    ],
    academicNote:
      'MSc Internet engineering evaluates both peak throughput and equitable usability on constrained access networks.',
  },
];

interface AccessTech {
  id: string;
  name: string;
  accessRttMs: number;
  bandwidthMbps: number;
  jitterMs: number;
  description: string;
}

const ACCESS_TECHS: AccessTech[] = [
  {
    id: 'fiber',
    name: 'Campus Fiber (FTTH)',
    accessRttMs: 6,
    bandwidthMbps: 100,
    jitterMs: 2,
    description: 'Light pulses through glass fiber; ultra-low delay and high stability.',
  },
  {
    id: '4g',
    name: '4G LTE Mobile',
    accessRttMs: 38,
    bandwidthMbps: 25,
    jitterMs: 12,
    description: 'Cellular tower link; good mobility with moderate wireless delay.',
  },
  {
    id: '3g',
    name: '3G Constrained Mobile',
    accessRttMs: 115,
    bandwidthMbps: 3,
    jitterMs: 35,
    description: 'Higher radio setup latency; heavy web pages feel noticeably slow.',
  },
  {
    id: 'leo',
    name: 'LEO Satellite (Low Orbit ~550 km)',
    accessRttMs: 42,
    bandwidthMbps: 80,
    jitterMs: 14,
    description: 'Low-earth-orbit satellites; fast rural broadband with slight weather variance.',
  },
  {
    id: 'geo',
    name: 'GEO Satellite (35,786 km)',
    accessRttMs: 610,
    bandwidthMbps: 15,
    jitterMs: 25,
    description: 'Speed-of-light travel to geostationary orbit creates >600 ms propagation RTT.',
  },
];

const HOPS = [
  { id: 'browser', label: 'Campus Browser', sub: 'Client (HTTP)', x: 60 },
  { id: 'router', label: 'Campus Router', sub: 'LAN Gateway', x: 195 },
  { id: 'isp', label: 'Access ISP', sub: 'Last-Mile Link', x: 330 },
  { id: 'ixp', label: 'Regional IXP', sub: 'Peering Switch', x: 465 },
  { id: 'cable', label: 'Submarine Fiber', sub: 'Backbone Transit', x: 600 },
  { id: 'server', label: 'Remote Server', sub: 'Cloud Data Centre', x: 735 },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w1-q1',
    question: 'Which statement best explains the difference between the Internet and the World Wide Web?',
    options: [
      'They are two identical names for the same web browser software.',
      'The Internet is the global network infrastructure, while the Web is an information service running on top of it.',
      'The Web is the physical submarine cables, while the Internet is only HTML pages.',
      'The Internet only works inside universities, whereas the Web is public.',
    ],
    correctIndex: 1,
    explanation:
      'The Internet is the global interconnected network of routers, links, and IP protocols. The World Wide Web (HTTP + HTML + URLs) is one application running over the Internet.',
  },
  {
    id: 'w1-q2',
    question: 'Why does a Geostationary (GEO) satellite connection always have a high Round-Trip Time (~600 ms) even with good bandwidth?',
    options: [
      'Because HTML files are larger over satellites.',
      'Because radio signals travel at the speed of light across ~35,786 km up and back twice (propagation delay d/s).',
      'Because satellites do not support IP addresses.',
      'Because browsers intentionally pause satellite requests.',
    ],
    correctIndex: 1,
    explanation:
      'Propagation delay depends on physical distance divided by signal speed. Traveling ~71,500 km each way imposes an unavoidable ~500–600 ms round-trip delay.',
  },
  {
    id: 'w1-q3',
    question: 'What is the main benefit of a regional Internet Exchange Point (IXP)?',
    options: [
      'It replaces the need for web servers.',
      'It lets local ISPs exchange local traffic directly, reducing latency and international transit costs.',
      'It encrypts all user passwords automatically.',
      'It converts HTML into CSS.',
    ],
    correctIndex: 1,
    explanation:
      'Without an IXP, traffic between two local ISPs might trombone through Europe or North America. An IXP keeps local traffic local, slashing RTT.',
  },
  {
    id: 'w1-q4',
    question: 'Why did the Internet adopt packet switching instead of traditional circuit switching?',
    options: [
      'Packet switching reserves an exclusive wire for every user even when silent.',
      'Packet switching breaks data into small chunks so many bursty users can share network capacity dynamically (statistical multiplexing).',
      'Circuit switching cannot carry text.',
      'Packet switching eliminates all queuing delay.',
    ],
    correctIndex: 1,
    explanation:
      'Packet switching enables statistical multiplexing: links are shared on demand rather than sitting idle during pauses in communication.',
  },
  {
    id: 'w1-q5',
    question: 'If you upgrade a campus link from 10 Mbps to 100 Mbps, which component of packet delay drops by 10x?',
    options: [
      'Propagation delay (d / s)',
      'Transmission delay (L / R)',
      'Speed of light in fiber',
      'DNS record TTL',
    ],
    correctIndex: 1,
    explanation:
      'Transmission delay equals packet length L divided by link transmission rate R (L/R). Raising R by 10x cuts transmission delay by 10x, while propagation delay (d/s) stays fixed by distance.',
  },
];

export const Week01InternetWeb: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[0];
  const { state, recordQuizResult } = useProgress();

  // Visualizer 1: End-to-End Packet Trace
  const [selectedTechId, setSelectedTechId] = useState<string>('fiber');
  const [useLocalIxp, setUseLocalIxp] = useState<boolean>(true);
  const [animStep, setAnimStep] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Visualizer 2: Packet vs Circuit Switching
  const [switchMode, setSwitchMode] = useState<'packet' | 'circuit'>('packet');

  // Lab measurement log
  const [measurements, setMeasurements] = useState<
    { techId: string; techName: string; ixp: boolean; rttMs: number; bandwidthMbps: number }[]
  >([]);
  const [classificationAnswer, setClassificationAnswer] = useState<string>('');

  const selectedTech =
    ACCESS_TECHS.find((t) => t.id === selectedTechId) ?? ACCESS_TECHS[0];

  const backboneRtt = useLocalIxp ? 34 : 148;
  const serverProcessingMs = 12;
  const totalRtt = selectedTech.accessRttMs + backboneRtt + serverProcessingMs;

  useEffect(() => {
    if (!isPlaying) return;
    if (animStep >= HOPS.length * 2 - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setAnimStep((s) => s + 1);
    }, 420);
    return () => clearTimeout(timer);
  }, [isPlaying, animStep]);

  const startTrace = () => {
    setAnimStep(0);
    setIsPlaying(true);
    setMeasurements((prev) => {
      const jitter = Math.round((Math.random() - 0.5) * selectedTech.jitterMs);
      const measuredRtt = Math.max(8, totalRtt + jitter);
      return [
        {
          techId: selectedTech.id,
          techName: selectedTech.name,
          ixp: useLocalIxp,
          rttMs: measuredRtt,
          bandwidthMbps: selectedTech.bandwidthMbps,
        },
        ...prev.slice(0, 9),
      ];
    });
  };

  const activeHopIndex =
    animStep < 0
      ? -1
      : animStep < HOPS.length
      ? animStep
      : HOPS.length * 2 - 1 - animStep;
  const isReturnTrip = animStep >= HOPS.length;

  const uniqueTechsMeasured = new Set(measurements.map((m) => m.techId)).size;
  const testedBothIxpModes =
    measurements.some((m) => m.ixp) && measurements.some((m) => !m.ixp);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w1-trace-3-techs',
      label: 'Measure RTT across at least 3 access technologies',
      description:
        'Select 3 different access types (e.g., Campus Fiber, 4G LTE, GEO Satellite) and run a packet trace for each.',
      passed: uniqueTechsMeasured >= 3,
      hint: `You have measured ${uniqueTechsMeasured}/3 distinct access technologies so far.`,
    },
    {
      id: 'w1-ixp-compare',
      label: 'Compare Local IXP peering vs. International Trombone routing',
      description:
        'Run at least one trace with Local IXP ON and one with Local IXP OFF to observe the latency difference.',
      passed: testedBothIxpModes,
      hint: 'Toggle "Use Regional IXP Peering" and click Run Measurement again.',
    },
    {
      id: 'w1-classify',
      label: 'Distinguish Internet Infrastructure from the World Wide Web',
      description:
        'Correctly identify which component belongs to the World Wide Web layer below.',
      passed: classificationAnswer === 'web',
      hint: 'HTML & HTTP hypertext documents are part of the Web; routers and fiber cables are Internet infrastructure.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      {/* Visualizer 1: End-to-End Packet Journey */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              End-to-End Packet Journey Visualizer
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Watch an HTTP request travel from your campus browser to a remote server and back, hop by hop.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={startTrace}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Send Packet Trace
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setAnimStep(-1);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Access Technology (Last Mile)
            </label>
            <select
              value={selectedTechId}
              onChange={(e) => setSelectedTechId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium"
            >
              {ACCESS_TECHS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} (~{t.accessRttMs} ms access, {t.bandwidthMbps} Mbps)
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {selectedTech.description}
            </p>
          </div>
          <div className="flex flex-col justify-center">
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={useLocalIxp}
                onChange={(e) => setUseLocalIxp(e.target.checked)}
                className="w-4 h-4 rounded accent-indigo-600"
              />
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Use Regional IXP Peering (Short Path)
              </span>
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 ml-6">
              {useLocalIxp
                ? 'Local peering enabled: traffic stays regional (~34 ms backbone).'
                : 'No local peering: traffic trombones overseas (~148 ms backbone).'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4">
          <svg viewBox="0 0 800 185" className="w-full min-w-[640px] h-44">
            <line
              x1="60"
              y1="86"
              x2="735"
              y2="86"
              stroke="#334155"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {animStep >= 0 && (
              <line
                x1="60"
                y1="86"
                x2="735"
                y2="86"
                stroke={isReturnTrip ? '#10b981' : '#6366f1'}
                strokeWidth="4"
                className={isReturnTrip ? 'animate-packet-flow-reverse' : 'animate-packet-flow'}
              />
            )}

            {/* Smoothly gliding packet orb */}
            {activeHopIndex >= 0 && (
              <g
                style={{
                  transform: `translate(${HOPS[activeHopIndex].x}px, 50px)`,
                  transition: 'transform 360ms cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <rect
                  x="-26"
                  y="-12"
                  width="52"
                  height="20"
                  rx="6"
                  fill={isReturnTrip ? '#10b981' : '#6366f1'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text y="2" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">
                  {isReturnTrip ? '◀ 200 OK' : 'GET ▶'}
                </text>
              </g>
            )}

            {HOPS.map((hop, idx) => {
              const isActive = activeHopIndex === idx;
              return (
                <g key={hop.id} transform={`translate(${hop.x}, 86)`}>
                  {isActive && (
                    <circle
                      r="28"
                      fill="none"
                      stroke={isReturnTrip ? '#34d399' : '#818cf8'}
                      strokeWidth="3"
                      opacity="0.75"
                    />
                  )}
                  <circle
                    r="20"
                    fill={
                      isActive
                        ? isReturnTrip
                          ? '#10b981'
                          : '#4f46e5'
                        : '#1e293b'
                    }
                    stroke={isActive ? '#ffffff' : '#475569'}
                    strokeWidth="2.5"
                  />
                  <text y="4" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                    {idx + 1}
                  </text>
                  <text y="40" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="600">
                    {hop.label}
                  </text>
                  <text y="55" textAnchor="middle" fill="#94a3b8" fontSize="10">
                    {hop.sub}
                  </text>
                </g>
              );
            })}

            <text
              x="400"
              y="22"
              textAnchor="middle"
              fill={isReturnTrip ? '#6ee7b7' : '#a5b4fc'}
              fontSize="12"
              fontWeight="600"
            >
              {animStep < 0
                ? 'Click "Send Packet Trace" to animate a real campus-to-server transaction'
                : isReturnTrip
                ? `HTTP 200 OK Response returning via ${HOPS[activeHopIndex]?.label} (Estimated Total RTT: ${totalRtt} ms)`
                : `HTTP GET Request traveling forward via ${HOPS[activeHopIndex]?.label}...`}
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Last-Mile Access</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {selectedTech.accessRttMs} ms
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Backbone / IXP</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {backboneRtt} ms
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Server Processing</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {serverProcessingMs} ms
            </p>
          </div>
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/60 p-3 border border-indigo-200 dark:border-indigo-800">
            <p className="text-[11px] text-indigo-700 dark:text-indigo-300 font-semibold">
              Estimated Total RTT
            </p>
            <p className="text-lg font-extrabold text-indigo-700 dark:text-indigo-300">
              {totalRtt} ms
            </p>
          </div>
        </div>
      </div>

      {/* Visualizer 2: Packet Switching vs Circuit Switching */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Packet Switching vs. Circuit Switching Comparison
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              See why a 1 Mbps link can serve 10+ web students with packet switching vs. only 2 idle lines with circuit switching.
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setSwitchMode('packet')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                switchMode === 'packet'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Packet Switching (Internet)
            </button>
            <button
              type="button"
              onClick={() => setSwitchMode('circuit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                switchMode === 'circuit'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Circuit Switching (Legacy Phone)
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-slate-950 p-4 text-xs font-mono text-slate-200 space-y-3">
          {switchMode === 'packet' ? (
            <>
              <p className="text-emerald-400 font-bold">
                Shared 1 Mbps Pipe (Statistical Multiplexing — Packets interleaved on demand):
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {['U1:P1', 'U2:P1', 'U3:P1', 'U1:P2', 'U4:P1', 'U2:P2', 'U5:P1', 'U3:P2'].map((pkt, i) => (
                  <span
                    key={i}
                    className={`px-2.5 py-2 rounded-lg font-bold text-white shrink-0 ${
                      pkt.startsWith('U1')
                        ? 'bg-indigo-600'
                        : pkt.startsWith('U2')
                        ? 'bg-emerald-600'
                        : pkt.startsWith('U3')
                        ? 'bg-sky-600'
                        : pkt.startsWith('U4')
                        ? 'bg-violet-600'
                        : 'bg-amber-600'
                    }`}
                  >
                    {pkt}
                  </span>
                ))}
              </div>
              <p className="text-slate-400">
                5+ bursty users share the same wire with ~0% wasted idle slots. Only when everyone bursts simultaneously do packets queue briefly in the router buffer.
              </p>
            </>
          ) : (
            <>
              <p className="text-amber-400 font-bold">
                Dedicated 1 Mbps Pipe Split into 2 Fixed 500 kbps Circuits (User 3+ Blocked!):
              </p>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-20 text-indigo-300">Circuit 1:</span>
                  <div className="flex-1 h-7 rounded bg-slate-800 flex overflow-hidden">
                    <div className="w-1/4 bg-indigo-600 flex items-center justify-center text-white">U1 Data</div>
                    <div className="w-3/4 bg-slate-800/80 flex items-center justify-center text-slate-500 italic">
                      (75% Idle — Reserved &amp; Wasted)
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-20 text-emerald-300">Circuit 2:</span>
                  <div className="flex-1 h-7 rounded bg-slate-800 flex overflow-hidden">
                    <div className="w-1/5 bg-emerald-600 flex items-center justify-center text-white">U2</div>
                    <div className="w-4/5 bg-slate-800/80 flex items-center justify-center text-slate-500 italic">
                      (80% Idle — Reserved &amp; Wasted)
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-rose-400">
                Users 3, 4, and 5 receive a busy signal even though 77% of the cable is sitting completely unused!
              </p>
            </>
          )}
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
              <Wifi className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Practical Lab 1: Access Technology &amp; RTT Experiment
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Select different access networks and toggle Regional IXP peering to record experimental RTT measurements.
            </p>
          </div>
          <button
            type="button"
            onClick={startTrace}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Run Measurement
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <select
            value={selectedTechId}
            onChange={(e) => setSelectedTechId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          >
            {ACCESS_TECHS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={useLocalIxp}
              onChange={(e) => setUseLocalIxp(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
            <span>Regional IXP Peering Enabled</span>
          </label>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-3 py-2">Access Technology</th>
                <th className="px-3 py-2">Routing Path</th>
                <th className="px-3 py-2">Bandwidth</th>
                <th className="px-3 py-2">Measured RTT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {measurements.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-slate-500 italic">
                    No measurements recorded yet. Click &quot;Run Measurement&quot; above!
                  </td>
                </tr>
              ) : (
                measurements.map((m, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 font-medium">{m.techName}</td>
                    <td className="px-3 py-2">
                      {m.ixp ? 'Local IXP Peering' : 'Overseas Transit'}
                    </td>
                    <td className="px-3 py-2 font-mono">{m.bandwidthMbps} Mbps</td>
                    <td className="px-3 py-2 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {m.rttMs} ms
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-indigo-500" />
            Practical Classification Check
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            A student opens <code className="font-mono">https://library.campus.edu/books.html</code> in Chrome. Which layer does the HTML document and HTTP protocol belong to?
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { id: 'internet', label: 'Physical Internet Infrastructure (Routers & Cables)' },
              { id: 'web', label: 'World Wide Web (Application Layer running over the Internet)' },
              { id: 'hardware', label: 'Submarine Fiber Hardware Layer' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setClassificationAnswer(opt.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                  classificationAnswer === opt.id
                    ? opt.id === 'web'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-indigo-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <LabVerifier week={1} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 1 Knowledge Check (5 Questions)"
      subtitle="Score 70% or higher to record mastery for Week 1."
      questions={QUIZ}
      bestScore={state.weeks[1]?.quizBestScore}
      onComplete={(score) => recordQuizResult(1, score)}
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
