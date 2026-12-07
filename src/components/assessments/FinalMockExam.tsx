import React, { useState } from 'react';
import { BookMarked, RotateCw } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const FLASHCARDS = [
  { front: 'RFC 9110 & RFC 9111', back: 'HTTP Semantics (RFC 9110) and HTTP Caching (RFC 9111) — unified specifications for methods, status codes, headers, and caching across all HTTP versions.' },
  { front: 'RFC 9114 & RFC 9000', back: 'HTTP/3 and QUIC — multiplexed encrypted streams over UDP eliminating TCP head-of-line blocking.' },
  { front: 'RFC 8446', back: 'TLS 1.3 — modern 1-RTT transport encryption removing weak legacy ciphers.' },
  { front: 'W3C WCAG 2.2 (POUR)', back: 'Perceivable, Operable, Understandable, Robust — international standard for accessible web engineering.' },
  { front: 'ACID Transactions', back: 'Atomicity, Consistency, Isolation, Durability — guarantees reliable multi-step relational database writes.' },
  { front: 'OWASP Defense-in-Depth', back: 'Parameterized SQL (anti-SQLi), Output Escaping + CSP (anti-XSS), SameSite + CSRF Tokens (anti-CSRF), Argon2/bcrypt passwords.' },
];

const FINAL_EXAM_QUESTIONS: QuizQuestion[] = [
  {
    id: 'fe-1',
    weekRef: 1,
    question: 'Which statement accurately separates the Internet from the World Wide Web?',
    options: [
      'The Internet is the global packet-switched network of networks; the Web is an HTTP/HTML application running over it.',
      'The Web is the physical fiber cables; the Internet is only browsers.',
      'They are both proprietary protocols owned by one company.',
      'The Internet only carries HTML files.',
    ],
    correctIndex: 0,
    explanation: 'The Internet provides global IP packet delivery; the Web is one application-layer service built on top.',
  },
  {
    id: 'fe-2',
    weekRef: 2,
    question: 'How many usable host addresses exist in the CIDR block 192.168.50.0/27?',
    options: ['14', '30', '62', '126'],
    correctIndex: 1,
    explanation: '32 - 27 = 5 host bits -> 2^5 - 2 = 30 usable host IP addresses.',
  },
  {
    id: 'fe-3',
    weekRef: 3,
    question: 'Which CLI tool is specifically designed to query DNS records (A, AAAA, MX, NS) and inspect TTLs?',
    options: ['dig', 'chmod', 'mkdir', 'tar'],
    correctIndex: 0,
    explanation: 'dig queries DNS servers directly and displays answer sections, TTLs, and query latency.',
  },
  {
    id: 'fe-4',
    weekRef: 4,
    question: 'Why does TLS 1.3 establish encrypted connections faster than older TLS 1.2?',
    options: [
      'It skips certificate verification.',
      'It sends key shares in the initial ClientHello, completing a full handshake in 1-RTT instead of 2-RTT.',
      'It runs without encryption keys.',
      'It uses plain HTTP.',
    ],
    correctIndex: 1,
    explanation: 'TLS 1.3 (RFC 8446) cuts handshake round trips to 1-RTT by including Diffie-Hellman key shares upfront.',
  },
  {
    id: 'fe-5',
    weekRef: 5,
    question: 'Which HTML pattern ensures a screen reader clearly announces the purpose of a form text field?',
    options: [
      'Using only a grey placeholder attribute.',
      'Pairing <label for="email">Email</label> with <input id="email" type="email" />.',
      'Wrapping the input in three <div> tags.',
      'Removing the input id attribute.',
    ],
    correctIndex: 1,
    explanation: 'Explicit <label for="..."> associations programmatically bind accessible names to form controls.',
  },
  {
    id: 'fe-6',
    weekRef: 6,
    question: 'Which image/media strategy best supports students on slow 3G mobile data?',
    options: [
      'Serve 8 MB uncompressed BMP photos.',
      'Use responsive compressed WebP/AVIF photos, SVG icons, and captioned low-bitrate adaptive video.',
      'Auto-play 4K unmuted videos on page load.',
      'Disable browser caching.',
    ],
    correctIndex: 1,
    explanation: 'Modern compression, SVG vectors, responsive sizes, and adaptive streaming drastically cut data usage.',
  },
  {
    id: 'fe-7',
    weekRef: 7,
    question: 'Why does JavaScript’s fetch() API use Promises / async-await instead of blocking synchronously?',
    options: [
      'So the single main browser thread stays responsive to user clicks and rendering while waiting for network I/O.',
      'Because browsers cannot parse JSON synchronously.',
      'Because Promises remove network latency.',
      'Because HTTP requires JavaScript.',
    ],
    correctIndex: 0,
    explanation: 'Non-blocking asynchronous I/O prevents the UI from freezing during network round trips.',
  },
  {
    id: 'fe-8',
    weekRef: 8,
    question: 'In a layered Python web app, why should input validation happen on the server even when HTML5/JS validation exists on the client?',
    options: [
      'Client validation can be bypassed trivially via curl or modified HTTP requests; server validation enforces true integrity and security.',
      'HTML5 cannot validate emails.',
      'Python cannot run without HTML5.',
      'Server validation makes CSS load faster.',
    ],
    correctIndex: 0,
    explanation: 'Never trust client-side code as a security boundary.',
  },
  {
    id: 'fe-9',
    weekRef: 9,
    question: 'What is the primary purpose of adding a B-Tree index on a frequently queried foreign key or email column?',
    options: [
      'To encrypt the column.',
      'To turn slow O(N) full table scans into fast O(log N) index searches.',
      'To allow duplicate primary keys.',
      'To disable transactions.',
    ],
    correctIndex: 1,
    explanation: 'Indexes speed up read lookups dramatically at a small write/storage trade-off.',
  },
  {
    id: 'fe-10',
    weekRef: 10,
    question: 'Which real-time protocol is best suited for lightweight publish/subscribe communication from battery-powered IoT sensors?',
    options: ['SOAP', 'MQTT', 'FTP', 'POP3'],
    correctIndex: 1,
    explanation: 'MQTT is a compact pub/sub protocol engineered for constrained IoT devices and intermittent links.',
  },
  {
    id: 'fe-11',
    weekRef: 11,
    question: 'Why are application secrets (DB passwords, API keys) injected via environment variables rather than hardcoded in source control?',
    options: [
      'So secrets never leak into Git history and can be rotated independently per environment.',
      'Because Python cannot read strings from files.',
      'Because Git blocks all .py files.',
      'Because Nginx deletes hardcoded strings.',
    ],
    correctIndex: 0,
    explanation: 'Separating config/secrets from code (Twelve-Factor App) prevents credential leaks and simplifies rotation.',
  },
  {
    id: 'fe-12',
    weekRef: 12,
    question: 'Which combination best defends a web application against SQL Injection, XSS, and CSRF respectively?',
    options: [
      'Parameterized queries, Output escaping + CSP, and SameSite cookies + anti-CSRF tokens.',
      'Base64 encoding, inline onclick, and chmod 777.',
      'Disabling HTTPS, plain-text passwords, and wildcard CORS.',
      'Only client-side JavaScript alerts.',
    ],
    correctIndex: 0,
    explanation: 'Each vulnerability class requires its matching structural defense.',
  },
  {
    id: 'fe-13',
    weekRef: 13,
    question: 'In a controlled caching experiment, why is reporting p95 and p99 alongside p50 essential?',
    options: [
      'Because p50 alone hides rare but severe tail-latency spikes that degrade user experience.',
      'Because p99 is always equal to p50.',
      'Because CDNs only affect p50.',
      'Because browsers require p99 headers.',
    ],
    correctIndex: 0,
    explanation: 'Tail latency percentiles reveal queuing spikes and cache-miss penalties hidden by medians or averages.',
  },
  {
    id: 'fe-14',
    weekRef: 14,
    question: 'What distinguishes an MSc-level systems defense from a basic demo?',
    options: [
      'Defending architectural trade-offs with reproducible code, controlled comparative measurements, security tests, and honest limitations.',
      'Showing only screenshots without explaining trade-offs.',
      'Using the maximum number of frameworks possible.',
      'Skipping documentation and tests.',
    ],
    correctIndex: 0,
    explanation: 'Evidence-based engineering, repeatability, security verification, and critical analysis are the hallmarks of MSc work.',
  },
];

export const FinalMockExam: React.FC = () => {
  const { state, recordFinalExamResult } = useProgress();
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = FLASHCARDS[cardIdx];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-gradient-to-r from-violet-50 to-indigo-50 dark:from-violet-950/40 dark:to-slate-900 p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-900/60 text-violet-800 dark:text-violet-200 text-xs font-bold mb-2">
          <BookMarked className="w-4 h-4" />
          Syllabus Weight: 50% • Comprehensive 14-Week Final Examination Prep
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Final Mock Examination &amp; RFC Flashcards
        </h1>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5">
          Review key standards with interactive flip cards, then complete the 14-question full-course mock exam (one question from every week of CSC 817).
        </p>
      </header>

      {/* Interactive RFC Flashcard */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
            Standards &amp; RFC Quick Flashcards ({cardIdx + 1} / {FLASHCARDS.length})
          </h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
              }}
              className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => (i + 1) % FLASHCARDS.length);
              }}
              className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="w-full text-center p-6 rounded-xl bg-slate-950 text-white hover:bg-slate-900 transition-colors cursor-pointer space-y-2"
        >
          <p className="text-[11px] uppercase tracking-wider text-indigo-400 font-semibold flex items-center justify-center gap-1">
            <RotateCw className="w-3.5 h-3.5" />
            {flipped ? 'Plain-English Explanation (Click to flip back)' : 'Click card to reveal explanation'}
          </p>
          <p className={flipped ? 'text-sm sm:text-base text-emerald-300' : 'text-xl sm:text-2xl font-extrabold'}>
            {flipped ? card.back : card.front}
          </p>
        </button>
      </section>

      <QuizEngine
        title="CSC 817 Comprehensive Final Mock Exam (14 Questions)"
        subtitle="Covers Weeks 1 through 14. Your best score updates your Final Exam Readiness (50% weight)."
        questions={FINAL_EXAM_QUESTIONS}
        bestScore={state.finalExamBestScore}
        onComplete={recordFinalExamResult}
      />
    </div>
  );
};
