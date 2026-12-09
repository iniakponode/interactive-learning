export interface WebAnimStep {
  label: string;
  nodes: string[];
  active: number;
  detail: string;
  spec?: string;
}

export interface WebAnimationSpec {
  id: string;
  title: string;
  steps: WebAnimStep[];
}

export const WEB_WEEK_ANIMATIONS: Record<number, WebAnimationSpec> = {
  1: {
    id: 'web-w1-tcp-dns',
    title: 'DNS Lookup & TCP 3-Way Handshake Lifecycle',
    steps: [
      { label: '1. DNS Resolution', nodes: ['Browser Query', 'Recursive Resolver', 'Authoritative NS', 'IP: 93.184.216.34'], active: 0, detail: 'Before any HTTP packet can leave, DNS translates the human hostname into a routable IP address (cached by TTL).', spec: 'UDP/53 or DoH/443' },
      { label: '2. TCP SYN → Server', nodes: ['Client SYN (seq=x)', 'Network Route', 'Server Port 443', 'Listen State'], active: 1, detail: 'The client sends a SYN segment to initiate a reliable, ordered byte stream.', spec: 'RFC 9293 · 1 RTT' },
      { label: '3. SYN-ACK ← Server', nodes: ['Client Receives', 'SYN-ACK (y, x+1)', 'Server Allocates', 'Half-Open'], active: 2, detail: 'The server acknowledges the client’s sequence number and sends its own initial sequence number.', spec: 'Congestion Window Init' },
      { label: '4. ACK → Established', nodes: ['Client ACK (y+1)', 'Full-Duplex TCP', 'Ready for TLS/HTTP', 'ESTABLISHED ✓'], active: 3, detail: 'Both sides confirm sequence numbers; reliable, in-order delivery is now active.', spec: 'Guaranteed Ordering + Retransmit' },
    ],
  },
  2: {
    id: 'web-w2-http-evolution',
    title: 'HTTP Evolution: HTTP/1.1 → HTTP/2 Multiplexing → HTTP/3 QUIC',
    steps: [
      { label: '1. HTTP/1.1 HoL Block', nodes: ['Req 1 (Slow)', 'Req 2 Waits!', 'Req 3 Waits!', '6 TCP Conns Hack'], active: 0, detail: 'HTTP/1.1 processes one active response per TCP connection, causing application-level head-of-line blocking.', spec: 'Text Headers · RFC 9112' },
      { label: '2. HTTP/2 Streams', nodes: ['Single TCP Conn', 'Binary Frames', 'Stream 1 + 3 + 5', 'HPACK Headers'], active: 1, detail: 'HTTP/2 interleaves multiple concurrent request/response streams over one TCP connection.', spec: 'RFC 9113 · Binary Framing' },
      { label: '3. TCP Packet Loss Stall', nodes: ['1 Lost TCP Pkt', 'All H2 Streams Stall', 'TCP Wait Retransmit', 'Transport HoL!'], active: 2, detail: 'Even with HTTP/2 multiplexing, a single lost TCP packet stalls every stream sharing that connection.', spec: 'Transport-Layer HoL Blocking' },
      { label: '4. HTTP/3 over QUIC', nodes: ['UDP + QUIC', 'Independent Streams', 'Built-in TLS 1.3', '0-RTT Resume ✓'], active: 3, detail: 'HTTP/3 runs over QUIC (UDP), isolating packet loss to a single stream and merging transport + TLS handshakes.', spec: 'RFC 9114 · QUIC/UDP' },
    ],
  },
  3: {
    id: 'web-w3-crp',
    title: 'Browser Critical Rendering Path (HTML/CSS → Pixels)',
    steps: [
      { label: '1. Parse HTML → DOM', nodes: ['HTML Bytes', 'Tokenize Tags', 'DOM Tree', 'Semantic Nodes'], active: 0, detail: 'The HTML parser streams bytes incrementally into a tree of Document Object Model (DOM) nodes.', spec: 'Incremental Parsing' },
      { label: '2. Parse CSS → CSSOM', nodes: ['CSS Stylesheets', 'Cascade & Rules', 'CSSOM Tree', 'Render-Blocking'], active: 1, detail: 'CSS is render-blocking because the browser cannot paint safely until computed styles are resolved.', spec: 'Specificity + Inheritance' },
      { label: '3. Render Tree & Layout', nodes: ['DOM + CSSOM', 'Skip display:none', 'Compute Boxes', 'Layout / Reflow'], active: 2, detail: 'The browser merges visible nodes into the Render Tree and calculates exact (x, y, w, h) geometry.', spec: 'Avoid Forced Layout Thrashing' },
      { label: '4. Paint & GPU Composite', nodes: ['Raster Layers', 'GPU Composite', 'transform/opacity', '60fps Frame ✓'], active: 3, detail: 'Animating transform/opacity skips Layout & Paint and runs directly on the GPU compositor thread.', spec: '16.6ms Frame Budget' },
    ],
  },
  4: {
    id: 'web-w4-css-layout',
    title: 'Modern Responsive CSS: Cascade, Flexbox, Grid & Container Queries',
    steps: [
      { label: '1. Cascade & Specificity', nodes: ['Origin & Layers', 'ID > Class > Tag', 'Source Order', 'Computed Value'], active: 0, detail: 'CSS resolves conflicting declarations deterministically via Cascade Layers, specificity, and order.', spec: '(a, b, c) Specificity Tuple' },
      { label: '2. 1D Flexbox Flow', nodes: ['Main Axis', 'Cross Axis', 'flex-wrap / gap', 'Navbars & Toolbars'], active: 1, detail: 'Flexbox distributes space dynamically along a single primary axis (row or column).', spec: '1-Dimensional Layout' },
      { label: '3. 2D CSS Grid', nodes: ['Rows & Columns', 'auto-fit minmax()', 'Named Areas', 'Page Shells'], active: 2, detail: 'CSS Grid aligns items simultaneously across both rows and columns without fragile float hacks.', spec: '2-Dimensional Layout' },
      { label: '4. Container Queries', nodes: ['container-type', 'Measure Parent Box', 'Component Adapts', 'True Modularity ✓'], active: 3, detail: 'Components adapt to their parent container width rather than only the global viewport.', spec: '@container (min-width: ...)' },
    ],
  },
  5: {
    id: 'web-w5-a11y',
    title: 'Web Accessibility (WCAG 2.2) & Semantic DOM Pipeline',
    steps: [
      { label: '1. Semantic Landmarks', nodes: ['<header>/<nav>', '<main>/<article>', 'Native <button>', 'Keyboard Ready'], active: 0, detail: 'Native semantic HTML provides built-in keyboard activation and screen-reader landmarks for free.', spec: 'First Rule of ARIA' },
      { label: '2. Accessibility Tree', nodes: ['DOM Nodes', 'Computed Role', 'Accessible Name', 'ARIA States'], active: 1, detail: 'Browsers expose an Accessibility Tree to assistive technologies (NVDA, VoiceOver, JAWS).', spec: 'aria-selected / aria-live' },
      { label: '3. Keyboard & Focus', nodes: ['Skip Link', 'Tab Order', ':focus-visible', 'No Focus Traps'], active: 2, detail: 'Every interactive control must be reachable and clearly highlighted using keyboard Tab/Enter/Escape alone.', spec: 'WCAG 2.2 AA Focus' },
      { label: '4. Contrast & Motion', nodes: ['Text ≥ 4.5:1', 'Large ≥ 3:1', 'prefers-reduced-motion', 'Inclusive UI ✓'], active: 3, detail: 'Verifying colour contrast ratios and respecting reduced-motion preferences ensures usable design for all.', spec: 'POUR Principles' },
    ],
  },
  6: {
    id: 'web-w6-event-loop',
    title: 'JavaScript Event Loop: Call Stack, Microtasks & Macrotasks',
    steps: [
      { label: '1. Synchronous Call Stack', nodes: ['Push main()', 'Run Sync Code', 'Single Thread', 'Pop Frame'], active: 0, detail: 'JavaScript executes synchronous code to completion on a single main thread.', spec: 'Run-to-Completion Semantics' },
      { label: '2. Web APIs Offload', nodes: ['fetch() / Timer', 'Browser C++ Pool', 'Non-Blocking!', 'UI Stays Smooth'], active: 1, detail: 'Timers, network requests, and I/O run outside the JS stack in browser Web APIs.', spec: 'Asynchronous I/O' },
      { label: '3. Drain Microtask Queue', nodes: ['Promise.then()', 'queueMicrotask', 'Runs BEFORE Paint!', 'Highest Priority'], active: 2, detail: 'As soon as the Call Stack empties, the Event Loop drains EVERY queued Promise microtask first.', spec: 'Microtasks > Macrotasks' },
      { label: '4. Macrotask & Render', nodes: ['setTimeout / Click', 'Run 1 Macrotask', 'Paint Frame', 'Next Tick ✓'], active: 3, detail: 'Only after microtasks drain does the browser take one macrotask or paint the next frame.', spec: 'Zero Main-Thread Blocking' },
    ],
  },
  7: {
    id: 'web-w7-spa-state',
    title: 'Component Architecture, Unidirectional State & Mid-Course Synthesis',
    steps: [
      { label: '1. Single Source of Truth', nodes: ['App State Store', 'Immutable Update', 'Props Flow Down', 'Predictable UI'], active: 0, detail: 'Unidirectional data flow keeps UI views a pure function of application state: UI = f(state).', spec: 'Declarative Rendering' },
      { label: '2. Event Triggers Action', nodes: ['User Click/Input', 'Dispatch Action', 'Pure Reducer', 'New State Object'], active: 1, detail: 'User events never mutate DOM nodes ad-hoc; they update state cleanly through explicit transitions.', spec: 'Immutable State Diff' },
      { label: '3. Virtual DOM Reconcile', nodes: ['Diff Old vs New', 'Minimal Patches', 'Update Real DOM', 'Fast Paint'], active: 2, detail: 'Reconciliation applies only the exact DOM mutations needed instead of re-rendering the entire page.', spec: 'Batched DOM Updates' },
      { label: '4. Local Persistence', nodes: ['JSON.stringify()', 'localStorage Sync', 'Offline Ready', 'State Restored ✓'], active: 3, detail: 'Persisting serialized state locally enables instant offline-first resume across refreshes.', spec: 'Web Storage API' },
    ],
  },
  8: {
    id: 'web-w8-backend-mvc',
    title: 'Backend Request Lifecycle: Router, Middleware & Controller',
    steps: [
      { label: '1. Incoming HTTP Request', nodes: ['POST /api/orders', 'Headers + Body', 'TLS Terminated', 'Enter Pipeline'], active: 0, detail: 'The backend server parses the HTTP method, path, headers, and JSON payload.', spec: 'Stateless Request' },
      { label: '2. Middleware Chain', nodes: ['Auth Verify', 'Rate Limiter', 'Schema Validate', 'Pass next()'], active: 1, detail: 'Composable middleware enforces cross-cutting security, logging, and validation before business logic runs.', spec: 'Reject Bad Input Early (400/401/429)' },
      { label: '3. Controller & Service', nodes: ['Domain Logic', 'Query Database', 'Handle Errors', 'Build DTO'], active: 2, detail: 'Controllers stay thin and delegate business rules and data access to testable service layers.', spec: 'Separation of Concerns' },
      { label: '4. Structured Response', nodes: ['Status 201 Created', 'Content-Type JSON', 'Cache Headers', 'Sent to Client ✓'], active: 3, detail: 'Return accurate HTTP status codes and clean JSON schemas without leaking internal stack traces.', spec: 'RFC 9110 Semantics' },
    ],
  },
  9: {
    id: 'web-w9-db-acid',
    title: 'Database B-Tree Indexing, Parameterized Queries & ACID Transactions',
    steps: [
      { label: '1. Parameterized SQL', nodes: ['SELECT ... WHERE ?', 'Bind User Value', 'Zero SQLi Risk!', 'Query Planner'], active: 0, detail: 'Parameterized prepared statements separate SQL syntax from user data, eliminating SQL injection.', spec: 'OWASP A03 Defense' },
      { label: '2. B-Tree Index Seek', nodes: ['Full Scan: O(N)', 'Index Seek: O(log N)', 'Jump to Page', '100× Faster ✓'], active: 1, detail: 'Indexing foreign keys and frequent WHERE columns avoids slow full-table scans.', spec: 'EXPLAIN QUERY PLAN' },
      { label: '3. ACID Transaction', nodes: ['BEGIN', 'Debit Account A', 'Credit Account B', 'Atomic Unit'], active: 2, detail: 'Transactions guarantee all-or-nothing execution even if power fails mid-operation.', spec: 'Atomicity · Consistency · Isolation · Durability' },
      { label: '4. COMMIT or ROLLBACK', nodes: ['All Checks Pass?', 'COMMIT to WAL ✓', 'Else ROLLBACK', 'Data Intact ✓'], active: 3, detail: 'Write-Ahead Logging (WAL) guarantees committed writes survive crashes cleanly.', spec: 'Zero Partial Corruption' },
    ],
  },
  10: {
    id: 'web-w10-realtime-apis',
    title: 'Choosing API Patterns: REST, GraphQL, SSE, WebSockets & Webhooks',
    steps: [
      { label: '1. REST & OpenAPI', nodes: ['GET /api/books', 'HTTP Verbs', 'CDN Cacheable', 'Standard CRUD'], active: 0, detail: 'REST maps resources to URLs and HTTP verbs, leveraging native browser and CDN caching.', spec: 'OpenAPI 3.1 Contract' },
      { label: '2. GraphQL Selective', nodes: ['Typed Schema', 'Query Exact Fields', 'No Over-Fetch', 'Mobile Friendly'], active: 1, detail: 'GraphQL lets clients request only the exact fields needed in a single round-trip.', spec: 'Watch N+1 → DataLoader' },
      { label: '3. SSE vs. WebSockets', nodes: ['SSE: Server→Client', '1-Way HTTP Stream', 'WS: Full-Duplex', '2-Way Chat/Games'], active: 2, detail: 'Use Server-Sent Events for live feeds/notifications; upgrade to WebSockets for low-latency 2-way collaboration.', spec: 'RFC 6455 (WS)' },
      { label: '4. Webhooks & MQTT', nodes: ['Webhook: HTTP POST', 'HMAC Signature', 'MQTT: Pub/Sub', 'IoT Brokers ✓'], active: 3, detail: 'Webhooks push server-to-server events (payments/CI); MQTT connects constrained IoT devices via a broker.', spec: 'Verify Webhook Signatures' },
    ],
  },
  11: {
    id: 'web-w11-security',
    title: 'Web Security Defense-in-Depth: TLS 1.3, Auth & XSS/CSRF Protection',
    steps: [
      { label: '1. TLS 1.3 Encryption', nodes: ['Verify X.509 Cert', 'ECDHE Key Exchange', 'AEAD Encrypted', 'HTTPS + HSTS ✓'], active: 0, detail: 'TLS 1.3 encrypts traffic in transit, prevents tampering, and authenticates the server identity.', spec: 'RFC 8446 · Forward Secrecy' },
      { label: '2. Password & Session Auth', nodes: ['Argon2id Hash', 'HttpOnly Cookie', 'SameSite=Lax', 'Short-Lived JWT'], active: 1, detail: 'Never store plaintext passwords; protect session tokens with HttpOnly, Secure, and SameSite flags.', spec: 'OWASP Auth Cheat Sheet' },
      { label: '3. XSS & CSP Defense', nodes: ['Escape Output', 'Strict CSP Header', 'Block Inline JS', 'No Token Theft'], active: 2, detail: 'Contextual output encoding plus Content-Security-Policy stops injected scripts from executing.', spec: 'Content-Security-Policy' },
      { label: '4. CSRF & Least Privilege', nodes: ['Origin + CSRF Token', 'Server-Side RBAC', 'Audit Logs', 'Defense-in-Depth ✓'], active: 3, detail: 'Always enforce authorization checks server-side on every endpoint — never trust client-hidden buttons.', spec: 'OWASP Top 10' },
    ],
  },
  12: {
    id: 'web-w12-perf-cwv',
    title: 'Web Performance: Caching Layers & Core Web Vitals (LCP, INP, CLS)',
    steps: [
      { label: '1. Multi-Layer Caching', nodes: ['Browser Cache', 'CDN Edge PoP', 'ETag / 304', 'Origin Offload'], active: 0, detail: 'Immutable hashed assets (`Cache-Control: max-age=31536000, immutable`) serve instantly without origin hits.', spec: 'Cache-Control + ETag' },
      { label: '2. Optimize LCP (≤ 2.5s)', nodes: ['Preload Hero', 'AVIF / WebP', 'fetchpriority=high', 'Fast First Paint'], active: 1, detail: 'Largest Contentful Paint measures when the main hero content finishes rendering.', spec: 'Good LCP ≤ 2.5s' },
      { label: '3. Optimize INP (≤ 200ms)', nodes: ['Split Long Tasks', 'Code-Split JS', 'Defer Non-Critical', 'Snappy Clicks'], active: 2, detail: 'Interaction to Next Paint tracks real user responsiveness across the entire page session.', spec: 'Good INP ≤ 200ms' },
      { label: '4. Zero CLS (≤ 0.1)', nodes: ['Explicit width/height', 'font-display: swap', 'Reserve Ad/Img Space', 'Zero Jumps ✓'], active: 3, detail: 'Reserving layout dimensions prevents jarring visual layout shifts as images and fonts load.', spec: 'Good CLS ≤ 0.1' },
    ],
  },
  13: {
    id: 'web-w13-cicd-cloud',
    title: 'Modern Deployment: CI/CD Pipeline, Containers & Edge Observability',
    steps: [
      { label: '1. Commit & CI Gate', nodes: ['git push main', 'Lint + Typecheck', 'Unit/E2E Tests', 'Fail Fast ✓'], active: 0, detail: 'Automated checks catch regressions before code ever reaches production users.', spec: 'Continuous Integration' },
      { label: '2. Reproducible Build', nodes: ['Immutable Artifact', 'Docker / Static Dist', 'Zero Drift', 'Signed Release'], active: 1, detail: 'Packaging identical build artifacts guarantees staging matches production.', spec: '12-Factor App' },
      { label: '3. Edge / Blue-Green Rollout', nodes: ['Deploy Standby', 'Health Probe 200', 'Switch Traffic', 'Instant Rollback'], active: 2, detail: 'Zero-downtime rollouts verify health before shifting live traffic and allow instant rollback.', spec: 'Zero-Downtime CD' },
      { label: '4. Telemetry & Alerts', nodes: ['Structured Logs', 'Latency p95/p99', 'Error Budget SLO', 'Observed ✓'], active: 3, detail: 'Observability tracks real latency percentiles and error rates so teams detect issues proactively.', spec: 'Logs · Metrics · Traces' },
    ],
  },
  14: {
    id: 'web-w14-capstone',
    title: 'Capstone Architecture Defense: Low-Bandwidth Resilient Web System',
    steps: [
      { label: '1. Architecture Diagram', nodes: ['Offline-First UI', 'Cached API Layer', 'Indexed DB / SQL', 'Clear Boundaries'], active: 0, detail: 'Present clear system boundaries showing how client, edge cache, API, and database interact.', spec: 'System Design Rubric' },
      { label: '2. Security & A11y Proof', nodes: ['HTTPS + CSP', 'AuthZ Verified', 'WCAG 2.2 AA', 'Audited ✓'], active: 1, detail: 'Demonstrate concrete security headers, validation, and keyboard/screen-reader accessibility.', spec: 'Production Readiness' },
      { label: '3. Performance Evidence', nodes: ['Lighthouse Audit', 'LCP / INP / CLS', 'Payload Budget', 'Measured ✓'], active: 2, detail: 'Back up engineering claims with measured load times, bundle budgets, and low-bandwidth tests.', spec: 'Evidence-Based Defense' },
      { label: '4. Limitations & Future', nodes: ['Trade-Off Matrix', 'Known Bottlenecks', 'Scaling Path', 'MSc Defense ✓'], active: 3, detail: 'Honest analysis of architectural trade-offs and scaling limits defines postgraduate mastery.', spec: 'Capstone Rubric (20%)' },
    ],
  },
};
