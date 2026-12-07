import React, { useEffect, useState } from 'react';
import { Container, Network, Play, Server, ShieldAlert } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { CodeEditor } from '../common/CodeEditor';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Apache & Nginx: Static Hosting, Virtual Hosts & Reverse Proxies',
    plainEnglish:
      'In production, you rarely expose Python Flask/FastAPI directly to the public Internet. Instead, Nginx or Apache sits at the front door as a reverse proxy: it handles HTTPS encryption (TLS), serves static images super fast, routes multiple domain names (Virtual Hosts) on one machine, and forwards dynamic requests safely to your app workers.',
    keyPoints: [
      'Nginx uses an event-driven architecture that handles tens of thousands of simultaneous idle connections with tiny RAM.',
      'Health-check endpoints (/health) let proxies detect crashed app workers and reroute traffic automatically.',
    ],
    academicNote:
      'Separating TLS termination and static delivery from Python WSGI/ASGI workers maximizes concurrency and isolation.',
  },
  {
    title: 'Domains, TLS Certificates, Secrets & Linux Permissions',
    plainEnglish:
      'Publishing a live service requires connecting your domain’s DNS A/AAAA record to your server IP, obtaining an automated HTTPS certificate (e.g., Let’s Encrypt via ACME), and keeping database passwords outside Git in restricted environment files (chmod 600).',
    keyPoints: [
      'Never commit .env files or private TLS keys to GitHub.',
      'Run web apps as a dedicated low-privilege Linux user (never as root!) so a compromise stays contained.',
    ],
    academicNote:
      'Principle of least privilege and Twelve-Factor configuration hygiene prevent accidental credential exposure.',
  },
  {
    title: 'Containers vs. Virtual Machines & Cloud Models',
    plainEnglish:
      'A Virtual Machine (VM) boots an entire separate guest operating system (heavy, gigabytes of RAM). A Container (Docker) shares the host Linux kernel while isolating your app and its exact Python libraries—booting in milliseconds so "works on my laptop" truly means "works on the server."',
    keyPoints: [
      'IaaS: You manage VMs/OS (e.g., AWS EC2, Compute Engine).',
      'PaaS: You push code/containers; provider manages OS & scaling (e.g., Cloud Run, Render).',
      'SaaS: Ready-to-use software over the browser (e.g., Google Workspace).',
    ],
    academicNote:
      'Linux namespaces and cgroups provide container process, filesystem, and resource isolation.',
  },
  {
    title: 'CI/CD Pipelines, Logging, Backups & Rollbacks',
    plainEnglish:
      'CI/CD automatically runs your tests on every Git push and deploys healthy builds safely. Structured access/error logs help diagnose issues quickly, while tested database backups and instant blue-green rollbacks guarantee you can recover from bad releases in seconds.',
    keyPoints: [
      'A backup is NOT reliable until you test restoring it into a clean environment.',
      'Blue-green deployment keeps the previous version warm so rolling back is a single proxy switch.',
    ],
    academicNote:
      'Reproducible deployment scripts and verified recovery procedures are essential criteria in MSc systems evaluation.',
  },
];

const STARTER_NGINX = `server {
    listen 80;
    server_name portal.campus.edu;

    # TODO 1: Enable TLS on port 443 (add: listen 443 ssl;)
    # TODO 2: Forward dynamic traffic to the Python app server on 127.0.0.1:8000
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /health {
        return 200 "OK";
    }
}`;

const CICD_STAGES = [
  { name: '1. Git Push', detail: 'Developer commits code; secrets stay out of Git in environment variables.' },
  { name: '2. Automated Tests', detail: 'CI runs unit, route, and security header checks before building.' },
  { name: '3. Container Build', detail: 'Immutable Docker image built with pinned dependencies.' },
  { name: '4. Blue/Green Deploy', detail: 'Nginx switches traffic only after /health returns 200 OK.' },
  { name: '5. Instant Rollback', detail: 'If error rate spikes, Nginx flips back to previous healthy container in seconds.' },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w11-q1',
    question: 'Why do production web applications usually place Nginx in front of Python Flask/FastAPI?',
    options: [
      'Python cannot return JSON.',
      'Nginx efficiently handles TLS encryption, static files, buffering slow clients, and reverse-proxying traffic to app workers.',
      'Nginx replaces the SQL database.',
      'Browsers only connect to Nginx.',
    ],
    correctIndex: 1,
    explanation:
      'A reverse proxy offloads TLS, static assets, rate limiting, and connection handling from application workers.',
  },
  {
    id: 'w11-q2',
    question: 'Which Linux file permission mode is safest for a .env file containing database credentials?',
    options: ['chmod 777 .env', 'chmod 644 .env', 'chmod 600 .env', 'chmod 755 .env'],
    correctIndex: 2,
    explanation:
      'chmod 600 grants read/write ONLY to the file owner, blocking all other system users from reading secrets.',
  },
  {
    id: 'w11-q3',
    question: 'Why do Docker containers start much faster and use less RAM than traditional Virtual Machines?',
    options: [
      'Containers share the host Linux kernel instead of booting a full separate guest operating system.',
      'Containers do not run application code.',
      'Virtual machines cannot run Linux.',
      'Containers disable TCP/IP.',
    ],
    correctIndex: 0,
    explanation:
      'OS-level virtualization (namespaces + cgroups) avoids duplicating a full kernel per workload.',
  },
  {
    id: 'w11-q4',
    question: 'How do you prove a database backup strategy actually works?',
    options: [
      'Check that the backup filename has today’s date.',
      'Regularly test restoring the backup into an isolated environment and verify data integrity.',
      'Keep the backup on the same failing disk.',
      'Disable logging.',
    ],
    correctIndex: 1,
    explanation:
      'Untested backups frequently fail during real outages due to corruption, missing schemas, or permission errors.',
  },
];

export const Week11DeploymentNginx: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[10];
  const { state, recordQuizResult } = useProgress();

  const [cicdIdx, setCicdIdx] = useState(0);
  const [cicdPlaying, setCicdPlaying] = useState(false);
  const [virtMode, setVirtMode] = useState<'containers' | 'vm'>('containers');

  useEffect(() => {
    if (!cicdPlaying) return;
    if (cicdIdx >= CICD_STAGES.length - 1) {
      setCicdPlaying(false);
      return;
    }
    const t = setTimeout(() => setCicdIdx((i) => i + 1), 700);
    return () => clearTimeout(t);
  }, [cicdPlaying, cicdIdx]);
  const [nginxConf, setNginxConf] = useState(STARTER_NGINX);
  const [envPerm, setEnvPerm] = useState('644');
  const [testedHealth, setTestedHealth] = useState(false);

  const hasTls = /listen\s+443\s+ssl\s*;/i.test(nginxConf);
  const hasProxyPass = /proxy_pass\s+http:\/\/127\.0\.0\.1:8000\s*;/i.test(nginxConf);
  const hasHealthLoc = /location\s+\/health/i.test(nginxConf);

  const labChecks: LabCheckItem[] = [
    {
      id: 'w11-nginx-tls',
      label: 'Enable HTTPS listener (listen 443 ssl;) in Nginx config',
      description: 'Add "listen 443 ssl;" inside the server block.',
      passed: hasTls,
      hint: 'Add a line: listen 443 ssl; inside server { ... }.',
    },
    {
      id: 'w11-reverse-proxy',
      label: 'Configure reverse proxy forwarding & verify /health',
      description: 'Keep proxy_pass to 127.0.0.1:8000 and click "Verify /health & Logs".',
      passed: hasProxyPass && hasHealthLoc && testedHealth,
      hint: 'Click the "Verify /health & Logs" button below.',
    },
    {
      id: 'w11-linux-perms',
      label: 'Lock down .env secrets with least-privilege Linux permissions',
      description: 'Select the safest chmod mode for a secrets file (.env).',
      passed: envPerm === '600',
      hint: 'Only the owner should read/write .env (600 = rw-------).',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      {/* Animated SVG Reverse Proxy & TLS Termination */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Network className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Reverse Proxy, TLS Termination &amp; Upstream Worker Flow
        </h2>
        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 760 155" className="w-full min-w-[580px] h-40">
            <line x1="120" y1="78" x2="290" y2="78" stroke="#10b981" strokeWidth="3.5" className="animate-packet-flow" />
            <text x="205" y="65" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">HTTPS (TLS 1.3 :443)</text>

            <line x1="410" y1="78" x2="555" y2="42" stroke="#818cf8" strokeWidth="2.5" className="animate-packet-flow" />
            <line x1="410" y1="78" x2="555" y2="115" stroke="#38bdf8" strokeWidth="2.5" className="animate-packet-flow" />
            <text x="485" y="42" textAnchor="middle" fill="#a5b4fc" fontSize="10">Dynamic API</text>
            <text x="485" y="128" textAnchor="middle" fill="#7dd3fc" fontSize="10">Static Assets</text>

            <rect x="20" y="52" width="110" height="52" rx="10" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
            <text x="75" y="75" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Public Browser</text>
            <text x="75" y="91" textAnchor="middle" fill="#94a3b8" fontSize="9">Internet Client</text>

            <rect x="285" y="45" width="130" height="66" rx="10" fill="#059669" />
            <text x="350" y="72" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">Nginx Proxy</text>
            <text x="350" y="88" textAnchor="middle" fill="#d1fae5" fontSize="9">TLS + Headers + Logs</text>

            <rect x="555" y="16" width="180" height="48" rx="10" fill="#4f46e5" />
            <text x="645" y="38" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Python App (127.0.0.1:8000)</text>
            <text x="645" y="53" textAnchor="middle" fill="#c7d2fe" fontSize="9">Gunicorn / Uvicorn Workers</text>

            <rect x="555" y="92" width="180" height="48" rx="10" fill="#0284c7" />
            <text x="645" y="114" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Static Disk / Cache</text>
            <text x="645" y="129" textAnchor="middle" fill="#bae6fd" fontSize="9">Images, CSS, JS Bundles</text>
          </svg>
        </div>
      </div>

      {/* CI/CD Pipeline */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Container className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            CI/CD Deployment &amp; Zero-Downtime Rollback Pipeline
          </h2>
          <button
            type="button"
            onClick={() => {
              setCicdIdx(0);
              setCicdPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Animate Deploy &amp; Rollback
          </button>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${cicdIdx === 4 ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${((cicdIdx + 1) / CICD_STAGES.length) * 100}%` }}
          />
        </div>
        <div className="grid sm:grid-cols-5 gap-2">
          {CICD_STAGES.map((st, idx) => (
            <button
              key={st.name}
              type="button"
              onClick={() => setCicdIdx(idx)}
              className={`p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                cicdIdx === idx
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
              }`}
            >
              {st.name}
            </button>
          ))}
        </div>
        <div className="p-4 rounded-xl bg-slate-950 text-slate-100 text-sm">
          <span className="font-mono text-emerald-400 font-bold mr-2">
            {CICD_STAGES[cicdIdx].name}:
          </span>
          {CICD_STAGES[cicdIdx].detail}
        </div>
      </div>

      {/* Containers vs Virtual Machines Interactive Stack */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Containers (Docker) vs. Virtual Machines (VMs) Stack Comparison
          </h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setVirtMode('containers')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                virtMode === 'containers' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Docker Containers (Shared Kernel)
            </button>
            <button
              type="button"
              onClick={() => setVirtMode('vm')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                virtMode === 'vm' ? 'bg-amber-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Virtual Machines (Full Guest OS)
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-slate-950 p-4 font-mono text-xs text-white space-y-2">
          {virtMode === 'containers' ? (
            <>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-indigo-600">App A + Python Libs</div>
                <div className="p-2.5 rounded-lg bg-sky-600">App B + Node Libs</div>
                <div className="p-2.5 rounded-lg bg-emerald-600">Nginx Proxy</div>
              </div>
              <div className="p-2.5 rounded-lg bg-teal-700 text-center font-bold">
                Container Runtime (Namespaces + cgroups)
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800 text-center text-slate-300">
                Single Shared Host Linux Kernel + Hardware
              </div>
              <p className="text-emerald-300 pt-1">
                Boot time: ~0.4 seconds • RAM Overhead: ~30 MB per container ✓
              </p>
            </>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-lg bg-indigo-600 space-y-1">
                  <div>App A</div>
                  <div className="p-1 rounded bg-rose-700 text-[10px]">Full Guest OS (2 GB)</div>
                </div>
                <div className="p-2 rounded-lg bg-sky-600 space-y-1">
                  <div>App B</div>
                  <div className="p-1 rounded bg-rose-700 text-[10px]">Full Guest OS (2 GB)</div>
                </div>
                <div className="p-2 rounded-lg bg-emerald-600 space-y-1">
                  <div>Nginx</div>
                  <div className="p-1 rounded bg-rose-700 text-[10px]">Full Guest OS (2 GB)</div>
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-amber-700 text-center font-bold">
                Hypervisor (KVM / VMware / Hyper-V)
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800 text-center text-slate-300">
                Host OS + Physical Server Hardware
              </div>
              <p className="text-amber-300 pt-1">
                Boot time: ~30–60 seconds • RAM Overhead: Gigabytes per Guest OS (stronger kernel isolation)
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
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Practical Lab 11A: Interactive Nginx Reverse Proxy Config Tester
          </h2>
          <button
            type="button"
            onClick={() => setTestedHealth(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Verify /health &amp; Logs
          </button>
        </div>

        <CodeEditor
          value={nginxConf}
          onChange={setNginxConf}
          defaultValue={STARTER_NGINX}
          language="text"
          title="/etc/nginx/sites-available/campus-portal.conf"
          height="240px"
        />

        {testedHealth && (
          <div className="rounded-xl bg-slate-950 text-slate-200 p-4 font-mono text-xs space-y-1">
            <p className="text-sky-300">$ nginx -t &amp;&amp; curl -i https://portal.campus.edu/health</p>
            <p className={hasTls ? 'text-emerald-400' : 'text-amber-300'}>
              {hasTls
                ? '✓ TLS 443 listener detected.'
                : '⚠ Warning: Port 443 SSL not yet configured (add "listen 443 ssl;").'}
            </p>
            <p className={hasProxyPass ? 'text-emerald-400' : 'text-rose-400'}>
              {hasProxyPass
                ? '✓ Upstream reverse proxy -> http://127.0.0.1:8000 active.'
                : '✗ Missing proxy_pass http://127.0.0.1:8000;'}
            </p>
            <p className="text-emerald-300">
              2026-12-06 05:10:02 [access.log] GET /health 200 OK 1.1ms upstream=local
            </p>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2">
          <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Practical Lab 11B: Protect Production Secrets (<code className="font-mono">.env</code>)
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            In Linux, permissions sum <strong>4 (Read) + 2 (Write) + 1 (Execute)</strong> for three groups: <strong>Owner / Group / Others</strong> (e.g., <code className="font-mono">600</code> = Owner <code className="font-mono">4+2 (rw-)</code>, Group <code className="font-mono">0 (---)</code>, Others <code className="font-mono">0 (---)</code>). Choose the safest mode for <code className="font-mono">.env</code>:
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { code: '777', label: 'chmod 777 (rwxrwxrwx — Everyone can read/edit!)' },
              { code: '644', label: 'chmod 644 (rw-r--r-- — All local users can read!)' },
              { code: '600', label: 'chmod 600 (rw------- — Owner only)' },
            ].map((p) => (
              <button
                key={p.code}
                type="button"
                onClick={() => setEnvPerm(p.code)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                  envPerm === p.code
                    ? p.code === '600'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <LabVerifier week={11} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 11 Knowledge Check"
      subtitle="Check your mastery of reverse proxies, TLS, Linux permissions, containers, and CI/CD."
      questions={QUIZ}
      bestScore={state.weeks[11]?.quizBestScore}
      onComplete={(score) => recordQuizResult(11, score)}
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
