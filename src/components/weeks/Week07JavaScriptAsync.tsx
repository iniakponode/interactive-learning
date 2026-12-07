import React, { useEffect, useState } from 'react';
import { Code2, Cpu, Pause, Play, RefreshCw } from 'lucide-react';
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
    title: 'Modern JavaScript, Modules, DOM & Events',
    plainEnglish:
      'JavaScript runs right inside the user’s browser. ES Modules (import/export) keep code organized across files, while event listeners react to clicks, typing, or form submissions and update the DOM immediately without reloading the entire page.',
    keyPoints: [
      'Prefer const/let over var, and pure array helpers (.map, .filter, .reduce) for readable data transformations.',
      'Use addEventListener() instead of inline HTML onclick attributes for clean separation of concerns.',
      'Client-side validation gives instant friendly feedback, but NEVER replaces server-side enforcement.',
    ],
    academicNote:
      'ECMAScript modules (ESM) enable static dependency graphs and tree-shaking in modern bundlers.',
  },
  {
    title: 'Asynchronous JavaScript: Promises, async/await & Fetch',
    plainEnglish:
      'JavaScript runs on one main thread. If it froze while waiting for a slow server reply, the whole browser tab would lock up! Instead, fetch() returns a Promise that runs in the background, and async/await lets you wait cleanly while keeping the UI responsive.',
    keyPoints: [
      'Always handle all three states of a network request: Loading, Success, and Error (try / catch + checking response.ok).',
      'The Event Loop always drains the Call Stack first, then ALL Microtasks (Promises), before picking the next Macrotask (setTimeout / UI events).',
    ],
    academicNote:
      'Single-threaded non-blocking I/O via the WHATWG Event Loop prevents main-thread jank and improves INP.',
  },
  {
    title: 'Browser Storage Options & Security Boundaries',
    plainEnglish:
      'Browsers offer several ways to remember data on the user’s device: localStorage (persists across restarts), sessionStorage (clears when the tab closes), IndexedDB (large offline structured database), and Cookies (sent automatically to the server on HTTP requests).',
    keyPoints: [
      'Great for UI theme, draft forms, and offline course progress.',
      'NEVER store raw passwords or high-privilege secrets in localStorage because any XSS script can read localStorage.',
    ],
    academicNote:
      'HttpOnly Secure cookies isolate session identifiers from client-side JavaScript access.',
  },
  {
    title: 'Progressive Enhancement & Modern Framework Concepts',
    plainEnglish:
      'Progressive enhancement means building core content with clean HTML first, then layering CSS and JavaScript on top so pages remain resilient on slow devices. Modern frameworks (like React, Vue, Svelte) manage complex UIs declaratively: you describe UI = f(state) and the framework updates only the DOM nodes that changed.',
    keyPoints: [
      'Vanilla JS is ideal for lightweight pages with zero build overhead.',
      'Component frameworks shine for large interactive apps (like this 14-week platform!) with shared state and reusable UI.',
    ],
    academicNote:
      'Declarative component models reduce imperative DOM-synchronization bugs as application state scales.',
  },
];

const STARTER_JS = `// Simulated local JSON API endpoint (respects simulated delay & failure toggle!)
async function fetchCourses() {
  const statusEl = document.getElementById('status');
  const listEl = document.getElementById('list');
  statusEl.textContent = 'Loading courses...';

  try {
    await new Promise(r => setTimeout(r, window.__SIMULATED_DELAY_MS || 250));
    if (window.__SIMULATE_ERROR) throw new Error('503 Service Unavailable');

    const data = [
      { code: 'CSC 817', title: 'Internet Technologies', credits: 3 },
      { code: 'CSC 811', title: 'Design & Analysis of Algorithms', credits: 3 },
      { code: 'CSC 824', title: 'Machine Learning Systems', credits: 3 }
    ];

    const query = document.getElementById('search').value.toLowerCase();
    const filtered = data.filter(c =>
      c.title.toLowerCase().includes(query) || c.code.toLowerCase().includes(query)
    );

    statusEl.textContent = 'Showing ' + filtered.length + ' course(s)';
    listEl.innerHTML = filtered
      .map(c => '<li><strong>' + c.code + '</strong>: ' + c.title + ' (' + c.credits + ' credits)</li>')
      .join('');
    console.log('Loaded', filtered.length, 'courses successfully');
  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
    listEl.innerHTML = '';
    console.error('Fetch failed:', err.message);
  }
}

document.getElementById('search').addEventListener('input', fetchCourses);
fetchCourses();`;

const CATALOGUE_HTML = `<div style="font-family:system-ui,sans-serif;">
  <h2 style="margin:0 0 8px;font-size:17px;">Searchable MSc Course Catalogue</h2>
  <input id="search" type="search" placeholder="Search by code or title..." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;" />
  <p id="status" style="font-size:13px;color:#4f46e5;font-weight:600;margin:0 0 8px;"></p>
  <ul id="list" style="padding-left:18px;margin:0;font-size:14px;line-height:1.8;"></ul>
</div>`;

const EVENT_LOOP_FRAMES = [
  {
    label: 'Step 1: Sync Call',
    stack: ['console.log("1. Start")'],
    webApis: [],
    microtasks: [],
    macrotasks: [],
    note: 'Synchronous code runs immediately on the Call Stack.',
  },
  {
    label: 'Step 2: Async Offload',
    stack: ['fetch("/api")', 'setTimeout(cb, 0)'],
    webApis: ['Network: GET /api', 'Timer: 0ms'],
    microtasks: [],
    macrotasks: ['Timer cb()'],
    note: 'Browser Web APIs handle network & timers in the background without freezing the UI.',
  },
  {
    label: 'Step 3: Microtasks First!',
    stack: [],
    webApis: [],
    microtasks: ['Promise.then(renderData)'],
    macrotasks: ['Timer cb()'],
    note: 'Once the Call Stack is empty, the Event Loop ALWAYS runs Promise Microtasks BEFORE Macrotasks!',
  },
  {
    label: 'Step 4: Macrotask Runs',
    stack: ['Timer cb()'],
    webApis: [],
    microtasks: [],
    macrotasks: [],
    note: 'After all Microtasks finish, the Macrotask (setTimeout / click event) moves onto the Call Stack.',
  },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w7-q1',
    question: 'Why must server-side validation ALWAYS be enforced even when you already wrote JavaScript form validation in the browser?',
    options: [
      'JavaScript cannot check if an input is empty.',
      'An attacker or tool like curl can bypass browser JavaScript completely and send raw HTTP requests straight to the server.',
      'Browsers delete JavaScript before submitting forms.',
      'Server validation is only needed for CSS.',
    ],
    correctIndex: 1,
    explanation:
      'Client-side validation improves user experience, while server-side validation is the real security boundary.',
  },
  {
    id: 'w7-q2',
    question: 'In the JavaScript Event Loop, if both a resolved Promise (.then) and a setTimeout(..., 0) callback are ready when the Call Stack empties, which runs first?',
    options: [
      'setTimeout runs first.',
      'The resolved Promise runs first because the Microtask Queue has higher priority than the Macrotask Queue.',
      'They run simultaneously on two threads.',
      'Neither runs until the user clicks.',
    ],
    correctIndex: 1,
    explanation:
      'Microtasks (Promises/await continuations) are always drained completely before the next Macrotask (timers/UI events).',
  },
  {
    id: 'w7-q3',
    question: 'Why should sensitive authentication session tokens NOT be stored in localStorage?',
    options: [
      'localStorage cannot store strings.',
      'Any Cross-Site Scripting (XSS) payload on the page can read localStorage directly, whereas HttpOnly cookies are invisible to JavaScript.',
      'localStorage is deleted every 5 seconds.',
      'Browsers disable localStorage on HTTPS.',
    ],
    correctIndex: 1,
    explanation:
      'HttpOnly Secure cookies protect session tokens from client-side JavaScript exfiltration.',
  },
];

export const Week07JavaScriptAsync: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[6];
  const { state, recordQuizResult } = useProgress();

  const [loopStep, setLoopStep] = useState(0);
  const [loopAutoPlay, setLoopAutoPlay] = useState(false);
  const [jsCode, setJsCode] = useState(STARTER_JS);
  const [simulateError, setSimulateError] = useState(false);
  const [testedErrorMode, setTestedErrorMode] = useState(false);

  useEffect(() => {
    if (!loopAutoPlay) return;
    const t = setInterval(() => {
      setLoopStep((s) => (s + 1) % EVENT_LOOP_FRAMES.length);
    }, 1100);
    return () => clearInterval(t);
  }, [loopAutoPlay]);

  const frame = EVENT_LOOP_FRAMES[loopStep];

  const hasAsyncAwait = /\basync\b/.test(jsCode) && /\bawait\b/.test(jsCode);
  const hasTryCatch = /\btry\s*\{/.test(jsCode) && /\bcatch\s*\(/.test(jsCode);
  const hasEventListener = /addEventListener/.test(jsCode);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w7-async-await',
      label: 'Use async/await for non-blocking data loading',
      description: 'Keep async/await in your catalogue loader function.',
      passed: hasAsyncAwait,
    },
    {
      id: 'w7-error-handling',
      label: 'Handle failures cleanly with try / catch',
      description: 'Catch errors and display a helpful message instead of crashing.',
      passed: hasTryCatch && hasEventListener,
    },
    {
      id: 'w7-test-failure',
      label: 'Test the Failure State (Simulated 503 Error)',
      description: 'Toggle "Simulate Server Failure" below to verify your error handler works.',
      passed: testedErrorMode,
      hint: 'Check the "Simulate Server Failure (503)" toggle above the preview.',
    },
  ];

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            4-Zone JavaScript Event Loop Visualizer
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Step through Call Stack, Web APIs, Microtask Queue (Promises), and Macrotask Queue (Timers).
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLoopAutoPlay((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
          >
            {loopAutoPlay ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Pause Loop
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                Auto-Play Loop
              </>
            )}
          </button>
          {EVENT_LOOP_FRAMES.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setLoopAutoPlay(false);
                setLoopStep(idx);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                loopStep === idx
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
        {[
          { title: '1. Call Stack', sub: 'Runs synchronous JS line-by-line', items: frame.stack, accent: 'border-indigo-500 text-indigo-300' },
          { title: '2. Browser Web APIs', sub: 'Background fetch & timers', items: frame.webApis, accent: 'border-sky-500 text-sky-300' },
          { title: '3. Microtasks (Promises)', sub: 'High priority: runs right after stack', items: frame.microtasks, accent: 'border-emerald-500 text-emerald-300' },
          { title: '4. Macrotasks (Timers)', sub: 'Runs after Microtasks drain', items: frame.macrotasks, accent: 'border-amber-500 text-amber-300' },
        ].map((zone) => (
          <div
            key={zone.title}
            className={`rounded-xl bg-slate-950 border-t-4 ${zone.accent} p-3 min-h-[125px] space-y-2`}
          >
            <div>
              <p className="font-bold">{zone.title}</p>
              <p className="font-sans text-[10px] text-slate-400">{zone.sub}</p>
            </div>
            {zone.items.length === 0 ? (
              <p className="text-slate-600 italic">(empty)</p>
            ) : (
              zone.items.map((item, i) => (
                <div key={i} className="px-2 py-1.5 rounded bg-slate-800 text-white">
                  {item}
                </div>
              ))
            )}
          </div>
        ))}
      </div>

      <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-xs sm:text-sm text-indigo-900 dark:text-indigo-200">
        <strong>What is happening:</strong> {frame.note}
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Practical Lab 7: Interactive Searchable Catalogue (Live JS)
          </h2>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => {
                setSimulateError(e.target.checked);
                if (e.target.checked) setTestedErrorMode(true);
              }}
              className="accent-rose-600"
            />
            Simulate Server Failure (503)
          </label>
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <CodeEditor
            value={jsCode}
            onChange={setJsCode}
            defaultValue={STARTER_JS}
            language="javascript"
            title="catalogue.js"
            height="320px"
          />
          <WebSandbox
            htmlCode={CATALOGUE_HTML}
            jsCode={`window.__SIMULATE_ERROR = ${simulateError};\n${jsCode}`}
            title="Live Searchable Catalogue"
            height="240px"
            networkDelayMs={300}
            showViewportToggle={false}
          />
        </div>
      </div>

      <LabVerifier week={7} checks={labChecks} />
    </div>
  );

  const quiz = (
    <div className="space-y-4">
      <QuizEngine
        title="Week 7 Knowledge Check"
        subtitle="Check your grasp of DOM events, Event Loop priority, browser storage, and validation."
        questions={QUIZ}
        bestScore={state.weeks[7]?.quizBestScore}
        onComplete={(score) => recordQuizResult(7, score)}
      />
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold text-sm text-amber-900 dark:text-amber-200">
            Ready for the Week 7 Mid-Course Assessment (10% Weight)?
          </p>
          <p className="text-xs text-amber-800/80 dark:text-amber-300/80">
            Open &quot;Mid-Course Exam (10%)&quot; in the left sidebar to test your mastery of Weeks 1–7.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
          <Play className="w-3.5 h-3.5" />
          Sidebar → Mid-Course Exam
        </span>
      </div>
    </div>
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
