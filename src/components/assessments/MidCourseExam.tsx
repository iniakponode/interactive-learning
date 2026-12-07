import React from 'react';
import { ClipboardCheck } from 'lucide-react';
import { QuizQuestion } from '../../types/course';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const MIDCOURSE_QUESTIONS: QuizQuestion[] = [
  {
    id: 'mc-1',
    weekRef: 1,
    question: 'Why does local peering at a regional Internet Exchange Point (IXP) improve campus web performance?',
    options: [
      'It replaces HTML with binary code.',
      'It keeps regional traffic on short local paths instead of routing overseas, lowering RTT and transit costs.',
      'It removes the need for IP addresses.',
      'It turns UDP into TCP automatically.',
    ],
    correctIndex: 1,
    explanation: 'IXPs connect regional ISPs directly so local packets avoid long international submarine-cable round trips.',
  },
  {
    id: 'mc-2',
    weekRef: 2,
    question: 'A lab network uses 172.16.8.0/24 and needs to be split into /26 subnets. How many usable host addresses are in each /26 subnet?',
    options: ['30', '62', '126', '254'],
    correctIndex: 1,
    explanation: '32 - 26 = 6 host bits -> 2^6 - 2 = 62 usable host addresses per /26 subnet.',
  },
  {
    id: 'mc-3',
    weekRef: 2,
    question: 'Which layer of the TCP/IP stack is responsible for end-to-end reliability, port numbers, and congestion control?',
    options: ['Link Layer', 'Internet Layer', 'Transport Layer', 'Physical Layer'],
    correctIndex: 2,
    explanation: 'The Transport Layer (TCP/UDP) manages process-to-process ports, reliability, and congestion control.',
  },
  {
    id: 'mc-4',
    weekRef: 3,
    question: 'A website’s IP address changed, yet some users still connect to the old IP for 5 minutes. What explains this?',
    options: [
      'DNS caching: resolvers hold the previous A record until its TTL expires.',
      'The users’ monitors are outdated.',
      'HTTP/3 does not use DNS.',
      'HTML forms cache IP addresses.',
    ],
    correctIndex: 0,
    explanation: 'DNS records are cached by recursive resolvers for the duration of their Time-To-Live (TTL).',
  },
  {
    id: 'mc-5',
    weekRef: 4,
    question: 'What is the primary performance advantage of HTTP/3 (QUIC) over HTTP/2 on a lossy wireless connection?',
    options: [
      'HTTP/3 disables encryption.',
      'QUIC runs independent streams over UDP, avoiding TCP-level head-of-line blocking when a single packet drops.',
      'HTTP/3 only transfers plain text.',
      'HTTP/3 removes status codes.',
    ],
    correctIndex: 1,
    explanation: 'In HTTP/2 over TCP, one lost packet pauses all streams; in HTTP/3 over QUIC, only the affected stream waits.',
  },
  {
    id: 'mc-6',
    weekRef: 4,
    question: 'Which status code confirms that a browser’s cached resource is still up to date after an ETag check?',
    options: ['201 Created', '304 Not Modified', '403 Forbidden', '502 Bad Gateway'],
    correctIndex: 1,
    explanation: '304 Not Modified tells the client to reuse its cached copy without re-downloading the body.',
  },
  {
    id: 'mc-7',
    weekRef: 5,
    question: 'Which change makes a custom clickable <div onclick="save()">Register</div> accessible to keyboard and screen-reader users?',
    options: [
      'Change its font to bold.',
      'Replace it with a native semantic <button type="button">Register</button>.',
      'Wrap it in another <div>.',
      'Remove the text inside it.',
    ],
    correctIndex: 1,
    explanation: 'Native <button> elements have built-in focusability, Enter/Space activation, and assistive-tech semantics.',
  },
  {
    id: 'mc-8',
    weekRef: 6,
    question: 'In mobile-first responsive CSS, how should media queries be structured?',
    options: [
      'Write desktop styles first and hide everything on mobile.',
      'Write clean single-column mobile styles as the default, then progressively enhance layout using @media (min-width: ...).',
      'Avoid CSS Grid and Flexbox completely.',
      'Serve 10 MB uncompressed images to all phones.',
    ],
    correctIndex: 1,
    explanation: 'Mobile-first design keeps base styles lightweight and layers multi-column layouts at larger min-width breakpoints.',
  },
  {
    id: 'mc-9',
    weekRef: 7,
    question: 'Why must a web developer still validate user inputs on the server after adding JavaScript validation in the browser?',
    options: [
      'Because attackers can bypass browser JavaScript entirely using curl or modified requests.',
      'Because browsers cannot validate email addresses.',
      'Because JSON does not work with JavaScript.',
      'Because server validation improves CSS animations.',
    ],
    correctIndex: 0,
    explanation: 'Client-side validation is for usability; server-side validation is mandatory for data integrity and security.',
  },
  {
    id: 'mc-10',
    weekRef: 7,
    question: 'When fetching data from a JSON API with async/await, why should you wrap the call in try / catch and check response.ok?',
    options: [
      'Because fetch() only rejects on network failures (not HTTP 404/500), so checking response.ok ensures server errors are caught and shown cleanly.',
      'Because try / catch makes the Wi-Fi faster.',
      'Because async functions cannot return objects otherwise.',
      'Because HTML requires try / catch.',
    ],
    correctIndex: 0,
    explanation: 'fetch() resolves on HTTP 404/500 responses; checking response.ok and catching exceptions handles both network and HTTP errors.',
  },
];

export const MidCourseExam: React.FC = () => {
  const { state, recordMidCourseResult } = useProgress();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="rounded-2xl border border-amber-200 dark:border-amber-900/70 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-slate-900 p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-xs font-bold mb-2">
          <ClipboardCheck className="w-4 h-4" />
          Syllabus Weight: 10% • Covers Weeks 1–7
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Mid-Course Assessment
        </h1>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5">
          Test your understanding of Internet foundations, CIDR subnetting, DNS diagnostics, HTTP/3, TLS 1.3, WCAG accessibility, responsive CSS, and asynchronous JavaScript. Your highest score counts toward your 10% mid-course grade.
        </p>
      </header>

      <QuizEngine
        title="CSC 817 Mid-Course Examination (10 Questions)"
        subtitle="Answer all 10 scenario questions and submit to update your Gradebook."
        questions={MIDCOURSE_QUESTIONS}
        bestScore={state.midCourseBestScore}
        onComplete={recordMidCourseResult}
      />
    </div>
  );
};
