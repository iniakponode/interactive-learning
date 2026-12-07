import React, { useEffect, useState } from 'react';
import { Boxes, Loader2, Play, ServerCog, Workflow } from 'lucide-react';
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
    title: 'Server Runtime, Routing & Middleware',
    plainEnglish:
      'When a browser sends a request to a Python server (like Flask or FastAPI), it travels through a clean pipeline: Middleware logs and checks auth → the Router picks the matching Python function → Validation checks user input → the Controller runs logic and returns HTML or JSON.',
    keyPoints: [
      'Routing maps URL paths + HTTP methods (like POST /register) to Python handler functions.',
      'Middleware centralizes shared tasks (logging, timing, sessions, CORS, error formatting) so every route stays clean.',
    ],
    academicNote:
      'WSGI (synchronous Flask/Django) and ASGI (async FastAPI/Starlette) standardize how Python web apps talk to application servers.',
  },
  {
    title: 'Server Templates (SSR), Forms & Sessions',
    plainEnglish:
      'Server-Side Rendering (SSR) fills an HTML template (like Jinja2) with database records on the server and sends ready-to-read HTML—great for low-bandwidth devices! Because HTTP is stateless, servers issue a signed session cookie so subsequent requests remember who is logged in.',
    keyPoints: [
      'Always auto-escape template variables ({{ student_name }}) so malicious HTML/JS cannot cause XSS.',
      'Validate every form field on the server—return 400/422 with clear error messages for bad inputs.',
    ],
    academicNote:
      'Server-side sessions store sensitive state in Redis/DB and pass only an opaque HttpOnly session ID to the browser.',
  },
  {
    title: 'MVC Layered Design: Monoliths vs. Microservices',
    plainEnglish:
      'Good server code separates data (Model), presentation (View), and request logic (Controller) so teams can test and update one piece safely. Start with a clean Modular Monolith; split into Microservices only when independent scaling or large team boundaries justify network complexity.',
    keyPoints: [
      'Modular Monolith: Fast in-process function calls (~0.01 ms), single ACID database, simple deployment.',
      'Microservices: Independent scaling per service, but adds network latency, distributed failures, and observability overhead.',
    ],
    academicNote:
      'Justifying architectural trade-offs with operational evidence is a key MSc systems engineering outcome.',
  },
  {
    title: 'Structured Logging, Error Handling & Route Tests',
    plainEnglish:
      'When a production server crashes at 2 AM, clear JSON logs (timestamp, request ID, route, status code, latency) tell you what failed in seconds. Meanwhile, never expose raw Python stack traces to end users—log them privately and return a clean 500 error.',
    keyPoints: [
      'Automated route tests verify happy paths (200/201) AND failure paths (401 Unauthorized, 404 Not Found, 422 Validation Error).',
      'Every deployment should include a lightweight GET /health endpoint for automated monitoring.',
    ],
    academicNote:
      'Automated integration tests turn server refactoring from guesswork into a reproducible verification step.',
  },
];

const STARTER_PYTHON = `# Real Python 3 running in your browser via Pyodide WebAssembly!
# Mini Flask/FastAPI-style server simulator with routing, validation, and sessions.

SESSIONS = {}
REGISTRATIONS = []

def handle_request(method, path, body=None, session_id=None):
    # 1. Middleware: attach current user from session
    user = SESSIONS.get(session_id)

    # 2. Route: POST /login
    if method == "POST" and path == "/login":
        username = (body or {}).get("username", "").strip()
        if not username:
            return 400, {"error": "Username is required"}
        sid = f"sess_{username.lower()}"
        SESSIONS[sid] = username
        return 200, {"message": f"Welcome, {username}!", "session_id": sid}

    # 3. Route: POST /register (Server-side validation + session check)
    if method == "POST" and path == "/register":
        if not user:
            return 401, {"error": "Unauthorized: please login first"}
        course = (body or {}).get("course", "").strip()
        if len(course) < 4:
            return 422, {"error": "Course code must be at least 4 characters"}
        REGISTRATIONS.append({"student": user, "course": course})
        return 201, {"status": "registered", "student": user, "course": course}

    # 4. Route: GET /health
    if method == "GET" and path == "/health":
        return 200, {"status": "ok", "registered_count": len(REGISTRATIONS)}

    return 404, {"error": "Route not found"}

# --- Automated Route Tests ---
status, res = handle_request("POST", "/login", {"username": "Amina"})
assert status == 200, "Login should succeed"
sid = res["session_id"]

status_unauth, _ = handle_request("POST", "/register", {"course": "CSC817"})
assert status_unauth == 401, "Unauthenticated request must be rejected"

status_bad, _ = handle_request("POST", "/register", {"course": "CS"}, session_id=sid)
assert status_bad == 422, "Invalid course code must fail validation"

status_ok, reg = handle_request("POST", "/register", {"course": "CSC817"}, session_id=sid)
assert status_ok == 201, "Valid authenticated registration should return 201"

status_health, health = handle_request("GET", "/health")
print("ALL_ROUTE_TESTS_PASSED")
print("Health:", health)
print("Registrations:", REGISTRATIONS)
`;

const PIPELINE_STAGES = [
  { name: '1. HTTP Request', desc: 'Browser sends POST /register with JSON body and Session Cookie.' },
  { name: '2. Middleware', desc: 'Logs request timestamp, reads session cookie, and attaches current user.' },
  { name: '3. Router', desc: 'Matches POST + /register to the register_course() handler.' },
  { name: '4. Server Validation', desc: 'Checks auth and verifies course code format (rejects with 401 or 422 if invalid).' },
  { name: '5. Controller & Response', desc: 'Saves record and returns HTTP 201 Created JSON response.' },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w8-q1',
    question: 'What is the main role of server-side middleware in frameworks like Flask or FastAPI?',
    options: [
      'Styling buttons with CSS.',
      'Running shared cross-cutting logic (like logging, auth checks, or error handling) before and after route handlers.',
      'Replacing the database completely.',
      'Converting Python into HTML.',
    ],
    correctIndex: 1,
    explanation:
      'Middleware centralizes cross-cutting concerns so every route handler stays clean and focused on business logic.',
  },
  {
    id: 'w8-q2',
    question: 'Why is a clean Modular Monolith often a better starting architecture than Microservices for a small MSc project team?',
    options: [
      'Monoliths cannot use databases.',
      'Monoliths avoid distributed network latency, complex service discovery, and deployment overhead while still supporting clean layered modules.',
      'Microservices do not support HTTP.',
      'Monoliths are always slower.',
    ],
    correctIndex: 1,
    explanation:
      'Microservices solve organizational and independent-scaling problems at the cost of distributed-systems complexity.',
  },
  {
    id: 'w8-q3',
    question: 'Why should a production web server NEVER display raw Python stack traces to external users on a 500 error?',
    options: [
      'Stack traces leak internal file paths, library versions, and query details that help attackers.',
      'Browsers cannot render stack traces.',
      'Stack traces slow down CSS rendering.',
      'HTTP 500 forbids response bodies.',
    ],
    correctIndex: 0,
    explanation:
      'Log full stack traces privately with a correlation ID, and show the user a safe generic error message.',
  },
];

export const Week08ServerSidePython: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[7];
  const { state, recordQuizResult } = useProgress();

  const [stageIdx, setStageIdx] = useState(0);
  const [stagePlaying, setStagePlaying] = useState(false);
  const [archView, setArchView] = useState<'monolith' | 'micro'>('monolith');

  useEffect(() => {
    if (!stagePlaying) return;
    if (stageIdx >= PIPELINE_STAGES.length - 1) {
      setStagePlaying(false);
      return;
    }
    const t = setTimeout(() => setStageIdx((s) => s + 1), 650);
    return () => clearTimeout(t);
  }, [stagePlaying, stageIdx]);
  const [pyCode, setPyCode] = useState(STARTER_PYTHON);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<string>('');
  const [errorOut, setErrorOut] = useState<string>('');
  const [testsPassed, setTestsPassed] = useState(false);
  const [ranPython, setRanPython] = useState(false);

  const handleRunPython = async () => {
    setRunning(true);
    setErrorOut('');
    setOutput('Loading Python 3 (Pyodide WASM) & executing route tests...');
    try {
      const res = await runPythonCode(pyCode);
      setRanPython(true);
      setOutput(res.stdout || '(No stdout output)');
      if (!res.ok) {
        setErrorOut(res.stderr);
        setTestsPassed(false);
      } else {
        setErrorOut(res.stderr);
        setTestsPassed(res.stdout.includes('ALL_ROUTE_TESTS_PASSED'));
      }
    } catch (err) {
      setErrorOut(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  };

  const labChecks: LabCheckItem[] = [
    {
      id: 'w8-run-pyodide',
      label: 'Execute real Python 3 server code in the browser',
      description: 'Click "Run Python Server & Tests" to execute your Flask/FastAPI-style router in Pyodide.',
      passed: ranPython,
    },
    {
      id: 'w8-route-tests',
      label: 'Pass all automated route, session & validation assertions',
      description: 'Verify 200 login, 401 unauthorized rejection, 422 validation error, and 201 registration.',
      passed: testsPassed,
      hint: 'Ensure all assert statements succeed and print ALL_ROUTE_TESTS_PASSED.',
    },
    {
      id: 'w8-health-route',
      label: 'Include a /health route for operational monitoring',
      description: 'Keep the GET /health endpoint returning status "ok".',
      passed: pyCode.includes('"/health"') && testsPassed,
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Workflow className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Server-Side Request Lifecycle (Layered Architecture)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Animate or click each stage to trace how a web server processes a form submission safely.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setStageIdx(0);
              setStagePlaying(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Animate Request
          </button>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${((stageIdx + 1) / PIPELINE_STAGES.length) * 100}%` }}
          />
        </div>

        <div className="grid sm:grid-cols-5 gap-2">
          {PIPELINE_STAGES.map((st, idx) => (
            <button
              key={st.name}
              type="button"
              onClick={() => setStageIdx(idx)}
              className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                stageIdx === idx
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {st.name}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-slate-950 text-slate-100 text-sm">
          <span className="font-mono text-indigo-400 font-bold mr-2">
            {PIPELINE_STAGES[stageIdx].name}:
          </span>
          {PIPELINE_STAGES[stageIdx].desc}
        </div>
      </div>

      {/* Monolith vs Microservices Architectural Diagram */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Boxes className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Modular Monolith vs. Microservices Architecture
          </h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setArchView('monolith')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                archView === 'monolith'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Modular Monolith
            </button>
            <button
              type="button"
              onClick={() => setArchView('micro')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                archView === 'micro'
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Microservices
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs font-mono text-slate-200">
          {archView === 'monolith' ? (
            <div className="space-y-3">
              <svg viewBox="0 0 680 120" className="w-full min-w-[500px] h-28">
                <rect x="20" y="10" width="460" height="95" rx="12" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
                <text x="250" y="28" textAnchor="middle" fill="#a5b4fc" fontSize="10" fontWeight="700">Single Process (Fast In-Memory Calls ~0.01 ms)</text>
                <rect x="40" y="42" width="110" height="44" rx="8" fill="#4f46e5" />
                <text x="95" y="68" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Auth Module</text>
                <rect x="195" y="42" width="110" height="44" rx="8" fill="#0284c7" />
                <text x="250" y="68" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Courses Module</text>
                <rect x="350" y="42" width="110" height="44" rx="8" fill="#059669" />
                <text x="405" y="68" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Grading Module</text>
                <line x1="150" y1="64" x2="195" y2="64" stroke="#818cf8" strokeWidth="3" className="animate-packet-flow" />
                <line x1="305" y1="64" x2="350" y2="64" stroke="#34d399" strokeWidth="3" className="animate-packet-flow" />
                <line x1="480" y1="64" x2="540" y2="64" stroke="#38bdf8" strokeWidth="3" className="animate-packet-flow" />
                <rect x="540" y="34" width="120" height="60" rx="10" fill="#0f766e" />
                <text x="600" y="68" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Shared ACID DB</text>
              </svg>
              <p className="text-emerald-300">
                ✓ Fast in-process function calls • Single ACID DB • Simple deployment — ideal default for MSc prototypes.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <svg viewBox="0 0 680 120" className="w-full min-w-[500px] h-28">
                <rect x="20" y="32" width="135" height="54" rx="10" fill="#6d28d9" />
                <text x="87" y="56" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Auth Service</text>
                <text x="87" y="72" textAnchor="middle" fill="#ddd6fe" fontSize="9">Own Container + DB</text>

                <rect x="272" y="32" width="135" height="54" rx="10" fill="#0369a1" />
                <text x="339" y="56" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Courses Service</text>
                <text x="339" y="72" textAnchor="middle" fill="#bae6fd" fontSize="9">Own Container + DB</text>

                <rect x="525" y="32" width="135" height="54" rx="10" fill="#047857" />
                <text x="592" y="56" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Grading Service</text>
                <text x="592" y="72" textAnchor="middle" fill="#d1fae5" fontSize="9">Own Container + DB</text>

                <line x1="155" y1="59" x2="272" y2="59" stroke="#fbbf24" strokeWidth="3" className="animate-packet-flow" />
                <text x="213" y="48" textAnchor="middle" fill="#fcd34d" fontSize="9">HTTP/gRPC (~15ms) ▶</text>
                <line x1="407" y1="59" x2="525" y2="59" stroke="#fbbf24" strokeWidth="3" className="animate-packet-flow" />
                <text x="466" y="48" textAnchor="middle" fill="#fcd34d" fontSize="9">HTTP/gRPC (~15ms) ▶</text>
              </svg>
              <p className="text-amber-300">
                ⚖ Trade-off: Independent team scaling, but every cross-service call crosses the network (HTTP/gRPC + timeouts + distributed tracing).
              </p>
            </div>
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
              <ServerCog className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Practical Lab 8: Real In-Browser Python Server &amp; Route Tests
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Powered by <strong>Pyodide (Python 3 WebAssembly)</strong>. First run downloads ~10 MB once and caches in your browser.
            </p>
          </div>
          <button
            type="button"
            disabled={running}
            onClick={handleRunPython}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {running ? 'Running Python...' : 'Run Python Server & Tests'}
          </button>
        </div>

        <CodeEditor
          value={pyCode}
          onChange={setPyCode}
          defaultValue={STARTER_PYTHON}
          language="python"
          title="app.py (Python 3 WASM)"
          height="360px"
        />

        <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs space-y-2">
          <p className="text-slate-400 font-semibold">Python Execution Output:</p>
          <pre className="text-emerald-300 whitespace-pre-wrap">
            {output || 'Click "Run Python Server & Tests" to execute real Python 3 code...'}
          </pre>
          {errorOut && (
            <pre className="text-rose-400 whitespace-pre-wrap border-t border-slate-800 pt-2">
              {errorOut}
            </pre>
          )}
        </div>
      </div>

      <LabVerifier week={8} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 8 Knowledge Check"
      subtitle="Verify server-side routing, middleware, sessions, error handling, and architecture."
      questions={QUIZ}
      bestScore={state.weeks[8]?.quizBestScore}
      onComplete={(score) => recordQuizResult(8, score)}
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
