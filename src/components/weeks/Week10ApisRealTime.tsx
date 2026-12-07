import React, { useState } from 'react';
import { Bell, FileJson, Loader2, Play, Radio, Webhook } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { CodeEditor } from '../common/CodeEditor';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { runPythonCode } from '../../engines/pyodideEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'REST API Design, Idempotency, Pagination & Versioning',
    plainEnglish:
      'A good REST API models data as clear nouns (/api/v1/books) and uses HTTP verbs consistently. Idempotency means repeating a PUT or DELETE safely produces the exact same result without accidental duplicates, while pagination (?limit=20&offset=0) keeps responses fast.',
    keyPoints: [
      'Version APIs (/api/v1/...) so future breaking changes do not crash older mobile apps.',
      'Return meaningful status codes: 200 OK, 201 Created, 400 Bad Request, 401/403 Auth, 404 Not Found, 429 Too Many Requests.',
    ],
    academicNote:
      'Roy Fielding’s REST architectural style emphasizes statelessness, uniform interface, and HTTP cacheability.',
  },
  {
    title: 'OpenAPI Documentation, SOAP/WSDL & GraphQL',
    plainEnglish:
      'OpenAPI (Swagger) describes every route, parameter, and JSON schema in one machine-readable file so clients can auto-generate docs and SDKs. GraphQL lets mobile clients request ONLY the exact fields they need in one call—avoiding REST over-fetching—while SOAP/WSDL remains common in legacy XML banking integrations.',
    keyPoints: [
      'REST excels at standard cacheable resources; GraphQL shines for complex nested UIs on slow mobile links.',
      'SOAP wraps XML messages in strict envelopes validated by WSDL contracts.',
    ],
    academicNote:
      'Contract-first API engineering (OpenAPI 3.1 / GraphQL SDL) prevents frontend–backend integration drift.',
  },
  {
    title: 'HTTP Polling vs. Real-Time Push (SSE, WebSockets, Webhooks & MQTT)',
    plainEnglish:
      'HTTP Polling is the simplest way to check for updates: the browser repeatedly asks the server "Any news yet?" every few seconds—easy to build, but wastes battery and bandwidth when nothing changed. Instead, modern apps push updates immediately using SSE (1-way stream), WebSockets (2-way chat), Webhooks (server-to-server HTTP callbacks), or MQTT (lightweight IoT pub/sub).',
    keyPoints: [
      'HTTP Short Polling sends a fresh request every N seconds; Long Polling holds each request open until new data arrives.',
      'SSE runs over standard HTTP with automatic reconnection—perfect for live dashboards and grade alerts.',
      'WebSockets upgrade HTTP to a full-duplex TCP channel for low-latency chat or multiplayer apps.',
      'MQTT uses a lightweight publish/subscribe broker ideal for battery-powered IoT devices.',
    ],
    academicNote:
      'Selecting polling vs. streaming vs. pub-sub balances latency, server connection memory, and mobile battery life.',
  },
  {
    title: 'API Resilience: Timeouts, Exponential Backoff & Rate Limiting',
    plainEnglish:
      'Over real networks, external APIs occasionally hang or overload. Always set strict request timeouts, retry transient 503 errors with Exponential Backoff + random Jitter (e.g., wait 1s, 2s, 4s + random ms so 1,000 clients do not slam the server simultaneously), and enforce rate limits (HTTP 429).',
    keyPoints: [
      'Only auto-retry idempotent requests (GET, PUT, DELETE) or POST requests carrying an Idempotency-Key header!',
      'Rate limiting protects servers against accidental infinite loops and denial-of-service spikes.',
    ],
    academicNote:
      'Exponential backoff with jitter prevents "thundering herd" cascading collapses in distributed web systems.',
  },
];

const STARTER_API_PY = `# Week 10: Real Python 3 REST API with Pagination, Idempotency & Rate Limiting
BOOKS = [
    {"id": 1, "title": "Computer Networking", "author": "Kurose & Ross"},
    {"id": 2, "title": "Computer Networks", "author": "Tanenbaum"},
    {"id": 3, "title": "HTTP Definitive Guide", "author": "Gourley"},
]
REQUEST_COUNT = 0
RATE_LIMIT = 5

def api_handler(method, path, params=None, body=None):
    global REQUEST_COUNT
    REQUEST_COUNT += 1
    if REQUEST_COUNT > RATE_LIMIT:
        return 429, {"error": "Too Many Requests", "retry_after_sec": 10}

    if method == "GET" and path == "/api/v1/books":
        limit = int((params or {}).get("limit", 2))
        offset = int((params or {}).get("offset", 0))
        page = BOOKS[offset : offset + limit]
        return 200, {"total": len(BOOKS), "limit": limit, "offset": offset, "items": page}

    if method == "PUT" and path.startswith("/api/v1/books/"):
        book_id = int(path.split("/")[-1])
        for b in BOOKS:
            if b["id"] == book_id:
                b.update(body or {})
                return 200, {"updated": b}
        new_book = {"id": book_id, **(body or {})}
        BOOKS.append(new_book)
        return 201, {"created": new_book}

    return 404, {"error": "Not Found"}

# Test pagination, idempotency, and 429 rate limiting
s1, p1 = api_handler("GET", "/api/v1/books", {"limit": 2, "offset": 0})
assert s1 == 200 and len(p1["items"]) == 2

s2, _ = api_handler("PUT", "/api/v1/books/4", body={"title": "Web Security", "author": "OWASP"})
s3, _ = api_handler("PUT", "/api/v1/books/4", body={"title": "Web Security", "author": "OWASP"})
assert s2 == 201 and s3 == 200 and len(BOOKS) == 4  # Idempotent!

api_handler("GET", "/api/v1/books")
api_handler("GET", "/api/v1/books")
s_limit, r_limit = api_handler("GET", "/api/v1/books")
assert s_limit == 429

print("REST_API_TESTS_PASSED")
print("Page 1:", p1)
print("Rate Limit Response:", s_limit, r_limit)
`;

const OPENAPI_SNIPPET = `openapi: 3.1.0
info:
  title: Campus Library API
  version: 1.0.0
paths:
  /api/v1/books:
    get:
      summary: List books (paginated)
      parameters:
        - name: limit
          in: query
          schema: { type: integer, default: 20 }
      responses:
        "200": { description: Paginated book list }
        "429": { description: Rate limit exceeded }`;

const COMM_PATTERNS = [
  { id: 'rest', name: 'REST (HTTP)', dir: 'Client → Server (Req/Res)', best: 'Standard CRUD APIs, cacheable resources, OpenAPI docs' },
  { id: 'graphql', name: 'GraphQL', dir: 'Client → Server (Typed Query)', best: 'Mobile apps avoiding over-fetching by selecting exact fields' },
  { id: 'soap', name: 'SOAP (XML / WSDL)', dir: 'Client → Server (XML Envelope)', best: 'Legacy banking, telecom & enterprise strict-contract services' },
  { id: 'polling', name: 'HTTP Polling', dir: 'Client → Server (Repeated Timer)', best: 'Simple fallback when push isn’t supported (wastes bandwidth when idle)' },
  { id: 'sse', name: 'Server-Sent Events (SSE)', dir: 'Server → Client (1-Way Stream)', best: 'Live notifications, news/grade alerts over standard HTTP' },
  { id: 'ws', name: 'WebSockets', dir: 'Client ↔ Server (2-Way Duplex)', best: 'Live chat, multiplayer games, collaborative editing' },
  { id: 'webhook', name: 'Webhooks', dir: 'Server → Server (HTTP POST)', best: 'Payment confirmations, Git CI/CD event callbacks' },
  { id: 'mqtt', name: 'MQTT (Pub/Sub)', dir: 'Publishers → Broker → Subscribers', best: 'Battery-powered IoT sensors on low-bandwidth links' },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w10-q1',
    question: 'Which HTTP status code should an API return when a client exceeds its allowed request rate?',
    options: ['200 OK', '304 Not Modified', '429 Too Many Requests', '501 Not Implemented'],
    correctIndex: 2,
    explanation:
      'HTTP 429 Too Many Requests signals rate limiting, ideally paired with a Retry-After header.',
  },
  {
    id: 'w10-q2',
    question: 'You only need one-way live notifications pushed from the server to a student’s browser (no two-way chat). Which technology is simplest over standard HTTP?',
    options: ['Server-Sent Events (SSE)', 'FTP', 'SMTP', 'ARP'],
    correctIndex: 0,
    explanation:
      'SSE streams live text/JSON events over normal HTTP with built-in automatic reconnection.',
  },
  {
    id: 'w10-q3',
    question: 'Why do resilient API clients add random "jitter" to exponential backoff retries?',
    options: [
      'To encrypt the JSON payload.',
      'To spread out retries so thousands of clients do not hammer a recovering server at the exact same millisecond (thundering herd).',
      'To disable timeouts.',
      'To switch from REST to SOAP.',
    ],
    correctIndex: 1,
    explanation:
      'Random jitter desynchronizes retry waves, allowing overloaded services to recover smoothly.',
  },
];

export const Week10ApisRealTime: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[9];
  const { state, recordQuizResult } = useProgress();

  const [apiCode, setApiCode] = useState(STARTER_API_PY);
  const [running, setRunning] = useState(false);
  const [apiOut, setApiOut] = useState('');
  const [apiErr, setApiErr] = useState('');
  const [apiPassed, setApiPassed] = useState(false);
  const [rtMode, setRtMode] = useState<
    'rest' | 'graphql' | 'soap' | 'polling' | 'sse' | 'ws' | 'webhook' | 'mqtt'
  >('rest');
  const [backoffJitter, setBackoffJitter] = useState(true);
  const [events, setEvents] = useState<{ id: number; time: string; msg: string }[]>([]);

  const pushSseEvent = (msg: string) => {
    setEvents((prev) => [
      {
        id: prev.length + 1,
        time: new Date().toLocaleTimeString(),
        msg,
      },
      ...prev.slice(0, 6),
    ]);
  };

  const runApi = async () => {
    setRunning(true);
    setApiErr('');
    setApiOut('Running Python REST API suite...');
    try {
      const res = await runPythonCode(apiCode);
      setApiOut(res.stdout || '(No stdout)');
      if (!res.ok) {
        setApiErr(res.stderr);
        setApiPassed(false);
      } else {
        setApiPassed(res.stdout.includes('REST_API_TESTS_PASSED'));
      }
    } catch (err) {
      setApiErr(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  };

  const labChecks: LabCheckItem[] = [
    {
      id: 'w10-rest-tests',
      label: 'Run & pass Python REST API tests (Pagination, Idempotency, 429)',
      description: 'Execute the Python REST API suite in Pyodide and pass all assertions.',
      passed: apiPassed,
    },
    {
      id: 'w10-sse-demo',
      label: 'Trigger at least 2 live real-time SSE notifications',
      description: 'Use the Real-Time Notification Stream simulator to observe server-to-client push.',
      passed: events.length >= 2,
      hint: 'Click any two notification push buttons in the Live SSE Demo panel.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      {/* Animated Real-Time & API Communication Visualizer — Covers ALL Patterns */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Radio className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Animated API &amp; Real-Time Communication Visualizer (All 8 Patterns)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Select any API or real-time pattern below (or click any card in the Matrix) to animate its exact message flow.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'rest', label: 'REST (HTTP)' },
              { id: 'graphql', label: 'GraphQL' },
              { id: 'soap', label: 'SOAP (XML)' },
              { id: 'polling', label: 'HTTP Polling' },
              { id: 'sse', label: 'SSE (1-Way)' },
              { id: 'ws', label: 'WebSockets (2-Way)' },
              { id: 'webhook', label: 'Webhooks' },
              { id: 'mqtt', label: 'MQTT (Pub/Sub)' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setRtMode(m.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  rtMode === m.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 700 140" className="w-full min-w-[520px] h-36">
            {rtMode === 'mqtt' ? (
              <>
                <rect x="20" y="45" width="125" height="48" rx="10" fill="#4f46e5" />
                <text x="82" y="66" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">IoT Sensor</text>
                <text x="82" y="81" textAnchor="middle" fill="#c7d2fe" fontSize="9">Publisher</text>

                <rect x="285" y="45" width="130" height="48" rx="10" fill="#d97706" />
                <text x="350" y="66" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">MQTT Broker</text>
                <text x="350" y="81" textAnchor="middle" fill="#fef3c7" fontSize="9">Topic: campus/temp</text>

                <rect x="550" y="14" width="130" height="40" rx="8" fill="#059669" />
                <text x="615" y="38" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Subscriber A (Web)</text>
                <rect x="550" y="84" width="130" height="40" rx="8" fill="#0284c7" />
                <text x="615" y="108" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Subscriber B (Mobile)</text>

                <line x1="145" y1="69" x2="285" y2="69" stroke="#818cf8" strokeWidth="3.5" className="animate-packet-flow" />
                <text x="215" y="58" textAnchor="middle" fill="#c7d2fe" fontSize="9" fontWeight="700">PUBLISH 28.4°C ▶</text>

                <line x1="415" y1="62" x2="550" y2="34" stroke="#34d399" strokeWidth="3" className="animate-packet-flow" />
                <line x1="415" y1="76" x2="550" y2="104" stroke="#38bdf8" strokeWidth="3" className="animate-packet-flow" />
                <text x="485" y="25" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="600">Fan-out ▶</text>
              </>
            ) : rtMode === 'webhook' ? (
              <>
                <rect x="25" y="44" width="150" height="50" rx="10" fill="#7c3aed" />
                <text x="100" y="66" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">External Service</text>
                <text x="100" y="81" textAnchor="middle" fill="#ddd6fe" fontSize="9">(Payment / GitHub)</text>

                <rect x="520" y="44" width="155" height="50" rx="10" fill="#059669" />
                <text x="597" y="66" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Your Webhook URL</text>
                <text x="597" y="81" textAnchor="middle" fill="#d1fae5" fontSize="9">POST /webhooks/pay</text>

                <line x1="175" y1="58" x2="520" y2="58" stroke="#a78bfa" strokeWidth="3.5" className="animate-packet-flow" />
                <text x="348" y="48" textAnchor="middle" fill="#ddd6fe" fontSize="10" fontWeight="700">Server-to-Server HTTP POST + HMAC Signature ▶</text>
                <line x1="520" y1="82" x2="175" y2="82" stroke="#34d399" strokeWidth="2.5" className="animate-packet-flow-reverse" />
                <text x="348" y="100" textAnchor="middle" fill="#6ee7b7" fontSize="10">◀ 200 OK (Event Received &amp; Verified)</text>
              </>
            ) : (
              <>
                <rect x="25" y="44" width="125" height="48" rx="10" fill="#4f46e5" />
                <text x="87" y="72" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Browser / App</text>

                <rect x="550" y="44" width="125" height="48" rx="10" fill="#059669" />
                <text x="612" y="72" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">API Server</text>

                {rtMode === 'rest' && (
                  <>
                    <line x1="150" y1="56" x2="550" y2="56" stroke="#818cf8" strokeWidth="3.5" className="animate-packet-flow" />
                    <text x="350" y="46" textAnchor="middle" fill="#c7d2fe" fontSize="10" fontWeight="700">GET /api/v1/books?limit=2 (Stateless Resource Request) ▶</text>
                    <line x1="550" y1="80" x2="150" y2="80" stroke="#34d399" strokeWidth="3.5" className="animate-packet-flow-reverse" />
                    <text x="350" y="100" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">◀ 200 OK JSON + Cache-Control + ETag</text>
                  </>
                )}
                {rtMode === 'graphql' && (
                  <>
                    <line x1="150" y1="56" x2="550" y2="56" stroke="#e879f9" strokeWidth="3.5" className="animate-packet-flow" />
                    <text x="350" y="46" textAnchor="middle" fill="#f5d0fe" fontSize="10" fontWeight="700">POST /graphql {"{ books { title author } }"} (Exact Fields Only) ▶</text>
                    <line x1="550" y1="80" x2="150" y2="80" stroke="#34d399" strokeWidth="3.5" className="animate-packet-flow-reverse" />
                    <text x="350" y="100" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">◀ 200 OK Compact JSON (Zero Over-Fetching!)</text>
                  </>
                )}
                {rtMode === 'soap' && (
                  <>
                    <line x1="150" y1="56" x2="550" y2="56" stroke="#fbbf24" strokeWidth="3.5" className="animate-packet-flow" />
                    <text x="350" y="46" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">POST /soap (&lt;soap:Envelope&gt; Strict XML + WSDL Contract) ▶</text>
                    <line x1="550" y1="80" x2="150" y2="80" stroke="#38bdf8" strokeWidth="3.5" className="animate-packet-flow-reverse" />
                    <text x="350" y="100" textAnchor="middle" fill="#bae6fd" fontSize="10" fontWeight="700">◀ 200 OK (&lt;soap:Envelope&gt; Validated XML Response)</text>
                  </>
                )}
                {rtMode === 'polling' && (
                  <>
                    <line x1="150" y1="56" x2="550" y2="56" stroke="#fbbf24" strokeWidth="3" className="animate-packet-flow" />
                    <text x="350" y="46" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="600">Repeated GET /updates? (Every 2s — High Overhead) ▶</text>
                    <line x1="550" y1="80" x2="150" y2="80" stroke="#94a3b8" strokeWidth="2.5" className="animate-packet-flow-reverse" />
                    <text x="350" y="100" textAnchor="middle" fill="#cbd5e1" fontSize="10">◀ 200 OK (Usually Empty)</text>
                  </>
                )}
                {rtMode === 'sse' && (
                  <>
                    <line x1="150" y1="54" x2="550" y2="54" stroke="#64748b" strokeWidth="2" />
                    <text x="350" y="44" textAnchor="middle" fill="#94a3b8" fontSize="10">1× HTTP GET /events (Keep-Alive Stream Opened) ▶</text>
                    <line x1="550" y1="80" x2="150" y2="80" stroke="#10b981" strokeWidth="4" className="animate-packet-flow-reverse" />
                    <text x="350" y="100" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">◀ Instant 1-Way Server Push Events (text/event-stream)</text>
                  </>
                )}
                {rtMode === 'ws' && (
                  <>
                    <line x1="150" y1="56" x2="550" y2="56" stroke="#818cf8" strokeWidth="3.5" className="animate-packet-flow" />
                    <text x="350" y="46" textAnchor="middle" fill="#c7d2fe" fontSize="10" fontWeight="700">Client Frames (Chat / Cursor Moves) ▶</text>
                    <line x1="550" y1="80" x2="150" y2="80" stroke="#34d399" strokeWidth="3.5" className="animate-packet-flow-reverse" />
                    <text x="350" y="100" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">◀ Server Frames (Full-Duplex Bidirectional TCP)</text>
                  </>
                )}
              </>
            )}
          </svg>
        </div>

        {/* Exponential Backoff + Jitter Interactive Comparison */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              API Resilience: Exponential Backoff + Random Jitter
            </p>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={backoffJitter}
                onChange={(e) => setBackoffJitter(e.target.checked)}
                className="accent-emerald-600"
              />
              Enable Random Jitter
            </label>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center font-mono text-[11px]">
            {[1, 2, 4, 8].map((sec, i) => (
              <div
                key={sec}
                className={`p-2 rounded-lg border ${
                  backoffJitter
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                }`}
              >
                <p className="font-bold">Retry #{i + 1}</p>
                <p>{backoffJitter ? `${sec}s + rand(0–${sec * 250}ms)` : `Exact ${sec}.0s (Spike!)`}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Radio className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          API &amp; Real-Time Communication Patterns Matrix (Click Any Card to Animate)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COMM_PATTERNS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setRtMode(p.id as typeof rtMode)}
              className={`text-left rounded-xl border p-4 space-y-1.5 transition-all cursor-pointer ${
                rtMode === p.id
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50 ring-1 ring-indigo-500'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-indigo-400'
              }`}
            >
              <p className="font-bold text-sm text-indigo-700 dark:text-indigo-300">{p.name}</p>
              <p className="text-xs font-mono text-slate-500">{p.dir}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300">Best for: {p.best}</p>
            </button>
          ))}
        </div>
      </div>

      {/* OpenAPI 3.1 Contract & GraphQL Comparison */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileJson className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          OpenAPI 3.1 Specification vs. GraphQL Selective Query
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1.5">OpenAPI 3.1 Contract (REST Documentation)</p>
            <pre className="rounded-xl bg-slate-950 text-sky-300 font-mono text-xs p-3.5 overflow-x-auto">
              {OPENAPI_SNIPPET}
            </pre>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1.5">GraphQL Query (Zero Over-Fetching on Mobile)</p>
            <pre className="rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs p-3.5 overflow-x-auto">
{`query {
  books(limit: 2) {
    title        # Only fetch title!
    author       # Skip heavy bio/reviews
  }
}`}
            </pre>
          </div>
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
              <Webhook className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Practical Lab 10A: REST API (Pagination, Idempotency &amp; Rate Limiting)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Runs in real Python 3 (Pyodide WASM). Test success, idempotent PUT, and 429 rate-limit responses.
            </p>
          </div>
          <button
            type="button"
            disabled={running}
            onClick={runApi}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Run REST API Tests
          </button>
        </div>

        <CodeEditor
          value={apiCode}
          onChange={setApiCode}
          defaultValue={STARTER_API_PY}
          language="python"
          title="rest_api.py"
          height="320px"
        />

        <div className="rounded-xl bg-slate-950 text-emerald-300 p-4 font-mono text-xs">
          <pre className="whitespace-pre-wrap">{apiOut || 'Click "Run REST API Tests" above...'}</pre>
          {apiErr && <pre className="text-rose-400 mt-2 whitespace-pre-wrap">{apiErr}</pre>}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Practical Lab 10B: Live Real-Time Notification Stream (SSE)
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => pushSseEvent('New lecture slides uploaded for CSC 817')}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              Push Slide Alert
            </button>
            <button
              type="button"
              onClick={() => pushSseEvent('Lab 10 automated test suite passed (100%)')}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              Push Grade Alert
            </button>
          </div>
        </div>
        <div className="rounded-xl bg-slate-950 text-slate-200 p-4 font-mono text-xs space-y-1.5 min-h-[100px]">
          <p className="text-slate-400">Content-Type: text/event-stream (Connected)</p>
          {events.length === 0 ? (
            <p className="text-slate-500 italic">Waiting for server-pushed events...</p>
          ) : (
            events.map((ev) => (
              <div key={ev.id} className="text-emerald-300">
                id: {ev.id} | event: notification | data: {`{"time":"${ev.time}","msg":"${ev.msg}"}`}
              </div>
            ))
          )}
        </div>
      </div>

      <LabVerifier week={10} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 10 Knowledge Check"
      subtitle="Verify REST constraints, OpenAPI/GraphQL, resilience with backoff+jitter, and real-time push."
      questions={QUIZ}
      bestScore={state.weeks[10]?.quizBestScore}
      onComplete={(score) => recordQuizResult(10, score)}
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
