import { WeekMeta } from '../types/course';

export const COURSE_INFO = {
  code: 'CSC 817',
  bridgeCode: 'CSC 815',
  title: 'Internet Technologies',
  level: 'MSc Computer Science',
  credits: 3,
  durationWeeks: 14,
  theoryHours: 30,
  practicalHours: 45,
  weights: {
    labs: 20,
    midCourse: 10,
    capstone: 20,
    finalExam: 50,
  },
};

export const SYLLABUS_WEEKS: WeekMeta[] = [
  {
    week: 1,
    shortTitle: 'Internet & Web Basics',
    title: 'Introduction to the Internet and World Wide Web',
    group: 'Foundations & Protocols',
    summary:
      'Learn how data travels across the world in small packets, why the Internet and the Web are not the same thing, and how ISPs, exchange points, and submarine cables connect your campus to any server.',
    learningOutcome:
      'Trace an end-to-end Internet transaction and distinguish the Web from underlying Internet infrastructure.',
    suggestedPractical:
      'Trace the path from a campus browser to a remote server; compare access technologies and measure round-trip delay.',
    sandboxEngine: 'Protocol Simulator',
    estimatedMinutes: 45,
    references: [
      { label: 'Kurose & Ross — Computer Networking (Ch. 1)' },
      { label: 'Tanenbaum et al. — Computer Networks (6th ed.)' },
      { label: 'MDN: How the Web works', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works' },
    ],
    implemented: false,
  },
  {
    week: 2,
    shortTitle: 'OSI, IP, Subnetting & TCP/UDP',
    title: 'Internet Architecture and Communication Protocols',
    group: 'Foundations & Protocols',
    summary:
      'Understand how the OSI and TCP/IP layers wrap data like envelopes, how IPv4/IPv6 addressing and CIDR subnetting divide networks, and when to choose reliable TCP versus fast UDP.',
    learningOutcome:
      'Explain packet delivery, calculate subnets and justify transport protocol choices.',
    suggestedPractical:
      'Analyse network traffic in a simulator; calculate subnets and compare TCP and UDP behaviour under packet loss.',
    sandboxEngine: 'Protocol Simulator',
    estimatedMinutes: 60,
    references: [
      { label: 'Kurose & Ross — Transport & Network Layers (Ch. 3–4)' },
      { label: 'RFC 4632 — Classless Inter-domain Routing (CIDR)', url: 'https://www.rfc-editor.org/rfc/rfc4632' },
      { label: 'RFC 9293 — Transmission Control Protocol (TCP)', url: 'https://www.rfc-editor.org/rfc/rfc9293' },
    ],
    implemented: false,
  },
  {
    week: 3,
    shortTitle: 'Standards, DNS & Diagnostics',
    title: 'Internet Standards, Services and Diagnostic Tools',
    group: 'Foundations & Protocols',
    summary:
      'See who sets the rules of the Internet (IETF, W3C, ICANN), how DNS turns human-friendly names into IP addresses, and how engineers use dig, ping, traceroute, and curl to fix broken services.',
    learningOutcome:
      'Interpret standards and diagnose common name-resolution and connectivity failures.',
    suggestedPractical:
      'Investigate DNS records, compare cached and uncached lookups, and diagnose a deliberately misconfigured local service.',
    sandboxEngine: 'Protocol Simulator',
    estimatedMinutes: 50,
    references: [
      { label: 'IETF RFC Editor', url: 'https://www.rfc-editor.org/' },
      { label: 'RFC 1034 / 1035 — Domain Names (DNS)', url: 'https://www.rfc-editor.org/rfc/rfc1035' },
      { label: 'W3C Web Standards', url: 'https://www.w3.org/standards/' },
    ],
    implemented: false,
  },
  {
    week: 4,
    shortTitle: 'HTTP/1.1–3, QUIC & TLS 1.3',
    title: 'Web Architecture, HTTP and HTTPS',
    group: 'Foundations & Protocols',
    summary:
      'Explore how browsers and servers talk using URLs, HTTP methods, headers, caching, and cookies—and see how HTTP/2, HTTP/3 (QUIC), and TLS 1.3 make the modern Web faster and encrypted.',
    learningOutcome:
      'Analyse HTTP exchanges and compare protocol versions and security properties.',
    suggestedPractical:
      'Inspect requests and headers, compare caching strategies, and examine TLS 1.3 handshake and certificate details.',
    sandboxEngine: 'Protocol Simulator',
    estimatedMinutes: 55,
    references: [
      { label: 'RFC 9110 — HTTP Semantics', url: 'https://www.rfc-editor.org/rfc/rfc9110' },
      { label: 'RFC 9114 — HTTP/3 & RFC 9000 — QUIC', url: 'https://www.rfc-editor.org/rfc/rfc9114' },
      { label: 'RFC 8446 — TLS 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446' },
    ],
    implemented: false,
  },
  {
    week: 5,
    shortTitle: 'HTML, XML/JSON, DOM & WCAG',
    title: 'Markup Languages and Web Accessibility',
    group: 'Web Standards & Client-Side',
    summary:
      'Write clean, meaningful HTML that works for everyone—including screen-reader and keyboard users—understand the DOM tree, and convert structured data cleanly between XML and JSON.',
    learningOutcome:
      'Create semantic accessible documents and select appropriate structured data representations.',
    suggestedPractical:
      'Build an accessible registration form; validate markup and transform equivalent data between XML and JSON.',
    sandboxEngine: 'Live Web Sandbox',
    estimatedMinutes: 55,
    references: [
      { label: 'MDN HTML & DOM Reference', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
      { label: 'W3C WCAG 2.2 Accessibility Guidelines', url: 'https://www.w3.org/WAI/standards-guidelines/wcag/' },
    ],
    implemented: false,
  },
  {
    week: 6,
    shortTitle: 'Responsive CSS & Multimedia',
    title: 'Responsive Design and Multimedia',
    group: 'Web Standards & Client-Side',
    summary:
      'Master the CSS box model, Flexbox, Grid, and mobile-first media queries, while optimizing images, audio, and captioned video so pages load smoothly even on low-bandwidth connections.',
    learningOutcome:
      'Design responsive multimedia interfaces and evaluate accessibility and bandwidth trade-offs.',
    suggestedPractical:
      'Create a mobile-first multimedia page with captions; compare asset sizes and loading performance under network throttling.',
    sandboxEngine: 'Live Web Sandbox',
    estimatedMinutes: 55,
    references: [
      { label: 'MDN CSS Layout (Flexbox & Grid)', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout' },
      { label: 'MDN Responsive Images & Media', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Responsive_images' },
    ],
    implemented: false,
  },
  {
    week: 7,
    shortTitle: 'JavaScript, Async & Mid-Course',
    title: 'JavaScript and Client-Side Programming',
    group: 'Web Standards & Client-Side',
    summary:
      'Bring web pages to life with modern JavaScript, DOM events, async/await, the Fetch API, and browser storage—and complete your Week 7 Mid-Course Assessment (10%).',
    learningOutcome:
      'Implement interactive asynchronous interfaces and distinguish client validation from server enforcement.',
    suggestedPractical:
      'Build an interactive searchable catalogue using JavaScript and a local JSON endpoint; handle loading and failure states.',
    sandboxEngine: 'Live Web Sandbox',
    estimatedMinutes: 70,
    references: [
      { label: 'MDN JavaScript & Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API' },
      { label: 'MDN Asynchronous JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS' },
    ],
    implemented: false,
  },
  {
    week: 8,
    shortTitle: 'Server-Side Python & MVC',
    title: 'Server-Side Programming and Web Architecture',
    group: 'Server, Data & APIs',
    summary:
      'Step behind the scenes of a web server: build real Python routes, middleware, server-side form validation, and sessions directly in your browser using WebAssembly, and compare MVC, monoliths, and microservices.',
    learningOutcome:
      'Implement a layered server-side application and justify architectural choices.',
    suggestedPractical:
      'Develop a local web application with routes, templates, server validation, sessions and automated route tests.',
    sandboxEngine: 'Pyodide (Python WASM)',
    estimatedMinutes: 65,
    references: [
      { label: 'Flask Documentation', url: 'https://flask.palletsprojects.com/' },
      { label: 'FastAPI Documentation', url: 'https://fastapi.tiangolo.com/' },
    ],
    implemented: false,
  },
  {
    week: 9,
    shortTitle: 'SQL, Indexing & Transactions',
    title: 'Database Programming for the Web',
    group: 'Server, Data & APIs',
    summary:
      'Design clean relational tables (1NF to 3NF), run real SQLite queries in your browser, inspect query plans with indexes, protect data with ACID transactions, and prevent SQL injection using parameterized queries.',
    learningOutcome:
      'Design a persistent data layer and assess integrity, performance and security trade-offs.',
    suggestedPractical:
      'Connect the application to SQLite; implement CRUD, parameterized queries, constraints and transaction tests.',
    sandboxEngine: 'sql.js (SQLite WASM)',
    estimatedMinutes: 65,
    references: [
      { label: 'SQLite Documentation & Query Planner', url: 'https://www.sqlite.org/eqp.html' },
      { label: 'OWASP Query Parameterization', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html' },
    ],
    implemented: false,
  },
  {
    week: 10,
    shortTitle: 'REST, GraphQL & Real-Time',
    title: 'Web Services, APIs and Real-Time Communication',
    group: 'Server, Data & APIs',
    summary:
      'Build clean REST APIs with proper status codes, pagination, idempotency, and OpenAPI docs; compare REST with GraphQL and SOAP; and see how WebSockets, Server-Sent Events (SSE), and MQTT push live updates.',
    learningOutcome:
      'Design interoperable APIs and compare request-response, streaming and publish-subscribe communication.',
    suggestedPractical:
      'Build and document a REST API; test success and error cases and add a local real-time notification demonstration.',
    sandboxEngine: 'Pyodide (Python WASM)',
    estimatedMinutes: 60,
    references: [
      { label: 'OpenAPI Specification', url: 'https://swagger.io/specification/' },
      { label: 'MDN WebSockets & Server-Sent Events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events' },
    ],
    implemented: false,
  },
  {
    week: 11,
    shortTitle: 'Nginx, Hosting, Docker & CI/CD',
    title: 'Web Servers, Hosting and Deployment',
    group: 'Ops, Security & Research',
    summary:
      'Learn how Nginx and Apache serve static files and act as reverse proxies, how TLS certificates, secrets, Linux permissions, containers, CI/CD pipelines, and backups keep real services running reliably.',
    learningOutcome:
      'Configure and publish a service reproducibly and explain hosting and operational trade-offs.',
    suggestedPractical:
      'Configure a reverse proxy with health checks, TLS headers, Linux permissions, logs, and backup/rollback verification.',
    sandboxEngine: 'Protocol Simulator',
    estimatedMinutes: 55,
    references: [
      { label: 'NGINX Beginner’s Guide', url: 'https://nginx.org/en/docs/beginners_guide.html' },
      { label: 'Twelve-Factor App Methodology', url: 'https://12factor.net/' },
    ],
    implemented: false,
  },
  {
    week: 12,
    shortTitle: 'Security, OWASP & Privacy',
    title: 'Internet Security, Privacy and Ethics',
    group: 'Ops, Security & Research',
    summary:
      'Think like a defender: understand CIA triad, threat modelling, password hashing, OAuth/OIDC, and safely test and fix SQL injection, XSS, CSRF, CORS, and security headers in a synthetic sandbox.',
    learningOutcome:
      'Identify threats and demonstrate appropriate safeguards while respecting privacy and authorization.',
    suggestedPractical:
      'Audit an assigned synthetic local application; test access control, input validation and security headers; document mitigations.',
    sandboxEngine: 'Security & Perf Lab',
    estimatedMinutes: 65,
    references: [
      { label: 'OWASP Web Security Testing Guide', url: 'https://owasp.org/www-project-web-security-testing-guide/' },
      { label: 'MDN Web Security & CSP', url: 'https://developer.mozilla.org/en-US/docs/Web/Security' },
    ],
    implemented: false,
  },
  {
    week: 13,
    shortTitle: 'Edge, PWAs & Performance',
    title: 'Emerging Technologies, Performance and Research',
    group: 'Ops, Security & Research',
    summary:
      'Explore CDNs, edge computing, IoT, and offline-first PWAs, then run controlled caching experiments to measure median (p50) vs. tail latency (p95/p99), throughput, and research repeatability.',
    learningOutcome:
      'Evaluate emerging architectures through controlled experiments and critically interpret performance evidence.',
    suggestedPractical:
      'Compare cached and uncached responses under controlled latency; report median and tail latency, throughput, limitations and reproducibility.',
    sandboxEngine: 'Security & Perf Lab',
    estimatedMinutes: 60,
    references: [
      { label: 'MDN Progressive Web Apps & Service Workers', url: 'https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps' },
      { label: 'web.dev Core Web Vitals & Performance', url: 'https://web.dev/explore/metrics' },
    ],
    implemented: false,
  },
  {
    week: 14,
    shortTitle: 'Capstone & Final Revision',
    title: 'Project Demonstrations, Research Presentations and Revision',
    group: 'Ops, Security & Research',
    summary:
      'Bring all 14 weeks together: complete your Capstone Project Readiness Studio (20%), export your technical report checklist, and prepare for the 50% final examination with the full-course Mock Exam and flashcards.',
    learningOutcome:
      'Defend design decisions and experimental findings using evidence, reproducible code and critical analysis.',
    suggestedPractical:
      'Demonstrate a deployed prototype, present comparative measurements and security tests, submit source code, setup instructions and technical report.',
    sandboxEngine: 'Capstone Studio',
    estimatedMinutes: 60,
    references: [
      { label: 'Full CSC 817 / CSC 815 Syllabus Rubric' },
      { label: 'IETF RFCs 9110, 9114, 9000, 8446', url: 'https://www.rfc-editor.org/' },
    ],
    implemented: false,
  },
];

export const CAPSTONE_RUBRIC_CRITERIA = [
  { id: 'arch', title: 'System Architecture Diagram', description: 'Clear client, reverse proxy, application server, and database diagram with architectural trade-offs explained.' },
  { id: 'a11y', title: 'Accessible & Responsive UI', description: 'Semantic HTML, keyboard navigation, WCAG contrast/labels, and mobile-first low-bandwidth support.' },
  { id: 'server', title: 'Layered Server & Validation', description: 'Clean routing, server-side input validation, sessions/auth, and structured error handling.' },
  { id: 'db', title: 'Normalized Database & Parameterized SQL', description: 'Schema with keys/constraints, indexes, transactions, and 100% parameterized queries.' },
  { id: 'api', title: 'Documented REST API', description: 'Consistent resource routes, HTTP status codes, pagination, and OpenAPI specification.' },
  { id: 'deploy', title: 'Reproducible Deployment Guide', description: 'Nginx/Apache reverse proxy config, TLS, environment variables, health checks, and backup/rollback steps.' },
  { id: 'security', title: 'Security & Privacy Audit', description: 'Tests and mitigations for SQLi, XSS, CSRF, CORS, security headers, and data minimization.' },
  { id: 'perf', title: 'Comparative Performance Evaluation', description: 'Controlled uncached vs. cached experiment reporting p50/p95/p99 latency, throughput, and limitations.' },
];
