import type { Diagram } from "../components/common/ConceptDiagram";

// The figures follow the concept card order for each week.
export const CONCEPT_DIAGRAMS: Record<number, Diagram[]> = {
  1: [
    {
      title: "Network, application and access boundary",
      caption: "The same network protocols can support both public and private services.",
      headers: ["Term","What it provides","Example"],
      rows: [
        ["Internet","Connectivity among networks","Router forwards an IP packet"],
        ["Web","Documents and applications over HTTP","Browser requests a page"],
        ["Intranet","Internal access","Staff-only portal"],
        ["Extranet","Selected outside access","Partner signs in to a shared service"],
      ],
    },
    {
      title: "How two callers share a link",
      caption: "A circuit reserves capacity. A packet link can serve another sender whenever one sender has no packets queued.",
      headers: ["Two senders","How the link is used"],
      rows: [
        ["Reserved circuit","Each sender keeps its allocation while idle."],
        ["Packet switching","Packets from different senders take turns on the link."],
      ],
    },
    {
      title: "Where time goes along one hop",
      caption: "For a 1,500-byte packet on a 10 Mb/s link, transmission is 1.2 ms. Across 6,000 km of fibre at 200,000 km/s, propagation is 30 ms.",
      steps: ["Process packet header","Wait in the output queue","Transmit 12,000 bits","Signal propagates along the link"],
    },
    {
      title: "How a local exchange can shorten the path",
      caption: "When two providers peer at the same exchange, eligible traffic can cross directly there. Actual paths depend on routing policy.",
      steps: ["Campus client","Campus internet provider","Regional exchange","Service provider","Server"],
    },
  ],
  2: [
    {
      title: "Headers added on the way down",
      caption: "The receiving side removes the headers in reverse order. This example uses HTTP over TCP with IP and Ethernet.",
      steps: ["HTTP message","TCP segment","IP packet","Ethernet frame"],
    },
    {
      title: "Split one IPv4 block in two",
      caption: "Increasing the prefix from /24 to /25 divides the block into two equal address ranges.",
      headers: ["Subnet","Network address","Address range"],
      rows: [
        ["First /25","192.0.2.0","192.0.2.0–127"],
        ["Second /25","192.0.2.128","192.0.2.128–255"],
      ],
    },
    {
      title: "Who decides the next step?",
      caption: "A packet can pass through several of these functions on its path. Each answers a different local or routing question.",
      headers: ["Function","Question it answers"],
      rows: [
        ["ARP / IPv6 neighbour discovery","Which link-layer address reaches the local next hop?"],
        ["NAT","What translated address or port is used?"],
        ["BGP","Which route to a destination prefix is selected across networks?"],
      ],
    },
    {
      title: "Choose a transport contract",
      caption: "An application using UDP can add its own reliability when needed. TCP supplies a reliable byte stream to the application.",
      headers: ["Transport","Delivery model","Typical fit"],
      rows: [
        ["TCP","Ordered bytes with retransmissions","File transfer and HTTP/2"],
        ["UDP","Independent datagrams; delivery not guaranteed","DNS queries and transports such as QUIC"],
      ],
    },
  ],
  3: [
    {
      title: "Find the right kind of technical specification",
      caption: "Standards bodies overlap in what they support. This table gives examples of where students can look.",
      headers: ["Organisation","Example type of work"],
      rows: [
        ["IETF","Internet protocol specifications such as HTTP RFCs"],
        ["W3C","Web accessibility guidance such as WCAG"],
        ["IEEE","Networking standards such as Ethernet and Wi-Fi"],
      ],
    },
    {
      title: "Lookup when the resolver has no cached answer",
      caption: "The application asks its configured resolver. The resolver follows referrals until it gets an answer or an error.",
      steps: ["Ask the recursive resolver","Query a root server","Follow the top-level-domain referral","Ask the authoritative server","Return the address and cache as allowed"],
    },
    {
      title: "Four messages that allocate an IPv4 lease",
      caption: "The server offers settings, the client requests the offer, and the server confirms the lease.",
      steps: ["Discover","Offer","Request","Acknowledge"],
    },
    {
      title: "Pick a tool for the question",
      caption: "Start with the layer you are trying to diagnose. For example, a successful ping does not prove that HTTPS works.",
      headers: ["Question","Protocol or diagnostic"],
      rows: [
        ["Can the name be resolved?","DNS lookup with dig"],
        ["What response does the service give?","HTTP request with curl"],
        ["Can I transfer a file over SSH?","SFTP"],
        ["How do I access messages stored on the mail server?","IMAP"],
      ],
    },
  ],
  4: [
    {
      title: "What counts as the same origin?",
      caption: "The reference origin is https://example.org on port 443. The path is not part of the origin.",
      headers: ["Compared URL","Same origin?","Reason"],
      rows: [
        ["https://example.org/about","Yes","Same scheme, host and effective port"],
        ["http://example.org/","No","Scheme changes"],
        ["https://api.example.org/","No","Host changes"],
        ["https://example.org:8443/","No","Port changes"],
      ],
    },
    {
      title: "Revalidate a cached response",
      caption: "The client can reuse the stored body after a 304 response. A changed representation can arrive in a new 200 response.",
      steps: ["First GET receives a response with ETag","Stored response becomes stale","Client sends If-None-Match","Server returns 304 or a new response"],
    },
    {
      title: "How the HTTP versions carry requests",
      caption: "The HTTP meaning of a GET request stays familiar. The way messages share the connection changes.",
      headers: ["Version","Main transport","Parallel requests"],
      rows: [
        ["HTTP/1.1","TCP","Browsers often use several connections"],
        ["HTTP/2","TCP","Streams multiplexed over one connection"],
        ["HTTP/3","QUIC over UDP","QUIC carries separate streams"],
      ],
    },
    {
      title: "Set up HTTPS before sending the request",
      caption: "This is a typical authenticated TLS 1.3 handshake. A reverse proxy may be the TLS endpoint the browser sees.",
      steps: ["Client proposes TLS settings and key share","Endpoint responds with key share and authentication","Peers verify and complete the handshake","HTTP runs over the encrypted connection"],
    },
  ],
  5: [
    {
      title: "From HTML elements to a page landmark",
      caption: "A browser builds a tree of elements. A screen reader can use meaningful landmarks and headings to help a user navigate.",
      steps: ["Document","body","main landmark","h1 page heading"],
    },
    {
      title: "Check a page using the four WCAG principles",
      caption: "Use these checks alongside keyboard testing and appropriate assistive technology.",
      headers: ["Principle","Example check"],
      rows: [
        ["Perceivable","Images have meaningful alternatives"],
        ["Operable","All controls work with a keyboard"],
        ["Understandable","Fields have clear labels and error messages"],
        ["Robust","Controls expose the correct name and role"],
      ],
    },
    {
      title: "Validate XML, then transform it",
      caption: "A namespace identifies the vocabulary, a schema checks the structure, and a stylesheet can generate a new document.",
      steps: ["Read the source XML","Identify namespace-qualified elements","Validate against an XSD","Transform with XSLT into HTML"],
    },
    {
      title: "Choose a data format by what it must represent",
      caption: "Both formats can carry structured data. Choose according to the consuming systems and document needs.",
      headers: ["Requirement","A typical fit"],
      rows: [
        ["Compact API objects and arrays","JSON"],
        ["Namespaces and document markup","XML"],
        ["Validate structure","JSON Schema for JSON; XSD for XML"],
      ],
    },
  ],
  6: [
    {
      title: "Read the box model from inside out",
      caption: "For the default content-box model, padding and borders are added to the specified width. Margin separates the box from its neighbours.",
      steps: ["Content","Padding","Border","Margin"],
    },
    {
      title: "Choose a layout for the job",
      caption: "Start from a one-column layout and add complexity when the content has enough space.",
      headers: ["Layout task","Tool","Reason"],
      rows: [
        ["Align toolbar items","Flexbox","One main axis"],
        ["Arrange course cards in rows and columns","Grid","Two axes"],
        ["Enable two columns when there is room","Media query","Apply rule at a chosen viewport width"],
      ],
    },
    {
      title: "Compare graphics by their source representation",
      caption: "Compression and format are separate decisions. For a photo, tune the format and quality after choosing raster.",
      headers: ["Asset","Representation","Suitable use"],
      rows: [
        ["PNG or JPEG","Pixels at a resolution","Photo or screenshot"],
        ["SVG","Shapes and paths","Logos and scalable line drawings"],
      ],
    },
    {
      title: "Choose the next video segment",
      caption: "The player updates its choice using measured throughput and available buffer. A lower bitrate typically needs less data.",
      steps: ["Read the manifest","Estimate bandwidth and check the buffer"],
      outcomes: [
        { condition: "Limited bandwidth or low buffer", result: "Request a lower-bitrate segment" },
        { condition: "Sustained bandwidth and healthy buffer", result: "Consider a higher-bitrate segment" },
      ],
    },
  ],
  7: [
    {
      title: "A click travels to a handler",
      caption: "Most click events bubble from the target up the tree. A handler on the list can use the target to identify the selected button.",
      steps: ["User clicks a list button","Dispatch reaches the target","Event bubbles toward the list","List handler acts on the button"],
    },
    {
      title: "Handle each outcome of fetch",
      caption: "fetch can resolve with HTTP errors such as 404. Check response.ok before parsing a success body.",
      steps: ["Start fetch","Wait for its response"],
      outcomes: [
        { condition: "HTTP success", result: "Parse the body and render the data" },
        { condition: "HTTP error or network failure", result: "Show an error or offer a retry" },
      ],
    },
    {
      title: "Match browser storage to its lifetime",
      caption: "Keep sensitive data out of script-readable storage unless the security design explicitly calls for it.",
      headers: ["Storage","Lifetime/use"],
      rows: [
        ["sessionStorage","Data for the current tab session"],
        ["localStorage","Small data that persists across visits"],
        ["IndexedDB","Larger structured data and offline records"],
        ["HttpOnly cookie","Sent to the server under cookie rules; JavaScript cannot read its value"],
      ],
    },
    {
      title: "Add enhancement to an ordinary form",
      caption: "Start with an HTML form that works on its own. Give script-assisted behaviour a clear fallback.",
      steps: ["User submits an HTML form","Server handles a normal request","Optional JavaScript submits asynchronously","Render inline feedback on success"],
    },
  ],
  8: [
    {
      title: "Trace a server request",
      caption: "Middleware can act before and after the handler. The router selects the handler using a method and path.",
      steps: ["Client sends GET /courses","Middleware adds request context","Router selects the courses handler","Handler returns a response"],
    },
    {
      title: "Render a page using session state",
      caption: "The session identifier connects a request to server-side state in this example. The server must verify the session on each request.",
      steps: ["Browser sends session cookie","Server checks session","Template receives allowed data","Server renders HTML"],
    },
    {
      title: "Responsibilities in a server application",
      caption: "These parts can run within one deployable application. Splitting them into services adds network communication.",
      headers: ["Part","Responsibility","Example"],
      rows: [
        ["Controller","Handle request and choose action","Read course ID"],
        ["Model or service","Apply rules and load data","Check enrolment"],
        ["View","Present the result","Render course details"],
      ],
    },
    {
      title: "Use tests and logs to connect a failure to a request",
      caption: "Use a correlation identifier and keep sensitive data out of logs.",
      headers: ["Case","Expected response","Useful evidence"],
      rows: [
        ["Valid course ID","200","Request ID and duration"],
        ["Unknown course ID","404","Route and status"],
        ["Unexpected server failure","500","Request ID and server-side error category"],
      ],
    },
  ],
  9: [
    {
      title: "Split repeated enrolment facts into related tables",
      caption: "The enrolment table links students and courses. Names and titles live once in their own tables.",
      headers: ["Table","Fields","Role"],
      rows: [
        ["Student","student_id, name","Identifies a student"],
        ["Course","course_id, title","Identifies a course"],
        ["Enrolment","student_id, course_id","Links the two keys"],
      ],
    },
    {
      title: "From a parameter to a database result",
      caption: "Keep values separate from the SQL text. An index can help locate matching rows. A transaction controls which changes commit together.",
      steps: ["Prepare a query with a placeholder","Bind the value as a parameter","Database chooses a plan","Return rows or complete the transaction"],
    },
    {
      title: "Count queries before choosing a loading strategy",
      caption: "For a list of ten courses, avoid issuing a separate query for each course when batching meets the need.",
      headers: ["Approach","Typical query count"],
      rows: [
        ["Load courses then load each instructor separately","1 + 10"],
        ["Load courses and batch the instructor IDs","2"],
        ["Join suitable tables in one query","1"],
      ],
    },
    {
      title: "Verify that recovery actually works",
      caption: "Keep a backup and a documented migration history. Test a restore into a separate environment before relying on it.",
      steps: ["Create a backup","Restore into a rehearsal environment","Apply the migration","Check expected data and queries"],
    },
  ],
  10: [
    {
      title: "Predict the effect of repeating an API request",
      caption: "Idempotency concerns the intended server-side effect after repeating a request. Responses can still differ.",
      headers: ["Action","HTTP example","Effect of repeating"],
      rows: [
        ["Read a list","GET /courses?page=2","No intended state change"],
        ["Replace a record","PUT /courses/42","Same final representation"],
        ["Create a record","POST /courses","May create another record"],
      ],
    },
    {
      title: "Find the contract for an interface",
      caption: "These approaches expose different interaction and description styles.",
      headers: ["Interface","Where to see its contract"],
      rows: [
        ["REST API described by OpenAPI","Paths, operations and schemas"],
        ["SOAP service described by WSDL","Operations and message definitions"],
        ["GraphQL API","Schema types and fields"],
      ],
    },
    {
      title: "Choose how updates reach a receiver",
      caption: "Decision factors include direction, whether the connection stays open and who starts it.",
      headers: ["Pattern","Update path"],
      rows: [
        ["Polling","Client requests updates periodically"],
        ["SSE","Server sends events over a client-opened HTTP connection"],
        ["WebSocket","Both sides send over an open connection"],
        ["Webhook","Producer sends an HTTP request to a receiver"],
        ["MQTT","Publishers and subscribers exchange messages through a broker"],
      ],
    },
    {
      title: "Decide whether a request can be retried",
      caption: "Limit retries and use backoff with jitter. Follow Retry-After when the service supplies it.",
      steps: ["Request fails","Check the failure and whether repeating is safe"],
      outcomes: [
        { condition: "Transient and safe to retry", result: "Wait before the next attempt" },
        { condition: "Permanent error or unsafe to repeat", result: "Stop and report the failure" },
      ],
    },
  ],
  11: [
    {
      title: "Static file or upstream request?",
      caption: "The server can serve files directly or forward application requests. The browser uses the same public host.",
      steps: ["Accept the request","Match the host and route"],
      outcomes: [
        { condition: "Static asset path", result: "Read and return the file" },
        { condition: "Application path", result: "Forward to the upstream service" },
      ],
    },
    {
      title: "From a hostname to a secure service",
      caption: "DNS locates the endpoint and the certificate authenticates the hostname. File permissions restrict who can read server secrets.",
      steps: ["Resolve the hostname","Connect to the TLS endpoint","Verify the certificate for that name","Route the request to the service"],
    },
    {
      title: "Compare the isolation models",
      caption: "An application inside a container often shares a host kernel. A virtual machine has a guest operating system.",
      headers: ["Unit","What it carries","Isolation boundary"],
      rows: [
        ["Container","Application and dependencies","OS process isolation"],
        ["Virtual machine","Application and guest OS","Virtual hardware boundary"],
      ],
    },
    {
      title: "Ship a tested build and measure its health",
      caption: "Keep a known-good release and a tested restore or rollback process. Some schema changes require a forward fix.",
      steps: ["Build and test","Deploy and observe health checks"],
      outcomes: [
        { condition: "Healthy", result: "Continue serving the release" },
        { condition: "Unhealthy", result: "Stop rollout and use the recovery plan" },
      ],
    },
  ],
  12: [
    {
      title: "Map a threat to a security property",
      caption: "Use a data-flow diagram to mark trust boundaries, then review each boundary for threats.",
      headers: ["Property","Question","Control example"],
      rows: [
        ["Confidentiality","Who can read student records?","Restrict access and encrypt in transit"],
        ["Integrity","Who can change marks?","Validate and audit updates"],
        ["Availability","Can the portal keep serving requests?","Capacity planning and recovery tests"],
      ],
    },
    {
      title: "Authenticate a user through an identity provider",
      caption: "OpenID Connect adds an identity layer to OAuth 2.0. The app validates tokens before establishing the user session.",
      steps: ["App starts sign-in","Identity provider authenticates user, with MFA if required","App receives and validates the response","App establishes its session"],
    },
    {
      title: "Match the defensive control to the boundary",
      caption: "Use controls together. CORS is a browser cross-origin policy and does not replace server-side authorization.",
      headers: ["Boundary","Defence"],
      rows: [
        ["Input to SQL","Bind values with parameterized queries"],
        ["Untrusted text to HTML","Encode output for its context"],
        ["Cross-site form reaching a state-changing route","Verify CSRF protection"],
        ["Browser reading a response from another origin","Set an explicit CORS policy"],
      ],
    },
    {
      title: "Check action and record access before returning data",
      caption: "Role permissions say what actions are allowed. A record-specific check still determines which records this user may access.",
      steps: ["Identify the signed-in user","Check permission for the action","Check access to the requested record","Return only the fields needed"],
    },
  ],
  13: [
    {
      title: "Where a request can be served",
      caption: "An edge cache may serve reusable data near the client. Cache misses are forwarded to the origin.",
      steps: ["User or device sends a request","Nearest eligible edge location checks its cache"],
      outcomes: [
        { condition: "Cache hit", result: "Return the cached response" },
        { condition: "Cache miss", result: "Fetch from the origin" },
      ],
    },
    {
      title: "Handle the same PWA request online or offline",
      caption: "A service worker can return cached content according to its strategy. Queue eligible writes and resolve conflicts after reconnecting.",
      steps: ["Service worker intercepts a request","Check connectivity and cache"],
      outcomes: [
        { condition: "Online", result: "Fetch or revalidate according to policy" },
        { condition: "Offline", result: "Return eligible cached content or queue a supported write" },
      ],
    },
    {
      title: "Read tail latency alongside the median",
      caption: "A fast median can hide slow cases. Compare percentiles measured under the same load and workload.",
      headers: ["Metric","Example","Meaning"],
      rows: [
        ["p50","80 ms","About half of requests finish by this time"],
        ["p95","500 ms","About 95% finish by this time"],
        ["p99","1,200 ms","About 99% finish by this time"],
      ],
    },
    {
      title: "Compare a change with a repeatable baseline",
      caption: "Hold the workload and measurement method constant. Record the environment and sources of variation.",
      steps: ["Define the baseline and workload","Measure baseline over repeated runs","Change one main factor","Compare results and explain limits"],
    },
  ],
  14: [
    {
      title: "Trace a full-stack action end to end",
      caption: "At each hop, describe what the component checks, what it returns and how you observe a failure.",
      steps: ["Browser submits form","API validates request and permissions","Database applies the transaction","API returns the result","Browser shows confirmation"],
    },
    {
      title: "Map each report section to evidence",
      caption: "Organise the report so someone can reproduce the study from your description.",
      headers: ["Section","Evidence to include"],
      rows: [
        ["Design","System structure and reasons for decisions"],
        ["Method","Workload, environment and measurement procedure"],
        ["Results","Numbers, charts and comparison with baseline"],
        ["Limitations","Scope, assumptions and threats to validity"],
      ],
    },
    {
      title: "Defend a decision with evidence",
      caption: "A strong answer ties the choice to a requirement, uses measured evidence and names a trade-off.",
      steps: ["State the decision","Explain the relevant requirement","Show one test or measurement","Name a limitation or alternative"],
    },
  ],
};
