// Spoken-style MSc Lecturer Lesson Notes for CSC 817 — Weeks 1 to 7 (28 concept cards)
// Keyed by week number -> array of paragraph arrays matching CONCEPTS order in each Week*.tsx

export const LESSON_NOTES_WEEKS_1_TO_7: Record<number, string[][]> = {
  1: [
    // 0: Internet vs. World Wide Web (and Intranets / Extranets)
    [
      'Good morning, everyone. Before we dive deeper into distributed systems and network architecture, I want to draw a crisp boundary between four terms that get conflated constantly, even in professional technical environments: the Internet, the World Wide Web, intranets, and extranets.',
      'The easiest way to keep the architecture straight in your head is to think of the Internet as the global network of roads, bridges, and fiber cables. The World Wide Web—the websites, browsers, and hyperlinks you interact with—is just one type of vehicle driving on those roads. It shares that exact same highway system with email, video calls, SSH sessions, and messaging apps.',
      'Let’s unpack that technically, starting with the foundation. The Internet is the physical and logical network of interconnected networks. Physically, it consists of routers, switches, undersea fiber-optic cables, and wireless links operated by thousands of independent organizations. Logically, it is unified by the Internet Protocol—IP—which handles addressing and packet routing across those autonomous networks. Crucially, the Internet itself is agnostic to what you are doing; its only job is to move packets from one endpoint to another.',
      'The World Wide Web, by contrast, is an application built on top of that infrastructure. It sits up at the application layer and relies on three core technologies: URLs to locate resources, HTTP and HTTPS to request and transfer them, and HTML to structure the documents rendered by your browser. If the Web were shut down tomorrow, the Internet would still function. You could still SSH into a remote Linux server, send emails over SMTP, stream a video call, or run database replication across continents—all of those are simply other vehicles using the same underlying IP roads.',
      'Once you understand that distinction, intranets and extranets become straightforward questions of scope and access control. An intranet is a private, internal network using those exact same IP and Web technologies—internal DNS, HTTPS, and browsers—but restricted strictly to members of a single organization, like a university staff portal isolated behind firewalls. An extranet takes that one step further by safely exposing selected intranet services to authenticated external partners—such as suppliers, research collaborators, or external examiners—through controlled bridges like VPNs or federated identity, granting access only to the specific applications they are authorized to use.',
    ],
    // 1: Packet Switching vs. Circuit Switching
    [
      'Now let’s look at how data actually moves across those underlying roads we just discussed, by comparing two fundamental networking paradigms: circuit switching and packet switching.',
      'Older telephone networks were built on circuit switching. Whenever you placed a call, the network had to establish a dedicated end-to-end physical or logical path—essentially reserving an entire wire exclusively for your conversation from the moment you connected until you hung up. The advantage is obvious: you get guaranteed, constant bandwidth and predictable latency. The problem is efficiency. Human speech—and even more so, computer data—is full of silent pauses. With circuit switching, even when nobody is speaking, that reserved capacity sits completely idle and wasted.',
      'The Internet takes a completely different approach called packet switching. Instead of reserving a dedicated path, packet switching chops every message—whether it is a webpage, an email, or a video frame—into small, numbered chunks called packets. Each packet is sent independently across the network, and routers forward them hop by hop as capacity becomes available.',
      'Why does this matter so much for modern networks? Because computer traffic is inherently bursty. You click a link, download a megabyte of data in a fraction of a second, and then sit idle reading the page for two minutes. Packet switching exploits this through statistical multiplexing: because it is statistically unlikely that every user on a link will transmit at the exact same millisecond, millions of bursty users can share the same fiber link efficiently—supporting roughly ten times more bursty web users on a single link compared to fixed dedicated circuits.',
      'Of course, in systems engineering there is no free lunch. Because capacity is shared dynamically, bursts can cause congestion. If too many packets arrive at a router faster than the outgoing link can transmit them, they wait in a temporary memory buffer—introducing queuing delay. If the buffer fills completely, the router drops incoming packets—causing packet loss, which higher-layer protocols like TCP must detect and retransmit. That is the core architectural trade-off: guaranteed capacity with idle waste in circuit switching versus high utilization with variable queuing and occasional loss in packet switching.',
    ],
    // 2: The Four Sources of Packet Delay
    [
      'Since we just mentioned queuing delay, let’s zoom out and look at the complete picture of what slows a packet down. Whenever a packet passes through a router on its way across a network, its delay comes from four simple parts: processing, queuing, transmission, and propagation.',
      'First is processing delay—the brief moment the router spends inspecting the packet’s header, checking for bit errors, and looking up the destination address to choose the outgoing link. Second is queuing delay: the time the packet sits waiting in line inside a memory buffer while earlier packets are transmitted ahead of it.',
      'Third is transmission delay: the time it takes the router to push all of the packet’s bits onto the wire, calculated as packet size L divided by link speed R. Transmission delay is the component that shrinks when you buy higher bandwidth—moving from 10 Mbps to 100 Mbps pushes bits onto the wire ten times faster.',
      'Fourth is propagation delay: the time it takes the physical signal to travel along the cable from one end to the other, calculated as physical distance d divided by propagation speed s—roughly 2 × 10^8 meters per second in optical fiber. Here is the crucial physical constraint: propagation delay depends only on distance and the medium. You can buy all the bandwidth in the world, and it will never beat the speed of light.',
      'Let’s trace a quick worked example: sending a 1,500-byte (12,000-bit) packet over a 10 Mbps link across 6,000 km of fiber. Transmission delay is 12,000 / 10,000,000 = 1.2 milliseconds. Propagation delay is 6,000,000 / 200,000,000 = 30 milliseconds one-way. Even with zero processing or queuing delay, one-way travel is 31.2 ms, giving a Round-Trip Time (RTT) of roughly 62.4 ms. Notice the ratio: 30 ms of propagation versus 1.2 ms of transmission. At intercontinental distances, physics—not bandwidth—is the latency bottleneck.',
    ],
    // 3: Clients, Servers, Peers, IXPs & Submarine Cables
    [
      'That physics constraint—that physical distance dictates your Round-Trip Time—brings us directly to how endpoints communicate and how traffic actually travels around the planet.',
      'At the edges of the network, communication follows two primary models. Most of the time, your browser acts as a client sending requests to a dedicated, always-on server that responds with data. In a peer-to-peer architecture, that hierarchy flattens so each participating node acts as both client and server simultaneously, requesting resources from peers while serving resources back.',
      'When traffic crosses oceans, there is a common misconception that most of it bounces off satellites. In reality, over 95 percent of all intercontinental Internet traffic travels through undersea submarine fiber-optic cables laid along the ocean floor. Fiber offers orders of magnitude more capacity and far lower latency than geostationary satellites.',
      'Here is where topology and economics collide with physics. If a student on a university campus accesses a local bank whose ISP does not peer directly with the campus ISP, those packets can get routed thousands of kilometers overseas through submarine cables to Europe or North America and loop right back. Regional Internet Exchange Points—IXPs—solve this by letting local ISPs, universities, and content networks plug into a shared local switch to swap traffic directly. Take the Internet Exchange Point of Nigeria (IXPN): keeping local traffic local slashes RTT from roughly 180 ms down to 15–35 ms without changing the speed of light—simply by shortening the path.',
      'Finally, keeping this global patchwork interoperable relies on open, multi-stakeholder governance: the IETF defines core Internet protocols, the W3C standardizes Web technologies, ICANN coordinates domain names and identifiers, and regional registries like AFRINIC allocate IP addresses. Pairing open governance with low-bandwidth engineering is what makes global digital inclusion possible.',
    ],
  ],
  2: [
    // 0: OSI & TCP/IP Layers (Encapsulation)
    [
      'When you build a system as vast as the global Internet, you cannot design it as one giant monolithic piece of software. Instead, network engineers use layered abstraction—breaking communication into clean, independent layers where each layer solves one well-defined problem and provides a service to the layer above it.',
      'You will encounter two reference models throughout your career. The 7-layer OSI model is a conceptual teaching framework—Physical, Data Link, Network, Transport, Session, Presentation, and Application—useful for pinpointing where a fault lives. The 4-layer TCP/IP model—Link, Internet, Transport, and Application—is the actual protocol stack running on every laptop, smartphone, and cloud server today.',
      'As data travels down the sender’s stack, each layer wraps it like placing a letter inside successive envelopes—a process called encapsulation. Your HTTP request becomes a TCP segment with port numbers, then an IP packet with source and destination IP addresses, and finally an Ethernet or Wi-Fi frame with MAC addresses for the next physical hop.',
      'At the receiving end, the process reverses—decapsulation—as each layer strips off its own header and hands the payload upward. The beauty of this design is modularity: you can swap copper Ethernet for fiber or 5G at the Link layer without changing a single line of HTTP or browser code at the Application layer.',
    ],
    // 1: IPv4, IPv6, CIDR & Subnetting
    [
      'Every device on an IP network needs a logical address so routers know where to forward its packets. IPv4 uses 32-bit addresses—written as four dotted octets like 192.168.1.10—which yields roughly 4.3 billion addresses, a pool that the modern world of smartphones and IoT devices exhausted years ago. IPv6 solves that permanently with 128-bit hexadecimal addresses, providing 3.4 × 10^38 addresses.',
      'Rather than wasting huge fixed blocks of addresses under the old Class A/B/C scheme, modern networks use CIDR—Classless Inter-Domain Routing. A CIDR prefix like /24 tells you that the first 24 bits identify the network and the remaining 8 bits identify individual hosts inside that subnet.',
      'From a CIDR prefix length p, you can immediately compute subnet capacity: 2^(32 - p) total addresses, minus 2 reserved for the network identifier and broadcast address. So a /24 subnet gives 254 usable hosts, while splitting it into four /26 subnets gives 62 usable hosts per department—letting campus administrators isolate labs, staff offices, and guest Wi-Fi cleanly.',
      'Mastering CIDR and subnetting is not just an academic exercise; it is how you configure cloud VPCs, write firewall allow-lists, and prevent routing loops in production infrastructure.',
    ],
    // 2: ARP, Neighbor Discovery, NAT & BGP Routing
    [
      'A classic question in graduate networking is: if IP addresses identify destinations globally, why do we still need MAC addresses? The answer is scope. IP addresses guide a packet end-to-end across dozens of routers, while MAC addresses deliver the frame across a single local hop—such as from your laptop to your classroom’s Wi-Fi router.',
      'To bridge those two worlds on a local IPv4 network, devices use ARP—the Address Resolution Protocol—broadcasting "Who has IP X? Tell me your MAC." IPv6 replaces ARP broadcasts with ICMPv6 Neighbor Discovery, which uses multicast and reduces local chatter.',
      'At the edge of home and campus networks, Network Address Translation (NAT) lets hundreds of devices share a single public IPv4 address by rewriting source IP addresses and ephemeral port numbers in a state table. While NAT kept IPv4 alive, it breaks end-to-end reachability and complicates peer-to-peer protocols—another reason IPv6 adoption matters.',
      'Finally, zooming out to the global scale, how do thousands of independent Autonomous Systems—ISPs, universities, and cloud providers—learn how to reach each other? Through BGP, the Border Gateway Protocol. BGP is the routing glue of the Internet, exchanging prefix reachability and policy paths across autonomous networks worldwide.',
    ],
    // 3: TCP Reliability, Congestion Control & UDP Sockets
    [
      'Once IP gets a packet to the right host, the Transport layer decides which application process receives it—using port numbers—and how reliably the data should be delivered. Here we choose between two workhorses: TCP and UDP.',
      'TCP is connection-oriented and reliable. It opens connections with a three-way handshake—SYN, SYN-ACK, ACK—numbers every byte so out-of-order packets are reassembled cleanly, retransmits lost segments, enforces flow control so a fast sender does not overwhelm a slow receiver, and runs congestion control algorithms like AIMD or BBR to back off when the shared network is congested.',
      'UDP takes the opposite philosophy: minimal overhead, no handshake, no retransmission, and no ordering guarantees. It simply hands your datagram to IP and gets out of the way.',
      'Choosing between them is an engineering trade-off. For web pages, APIs, file transfers, and database queries, missing bytes are unacceptable—so you want TCP (or QUIC over UDP). For live voice calls, gaming state updates, or DNS lookups, waiting 200 ms to retransmit a stale audio frame is worse than dropping it—making UDP the natural choice.',
    ],
  ],
  3: [
    // 0: Who Writes Internet Standards?
    [
      'Have you ever wondered why a web browser written in California can talk seamlessly to a server running in Lagos or Tokyo? The reason is open, voluntary, consensus-driven standards—not a single government or corporation owning the Internet.',
      'Four major bodies form this governance ecosystem. The IETF—Internet Engineering Task Force—publishes RFCs (Requests for Comments) that specify core protocols like IP, TCP, DNS, TLS, and HTTP. Their motto is "rough consensus and running code": ideas only become standards when independent implementations prove they interoperate.',
      'The W3C—World Wide Web Consortium—standardizes Web technologies like HTML, CSS, SVG, and WCAG accessibility guidelines. ICANN coordinates global unique identifiers—the DNS root zone and top-level domains—while Regional Internet Registries like AFRINIC, ARIN, and RIPE allocate IP address blocks and Autonomous System numbers fairly across regions.',
      'As an MSc engineer, learning to read primary RFCs and W3C specs rather than relying solely on blog posts is one of the highest-leverage habits you can develop.',
    ],
    // 1: DNS: The Phonebook of the Internet
    [
      'Humans remember names like example.org; routers only understand IP addresses. The Domain Name System—DNS—bridges that gap as a globally distributed, hierarchical, heavily cached database.',
      'When your browser looks up a domain that isn’t cached, your stub resolver asks a recursive resolver—often run by your ISP or a public provider like 1.1.1.1 or 8.8.8.8. That recursive resolver walks the hierarchy: first asking a Root nameserver for the Top-Level Domain (like .org), then asking the TLD server for the domain’s authoritative nameserver, and finally fetching the exact record—an A record for IPv4, AAAA for IPv6, CNAME for an alias, MX for mail, or TXT for verification.',
      'Every DNS answer carries a TTL—Time To Live—telling resolvers how many seconds they may cache the result. Without caching, root servers would melt under billions of requests per second, and every webpage load would suffer extra round trips.',
      'Knowing how DNS records and TTLs work is essential when migrating servers, diagnosing "site not found" outages, or securing domains with DNSSEC and DNS-over-HTTPS.',
    ],
    // 2: DHCP (DORA) & Automatic Network Setup
    [
      'Imagine if every time you walked into a lecture hall or coffee shop, you had to ask an administrator for an unused IP address, subnet mask, default gateway, and DNS server, and type them in manually. Nobody could scale a modern campus that way.',
      'DHCP—the Dynamic Host Configuration Protocol—automates this completely in four quick messages remembered by the acronym DORA: Discover, Offer, Request, Acknowledge.',
      'When your laptop joins Wi-Fi, it broadcasts a DHCP Discover message asking for configuration. A local DHCP server responds with a DHCP Offer proposing an available IP lease. Your client replies with a DHCP Request accepting that offer, and the server seals the deal with a DHCP Acknowledge specifying the IP address, subnet mask, router gateway, DNS servers, and lease duration.',
      'Because IP addresses are leased rather than permanently owned, addresses return to the pool when devices leave—keeping campus networks running smoothly with zero manual intervention.',
    ],
    // 3: Email (SMTP/IMAP/POP3), SSH/SFTP & Diagnostic Tools
    [
      'Beyond the Web, several foundational application protocols power daily engineering workflows. Email separates sending from reading: SMTP pushes outgoing messages between mail servers, while IMAP synchronizes folders across multiple devices (leaving mail on the server) and older POP3 typically downloads and removes messages.',
      'For remote server administration, SSH—Secure Shell—provides an encrypted terminal channel using public-key cryptography, and SFTP layers secure file transfer directly over that SSH transport.',
      'Equally important is your diagnostic toolkit. When a service fails, guessing wastes hours—engineers measure. Use ping to test basic ICMP reachability and RTT, traceroute to locate which hop along the path is dropping or delaying packets, dig or nslookup to verify DNS resolution and TTLs, and curl -v to inspect exact HTTP request/response headers and TLS handshakes.',
      'Systematic layer-by-layer diagnostics—checking link, IP, DNS, TCP port, TLS, and finally HTTP—turns mysterious outages into routine 2-minute fixes.',
    ],
  ],
  4: [
    // 0: URLs, URIs & Web Origin (Same-Origin Policy)
    [
      'Every resource on the Web is addressed by a URL—a Uniform Resource Locator—broken into distinct parts: scheme (https), host (api.example.org), optional port (:443), path (/v1/books), query string (?page=2), and client-side fragment (#section-3). Notice that the fragment is never sent to the server; the browser handles it locally.',
      'Out of that URL, browsers derive one of the most important security boundaries in all of computing: the Web Origin. An origin is strictly the triple of (scheme, host, port).',
      'That means https://app.example.com and http://app.example.com are different origins (scheme differs), as are https://app.example.com and https://api.example.com (host differs), or ports 3000 and 8080.',
      'The browser’s Same-Origin Policy (SOP) uses this boundary to stop a malicious website in one tab from silently reading your private banking or email data in another tab. Whenever you debug CORS errors later in this course, you are seeing the Same-Origin Policy doing its job.',
    ],
    // 1: HTTP Request–Response, Caching & Cookies
    [
      'HTTP is the language of the Web—a stateless request-response protocol. A client sends a method (like GET, POST, PUT, PATCH, or DELETE), a path, headers, and an optional body; the server replies with a status code (2xx success, 3xx redirect, 4xx client error, 5xx server error), response headers, and a payload.',
      'Because HTTP is stateless by design, servers use cookies (Set-Cookie / Cookie headers) to carry session identifiers across requests—which must be hardened with HttpOnly, Secure, and SameSite flags.',
      'Performance on the Web depends heavily on HTTP caching. Using Cache-Control headers (like max-age and immutable), along with conditional validators like ETag and If-None-Match, lets browsers and CDNs reuse unchanged assets or receive tiny 304 Not Modified responses instead of re-downloading megabytes on every click.',
      'Especially in bandwidth-constrained environments, well-tuned HTTP caching is often the single biggest speed and cost win you can ship.',
    ],
    // 2: HTTP/1.1 vs. HTTP/2 vs. HTTP/3 (QUIC)
    [
      'The Web evolved from simple text documents to rich applications loading dozens of scripts, stylesheets, and images—and HTTP had to evolve right alongside it.',
      'HTTP/1.1 introduced persistent connections, but it suffered from application-layer head-of-line blocking: one slow response on a TCP connection stalled every request queued behind it, forcing browsers to open six parallel connections per domain.',
      'HTTP/2 solved that at the HTTP layer using binary framing, header compression (HPACK), and multiplexed streams over a single TCP connection. However, because HTTP/2 still runs on TCP, a single lost TCP packet still pauses every multiplexed stream until that packet is retransmitted—transport-layer head-of-line blocking.',
      'HTTP/3 eliminates even that bottleneck by running over QUIC, a modern encrypted transport built on UDP. QUIC gives each stream independent loss recovery, integrates TLS 1.3 directly into the handshake (1-RTT or 0-RTT), and supports connection migration when your phone switches from Wi-Fi to cellular without dropping your session.',
    ],
    // 3: HTTPS, TLS 1.3 Handshake & Proxies
    [
      'Plain HTTP sends every password, cookie, and page in cleartext across every router and Wi-Fi access point between you and the server. HTTPS wraps HTTP inside TLS—Transport Layer Security—providing three guarantees: confidentiality (encryption), integrity (tamper detection), and authentication (proving the server really owns its domain via X.509 certificates signed by trusted Certificate Authorities).',
      'TLS 1.3 modernized the handshake dramatically. It removed legacy weak ciphers, mandated Perfect Forward Secrecy using ephemeral Diffie-Hellman key exchange, and cut the handshake down to a single round trip (1-RTT) before encrypted application data flows.',
      'Along the path, you will also encounter proxies: a forward proxy acts on behalf of clients (for corporate filtering or caching), while a reverse proxy—like Nginx or Cloudflare—sits in front of your origin servers to terminate TLS, balance load, and absorb traffic spikes.',
    ],
  ],
  5: [
    // 0: Semantic HTML & the DOM Tree
    [
      'It is tempting for beginners to build an entire webpage out of nested <div> and <span> tags styled with CSS. That might look fine visually, but it throws away the structural meaning of the document.',
      'Semantic HTML uses elements that describe what the content actually is: <header>, <nav>, <main>, <article>, <section>, <aside>, <footer>, proper heading hierarchy (<h1> through <h6>), and real <button> and <label> elements.',
      'When the browser parses your HTML, it constructs the Document Object Model—the DOM—a live tree of nodes in memory that CSS styles, JavaScript manipulates, and assistive technologies traverse to build the Accessibility Tree.',
      'Writing clean semantic HTML gives you keyboard navigation, search-engine clarity, reader-mode support, and screen-reader landmarks practically for free.',
    ],
    // 1: Web Accessibility (WCAG 2.2 POUR Principles)
    [
      'Accessibility—often abbreviated a11y—is not an optional extra for a small niche; it is core engineering quality that ensures people using screen readers, keyboards, voice control, or low-vision displays can use your software independently.',
      'The W3C WCAG 2.2 standard organizes accessibility around four memorable principles called POUR: Perceivable (alt text for images, captions for video, sufficient color contrast), Operable (full keyboard navigation, visible focus states, no keyboard traps), Understandable (clear labels, helpful error messages, predictable navigation), and Robust (valid semantic HTML and ARIA attributes that assistive tools parse reliably).',
      'Remember the first rule of ARIA: never use ARIA to recreate what a native HTML element already does. A native <button> already handles Enter, Space, focus, and screen-reader role announcements automatically.',
    ],
    // 2: XML Syntax, Namespaces, Schemas (XSD) & XSLT
    [
      'While HTML focuses on displaying documents to humans, XML—eXtensible Markup Language—was designed to describe structured data cleanly across heterogeneous systems.',
      'XML enforces strict well-formedness: every opening tag must close, tags are case-sensitive, attributes must be quoted, and there is a single root element. To avoid tag collisions when combining vocabularies from different standards, XML uses namespaces (xmlns).',
      'For formal contracts—such as banking messages, healthcare records, or academic metadata—XML Schema Definition (XSD) validates exact data types, cardinality, and structure before processing, while XSLT can transform XML documents into HTML, CSV, or another XML dialect declaratively.',
    ],
    // 3: JSON vs. XML: Choosing the Right Representation
    [
      'One of the most practical architectural choices you will make in web engineering is selecting between JSON and XML for data interchange.',
      'JSON—JavaScript Object Notation—maps directly onto native dictionaries, arrays, numbers, and booleans in Python, JavaScript, and virtually every modern language. It is compact, fast to parse, lower bandwidth over mobile networks, and the dominant format for modern REST APIs and configuration.',
      'XML still shines in document-centric domains that require mixed content (inline markup inside prose), namespaces, formal XSD validation, digital XML signatures, or legacy enterprise SOAP integrations.',
      'As an MSc engineer, do not treat this as a tribal debate: pick JSON for lightweight web APIs and telemetry, and XML when document markup or strict enterprise schema governance is required.',
    ],
  ],
  6: [
    // 0: CSS Cascade, Specificity & Box Model
    [
      'Many developers feel like CSS behaves unpredictably—until they internalize two simple, deterministic rules: the Box Model and the Cascade.',
      'Every element on a webpage is a rectangular box made of four concentric layers: content, padding, border, and margin. Setting box-sizing: border-box ensures that when you declare width: 300px, padding and borders stay inside that 300px instead of unexpectedly blowing out your layout.',
      'When multiple CSS rules target the same element, the browser resolves conflicts deterministically via the Cascade: origin and importance first, then specificity—inline styles beat ID selectors, IDs beat class/attribute/pseudo-class selectors, and classes beat element tags—and finally source order (last rule wins).',
      'Once you think in terms of specificity tuples and border-box sizing, CSS stops feeling like trial and error and becomes crisp engineering.',
    ],
    // 1: Flexbox, CSS Grid & Mobile-First Media Queries
    [
      'Modern CSS layout rests on two complementary engines: Flexbox and CSS Grid. Think of Flexbox as one-dimensional—aligning items along a single row or column, ideal for navbars, toolbars, and button groups. Think of CSS Grid as two-dimensional—controlling rows and columns simultaneously for page shells and responsive card grids.',
      'When adapting across phones, tablets, and desktops, always build mobile-first: write clean single-column base styles for small screens first, then layer progressive min-width media queries (and container queries) for wider viewports.',
      'Mobile-first design is not just cleaner CSS—it keeps initial payloads light and guarantees that learners on budget smartphones get a first-class experience.',
    ],
    // 2: Raster vs. Vector Graphics, Codecs & Compression
    [
      'Images and media routinely account for over 60 percent of a webpage’s total download weight, so choosing the right format directly impacts user experience and mobile data costs.',
      'Use Vector graphics (SVG) for logos, icons, charts, and diagrams: SVGs store mathematical paths, scale crisply to any screen density, and compress to a few kilobytes. Use Raster graphics for photographs, preferring modern codecs like WebP and AVIF—which deliver 30 to 50 percent smaller files than legacy JPEG or PNG at the same visual quality.',
      'Combine modern formats with responsive <img srcset sizes> attributes and loading="lazy" so mobile devices never download a 4K desktop hero image when a 480px variant is all they need.',
    ],
    // 3: Adaptive Bitrate Streaming (HLS & MPEG-DASH)
    [
      'Have you noticed how a lecture video starts playing within a second even on a shaky campus Wi-Fi link, smoothly dropping resolution when bandwidth dips and sharpening again when the signal recovers? That is Adaptive Bitrate Streaming—ABR.',
      'Instead of serving one monolithic 500 MB MP4 file, protocols like HLS (Apple) and MPEG-DASH chop video into short 2-to-6-second segments encoded at multiple bitrates and resolutions, listed in a tiny manifest file.',
      'Every few seconds, the browser player measures recent download throughput and buffer health, then requests the highest quality segment that will arrive before the buffer runs dry—maximizing continuity over choppy connections while avoiding endless rebuffering spinners.',
    ],
  ],
  7: [
    // 0: Modern JavaScript, Modules, DOM & Events
    [
      'JavaScript is the programming language native to every web browser, turning static HTML documents into interactive applications.',
      'Modern ES6+ JavaScript gives us block-scoped const and let, arrow functions, destructuring, template literals, and native ES Modules (import/export) for organizing code cleanly without polluting the global window namespace.',
      'Interactivity flows through the DOM and the event loop: you attach event listeners (click, input, submit), read or update DOM nodes cleanly—always preferring textContent over innerHTML for untrusted text to prevent XSS—and use event delegation on parent containers when managing dynamic lists efficiently.',
    ],
    // 1: Asynchronous JavaScript: Promises, async/await & Fetch
    [
      'Browsers run JavaScript on a single main UI thread. If a network call blocked that thread for two seconds waiting on a server, the entire page would freeze—no scrolling, no clicking, no animations.',
      'To stay responsive, JavaScript uses non-blocking asynchronous I/O powered by the Event Loop, Promises, and async/await syntax. When you call await fetch(url), execution yields back to the browser while the network request runs in the background, then resumes cleanly once the response arrives.',
      'Two production habits are essential here: first, remember that fetch() only rejects on network failure—it does NOT throw on HTTP 404 or 500, so always check if (!response.ok)! Second, always render explicit loading, empty, and error states so users are never left staring at a silent broken UI.',
    ],
    // 2: Browser Storage Options & Security Boundaries
    [
      'Browsers offer several client-side storage mechanisms, each with distinct capacities and security profiles. localStorage persists simple key-value strings across sessions (~5 MB), sessionStorage lasts only for a single tab session, and IndexedDB stores large structured datasets and offline caches asynchronously.',
      'Cookies are much smaller (~4 KB) and are automatically attached to matching HTTP requests—making them useful for server-managed sessions when protected with HttpOnly, Secure, and SameSite.',
      'Here is the golden security rule: never store sensitive authentication tokens in localStorage if an XSS vulnerability could read them, and never treat client-side validation as a security boundary. Client validation improves user experience; server-side validation enforces security.',
    ],
    // 3: Progressive Enhancement & Modern Framework Concepts
    [
      'Modern frontend frameworks like React, Vue, and Svelte help manage complex UI state declaratively: instead of manually mutating dozens of DOM nodes, you describe the UI as a pure function of state and let the framework reconcile updates efficiently.',
      'Yet the strongest web engineers still respect Progressive Enhancement: start with semantic HTML, accessible forms, and sensible defaults so core content remains resilient, then layer JavaScript interactivity on top.',
      'Always weigh framework bundle size against your users’ devices and networks—shipping 2 megabytes of JavaScript for a simple content page hurts performance far more than it helps.',
    ],
  ],
};
