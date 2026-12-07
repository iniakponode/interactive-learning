import React, { useEffect, useState } from 'react';
import { KeyRound, Play, ShieldCheck, ShieldOff } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'CIA Triad & Threat Modelling (STRIDE)',
    plainEnglish:
      'Security rests on three pillars: Confidentiality (keeping secrets private), Integrity (preventing tampering), and Availability (keeping services online). Before writing code, engineers use Threat Modelling (STRIDE: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) to spot weak points early.',
    keyPoints: [
      'Always test security strictly on authorized local/synthetic systems—never against third-party websites.',
      'Document threats, severity, and concrete mitigations systematically.',
    ],
    academicNote:
      'Structured threat modelling shifts security from reactive patching to proactive design.',
  },
  {
    title: 'Authentication, Password Hashing, MFA & OAuth/OIDC',
    plainEnglish:
      'Authentication proves who you are; Authorization checks what you are allowed to do. Never store plain-text passwords—hash them with slow, salted algorithms (Argon2id or bcrypt), add Multi-Factor Authentication (MFA), or delegate sign-in safely with OAuth 2.0 / OpenID Connect (OIDC).',
    keyPoints: [
      'OAuth 2.0 grants scoped API access tokens; OIDC adds verified user identity (signed JWT ID Token).',
      'Always use Authorization Code Flow + PKCE for web and mobile apps.',
    ],
    academicNote:
      'RFC 9700 documents current OAuth 2.0 Security Best Current Practice.',
  },
  {
    title: 'SQLi, XSS, CSRF, CORS & HTTP Security Headers',
    plainEnglish:
      'Most web breaches happen when apps trust unvalidated input. SQL Injection hijacks database queries, XSS runs rogue JavaScript inside another user’s browser, and CSRF tricks a logged-in browser into submitting an unintended request.',
    keyPoints: [
      'Stop SQLi: Parameterized queries 100% of the time.',
      'Stop XSS: Escape untrusted output (textContent) + enforce Content-Security-Policy (CSP).',
      'Stop CSRF: SameSite=Lax/Strict cookies + anti-CSRF tokens; configure explicit CORS allowlists (never wildcard * with credentials).',
    ],
    academicNote:
      'OWASP Web Security Testing Guide (WSTG) provides reproducible audit procedures for every vulnerability class.',
  },
  {
    title: 'Access Control (RBAC / IDOR) & Privacy by Design',
    plainEnglish:
      'Broken Access Control (like IDOR—changing /api/grades/101 to /api/grades/102 and seeing another student’s grades!) is the #1 OWASP web risk. Always verify resource ownership on the server—and practice Privacy by Design by collecting only the minimum data needed with clear user consent.',
    keyPoints: [
      'Never rely on hiding a button in the UI—enforce role and ownership checks on every backend route.',
      'Data minimization reduces breach blast radius and respects user privacy ethics.',
    ],
    academicNote:
      'OWASP Top 10 ranks Broken Access Control at #1 across modern web applications.',
  },
];

const OAUTH_STEPS = [
  { step: '1. Redirect + PKCE', detail: 'App redirects browser to Campus SSO (OIDC) with client_id and PKCE challenge.' },
  { step: '2. Login + MFA', detail: 'User enters password + MFA directly on the trusted SSO server (app never sees password).' },
  { step: '3. Auth Code', detail: 'SSO redirects back to app callback URL with a short-lived one-time authorization code.' },
  { step: '4. Token Exchange', detail: 'App backend exchanges code + PKCE verifier for signed ID Token (JWT) and Access Token.' },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w12-q1',
    question: 'What is the most effective primary defense against SQL Injection?',
    options: [
      'Hiding the login page URL.',
      'Using parameterized queries (prepared statements) so user input is never concatenated into SQL syntax.',
      'Changing the database table name to uppercase.',
      'Using CSS to hide error messages.',
    ],
    correctIndex: 1,
    explanation:
      'Parameterized queries enforce a strict boundary between SQL code and user data.',
  },
  {
    id: 'w12-q2',
    question: 'Student #101 logs in and changes the URL from /api/transcript/101 to /api/transcript/102, viewing another student’s private grades. What vulnerability is this?',
    options: [
      'Broken Access Control / IDOR (Insecure Direct Object Reference)',
      'DNS Caching',
      'Responsive CSS Overflow',
      'HTTP/3 Multiplexing',
    ],
    correctIndex: 0,
    explanation:
      'The server authenticated the user but failed to authorize that the requested record belonged to Student #101.',
  },
  {
    id: 'w12-q3',
    question: 'Which HTTP security header restricts which scripts, styles, and origins a browser is allowed to load, mitigating XSS?',
    options: [
      'Content-Security-Policy (CSP)',
      'Accept-Language',
      'User-Agent',
      'Content-Length',
    ],
    correctIndex: 0,
    explanation:
      'Content-Security-Policy (CSP) blocks unauthorized inline scripts and untrusted external script origins.',
  },
  {
    id: 'w12-q4',
    question: 'How should user passwords be stored in a web application database?',
    options: [
      'Plain text for easy recovery.',
      'Base64 encoded.',
      'Salted and hashed with a slow, memory-hard password hashing function such as Argon2id or bcrypt.',
      'Stored in localStorage.',
    ],
    correctIndex: 2,
    explanation:
      'Slow salted hashing (Argon2id/bcrypt) makes offline brute-force cracking computationally infeasible even if a database leaks.',
  },
];

export const Week12SecurityPrivacy: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[11];
  const { state, recordQuizResult } = useProgress();

  const [oauthIdx, setOauthIdx] = useState(0);
  const [oauthAuto, setOauthAuto] = useState(false);
  const [secAnimMode, setSecAnimMode] = useState<'cors' | 'csrf'>('cors');

  useEffect(() => {
    if (!oauthAuto) return;
    if (oauthIdx >= OAUTH_STEPS.length - 1) {
      setOauthAuto(false);
      return;
    }
    const t = setTimeout(() => setOauthIdx((i) => i + 1), 850);
    return () => clearTimeout(t);
  }, [oauthAuto, oauthIdx]);

  // Synthetic Security Audit Lab toggles
  const [sqliInput, setSqliInput] = useState("' OR '1'='1");
  const [fixSqli, setFixSqli] = useState(false);

  const [xssInput, setXssInput] = useState('<img src=x onerror=alert("XSS")>');
  const [fixXss, setFixXss] = useState(false);

  const [enableHeaders, setEnableHeaders] = useState(false);
  const [fixIdor, setFixIdor] = useState(false);

  const sqliTriggered = !fixSqli && /'\s*or\s*'1'='1/i.test(sqliInput);
  const xssTriggered = !fixXss && /<script|onerror=/i.test(xssInput);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w12-fix-sqli',
      label: 'Patch SQL Injection with Parameterized Queries',
      description: 'Switch the synthetic login handler from string concatenation to a parameterized query.',
      passed: fixSqli,
      hint: 'Click "Apply Parameterized Query Fix" in Audit 1 below.',
    },
    {
      id: 'w12-fix-xss',
      label: 'Patch Reflected XSS with Output Escaping',
      description: 'Switch the synthetic search banner from raw innerHTML to escaped text rendering.',
      passed: fixXss,
      hint: 'Click "Apply HTML Escaping + CSP Fix" in Audit 2 below.',
    },
    {
      id: 'w12-security-headers',
      label: 'Enable Hardened HTTP Security Headers (CSP, HSTS, SameSite)',
      description: 'Activate recommended OWASP HTTP response headers on the synthetic app.',
      passed: enableHeaders,
      hint: 'Click "Enable Hardened Security Headers" in Audit 3 below.',
    },
    {
      id: 'w12-fix-idor',
      label: 'Enforce Server-Side Ownership Check (Block IDOR)',
      description: 'Prevent Student #101 from reading Student #102’s synthetic transcript record.',
      passed: fixIdor,
      hint: 'Click "Enforce Ownership Check (403 Forbidden)" in Audit 4 below.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Animated OAuth 2.0 / OIDC (PKCE) Sequence Diagram
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setOauthIdx(0);
                setOauthAuto(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              <Play className="w-3 h-3" />
              Auto-Play
            </button>
            {OAUTH_STEPS.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => {
                  setOauthAuto(false);
                  setOauthIdx(idx);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  oauthIdx === idx
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {st.step}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 700 185" className="w-full min-w-[540px] h-44">
            <rect x="30" y="10" width="120" height="28" rx="6" fill="#4f46e5" />
            <text x="90" y="29" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Browser</text>
            <line x1="90" y1="38" x2="90" y2="175" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />

            <rect x="290" y="10" width="120" height="28" rx="6" fill="#0284c7" />
            <text x="350" y="29" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Campus App</text>
            <line x1="350" y1="38" x2="350" y2="175" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />

            <rect x="550" y="10" width="120" height="28" rx="6" fill="#059669" />
            <text x="610" y="29" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Identity Provider</text>
            <line x1="610" y1="38" x2="610" y2="175" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />

            <line x1="90" y1="62" x2="605" y2="62" stroke={oauthIdx === 0 ? '#818cf8' : '#334155'} strokeWidth={oauthIdx === 0 ? 3.5 : 2} className={oauthIdx === 0 ? 'animate-packet-flow' : ''} />
            <text x="350" y="56" textAnchor="middle" fill={oauthIdx === 0 ? '#c7d2fe' : '#64748b'} fontSize="10" fontWeight="600">1. Redirect to SSO + PKCE Challenge ▶</text>

            <line x1="90" y1="94" x2="605" y2="94" stroke={oauthIdx === 1 ? '#34d399' : '#334155'} strokeWidth={oauthIdx === 1 ? 3.5 : 2} className={oauthIdx === 1 ? 'animate-packet-flow' : ''} />
            <text x="350" y="88" textAnchor="middle" fill={oauthIdx === 1 ? '#6ee7b7' : '#64748b'} fontSize="10" fontWeight="600">2. User Authenticates + MFA Directly at IdP ▶</text>

            <line x1="610" y1="126" x2="355" y2="126" stroke={oauthIdx === 2 ? '#fbbf24' : '#334155'} strokeWidth={oauthIdx === 2 ? 3.5 : 2} className={oauthIdx === 2 ? 'animate-packet-flow-reverse' : ''} />
            <text x="482" y="120" textAnchor="middle" fill={oauthIdx === 2 ? '#fcd34d' : '#64748b'} fontSize="10" fontWeight="600">◀ 3. Short-Lived Auth Code</text>

            <line x1="350" y1="158" x2="605" y2="158" stroke={oauthIdx === 3 ? '#10b981' : '#334155'} strokeWidth={oauthIdx === 3 ? 3.5 : 2} className={oauthIdx === 3 ? 'animate-packet-flow' : ''} />
            <text x="482" y="152" textAnchor="middle" fill={oauthIdx === 3 ? '#34d399' : '#64748b'} fontSize="10" fontWeight="600">4. Back-Channel Token Exchange (JWT + Access Token) ↔</text>
          </svg>
          <p className="text-xs text-slate-300 mt-2 text-center">
            <strong className="text-emerald-400">{OAUTH_STEPS[oauthIdx].step}:</strong> {OAUTH_STEPS[oauthIdx].detail}
            <span className="block text-[11px] text-slate-400 mt-1">
              (PKCE = Proof Key for Code Exchange: a one-time cryptographic secret that prevents attackers from stealing and replaying the Auth Code.)
            </span>
          </p>
        </div>
      </div>

      {/* Animated CORS Preflight & CSRF Defense Visualizer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Animated Browser Defenses: CORS Preflight vs. CSRF Protection
          </h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setSecAnimMode('cors')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                secAnimMode === 'cors' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              CORS Preflight (OPTIONS)
            </button>
            <button
              type="button"
              onClick={() => setSecAnimMode('csrf')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                secAnimMode === 'csrf' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              CSRF vs. SameSite=Lax
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 700 135" className="w-full min-w-[520px] h-32">
            {secAnimMode === 'cors' ? (
              <>
                <rect x="20" y="42" width="145" height="48" rx="10" fill="#4f46e5" />
                <text x="92" y="64" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Browser Origin</text>
                <text x="92" y="79" textAnchor="middle" fill="#c7d2fe" fontSize="9">app.campus.edu</text>
                <rect x="535" y="42" width="145" height="48" rx="10" fill="#059669" />
                <text x="607" y="64" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">API Origin</text>
                <text x="607" y="79" textAnchor="middle" fill="#d1fae5" fontSize="9">api.campus.edu</text>
                <line x1="165" y1="52" x2="535" y2="52" stroke="#fbbf24" strokeWidth="3" className="animate-packet-flow" />
                <text x="350" y="42" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="700">1. OPTIONS Preflight (Origin: https://app.campus.edu) ▶</text>
                <line x1="535" y1="80" x2="165" y2="80" stroke="#34d399" strokeWidth="3" className="animate-packet-flow-reverse" />
                <text x="350" y="100" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">◀ 2. Access-Control-Allow-Origin: https://app.campus.edu ✓</text>
              </>
            ) : (
              <>
                <rect x="20" y="42" width="145" height="48" rx="10" fill="#e11d48" />
                <text x="92" y="64" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Evil Site Tab</text>
                <text x="92" y="79" textAnchor="middle" fill="#fecdd3" fontSize="9">Forged POST Form</text>
                <rect x="535" y="42" width="145" height="48" rx="10" fill="#059669" />
                <text x="607" y="64" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Campus Portal</text>
                <text x="607" y="79" textAnchor="middle" fill="#d1fae5" fontSize="9">SameSite=Lax + Token</text>
                <line x1="165" y1="66" x2="430" y2="66" stroke="#fb7185" strokeWidth="3" strokeDasharray="5 4" />
                <circle cx="435" cy="66" r="10" fill="#e11d48" />
                <text x="435" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">✗</text>
                <text x="350" y="42" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="700">Browser strips SameSite=Lax cookie &amp; Server rejects missing CSRF Token!</text>
              </>
            )}
          </svg>
        </div>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Practical Lab 12: Safe Synthetic Security Audit &amp; Patching
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            All tests run against isolated synthetic data in your browser. Observe each flaw, then apply the OWASP mitigation.
          </p>
        </div>

        {/* Audit 1: SQLi */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold text-sm">Audit 1: Synthetic Login SQL Query</p>
            <button
              type="button"
              onClick={() => setFixSqli((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                fixSqli ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {fixSqli ? '✓ Parameterized Query Active' : 'Apply Parameterized Query Fix'}
            </button>
          </div>
          <input
            type="text"
            value={sqliInput}
            onChange={(e) => setSqliInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
          />
          <div className="rounded-lg bg-slate-950 p-3 font-mono text-xs space-y-1">
            {fixSqli ? (
              <>
                <p className="text-emerald-400">
                  Executed safely: SELECT * FROM users WHERE username = ? (params: [{JSON.stringify(sqliInput)}])
                </p>
                <p className="text-slate-300">Result: 0 rows matched — Login Bypass BLOCKED ✓</p>
              </>
            ) : (
              <>
                <p className="text-rose-400">
                  Unsafe SQL: SELECT * FROM users WHERE username = &apos;{sqliInput}&apos;
                </p>
                <p className={sqliTriggered ? 'text-rose-300 font-bold' : 'text-slate-400'}>
                  {sqliTriggered
                    ? '⚠ VULNERABILITY EXPLOITED: Always-true predicate bypassed authentication!'
                    : "Try entering: ' OR '1'='1"}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Audit 2: XSS */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold text-sm">Audit 2: Reflected XSS in Search Banner</p>
            <button
              type="button"
              onClick={() => setFixXss((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                fixXss ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {fixXss ? '✓ Output Escaping Active' : 'Apply HTML Escaping + CSP Fix'}
            </button>
          </div>
          <input
            type="text"
            value={xssInput}
            onChange={(e) => setXssInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
          />
          <div className="rounded-lg bg-slate-950 p-3 font-mono text-xs">
            {fixXss ? (
              <p className="text-emerald-400">
                Safe textContent output: &quot;Showing results for: {xssInput}&quot; (Rendered harmlessly as plain text ✓)
              </p>
            ) : (
              <p className={xssTriggered ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                {xssTriggered
                  ? '⚠ XSS TRIGGERED (Simulated): Unescaped HTML would execute attacker JavaScript and steal session tokens!'
                  : 'Enter an HTML payload like <img src=x onerror=alert("XSS")>'}
              </p>
            )}
          </div>
        </div>

        {/* Audit 3: Security Headers */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold text-sm flex items-center gap-1.5">
              {enableHeaders ? <ShieldCheck className="w-4 h-4 text-emerald-500" /> : <ShieldOff className="w-4 h-4 text-rose-500" />}
              Audit 3: HTTP Security Headers &amp; Cookie Protection
            </p>
            <button
              type="button"
              onClick={() => setEnableHeaders((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                enableHeaders ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {enableHeaders ? '✓ Hardened Headers Enabled' : 'Enable Hardened Security Headers'}
            </button>
          </div>
          <pre className="rounded-lg bg-slate-950 p-3 font-mono text-xs text-sky-300 overflow-x-auto">
            {enableHeaders
              ? `Strict-Transport-Security: max-age=31536000; includeSubDomains\nContent-Security-Policy: default-src 'self'; object-src 'none'\nX-Content-Type-Options: nosniff\nAccess-Control-Allow-Origin: https://portal.campus.edu\nSet-Cookie: sid=abc; HttpOnly; Secure; SameSite=Lax`
              : `(Missing HSTS, missing CSP, wildcard CORS, missing HttpOnly/SameSite cookie flags!)`}
          </pre>
        </div>

        {/* Audit 4: IDOR / Broken Access Control */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold text-sm">Audit 4: Broken Access Control (IDOR) — Logged in as Student #101</p>
            <button
              type="button"
              onClick={() => setFixIdor((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                fixIdor ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {fixIdor ? '✓ Ownership Check Enforced (403)' : 'Enforce Ownership Check (403 Forbidden)'}
            </button>
          </div>
          <div className="rounded-lg bg-slate-950 p-3 font-mono text-xs">
            <p className="text-slate-400">Request: GET /api/transcript/102 (Session Owner: student_id=101)</p>
            {fixIdor ? (
              <p className="text-emerald-400 mt-1">
                HTTP 403 Forbidden — Server verified session.user_id (101) != requested resource owner (102). Privacy protected ✓
              </p>
            ) : (
              <p className="text-rose-400 mt-1 font-bold">
                ⚠ HTTP 200 OK — IDOR LEAK! Returned Student #102&apos;s private GPA without checking ownership!
              </p>
            )}
          </div>
        </div>
      </div>

      <LabVerifier week={12} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 12 Knowledge Check"
      subtitle="Verify OWASP security mitigations, IDOR access control, OAuth/OIDC, and privacy ethics."
      questions={QUIZ}
      bestScore={state.weeks[12]?.quizBestScore}
      onComplete={(score) => recordQuizResult(12, score)}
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
