import React, { useEffect, useState } from 'react';
import { Globe2, Mail, Play, RotateCcw, Terminal, Wrench } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Who Writes Internet Standards?',
    plainEnglish:
      'The Internet works smoothly across every phone, laptop, and router because independent open organizations publish public rulebooks instead of letting one vendor lock everyone in.',
    keyPoints: [
      'IETF publishes RFCs (Requests for Comments) for core protocols like IP, TCP, DNS, HTTP, QUIC, and TLS.',
      'W3C and WHATWG standardize Web technologies like HTML, CSS, DOM, and WCAG accessibility.',
      'ICANN and Regional Internet Registries (like AFRINIC for Africa) coordinate domain names and IP address blocks.',
    ],
    academicNote:
      'Standards-track RFCs undergo open peer review and interoperability testing ("rough consensus and running code").',
  },
  {
    title: 'DNS: The Phonebook of the Internet',
    plainEnglish:
      'Humans remember names like portal.campus.edu, while routers need numeric IP addresses. DNS translates names into IPs using a global tree of servers—and remembers (caches) answers for a set time (TTL) so repeat visits are almost instant.',
    keyPoints: [
      'Key record types: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail server), NS (name server), and TXT (verification/SPF).',
      'Uncached recursive resolution walks Root (.) → TLD (.edu) → Authoritative server.',
      'Cached lookups return straight from your local resolver in ~2 ms until the TTL expires.',
    ],
    academicNote:
      'RFC 1034 and RFC 1035 define the hierarchical, distributed Domain Name System and its caching semantics.',
  },
  {
    title: 'DHCP (DORA) & Automatic Network Setup',
    plainEnglish:
      'When your phone connects to campus Wi-Fi, you do not type in an IP address, subnet mask, gateway, and DNS server by hand. DHCP assigns all four automatically in a quick 4-step conversation called DORA: Discover → Offer → Request → Acknowledge.',
    keyPoints: [
      'IP addresses are leased temporarily so devices that leave campus return their IPs to the shared pool.',
      'DHCP uses UDP ports 67 (server) and 68 (client).',
    ],
    academicNote:
      'RFC 2131 defines DHCPv4; IPv6 supports both SLAAC (stateless auto-config) and DHCPv6.',
  },
  {
    title: 'Email (SMTP/IMAP/POP3), SSH/SFTP & Diagnostic Tools',
    plainEnglish:
      'Email uses SMTP to send mail between servers, and IMAP (syncs folders across all your devices) or POP3 (downloads and often deletes) to read mail. For managing remote Linux servers or transferring files securely, engineers ALWAYS use encrypted SSH/SFTP instead of plain-text FTP or Telnet.',
    keyPoints: [
      'SMTP (port 25/587) pushes outgoing mail; IMAP (port 993 TLS) syncs mailboxes across phone and laptop.',
      'SSH (port 22) and SFTP encrypt every keystroke and file; legacy FTP sends passwords in plain text!',
      'Diagnostic toolkit: ping (reachability/RTT), traceroute (router hops), dig (DNS), curl (raw HTTP).',
    ],
    academicNote:
      'Systematic fault isolation separates name-resolution (DNS), routing (traceroute/ping), and HTTP service faults (curl).',
  },
];

const DNS_NODES = [
  { id: 'client', label: 'Browser', sub: 'Asks for IP', x: 75 },
  { id: 'resolver', label: 'Recursive Resolver', sub: 'ISP / 1.1.1.1 (Cache)', x: 245 },
  { id: 'root', label: 'Root Server (.)', sub: 'Points to .edu', x: 425 },
  { id: 'tld', label: 'TLD Server (.edu)', sub: 'Points to campus NS', x: 590 },
  { id: 'auth', label: 'Authoritative NS', sub: 'A: 196.46.245.10', x: 735 },
];

const CORE_SERVICES = [
  { proto: 'DNS', port: '53 (UDP/TCP)', role: 'Translates domain names to IPv4/IPv6 addresses', security: 'Use DNSSEC / DoH / DoT' },
  { proto: 'DHCP', port: '67/68 (UDP)', role: 'Automatically leases IP, subnet mask, gateway & DNS (DORA)', security: 'Switch DHCP snooping on LANs' },
  { proto: 'SMTP / IMAP / POP3', port: '587 / 993 / 995', role: 'SMTP sends mail; IMAP syncs across devices; POP3 downloads & often deletes from server', security: 'Enforce STARTTLS + SPF/DKIM/DMARC' },
  { proto: 'SSH / SFTP (vs. FTP)', port: '22 (vs. 21)', role: 'Encrypted remote shell login & file transfer; legacy FTP (:21) sends passwords in plain text', security: 'Always replace plain FTP/Telnet with SFTP/SSH' },
];

const QUIZ: QuizQuestion[] = [
  {
    id: 'w3-q1',
    question: 'Which DNS record type maps a domain name to an IPv6 address?',
    options: ['A', 'AAAA', 'MX', 'CNAME'],
    correctIndex: 1,
    explanation:
      'An A record maps a hostname to a 32-bit IPv4 address, whereas an AAAA ("quad-A") record maps it to a 128-bit IPv6 address.',
  },
  {
    id: 'w3-q2',
    question: 'Why is a cached DNS lookup dramatically faster than an uncached lookup?',
    options: [
      'Cached lookups skip IP routing completely.',
      'The local recursive resolver already stores the answer (within its TTL) and replies immediately without querying Root, TLD, and Authoritative servers.',
      'Cached lookups compress HTML images.',
      'Cached lookups use FTP instead of UDP.',
    ],
    correctIndex: 1,
    explanation:
      'Caching eliminates multiple cross-Internet round trips to Root, TLD, and Authoritative servers until the record’s Time-To-Live (TTL) expires.',
  },
  {
    id: 'w3-q3',
    question: 'What does the 4-step DHCP DORA sequence stand for?',
    options: [
      'Download, Open, Run, Archive',
      'Discover, Offer, Request, Acknowledge',
      'DNS, Origin, Route, Auth',
      'Data, Order, Retry, Abort',
    ],
    correctIndex: 1,
    explanation:
      'A new device broadcasts DHCP Discover, receives an Offer, sends a Request, and gets an Acknowledge lease.',
  },
  {
    id: 'w3-q4',
    question: 'Why should engineers use SFTP instead of classic FTP for uploading server files?',
    options: [
      'SFTP runs over SSH and encrypts both login credentials and file data, whereas classic FTP transmits them in plain text.',
      'Classic FTP cannot upload HTML files.',
      'SFTP works without IP addresses.',
      'FTP is only for email.',
    ],
    correctIndex: 0,
    explanation:
      'Anyone sniffing Wi-Fi or LAN traffic can read classic FTP usernames and passwords; SFTP encrypts the entire session over SSH.',
  },
];

export const Week03StandardsDnsDiagnostics: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[2];
  const { state, recordQuizResult } = useProgress();

  const [cachedMode, setCachedMode] = useState(false);
  const [dnsStep, setDnsStep] = useState(-1);
  const [dnsPlaying, setDnsPlaying] = useState(false);
  const [svcAnim, setSvcAnim] = useState<'dhcp' | 'email' | 'ssh'>('dhcp');

  const [cmdInput, setCmdInput] = useState('');
  const [serviceFixed, setServiceFixed] = useState(false);
  const [ranUncachedDig, setRanUncachedDig] = useState(false);
  const [ranCachedDig, setRanCachedDig] = useState(false);
  const [ranCurlDiag, setRanCurlDiag] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([
    'CSC 817 Diagnostic Terminal — Type "help" or click a quick command below.',
    'Scenario: "portal.campus.local" is failing to load! Diagnose DNS & HTTP and fix it.',
  ]);

  const forwardHops = cachedMode ? 2 : 5;
  const maxSteps = forwardHops * 2 - 1;

  useEffect(() => {
    if (!dnsPlaying) return;
    if (dnsStep >= maxSteps - 1) {
      setDnsPlaying(false);
      return;
    }
    const t = setTimeout(() => setDnsStep((s) => s + 1), 420);
    return () => clearTimeout(t);
  }, [dnsPlaying, dnsStep, maxSteps]);

  const dnsReturning = dnsStep >= forwardHops;
  const activeDnsNode =
    dnsStep < 0
      ? -1
      : dnsStep < forwardHops
      ? dnsStep
      : forwardHops * 2 - 2 - dnsStep;

  const runDnsAnim = (isCached: boolean) => {
    setCachedMode(isCached);
    setDnsStep(0);
    setDnsPlaying(true);
  };

  const executeCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const out: string[] = [`$ ${cmd}`];

    if (cmd === 'help') {
      out.push(
        'Available commands:',
        '  dig portal.campus.local +nocache   (Uncached DNS lookup)',
        '  dig portal.campus.local            (Cached DNS lookup)',
        '  traceroute portal.campus.local     (Trace router hops)',
        '  curl -I http://portal.campus.local (Check HTTP status)',
        '  ping portal.campus.local           (ICMP reachability)',
        '  fix-dns 127.0.0.10                 (Update A record to healthy server IP 127.0.0.10)'
      );
    } else if (cmd.startsWith('dig') && cmd.includes('+nocache')) {
      setRanUncachedDig(true);
      const ip = serviceFixed ? '127.0.0.10' : '127.0.0.99';
      out.push(
        ';; QUESTION SECTION: portal.campus.local. IN A',
        `;; ANSWER SECTION:   portal.campus.local. 300 IN A ${ip}`,
        ';; Query time: 142 msec (Recursive Root -> TLD -> Authoritative)'
      );
      if (!serviceFixed) {
        out.push('!! Notice: A record points to 127.0.0.99 (retired host). Healthy server is at 127.0.0.10.');
      }
    } else if (cmd.startsWith('dig')) {
      setRanCachedDig(true);
      const ip = serviceFixed ? '127.0.0.10' : '127.0.0.99';
      out.push(
        ';; QUESTION SECTION: portal.campus.local. IN A',
        `;; ANSWER SECTION:   portal.campus.local. 284 IN A ${ip}`,
        ';; Query time: 2 msec (Served from Local Resolver Cache!)'
      );
    } else if (cmd.startsWith('traceroute')) {
      const ip = serviceFixed ? '127.0.0.10' : '127.0.0.99';
      out.push(
        `traceroute to portal.campus.local (${ip}), 30 hops max`,
        ' 1  campus-gw.local (10.20.0.1)       1.4 ms',
        ' 2  core-router.campus (10.20.254.1)  3.1 ms',
        serviceFixed
          ? ' 3  portal-web01.local (127.0.0.10)   4.2 ms  [Reached!]'
          : ' 3  * * * (127.0.0.99 unresponsive — host decommissioned)'
      );
    } else if (cmd.startsWith('curl')) {
      setRanCurlDiag(true);
      if (!serviceFixed) {
        out.push(
          'curl: (7) Failed to connect to 127.0.0.99 port 80: Connection refused',
          'Hint: Run "dig portal.campus.local +nocache" to inspect the DNS A record, then run "fix-dns 127.0.0.10".'
        );
      } else {
        out.push(
          'HTTP/1.1 200 OK',
          'Server: nginx/1.26',
          'Content-Type: text/html; charset=utf-8',
          'X-Campus-Health: OK (Resolved via fixed A record 127.0.0.10!)'
        );
      }
    } else if (cmd.startsWith('ping')) {
      const ip = serviceFixed ? '127.0.0.10' : '127.0.0.99';
      out.push(
        `PING portal.campus.local (${ip}): 56 data bytes`,
        serviceFixed
          ? '64 bytes from 127.0.0.10: icmp_seq=1 ttl=64 time=0.8 ms'
          : 'Request timeout for icmp_seq 1 (Host 127.0.0.99 unreachable)'
      );
    } else if (cmd === 'fix-dns 127.0.0.10') {
      setServiceFixed(true);
      out.push(
        'Updated authoritative zone record: portal.campus.local IN A 127.0.0.10 (TTL 300).',
        'Now re-run "curl -I http://portal.campus.local" to verify recovery!'
      );
    } else {
      out.push(`Command not recognized: "${cmd}". Type "help" to see supported diagnostic tools.`);
    }

    setTerminalLines((prev) => [...prev.slice(-24), ...out]);
    setCmdInput('');
  };

  const labChecks: LabCheckItem[] = [
    {
      id: 'w3-uncached-dig',
      label: 'Run an uncached DNS lookup (+nocache)',
      description: 'Inspect the full authoritative lookup time (~142 ms).',
      passed: ranUncachedDig,
      hint: 'Run: dig portal.campus.local +nocache',
    },
    {
      id: 'w3-cached-dig',
      label: 'Compare with a cached DNS lookup',
      description: 'Observe how local resolver caching drops lookup time to ~2 ms.',
      passed: ranCachedDig,
      hint: 'Run: dig portal.campus.local',
    },
    {
      id: 'w3-diagnose-curl',
      label: 'Test HTTP connectivity with curl',
      description: 'Use curl -I to inspect HTTP headers or connection errors.',
      passed: ranCurlDiag,
      hint: 'Run: curl -I http://portal.campus.local',
    },
    {
      id: 'w3-fix-misconfig',
      label: 'Repair the misconfigured DNS A record',
      description: 'Point portal.campus.local to the healthy server IP 127.0.0.10.',
      passed: serviceFixed,
      hint: 'Run: fix-dns 127.0.0.10',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              DNS Resolution Tree: Uncached vs. Cached
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Watch how a browser resolves <code className="font-mono">portal.campus.edu</code> on the first visit vs. a cached repeat visit.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => runDnsAnim(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Uncached Lookup (~142 ms)
            </button>
            <button
              type="button"
              onClick={() => runDnsAnim(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Cached Lookup (~2 ms)
            </button>
            <button
              type="button"
              onClick={() => {
                setDnsPlaying(false);
                setDnsStep(-1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 810 180" className="w-full min-w-[620px] h-44">
            <line
              x1="75"
              y1="90"
              x2={cachedMode ? 245 : 735}
              y2="90"
              stroke={dnsStep >= 0 ? (dnsReturning || cachedMode ? '#10b981' : '#6366f1') : '#334155'}
              strokeWidth="4"
              className={dnsStep >= 0 ? (dnsReturning ? 'animate-packet-flow-reverse' : 'animate-packet-flow') : ''}
            />
            {activeDnsNode >= 0 && (
              <g
                style={{
                  transform: `translate(${DNS_NODES[activeDnsNode].x}px, 52px)`,
                  transition: 'transform 360ms cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <rect
                  x="-32"
                  y="-11"
                  width="64"
                  height="20"
                  rx="6"
                  fill={dnsReturning ? '#10b981' : '#4f46e5'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text y="2" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">
                  {dnsReturning ? '◀ A Record' : 'Query ▶'}
                </text>
              </g>
            )}
            {DNS_NODES.map((node, idx) => {
              const dimmed = cachedMode && idx > 1;
              const active = activeDnsNode === idx;
              return (
                <g key={node.id} transform={`translate(${node.x}, 90)`} opacity={dimmed ? 0.3 : 1}>
                  {active && (
                    <circle
                      r="30"
                      fill="none"
                      stroke={dnsReturning || cachedMode ? '#34d399' : '#818cf8'}
                      strokeWidth="2.5"
                      opacity="0.7"
                    />
                  )}
                  <circle
                    r="22"
                    fill={active ? (dnsReturning || cachedMode ? '#10b981' : '#4f46e5') : '#1e293b'}
                    stroke={active ? '#ffffff' : '#475569'}
                    strokeWidth="2.5"
                  />
                  <text y="4" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                    {idx + 1}
                  </text>
                  <text y="40" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="600">
                    {node.label}
                  </text>
                  <text y="55" textAnchor="middle" fill="#94a3b8" fontSize="10">
                    {node.sub}
                  </text>
                </g>
              );
            })}
            <text
              x="405"
              y="22"
              textAnchor="middle"
              fill={dnsReturning || cachedMode ? '#6ee7b7' : '#a5b4fc'}
              fontSize="12"
              fontWeight="600"
            >
              {dnsStep < 0
                ? 'Choose Uncached or Cached Lookup above to animate round-trip DNS resolution'
                : cachedMode
                ? 'Cache HIT! Local Resolver returns 196.46.245.10 in 2 ms without contacting Root/TLD.'
                : dnsReturning
                ? `Returning A Record (196.46.245.10) via ${DNS_NODES[activeDnsNode]?.label} (Total: ~142 ms)`
                : `Forward Query: Asking ${DNS_NODES[activeDnsNode]?.label}...`}
            </text>
          </svg>
        </div>
      </div>

      {/* Animated Core Internet Services Visualizer (DHCP DORA, Email SMTP/IMAP, SSH/SFTP) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Animated Core Services: DHCP (DORA), Email (SMTP/IMAP) &amp; SSH/SFTP
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'dhcp', label: 'DHCP (DORA)' },
              { id: 'email', label: 'Email (SMTP → IMAP)' },
              { id: 'ssh', label: 'SSH / SFTP Tunnel' },
            ] as const).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSvcAnim(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  svcAnim === s.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 700 135" className="w-full min-w-[520px] h-32">
            {svcAnim === 'dhcp' && (
              <>
                <rect x="25" y="42" width="130" height="48" rx="10" fill="#4f46e5" />
                <text x="90" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">New Laptop (0.0.0.0)</text>
                <rect x="545" y="42" width="130" height="48" rx="10" fill="#059669" />
                <text x="610" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">DHCP Server (:67)</text>
                <line x1="155" y1="48" x2="545" y2="48" stroke="#818cf8" strokeWidth="2.5" className="animate-packet-flow" />
                <text x="350" y="40" textAnchor="middle" fill="#c7d2fe" fontSize="10" fontWeight="700">1. DISCOVER (Broadcast) &amp; 3. REQUEST ▶</text>
                <line x1="545" y1="80" x2="155" y2="80" stroke="#34d399" strokeWidth="2.5" className="animate-packet-flow-reverse" />
                <text x="350" y="98" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">◀ 2. OFFER (10.20.1.45) &amp; 4. ACK (Lease + Gateway + DNS)</text>
              </>
            )}
            {svcAnim === 'email' && (
              <>
                <rect x="20" y="42" width="125" height="48" rx="10" fill="#4f46e5" />
                <text x="82" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Sender App</text>
                <rect x="285" y="42" width="130" height="48" rx="10" fill="#d97706" />
                <text x="350" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Mail Server</text>
                <rect x="555" y="42" width="125" height="48" rx="10" fill="#059669" />
                <text x="617" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Receiver Phone</text>
                <line x1="145" y1="66" x2="285" y2="66" stroke="#818cf8" strokeWidth="3.5" className="animate-packet-flow" />
                <text x="215" y="54" textAnchor="middle" fill="#c7d2fe" fontSize="10" fontWeight="700">SMTP :587 ▶</text>
                <line x1="555" y1="66" x2="415" y2="66" stroke="#34d399" strokeWidth="3.5" className="animate-packet-flow-reverse" />
                <text x="485" y="54" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">◀ IMAP :993 Sync</text>
              </>
            )}
            {svcAnim === 'ssh' && (
              <>
                <rect x="25" y="42" width="130" height="48" rx="10" fill="#4f46e5" />
                <text x="90" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Admin Terminal</text>
                <rect x="545" y="42" width="130" height="48" rx="10" fill="#059669" />
                <text x="610" y="70" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Linux Server (:22)</text>
                <rect x="165" y="44" width="370" height="44" rx="22" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
                <line x1="185" y1="66" x2="515" y2="66" stroke="#34d399" strokeWidth="3.5" className="animate-packet-flow" />
                <text x="350" y="61" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">🔒 Encrypted SSH / SFTP Tunnel (Keys + Files Protected)</text>
              </>
            )}
          </svg>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {CORE_SERVICES.map((svc) => (
            <div
              key={svc.proto}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-indigo-700 dark:text-indigo-300">{svc.proto}</span>
                <span className="font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Port {svc.port}
                </span>
              </div>
              <p className="text-slate-700 dark:text-slate-300">{svc.role}</p>
              <p className="text-emerald-700 dark:text-emerald-400 font-medium">Best Practice: {svc.security}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Practical Lab 3: DNS &amp; Service Fault Diagnostic Terminal
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Investigate why <code className="font-mono">portal.campus.local</code> is down using <code className="font-mono">dig</code>, <code className="font-mono">traceroute</code>, and <code className="font-mono">curl</code>, then fix its DNS record.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
              serviceFixed
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Service Status: {serviceFixed ? 'Healthy (200 OK)' : 'Misconfigured'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            'dig portal.campus.local +nocache',
            'dig portal.campus.local',
            'traceroute portal.campus.local',
            'curl -I http://portal.campus.local',
            'ping portal.campus.local',
            'fix-dns 127.0.0.10',
          ].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => executeCommand(c)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950 text-xs font-mono text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs p-4 h-60 overflow-y-auto space-y-1">
          {terminalLines.map((line, i) => (
            <div
              key={i}
              className={
                line.startsWith('$')
                  ? 'text-white font-bold mt-2'
                  : line.startsWith('!!') || line.includes('Failed') || line.includes('timeout') || line.includes('unresponsive')
                  ? 'text-rose-400'
                  : 'text-emerald-300'
              }
            >
              {line}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeCommand(cmdInput);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            placeholder='Type a command (e.g. "dig portal.campus.local +nocache" or "traceroute portal.campus.local")...'
            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs sm:text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            Run
          </button>
        </form>
      </div>

      <LabVerifier week={3} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 3 Knowledge Check"
      subtitle="Verify your understanding of Internet standards bodies, DNS, DHCP, SSH/SFTP, and diagnostics."
      questions={QUIZ}
      bestScore={state.weeks[3]?.quizBestScore}
      onComplete={(score) => recordQuizResult(3, score)}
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
