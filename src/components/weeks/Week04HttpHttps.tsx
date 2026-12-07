import React, { useEffect, useMemo, useState } from 'react';
import { Link2, Lock, Play, Send, Zap } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'URLs, URIs & Web Origin (Same-Origin Policy)',
    plainEnglish:
      'Every web address (URL) has clear parts: scheme (https), host (portal.campus.edu), port (443), path (/courses), and query (?year=2026). Browsers combine the first three (scheme + host + port) into a security boundary called the Origin so random websites cannot steal your campus portal session.',
    keyPoints: [
      'Two URLs share the Same Origin ONLY if scheme, host, AND port all match identically.',
      'http://portal.edu and https://portal.edu are DIFFERENT origins because the scheme (and port 80 vs 443) differ!',
      'URIs identify any resource; URLs are the subset of URIs that also tell you how/where to locate it.',
    ],
    academicNote:
      'RFC 3986 defines URI generic syntax; RFC 6454 defines the Web Origin security model.',
  },
  {
    title: 'HTTP Request–Response, Caching & Cookies',
    plainEnglish:
      'HTTP is stateless—each request stands on its own. Servers use Set-Cookie headers to remember logged-in sessions, and Cache-Control + ETag headers so browsers reuse unchanged files (304 Not Modified) instead of downloading them repeatedly.',
    keyPoints: [
      'GET reads safely; PUT/DELETE are idempotent; POST creates resources or triggers non-idempotent actions.',
      'Always protect session cookies with HttpOnly (blocks JS theft), Secure (HTTPS only), and SameSite=Lax/Strict (blocks CSRF).',
      'Content negotiation (Accept header) lets one endpoint return JSON to an app or HTML to a browser.',
    ],
    academicNote:
      'RFC 9110 unifies HTTP semantics and RFC 9111 specifies HTTP caching rules.',
  },
  {
    title: 'HTTP/1.1 vs. HTTP/2 vs. HTTP/3 (QUIC)',
    plainEnglish:
      'HTTP/1.1 handles one request at a time per connection, creating traffic jams. HTTP/2 multiplexes many files over one TCP pipe—but one lost TCP packet still pauses every stream. HTTP/3 switches to QUIC over UDP so one lost packet only delays its own stream.',
    keyPoints: [
      'HTTP/1.1: Text-based, suffers from HTTP-level head-of-line (HoL) blocking.',
      'HTTP/2: Binary framing, HPACK header compression, and stream multiplexing over TCP.',
      'HTTP/3 (RFC 9114) over QUIC (RFC 9000): Built-in TLS 1.3, 1-RTT/0-RTT setup, independent streams, and seamless Wi-Fi-to-4G Connection Migration.',
    ],
    academicNote:
      'QUIC moves transport reliability into user-space over UDP so protocol upgrades are no longer ossified by middleboxes.',
  },
  {
    title: 'HTTPS, TLS 1.3 Handshake & Proxies',
    plainEnglish:
      'HTTPS wraps HTTP inside TLS 1.3 encryption so nobody on campus Wi-Fi can read or alter your traffic. In just 1 round trip (1-RTT), the server proves its identity using a CA-signed certificate and both sides derive identical AES-256 encryption keys.',
    keyPoints: [
      'TLS guarantees Confidentiality (encryption), Integrity (tamper detection), and Authentication (verified server identity).',
      'Forward proxies act on behalf of clients (campus web filter); Reverse proxies sit in front of servers (Nginx, Cloudflare CDN).',
    ],
    academicNote:
      'TLS 1.3 (RFC 8446) eliminated weak legacy ciphers (RC4, SHA-1, static RSA) and mandated Perfect Forward Secrecy (PFS).',
  },
];

const TLS_STEPS = [
  {
    step: 1,
    dir: 'Client → Server',
    name: 'ClientHello + KeyShare (ECDHE)',
    detail: 'Browser sends supported TLS 1.3 cipher suites (AES-256-GCM / ChaCha20) and its ephemeral public key share.',
  },
  {
    step: 2,
    dir: 'Server → Client',
    name: 'ServerHello + X.509 Cert + Finished',
    detail: 'Server replies with its key share, CA-signed certificate chain, and handshake verification (completing key agreement in 1-RTT!).',
  },
  {
    step: 3,
    dir: 'Client ↔ Server',
    name: 'Encrypted HTTP Application Data',
    detail: 'Browser verifies the certificate against its trusted Root CA store, derives matching session keys, and exchanges encrypted HTTP.',
  },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w4-q1',
    question: 'What problem does HTTP/3 (over QUIC) solve that HTTP/2 (over TCP) still suffers from?',
    options: [
      'HTTP/2 cannot send CSS files.',
      'Transport-level TCP head-of-line blocking when a single packet is lost on a multiplexed connection.',
      'HTTP/2 does not support HTTPS.',
      'HTTP/3 removes the need for URLs.',
    ],
    correctIndex: 1,
    explanation:
      'Because HTTP/2 runs over a single TCP stream, one lost TCP packet stalls all multiplexed streams until retransmitted. QUIC runs over UDP with independent streams.',
  },
  {
    id: 'w4-q2',
    question: 'A browser sends "If-None-Match: \\"v42\\"" and the file has not changed on the server. Which HTTP status code should the server return?',
    options: ['200 OK with full file', '304 Not Modified', '404 Not Found', '500 Internal Server Error'],
    correctIndex: 1,
    explanation:
      '304 Not Modified tells the browser its cached copy is still fresh, saving bandwidth by sending zero response body.',
  },
  {
    id: 'w4-q3',
    question: 'How many round trips (RTT) does a fresh TLS 1.3 handshake require before encrypted HTTP data can be sent?',
    options: ['1-RTT', '4-RTT', '7-RTT', 'TLS 1.3 requires no certificates'],
    correctIndex: 0,
    explanation:
      'TLS 1.3 (RFC 8446) sends key shares in the very first ClientHello, cutting the full handshake down to 1-RTT.',
  },
  {
    id: 'w4-q4',
    question: 'Are https://portal.campus.edu:443/a and http://portal.campus.edu:80/a considered the Same Origin by a web browser?',
    options: [
      'Yes, because the hostname is identical.',
      'No, because both the scheme (https vs http) and the port (443 vs 80) differ.',
      'Yes, because the path /a matches.',
      'Origin only checks the top-level domain .edu.',
    ],
    correctIndex: 1,
    explanation:
      'A Web Origin is the exact tuple (scheme, host, port). Any difference in scheme, host, or port creates a distinct origin.',
  },
];

export const Week04HttpHttps: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[3];
  const { state, recordQuizResult } = useProgress();

  // Visualizer state
  const [packetLoss, setPacketLoss] = useState(true);
  const [raceTick, setRaceTick] = useState(100);
  const [racing, setRacing] = useState(false);
  const [tlsStep, setTlsStep] = useState(0);
  const [tlsAutoPlaying, setTlsAutoPlaying] = useState(false);
  const [sampleUrl, setSampleUrl] = useState('https://portal.campus.edu:8443/api/courses?sem=2#top');

  useEffect(() => {
    if (!racing) return;
    if (raceTick >= 100) {
      setRacing(false);
      return;
    }
    const t = setTimeout(() => setRaceTick((v) => Math.min(100, v + 5)), 70);
    return () => clearTimeout(t);
  }, [racing, raceTick]);

  useEffect(() => {
    if (!tlsAutoPlaying) return;
    if (tlsStep >= 2) {
      setTlsAutoPlaying(false);
      setInspectedTls(true);
      return;
    }
    const t = setTimeout(() => setTlsStep((s) => s + 1), 900);
    return () => clearTimeout(t);
  }, [tlsAutoPlaying, tlsStep]);

  const h1Pct = Math.min(100, Math.round(raceTick * (packetLoss ? 0.65 : 0.78)));
  const h2Pct =
    packetLoss && raceTick > 35 && raceTick < 70
      ? 35 // TCP Head-of-Line freeze!
      : Math.min(100, Math.round(raceTick * (packetLoss ? 0.92 : 1.15)));
  const h3Pct = Math.min(100, Math.round(raceTick * (packetLoss ? 1.25 : 1.35)));

  // HTTP Lab Playground state
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [acceptHeader, setAcceptHeader] = useState<'application/json' | 'text/html'>('application/json');
  const [etagHeader, setEtagHeader] = useState('');
  const [cachePolicy, setCachePolicy] = useState<'max-age=60' | 'no-store'>('max-age=60');
  const [responseLog, setResponseLog] = useState<{
    status: string;
    headers: string[];
    body: string;
  } | null>(null);

  const [tested304, setTested304] = useState(false);
  const [testedJsonNeg, setTestedJsonNeg] = useState(false);
  const [inspectedTls, setInspectedTls] = useState(false);

  const parsedUrl = useMemo(() => {
    try {
      const u = new URL(sampleUrl);
      return {
        ok: true,
        origin: u.origin,
        scheme: u.protocol.replace(':', ''),
        host: u.hostname,
        port: u.port || (u.protocol === 'https:' ? '443 (default)' : '80 (default)'),
        path: u.pathname,
        query: u.search || '(none)',
        hash: u.hash || '(none)',
      };
    } catch {
      return { ok: false };
    }
  }, [sampleUrl]);

  const sendHttpRequest = () => {
    if (method === 'GET' && etagHeader.trim() === '"v42"') {
      setTested304(true);
      setResponseLog({
        status: 'HTTP/3 304 Not Modified',
        headers: [
          'ETag: "v42"',
          `Cache-Control: public, ${cachePolicy}`,
          'Content-Length: 0 (Saved 18.4 KB!)',
        ],
        body: '(Empty body — browser reuses its cached copy)',
      });
      return;
    }

    if (acceptHeader === 'application/json') {
      setTestedJsonNeg(true);
      setResponseLog({
        status: method === 'POST' ? 'HTTP/3 201 Created' : 'HTTP/3 200 OK',
        headers: [
          'Content-Type: application/json; charset=utf-8',
          'ETag: "v42"',
          `Cache-Control: ${cachePolicy}`,
          'Set-Cookie: sid=csc817_demo; HttpOnly; Secure; SameSite=Lax',
          'Strict-Transport-Security: max-age=31536000; includeSubDomains',
        ],
        body: JSON.stringify(
          {
            course: 'CSC 817',
            methodUsed: method,
            protocol: 'HTTP/3 (QUIC + TLS 1.3)',
            tip: 'Send If-None-Match: "v42" with GET to test 304 caching!',
          },
          null,
          2
        ),
      });
    } else {
      setResponseLog({
        status: 'HTTP/3 200 OK',
        headers: [
          'Content-Type: text/html; charset=utf-8',
          'ETag: "v42"',
          `Cache-Control: ${cachePolicy}`,
        ],
        body: '<!doctype html><h1>CSC 817 Internet Technologies</h1><p>HTML representation negotiated via Accept header.</p>',
      });
    }
  };

  const labChecks: LabCheckItem[] = [
    {
      id: 'w4-json-neg',
      label: 'Test Content Negotiation (Accept: application/json)',
      description: 'Send a request asking for JSON and inspect the Content-Type response header.',
      passed: testedJsonNeg,
      hint: 'Set Accept to application/json and click Send HTTP Request.',
    },
    {
      id: 'w4-etag-304',
      label: 'Trigger an HTTP 304 Not Modified cache hit',
      description: 'Send a GET request with If-None-Match set to "v42" to save bandwidth.',
      passed: tested304,
      hint: 'Enter "v42" (including quotes) in the If-None-Match field with method GET and click Send.',
    },
    {
      id: 'w4-tls-inspect',
      label: 'Step through the full TLS 1.3 Handshake (Step 3)',
      description: 'Inspect all 3 stages of TLS 1.3 up to encrypted HTTP data transfer.',
      passed: inspectedTls,
      hint: 'Advance the TLS 1.3 SVG Handshake to Step 3 or click Verify TLS Cert in the Lab.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      {/* Interactive URL & Origin Anatomy Parser */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Link2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Interactive URL &amp; Web Origin Anatomy Inspector
        </h2>
        <input
          type="text"
          value={sampleUrl}
          onChange={(e) => setSampleUrl(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs sm:text-sm"
        />
        {parsedUrl.ok ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 sm:col-span-2">
              <span className="block font-sans text-[10px] uppercase opacity-75">Security Origin (Scheme + Host + Port)</span>
              <strong>{parsedUrl.origin}</strong>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800">
              <span className="block font-sans text-[10px] uppercase opacity-75">Scheme &amp; Port</span>
              <strong>{parsedUrl.scheme} : {parsedUrl.port}</strong>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800">
              <span className="block font-sans text-[10px] uppercase opacity-75">Path &amp; Query</span>
              <strong>{parsedUrl.path}{parsedUrl.query !== '(none)' ? parsedUrl.query : ''}</strong>
            </div>
          </div>
        ) : (
          <p className="text-xs text-rose-500">Enter a valid URL starting with http:// or https://</p>
        )}
      </div>

      {/* HTTP Version Comparison */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              HTTP/1.1 vs. HTTP/2 vs. HTTP/3 (QUIC) Timeline
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Toggle packet loss to see why QUIC (HTTP/3) outperforms HTTP/2 on lossy mobile networks.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 cursor-pointer">
              <input
                type="checkbox"
                checked={packetLoss}
                onChange={(e) => setPacketLoss(e.target.checked)}
                className="accent-rose-600"
              />
              Simulate 1 Dropped Packet
            </label>
            <button
              type="button"
              onClick={() => {
                setRaceTick(0);
                setRacing(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Run Live Race
            </button>
          </div>
        </div>

        <div className="space-y-3 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-800 dark:text-slate-200">HTTP/1.1 (Sequential Queue)</span>
              <span className="text-rose-600 dark:text-rose-400 font-bold">{h1Pct}% ({packetLoss ? '620 ms' : '480 ms'})</span>
            </div>
            <div className="w-full h-5 rounded-lg bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-indigo-500 transition-all duration-100 flex items-center px-2 text-[10px] text-white font-bold" style={{ width: `${h1Pct}%` }}>
                {h1Pct > 20 ? 'HTML → CSS → JS → IMG' : ''}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-slate-800 dark:text-slate-200">HTTP/2 (Multiplexed over 1 TCP Pipe)</span>
              <span className={packetLoss && h2Pct === 35 ? 'text-rose-500 font-bold' : 'text-amber-600 dark:text-amber-400 font-bold'}>
                {packetLoss && h2Pct === 35 ? 'STALLED (TCP HoL Block!)' : `${h2Pct}% (${packetLoss ? '390 ms' : '210 ms'})`}
              </span>
            </div>
            <div className="w-full h-5 rounded-lg bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-100 flex items-center px-2 text-[10px] text-white font-bold ${
                  packetLoss && h2Pct === 35 ? 'bg-rose-500' : 'bg-amber-500'
                }`}
                style={{ width: `${h2Pct}%` }}
              >
                {packetLoss && h2Pct === 35 ? 'Paused on lost TCP packet' : h2Pct > 20 ? 'Multiplexed TCP Streams' : ''}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-emerald-900 dark:text-emerald-200">HTTP/3 (Independent QUIC Streams over UDP)</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                {h3Pct}% ({packetLoss ? '240 ms — Winner!' : '185 ms — Winner!'})
              </span>
            </div>
            <div className="w-full h-5 rounded-lg bg-emerald-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-600 transition-all duration-100 flex items-center px-2 text-[10px] text-white font-bold" style={{ width: `${h3Pct}%` }}>
                {h3Pct > 20 ? 'Independent QUIC Streams (No Stall ✓)' : ''}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated SVG TLS 1.3 Sequence Diagram */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Animated TLS 1.3 1-RTT Handshake Sequence Diagram
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setTlsStep(0);
                setTlsAutoPlaying(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-3 h-3" />
              Auto-Play
            </button>
            {TLS_STEPS.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  setTlsAutoPlaying(false);
                  setTlsStep(idx);
                  if (idx === 2) setInspectedTls(true);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  tlsStep === idx
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Step {s.step}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 680 185" className="w-full min-w-[520px] h-44">
            <rect x="55" y="10" width="120" height="28" rx="6" fill="#4f46e5" />
            <text x="115" y="29" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Browser (Client)</text>
            <line x1="115" y1="38" x2="115" y2="175" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />

            <rect x="505" y="10" width="120" height="28" rx="6" fill="#059669" />
            <text x="565" y="29" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">HTTPS Server</text>
            <line x1="565" y1="38" x2="565" y2="175" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />

            <line
              x1="115"
              y1="65"
              x2="560"
              y2="78"
              stroke={tlsStep >= 0 ? '#818cf8' : '#334155'}
              strokeWidth={tlsStep === 0 ? 3.5 : 2}
              className={tlsStep === 0 ? 'animate-packet-flow' : ''}
            />
            <text x="340" y="62" textAnchor="middle" fill={tlsStep === 0 ? '#c7d2fe' : '#64748b'} fontSize="11" fontWeight="600">
              1. ClientHello + Ephemeral KeyShare (ECDHE) ▶
            </text>

            <line
              x1="565"
              y1="105"
              x2="120"
              y2="118"
              stroke={tlsStep >= 1 ? '#34d399' : '#334155'}
              strokeWidth={tlsStep === 1 ? 3.5 : 2}
              className={tlsStep === 1 ? 'animate-packet-flow-reverse' : ''}
            />
            <text x="340" y="102" textAnchor="middle" fill={tlsStep === 1 ? '#6ee7b7' : '#64748b'} fontSize="11" fontWeight="600">
              ◀ 2. ServerHello + KeyShare + X.509 Certificate + Finished
            </text>

            <line
              x1="115"
              y1="150"
              x2="565"
              y2="150"
              stroke={tlsStep >= 2 ? '#10b981' : '#334155'}
              strokeWidth={tlsStep === 2 ? 4 : 2}
              className={tlsStep === 2 ? 'animate-packet-flow' : ''}
            />
            <text x="340" y="143" textAnchor="middle" fill={tlsStep === 2 ? '#34d399' : '#64748b'} fontSize="11" fontWeight="700">
              3. Encrypted HTTP/3 Application Data (AES-256-GCM Tunnel 🔒)
            </text>
          </svg>
          <p className="text-xs text-slate-300 mt-2 text-center">
            <strong className="text-emerald-400">{TLS_STEPS[tlsStep].name}:</strong> {TLS_STEPS[tlsStep].detail}
          </p>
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
              <Send className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Practical Lab 4: HTTP Request, Caching &amp; TLS Inspector
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Craft real HTTP headers, test ETag conditional caching (<code className="font-mono">304 Not Modified</code>), and verify the TLS 1.3 handshake.
            </p>
          </div>
          <button
            type="button"
            onClick={sendHttpRequest}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Send HTTP Request
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as 'GET' | 'POST' | 'PUT' | 'DELETE')}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Accept Header</label>
            <select
              value={acceptHeader}
              onChange={(e) => setAcceptHeader(e.target.value as 'application/json' | 'text/html')}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
            >
              <option value="application/json">application/json</option>
              <option value="text/html">text/html</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">If-None-Match (ETag)</label>
            <input
              type="text"
              value={etagHeader}
              onChange={(e) => setEtagHeader(e.target.value)}
              placeholder='Try "v42"'
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Server Cache-Control</label>
            <select
              value={cachePolicy}
              onChange={(e) => setCachePolicy(e.target.value as 'max-age=60' | 'no-store')}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
            >
              <option value="max-age=60">max-age=60</option>
              <option value="no-store">no-store</option>
            </select>
          </div>
        </div>

        {responseLog && (
          <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs space-y-2">
            <p className="text-emerald-400 font-bold">{responseLog.status}</p>
            <div className="text-sky-300 space-y-0.5">
              {responseLog.headers.map((h, i) => (
                <div key={i}>{h}</div>
              ))}
            </div>
            <pre className="pt-2 border-t border-slate-800 text-slate-200 whitespace-pre-wrap">
              {responseLog.body}
            </pre>
          </div>
        )}

        <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
          <div className="text-xs">
            <p className="font-bold text-emerald-900 dark:text-emerald-200">
              TLS 1.3 Certificate Verification
            </p>
            <p className="text-emerald-800/80 dark:text-emerald-300/80">
              Subject: CN=portal.campus.edu | Issuer: Let&apos;s Encrypt R11 | Cipher: TLS_AES_256_GCM_SHA384
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInspectedTls(true)}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer shrink-0"
          >
            Verify TLS Cert
          </button>
        </div>
      </div>

      <LabVerifier week={4} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 4 Knowledge Check"
      subtitle="Verify your mastery of Web Origins, HTTP caching, HTTP/3 QUIC, and TLS 1.3."
      questions={QUIZ}
      bestScore={state.weeks[4]?.quizBestScore}
      onComplete={(score) => recordQuizResult(4, score)}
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
