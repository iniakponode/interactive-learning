// Spoken-style MSc Lecturer Lesson Notes for CSC 817 — Weeks 8 to 14 (27 concept cards)
// Keyed by week number -> array of paragraph arrays matching CONCEPTS order in each Week*.tsx

export const LESSON_NOTES_WEEKS_8_TO_14: Record<number, string[][]> = {
  8: [
    // 0: Server Runtime, Routing & Middleware
    [
      'Now we cross over to the server side—the trusted environment you actually control. Unlike browser JavaScript, which any user can inspect or tamper with in DevTools, server code runs on your infrastructure behind network boundaries.',
      'When an HTTP request arrives at a web framework like Flask, FastAPI, or Express, it flows through a clean pipeline. First, middleware intercepts the request to handle cross-cutting concerns: logging request IDs, verifying authentication tokens, enforcing CORS, or parsing JSON bodies.',
      'Next, the router matches the HTTP method and URL path—such as GET /courses/817—extracts path and query parameters, and dispatches to a route handler function. That handler executes business logic, talks to the database, and returns a structured HTTP response with the right status code and headers.',
    ],
    // 1: Server Templates (SSR), Forms & Sessions
    [
      'Before single-page apps existed—and increasingly again today—servers rendered HTML directly using template engines like Jinja2. Server-Side Rendering (SSR) ships ready-to-read HTML on the very first byte, which is fast on low-end phones and great for search engines.',
      'When users submit forms, remember the fundamental trust boundary: client-side HTML5 attributes like required or minlength are purely for convenience. Your server must always re-validate every field type, length, range, and format before touching the database, and auto-escape template variables to prevent XSS.',
      'To maintain authenticated state across stateless HTTP requests, servers issue opaque session IDs stored in HttpOnly, Secure, SameSite cookies—keeping sensitive user roles and permissions safely in server-side session storage rather than trusting hidden form fields.',
    ],
    // 2: MVC Layered Design: Monoliths vs. Microservices
    [
      'As a backend grows beyond a handful of endpoints, putting SQL queries, validation, and HTML rendering inside one giant route function becomes unmaintainable. Layered architectures like MVC (Model–View–Controller) or Route–Service–Repository separate HTTP plumbing from business rules and data persistence.',
      'A classic postgraduate architectural question is monolith versus microservices. A well-structured modular monolith is simpler to develop, test, debug, and deploy—with fast in-process calls and ACID database transactions. Microservices split domains into independently deployable services, helping large teams scale separate bottlenecks, but they introduce network latency, distributed tracing complexity, and partial failure modes.',
      'In practice, start with a clean modular monolith and extract microservices only when clear organizational or scaling evidence justifies the distributed-systems tax.',
    ],
    // 3: Structured Logging, Error Handling & Route Tests
    [
      'In production, print("here") is not observability. Professional backends emit structured JSON logs containing timestamps, request IDs, user context (never passwords or secrets!), latency, and error codes so engineers can search and correlate failures rapidly.',
      'Similarly, centralized error handlers ensure unexpected exceptions return clean JSON or HTML error pages with appropriate 4xx/5xx status codes—never leaking raw stack traces or database table names to end users.',
      'Finally, automated route tests using framework test clients verify both happy paths and failure cases (invalid payloads, missing auth, 404s) on every code change, giving you confidence to refactor without breaking production.',
    ],
  ],
  9: [
    // 0: Relational Modelling & Normalization (1NF -> 3NF)
    [
      'Data outlives every frontend framework you will ever write, so getting your relational schema right pays dividends for years. Relational databases organize facts into tables linked by primary keys and enforced foreign keys.',
      'Normalization systematically eliminates update, insertion, and deletion anomalies. First Normal Form (1NF) ensures atomic column values—no comma-separated lists stuffed into one cell. Second Normal Form (2NF) removes partial dependencies on composite primary keys. Third Normal Form (3NF) removes transitive dependencies so every non-key attribute depends only on the key, the whole key, and nothing but the key.',
      'Combine 3NF with database-level constraints—NOT NULL, UNIQUE, CHECK, and FOREIGN KEY—so invalid data is rejected even if a bug slips past your application code.',
    ],
    // 1: Indexes, Query Plans, Transactions & Parameterized SQL
    [
      'Without an index, finding one student among a million rows forces a full table scan—O(n) disk reads. Adding a B-Tree index on frequently queried columns turns that lookup into O(log n) tree traversal. Always verify with EXPLAIN QUERY PLAN rather than guessing whether the database uses your index, while remembering that extra indexes slightly slow down writes.',
      'When an operation updates multiple rows—like transferring funds or recording an enrollment—wrap it in an ACID transaction (BEGIN, COMMIT, ROLLBACK) so crashes or constraint errors never leave the database half-updated.',
      'And above all: NEVER concatenate user input into a SQL string. Always use parameterized queries (? or $1 placeholders) so the database engine treats user input strictly as data, neutralizing SQL injection completely.',
    ],
    // 2: Connection Pooling & ORMs (Avoiding the N+1 Trap)
    [
      'Opening a fresh TCP and TLS connection to a database server for every HTTP request is expensive. Production servers use connection pools that keep a bounded set of warm connections ready to borrow and return in microseconds.',
      'Object-Relational Mappers (ORMs) like SQLAlchemy or Prisma boost productivity by mapping tables to classes, but they hide a famous performance trap called the N+1 query problem: fetching 100 courses in 1 query, then lazily firing 100 separate queries inside a loop to fetch each course’s instructor.',
      'Catch N+1 traps early by inspecting generated SQL logs and using eager loading (JOIN / selectinload) to fetch related records in 1 or 2 queries instead of 101.',
    ],
    // 3: NoSQL Concepts, Migrations & Backups
    [
      'Relational databases are the default workhorse for structured, transactional data, while NoSQL systems trade strict joins for specialized access patterns: document stores for flexible JSON catalogs, key-value stores like Redis for sub-millisecond caching and rate-limit counters, and wide-column or graph stores for time-series and social networks.',
      'Regardless of engine, never evolve production schemas by running ad-hoc ALTER TABLE commands manually. Use versioned, reversible database migrations tracked in Git.',
      'And remember the operational rule of backups: an untested backup is not a backup. Schedule automated off-site snapshots and periodically test restoring them into a staging environment.',
    ],
  ],
  10: [
    // 0: REST API Design, Idempotency, Pagination & Versioning
    [
      'A clean REST API feels intuitive before a developer even finishes reading the docs. Model URLs around plural resource nouns—like /api/v1/courses—and let HTTP methods express the action: GET to read, POST to create, PUT/PATCH to update, DELETE to remove.',
      'Pay close attention to idempotency: repeating a GET, PUT, or DELETE request should leave the server in the same state, making retries safe over flaky mobile networks. Because POST is not naturally idempotent, payment and booking APIs accept an Idempotency-Key header to prevent accidental double charges.',
      'Never return an unbounded table dump from a list endpoint—always paginate results (offset or cursor pagination) with clear metadata, return accurate status codes (201 Created, 400 Bad Request, 404 Not Found, 409 Conflict), and version breaking changes cleanly via /api/v1/.',
    ],
    // 1: OpenAPI Documentation, SOAP/WSDL & GraphQL
    [
      'An API is a contract between teams. OpenAPI (formerly Swagger) lets you describe every endpoint, schema, status code, and auth requirement in a machine-readable YAML or JSON spec—powering interactive docs, automated contract validation, and typed client SDK generation.',
      'Compare three major API styles: REST is resource-oriented, cache-friendly, and universal across the Web. GraphQL lets clients query exact fields across related graphs in a single request—eliminating over-fetching on mobile apps—at the cost of more complex caching and query-depth protection. SOAP/WSDL is XML-based with strict enterprise contracts, still common in banking and government gateways.',
    ],
    // 2: HTTP Polling vs. Real-Time Push (SSE, WebSockets, Webhooks & MQTT)
    [
      'Standard HTTP is client-initiated: the server cannot speak until asked. Repeatedly polling every second wastes bandwidth and battery. When you need live updates, pick the right push pattern for the job.',
      'Server-Sent Events (SSE) keep a lightweight one-way HTTP stream open from server to browser—ideal for live notifications, stock tickers, or LLM token streaming, with automatic reconnection built in. WebSockets upgrade HTTP into a full-duplex bidirectional channel—ideal for chat apps, collaborative editors, and multiplayer games.',
      'For server-to-server event delivery (like Stripe notifying your backend of a completed payment), use signed Webhooks. For constrained IoT sensors over lossy networks, MQTT provides lightweight publish-subscribe messaging.',
    ],
    // 3: API Resilience: Timeouts, Exponential Backoff & Rate Limiting
    [
      'In distributed systems, networks will fail, slow down, and time out—so resilient APIs are designed for failure from day one.',
      'Always set explicit client timeouts; an infinite wait can exhaust every worker thread in your server. When retrying transient 503 or network errors, use exponential backoff with random jitter so thousands of clients do not slam a recovering server simultaneously in a thundering herd.',
      'On the server side, protect your capacity with rate limiting (such as token-bucket or sliding-window counters) returning HTTP 429 Too Many Requests with a Retry-After header.',
    ],
  ],
  11: [
    // 0: Apache & Nginx: Static Hosting, Virtual Hosts & Reverse Proxies
    [
      'When your application moves from localhost to the public Internet, you rarely expose your Python or Node app server directly to the raw Web. Instead, you place a battle-tested web server like Nginx or Apache in front of it.',
      'Nginx excels with its event-driven, non-blocking architecture: it serves static HTML, CSS, JS, and images directly from disk at blazing speed, routes multiple domain names on one machine via virtual hosts (server blocks), terminates HTTPS/TLS, compresses responses with gzip/Brotli, and reverse-proxies dynamic /api/ requests to upstream application workers with health checks.',
    ],
    // 1: Domains, TLS Certificates, Secrets & Linux Permissions
    [
      'Going live cleanly rests on four operational fundamentals. First, point your domain’s DNS A/AAAA records to your server’s IP. Second, automate free, auto-renewing TLS certificates with Let’s Encrypt (Certbot or Caddy) so HTTPS never expires at 2 a.m.',
      'Third, follow the Twelve-Factor App rule for secrets: NEVER commit API keys, database passwords, or JWT signing secrets into Git! Inject them via environment variables or a managed secret store.',
      'Fourth, apply Linux least privilege: run your web app under a dedicated non-root user account, restrict private keys to chmod 600, and keep your firewall limited to ports 80, 443, and key-only SSH.',
    ],
    // 2: Containers vs. Virtual Machines & Cloud Models
    [
      '"It works on my machine" used to be the bane of software deployment. Containers—like Docker—solve that by packaging your application code, runtime, and exact system libraries into a reproducible, immutable image.',
      'Unlike Virtual Machines, which virtualize full hardware and boot an entire guest OS kernel (taking gigabytes of RAM and tens of seconds), containers share the host Linux kernel via namespaces and cgroups—starting in milliseconds with minimal overhead.',
      'Across cloud models, choose the abstraction level that matches your team: IaaS (raw VMs) gives maximum control, PaaS (App Platform / Render) automates OS patching and deploys, and Serverless/Static Hosting (GitHub Pages / Cloudflare Workers) scales cleanly with minimal operational burden.',
    ],
    // 3: CI/CD Pipelines, Logging, Backups & Rollbacks
    [
      'Manual deployments via SSH are error-prone and stressful. Continuous Integration (CI) automatically runs linters, type checks, and unit tests on every push; Continuous Delivery/Deployment (CD) builds artifacts and promotes passing releases reproducibly.',
      'Pair CI/CD with health-check endpoints (/healthz), centralized logs, automated metrics alerts, and a rehearsed rollback strategy—whether reverting a container tag or blue-green traffic switching—so if a release misbehaves, you can restore service in under a minute.',
    ],
  ],
  12: [
    // 0: CIA Triad & Threat Modelling (STRIDE)
    [
      'Security is not a checklist you bolt on the night before launch; it is an architectural discipline guided by the CIA Triad: Confidentiality (only authorized parties read data), Integrity (data cannot be silently tampered with), and Availability (legitimate users can reliably access the service).',
      'To find weaknesses systematically before attackers do, engineers use threat modelling frameworks like STRIDE—checking each component for Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.',
      'Always conduct security testing ethically and strictly within authorized, synthetic, or owned environments—unauthorized probing of live third-party systems is both unethical and illegal.',
    ],
    // 1: Authentication, Password Hashing, MFA & OAuth/OIDC
    [
      'Authentication proves who a user is, and passwords remain the most common—and most frequently mishandled—credential. Never store plaintext passwords or fast unsalted hashes like MD5 or SHA-256; attackers with GPUs crack billions of fast hashes per second. Always use slow, memory-hard, salted password hashes like Argon2id or bcrypt.',
      'Add Multi-Factor Authentication (MFA)—preferring authenticator apps or passkeys/WebAuthn over SMS—so stolen passwords alone cannot compromise accounts.',
      'For delegated access and single sign-on, understand the distinction: OAuth 2.0 handles authorization (granting scoped API access tokens), while OpenID Connect (OIDC) layers standardized identity authentication (ID tokens) cleanly on top of OAuth 2.0.',
    ],
    // 2: SQLi, XSS, CSRF, CORS & HTTP Security Headers
    [
      'Let’s review the classic OWASP web vulnerabilities and their exact engineering defenses. SQL Injection occurs when user input alters query structure—defeat it 100 percent with parameterized queries. Cross-Site Scripting (XSS) occurs when untrusted text executes as script in another user’s browser—defeat it with context-aware HTML output escaping and a strict Content-Security-Policy (CSP) header.',
      'Cross-Site Request Forgery (CSRF) tricks a logged-in browser into firing an unwanted state-changing request—defeat it with SameSite=Lax/Strict cookies and anti-CSRF tokens.',
      'Finally, lock down browser behavior with explicit HTTP security headers: Strict-Transport-Security (HSTS), Content-Security-Policy, X-Content-Type-Options: nosniff, and narrow CORS allow-lists instead of wildcard origins with credentials.',
    ],
    // 3: Access Control (RBAC / IDOR) & Privacy by Design
    [
      'Broken Access Control consistently ranks #1 in the OWASP Top 10. A classic example is IDOR—Insecure Direct Object Reference—where changing /api/grades/104 to /api/grades/105 reveals another student’s record because the server checked if you were logged in, but forgot to check if you own record 105!',
      'Enforce Role-Based Access Control (RBAC) and object-level ownership checks on EVERY server endpoint, denying by default.',
      'Extend that mindset to Privacy by Design: practice data minimization (collect only what you truly need), encrypt sensitive data in transit and at rest, redact PII from logs, and respect consent and retention policies.',
    ],
  ],
  13: [
    // 0: Cloud/Edge Computing, CDNs, IoT & HTTP/3/IPv6
    [
      'Remember our Week 1 lesson on propagation delay—that light still takes 30 milliseconds to cross an ocean? Edge computing and Content Delivery Networks (CDNs) beat that constraint by moving static assets, cached API responses, and lightweight compute functions to regional Points of Presence physically close to users.',
      'Alongside CDNs, emerging ecosystems combine IPv6 addressing, HTTP/3 over QUIC for loss-resilient mobile connections, and low-power IoT telemetry—pushing intelligence closer to the edge to cut round-trip delay and save backbone bandwidth.',
    ],
    // 1: Progressive Web Apps (PWAs) & Offline Synchronization
    [
      'For millions of learners and mobile users worldwide, connectivity is intermittent rather than always-on. Progressive Web Apps (PWAs) bridge the gap between websites and native apps using a Web App Manifest and a background Service Worker.',
      'A Service Worker acts as a programmable network proxy inside the browser: it precaches the app shell for instant offline startup, serves cached lessons when Wi-Fi drops, and queues user submissions in IndexedDB for background synchronization once connectivity returns—making offline-first engineering a superpower for global usability.',
    ],
    // 2: Tail Latency (p50 vs. p95/p99), Availability & Scalability
    [
      'One of the biggest mistakes in performance reporting is showing only the average (mean) response time. Averages hide miserable user experiences! If 95 requests take 20 ms and 5 requests stall for 2,000 ms, the mean looks modest while 1 in 20 users thinks your app is broken.',
      'Systems researchers therefore report percentiles: p50 (median—the typical experience) alongside tail latency p95 and p99 (the worst 5% and 1% of requests). Tail latency compounds dramatically in distributed fan-out architectures.',
      'When scaling throughput, understand vertical scaling (bigger machine—simple, hits hardware ceiling) versus horizontal scaling (more stateless nodes behind a load balancer—higher availability and elastic capacity).',
    ],
    // 3: Research Methodology: Baselines, Repeatability & Limitations
    [
      'At the MSc level, saying "my new architecture feels faster" is never acceptable—you must prove it with controlled experimental methodology.',
      'Establish a clean baseline (for example, uncached origin vs. cached reverse proxy), control confounding variables (network throttling, payload size, warm-up runs), repeat trials across multiple runs to report variance and p50/p95/p99 distributions, and publish your scripts and environment specs so another researcher can reproduce your numbers.',
      'Equally important in postgraduate scholarship is intellectual honesty: explicitly state threats to validity, synthetic workload limits, and trade-offs rather than cherry-picking favorable runs.',
    ],
  ],
  14: [
    // 0: Full-Stack Integration & Defending Design Decisions
    [
      'Welcome to Week 14—where every layer we studied from Week 1 through Week 13 comes together into a cohesive, production-minded system.',
      'When defending a full-stack architecture, evaluators are not looking for buzzwords; they want to hear clear trade-off reasoning. Why did you choose a modular monolith over microservices? Why did you index those specific SQL columns? How do your caching headers, CSP rules, and parameterized queries work together under load?',
      'A strong capstone ties architecture diagrams, working code, automated security and route tests, and empirical latency measurements into one coherent engineering narrative.',
    ],
    // 1: Structure of an MSc Systems Technical Report
    [
      'A crisp MSc systems report follows a disciplined scientific arc: Abstract, Problem Statement & Requirements, System Architecture (with clear component and data-flow diagrams), Implementation Highlights, Security & Accessibility Audit, Comparative Performance Evaluation (uncached vs. cached p50/p95/p99), Limitations & Future Work, and Reproducibility Instructions.',
      'Keep every claim anchored to evidence—tables, benchmark plots, query plans, and test outputs—so a reader can verify how you built the system and why your conclusions hold.',
    ],
    // 2: Peer Critique & Viva / Defense Readiness
    [
      'During your live demonstration and oral defense (viva), expect examiners to probe beyond the happy path: "What happens if the database goes down?", "How would your system behave under 10× traffic?", "Where could an attacker attempt IDOR or XSS?", and "What would you redesign given another month?"',
      'Rehearse a crisp 5-minute live walkthrough covering user flow, failure handling, security verification, and benchmark evidence—and treat tough questions as opportunities to demonstrate engineering maturity and transparent analysis of trade-offs.',
    ],
  ],
};
