import React, { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Layers, Network, Play, Send } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'OSI & TCP/IP Layers (Encapsulation)',
    plainEnglish:
      'Sending data over the Internet works like mailing a letter inside nested envelopes. Each layer adds its own address sticker (header): your app writes the message, TCP adds port numbers, IP adds source/destination IP addresses, and Ethernet/Wi-Fi adds local MAC addresses.',
    keyPoints: [
      'TCP/IP uses 4 practical layers: Application, Transport, Internet (Network), and Link (mapping cleanly to OSI 7 layers).',
      'Encapsulation wraps headers going down the sender stack; decapsulation strips them going up the receiver stack.',
      'Ethernet and Wi-Fi move frames across a single local hop; IP routes packets across many networks.',
    ],
    academicNote:
      'Layered modularity isolates protocol innovation—switching from Ethernet to Wi-Fi requires zero changes to HTTP or TCP.',
  },
  {
    title: 'IPv4, IPv6, CIDR & Subnetting',
    plainEnglish:
      'Every device needs an IP address to receive packets. CIDR (like 192.168.10.0/26) tells routers how many leading bits identify the network (/26 = 26 network bits) and how many remaining bits identify devices (32 - 26 = 6 host bits, giving 2^6 - 2 = 62 usable addresses).',
    keyPoints: [
      'IPv4 uses 32 bits (~4.3 billion addresses), which ran out—forcing widespread use of private ranges (10.0.0.0/8, 192.168.0.0/16).',
      'Worked Example (192.168.10.0/26): Host bits = 32 - 26 = 6 → Block size = 2^6 = 64 → Network ID = .0, Usable Hosts = .1 to .62 (62 hosts), Broadcast = .63.',
      'IPv6 uses 128 bits (3.4 × 10^38 addresses), simplified headers, and built-in auto-configuration.',
      'Subnetting isolates broadcast domains and stops one busy department from flooding campus routers.',
    ],
    academicNote:
      'RFC 4632 (CIDR) replaced legacy classful addressing to slow global BGP routing-table growth.',
  },
  {
    title: 'ARP, Neighbor Discovery, NAT & BGP Routing',
    plainEnglish:
      'On a local Wi-Fi or Ethernet LAN, ARP (in IPv4) or Neighbor Discovery (NDP in IPv6) asks "Who owns IP 192.168.1.1? Send me your MAC address!" Meanwhile, NAT lets 500 campus laptops share 1 public IPv4 address, and BGP is the global GPS that lets ISPs exchange routes between countries.',
    keyPoints: [
      'ARP broadcasts "Who has IP X?" on IPv4 LANs; IPv6 replaces ARP broadcasts with cleaner multicast Neighbor Discovery (NDP).',
      'NAT rewrites private source IP:port pairs to a router’s public IP:port—helpful for IPv4 conservation, though it complicates peer-to-peer hosting.',
      'Inside an ISP, OSPF finds shortest paths; between different Autonomous Systems (ISPs), BGP selects policy-based global routes.',
    ],
    academicNote:
      'RFC 4271 specifies BGP-4; misconfigured BGP route leaks can disrupt connectivity across entire regions.',
  },
  {
    title: 'TCP Reliability, Congestion Control & UDP Sockets',
    plainEnglish:
      'TCP is like registered courier delivery: it shakes hands first (SYN, SYN-ACK, ACK), numbers every packet, resends anything lost, and slows down its Congestion Window (cwnd) when routers get crowded. UDP is lightweight and instant—ideal when fresh real-time audio/video matters more than replaying old lost packets.',
    keyPoints: [
      'TCP Slow Start doubles cwnd every RTT until a threshold or loss, then switches to linear Additive Increase and halves on loss (AIMD sawtooth).',
      'Choose TCP for web pages, APIs, SQL, and file transfers; choose UDP for live video/voice, DNS, and QUIC (HTTP/3).',
      'A Socket is the endpoint pair (IP Address + Port Number) that lets one computer run many networked apps simultaneously.',
    ],
    academicNote:
      'TCP congestion control (RFC 9293; CUBIC / BBR) prevents congestive collapse across shared Internet backbones.',
  },
];

const ENCAP_STEPS = [
  { layer: 'Application Layer', pdu: 'HTTP Data', header: 'GET /courses HTTP/1.1', color: 'bg-indigo-600' },
  { layer: 'Transport Layer (TCP)', pdu: 'Segment', header: 'SrcPort: 51420 | DstPort: 443 | Seq: 1001', color: 'bg-sky-600' },
  { layer: 'Internet Layer (IP)', pdu: 'Packet', header: 'SrcIP: 10.20.1.15 | DstIP: 196.46.245.10 | TTL: 64', color: 'bg-emerald-600' },
  { layer: 'Link Layer (Ethernet)', pdu: 'Frame', header: 'SrcMAC: AA:BB:11 | DstMAC: CC:DD:22 | FCS', color: 'bg-amber-600' },
];

const CWND_DATA = [
  { rtt: 'RTT 1', cwnd: 1, phase: 'Slow Start' },
  { rtt: 'RTT 2', cwnd: 2, phase: 'Slow Start' },
  { rtt: 'RTT 3', cwnd: 4, phase: 'Slow Start' },
  { rtt: 'RTT 4', cwnd: 8, phase: 'Slow Start' },
  { rtt: 'RTT 5', cwnd: 16, phase: 'Congestion Avoidance' },
  { rtt: 'RTT 6', cwnd: 17, phase: 'AIMD (+1)' },
  { rtt: 'RTT 7', cwnd: 18, phase: 'AIMD (+1)' },
  { rtt: 'RTT 8 (Loss!)', cwnd: 9, phase: 'Multiplicative Decrease (÷2)' },
  { rtt: 'RTT 9', cwnd: 10, phase: 'AIMD (+1)' },
  { rtt: 'RTT 10', cwnd: 11, phase: 'AIMD (+1)' },
  { rtt: 'RTT 11', cwnd: 12, phase: 'AIMD (+1)' },
];

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let val = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    val = (val << 8) | n;
  }
  return val >>> 0;
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

function computeCidr(ipStr: string, prefix: number) {
  const ip = ipToInt(ipStr);
  if (ip === null || prefix < 0 || prefix > 32) return null;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const totalAddrs = Math.pow(2, 32 - prefix);
  const usable = prefix >= 31 ? 0 : totalAddrs - 2;
  return {
    mask: intToIp(mask),
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstHost: prefix >= 31 ? 'N/A' : intToIp(network + 1),
    lastHost: prefix >= 31 ? 'N/A' : intToIp(broadcast - 1),
    usable,
  };
}

const QUIZ: QuizQuestion[] = [
  {
    id: 'w2-q1',
    question: 'How many usable host IPv4 addresses are available in the subnet 192.168.10.0/26?',
    options: ['30', '62', '64', '126'],
    correctIndex: 1,
    explanation:
      'A /26 leaves 32 - 26 = 6 host bits. 2^6 = 64 total addresses minus 2 (network address .0 and broadcast address .63) = 62 usable hosts.',
  },
  {
    id: 'w2-q2',
    question: 'What is the correct order of the TCP 3-way handshake?',
    options: [
      'ACK -> SYN -> FIN',
      'SYN -> SYN-ACK -> ACK',
      'GET -> 200 OK -> ACK',
      'SYN-ACK -> SYN -> RST',
    ],
    correctIndex: 1,
    explanation:
      'The client initiates with SYN, the server replies with SYN-ACK, and the client confirms with ACK before data transfer begins.',
  },
  {
    id: 'w2-q3',
    question: 'Why is UDP often preferred over TCP for live voice/video conferencing?',
    options: [
      'UDP encrypts all audio automatically.',
      'UDP avoids retransmission stalls so real-time audio stays fresh instead of freezing to wait for an old dropped packet.',
      'UDP has larger IP headers than TCP.',
      'TCP cannot carry binary data.',
    ],
    correctIndex: 1,
    explanation:
      'In live voice/video, a packet arriving 500 ms late is useless. UDP delivers packets immediately without head-of-line retransmission delays.',
  },
  {
    id: 'w2-q4',
    question: 'Which protocol exchanges reachability routes between different Autonomous Systems (ISPs) across the global Internet?',
    options: ['ARP', 'BGP', 'DHCP', 'SMTP'],
    correctIndex: 1,
    explanation:
      'Border Gateway Protocol (BGP) is the inter-domain routing protocol that glues Autonomous Systems together on the global Internet.',
  },
  {
    id: 'w2-q5',
    question: 'What does TCP Congestion Control (AIMD) do immediately when it detects packet loss via triple duplicate ACKs?',
    options: [
      'Doubles its sending rate to finish faster.',
      'Cuts its Congestion Window (cwnd) roughly in half to relieve router congestion.',
      'Switches automatically to UDP.',
      'Deletes the IP header.',
    ],
    correctIndex: 1,
    explanation:
      'Multiplicative Decrease halves cwnd upon congestion signals so shared links recover quickly without collapsing.',
  },
];

export const Week02ArchitectureProtocols: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[1];
  const { state, recordQuizResult } = useProgress();

  const [encapLevel, setEncapLevel] = useState<number>(3);
  const [dropPacket3, setDropPacket3] = useState<boolean>(true);
  const [simStep, setSimStep] = useState<number>(5);
  const [simPlaying, setSimPlaying] = useState<boolean>(false);
  const [simProtocol, setSimProtocol] = useState<'tcp' | 'udp'>('tcp');
  const [testedProtocols, setTestedProtocols] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!simPlaying) return;
    if (simStep >= 5) {
      setSimPlaying(false);
      return;
    }
    const timer = setTimeout(() => setSimStep((s) => s + 1), 620);
    return () => clearTimeout(timer);
  }, [simPlaying, simStep]);

  const [calcIp, setCalcIp] = useState('192.168.10.14');
  const [calcPrefix, setCalcPrefix] = useState(26);
  const cidrResult = computeCidr(calcIp, calcPrefix);

  const [challengeNet, setChallengeNet] = useState('');
  const [challengeUsable, setChallengeUsable] = useState('');
  const [transportChoice, setTransportChoice] = useState('');

  const runTransportSim = (proto: 'tcp' | 'udp') => {
    setSimProtocol(proto);
    setSimStep(1);
    setSimPlaying(true);
    setTestedProtocols((prev) => new Set(prev).add(proto));
  };

  const subnetChallengePassed =
    challengeNet.trim() === '10.0.4.0' && challengeUsable.trim() === '126';

  const labChecks: LabCheckItem[] = [
    {
      id: 'w2-subnet-challenge',
      label: 'Solve the CIDR Subnet Challenge (10.0.4.77/25)',
      description:
        'Enter the exact Network Address and Usable Host Count for 10.0.4.77/25.',
      passed: subnetChallengePassed,
      hint: 'Use the CIDR Calculator right above it! Type 10.0.4.77 with prefix /25.',
    },
    {
      id: 'w2-compare-tcp-udp',
      label: 'Simulate both TCP and UDP under packet loss',
      description:
        'Run the transport simulator with both TCP and UDP selected to observe retransmission vs. skipped packets.',
      passed: testedProtocols.has('tcp') && testedProtocols.has('udp'),
      hint: 'Click both "Simulate TCP" and "Simulate UDP" in the Visualize tab.',
    },
    {
      id: 'w2-justify-transport',
      label: 'Justify transport protocol choice for a live video lecture',
      description:
        'Select the appropriate transport protocol for low-latency live video streaming.',
      passed: transportChoice === 'udp',
      hint: 'Live video prioritizes low latency over retransmitting stale dropped frames.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      {/* Encapsulation Visualizer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Packet Encapsulation Stepper (TCP/IP Stack)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Slide through the layers to see how headers wrap around your data like nested envelopes.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {ENCAP_STEPS.map((s, idx) => (
              <button
                key={s.layer}
                type="button"
                onClick={() => setEncapLevel(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  encapLevel === idx
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                L{4 - idx} {s.pdu}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 text-white overflow-x-auto">
          <div className="flex items-stretch gap-1.5 min-w-[520px]">
            {encapLevel >= 3 && (
              <div className="px-3 py-4 rounded-lg bg-amber-600/90 text-xs font-mono shrink-0">
                <p className="font-bold">Ethernet Header</p>
                <p className="text-[10px] opacity-90">MAC Src → Dst</p>
              </div>
            )}
            {encapLevel >= 2 && (
              <div className="px-3 py-4 rounded-lg bg-emerald-600/90 text-xs font-mono shrink-0">
                <p className="font-bold">IP Header</p>
                <p className="text-[10px] opacity-90">10.20.1.15 → 196.46.245.10</p>
              </div>
            )}
            {encapLevel >= 1 && (
              <div className="px-3 py-4 rounded-lg bg-sky-600/90 text-xs font-mono shrink-0">
                <p className="font-bold">TCP Header</p>
                <p className="text-[10px] opacity-90">Port 51420 → 443</p>
              </div>
            )}
            <div className="flex-1 px-4 py-4 rounded-lg bg-indigo-600 text-xs font-mono">
              <p className="font-bold">Application Payload (HTTP)</p>
              <p className="text-[11px] opacity-90">GET /courses HTTP/1.1</p>
            </div>
            {encapLevel >= 3 && (
              <div className="px-3 py-4 rounded-lg bg-amber-700/90 text-xs font-mono shrink-0 flex items-center">
                FCS Trailer
              </div>
            )}
          </div>
          <p className="text-xs text-slate-300 mt-3">
            Current Layer: <strong className="text-white">{ENCAP_STEPS[encapLevel].layer}</strong> — PDU is called a <strong className="text-indigo-300">{ENCAP_STEPS[encapLevel].pdu}</strong>.
          </p>
        </div>
      </div>

      {/* Animated SVG Sequence Diagram: TCP vs UDP */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Send className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              TCP vs. UDP Sequence Diagram Under Packet Loss
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Compare how TCP shakes hands and retransmits dropped packets versus UDP&apos;s fire-and-forget flow.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer mr-2">
              <input
                type="checkbox"
                checked={dropPacket3}
                onChange={(e) => setDropPacket3(e.target.checked)}
                className="accent-rose-600"
              />
              Drop Packet #3
            </label>
            <button
              type="button"
              onClick={() => runTransportSim('tcp')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                simProtocol === 'tcp'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Play className="w-3 h-3 inline mr-1" />
              Animate TCP
            </button>
            <button
              type="button"
              onClick={() => runTransportSim('udp')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                simProtocol === 'udp'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Play className="w-3 h-3 inline mr-1" />
              Animate UDP
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 680 230" className="w-full min-w-[540px] h-56">
            <rect x="60" y="10" width="120" height="28" rx="6" fill="#4f46e5" />
            <text x="120" y="29" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Client (Sender)</text>
            <line x1="120" y1="38" x2="120" y2="220" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />

            <rect x="500" y="10" width="120" height="28" rx="6" fill="#059669" />
            <text x="560" y="29" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">Server (Receiver)</text>
            <line x1="560" y1="38" x2="560" y2="220" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />

            {simProtocol === 'tcp' ? (
              <>
                {simStep >= 1 && (
                  <g>
                    <line x1="120" y1="60" x2="555" y2="75" stroke="#38bdf8" strokeWidth={simStep === 1 ? 3.5 : 2} className="animate-packet-flow" />
                    <text x="340" y="59" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="600">1. SYN (Seq=0) ▶</text>
                  </g>
                )}
                {simStep >= 2 && (
                  <g>
                    <line x1="560" y1="88" x2="125" y2="103" stroke="#38bdf8" strokeWidth={simStep === 2 ? 3.5 : 2} className="animate-packet-flow-reverse" />
                    <text x="340" y="88" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="600">◀ 2. SYN-ACK (Ack=1)</text>
                  </g>
                )}
                {simStep >= 3 && (
                  <g>
                    <line x1="120" y1="116" x2="555" y2="128" stroke="#34d399" strokeWidth={simStep === 3 ? 3.5 : 2} className="animate-packet-flow" />
                    <text x="340" y="114" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="600">3. ACK + Data Pkt #1 &amp; #2 ▶ ✓</text>
                  </g>
                )}
                {simStep >= 4 && (
                  dropPacket3 ? (
                    <g>
                      <line x1="120" y1="148" x2="360" y2="158" stroke="#fb7185" strokeWidth="3" strokeDasharray="5 3" />
                      <circle cx="362" cy="158" r="6" fill="#fb7185" />
                      <text x="376" y="162" fill="#fb7185" fontSize="12" fontWeight="700">✗ Pkt #3 DROPPED!</text>
                    </g>
                  ) : (
                    <g>
                      <line x1="120" y1="155" x2="555" y2="168" stroke="#34d399" strokeWidth="2.5" className="animate-packet-flow" />
                      <text x="340" y="154" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="600">4. Data Pkt #3 &amp; #4 Delivered in Order ▶ ✓</text>
                    </g>
                  )
                )}
                {simStep >= 5 && dropPacket3 && (
                  <g>
                    <line x1="120" y1="188" x2="555" y2="201" stroke="#fbbf24" strokeWidth="3.5" className="animate-packet-flow" />
                    <text x="340" y="186" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="700">5. TCP Retransmits Pkt #3 (cwnd ÷ 2) ▶ Ordered [1,2,3,4] ✓</text>
                  </g>
                )}
              </>
            ) : (
              <>
                <text x="340" y="64" textAnchor="middle" fill="#94a3b8" fontSize="11" fontStyle="italic">
                  (0-RTT: No Handshake — UDP streams immediately!)
                </text>
                {simStep >= 1 && (
                  <g>
                    <line x1="120" y1="90" x2="555" y2="100" stroke="#34d399" strokeWidth="3" className="animate-packet-flow" />
                    <text x="340" y="88" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="600">Datagram #1 &amp; #2 ▶ ✓</text>
                  </g>
                )}
                {simStep >= 3 && (
                  dropPacket3 ? (
                    <g>
                      <line x1="120" y1="132" x2="360" y2="142" stroke="#fb7185" strokeWidth="3" strokeDasharray="5 3" />
                      <circle cx="362" cy="142" r="6" fill="#fb7185" />
                      <text x="376" y="146" fill="#fb7185" fontSize="12" fontWeight="700">✗ Datagram #3 Lost (Not Resent)</text>
                    </g>
                  ) : (
                    <line x1="120" y1="132" x2="555" y2="142" stroke="#34d399" strokeWidth="2.5" className="animate-packet-flow" />
                  )
                )}
                {simStep >= 4 && (
                  <g>
                    <line x1="120" y1="178" x2="555" y2="188" stroke="#34d399" strokeWidth="3.5" className="animate-packet-flow" />
                    <text x="340" y="176" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
                      Datagram #4 Arrives Immediately ▶ (Zero Stall — Ideal for Live Video!)
                    </text>
                  </g>
                )}
              </>
            )}
          </svg>
        </div>
      </div>

      {/* Animated NAT & ARP Visualizer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Animated NAT (Network Address Translation) Flow
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            See how a campus router translates private LAN IPv4 addresses into one shared public IPv4 address using port numbers.
          </p>
        </div>
        <div className="overflow-x-auto rounded-xl bg-slate-950 p-4">
          <svg viewBox="0 0 720 125" className="w-full min-w-[540px] h-32">
            <rect x="20" y="38" width="145" height="48" rx="10" fill="#4f46e5" />
            <text x="92" y="59" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Campus Laptop</text>
            <text x="92" y="75" textAnchor="middle" fill="#c7d2fe" fontSize="9">192.168.1.5 : 51420</text>

            <rect x="285" y="32" width="150" height="60" rx="10" fill="#d97706" />
            <text x="360" y="57" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Campus NAT Router</text>
            <text x="360" y="73" textAnchor="middle" fill="#fef3c7" fontSize="9">NAT Table: 51420 ↔ 40001</text>

            <rect x="555" y="38" width="145" height="48" rx="10" fill="#059669" />
            <text x="627" y="59" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Public Web Server</text>
            <text x="627" y="75" textAnchor="middle" fill="#d1fae5" fontSize="9">Sees 196.46.12.8 : 40001</text>

            <line x1="165" y1="54" x2="285" y2="54" stroke="#818cf8" strokeWidth="3" className="animate-packet-flow" />
            <line x1="435" y1="54" x2="555" y2="54" stroke="#34d399" strokeWidth="3" className="animate-packet-flow" />
            <line x1="555" y1="74" x2="435" y2="74" stroke="#38bdf8" strokeWidth="2.5" className="animate-packet-flow-reverse" />
            <line x1="285" y1="74" x2="165" y2="74" stroke="#38bdf8" strokeWidth="2.5" className="animate-packet-flow-reverse" />
            <text x="225" y="45" textAnchor="middle" fill="#c7d2fe" fontSize="9">Private IP ▶</text>
            <text x="495" y="45" textAnchor="middle" fill="#6ee7b7" fontSize="9">Public IP ▶</text>
          </svg>
        </div>
      </div>

      {/* TCP Congestion Window (cwnd) Sawtooth Chart */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            TCP Congestion Control Sawtooth (Slow Start &amp; AIMD)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Notice how TCP doubles its Congestion Window (cwnd) during Slow Start (RTT 1–5), grows gently (+1 MSS/RTT), and immediately halves on packet loss at RTT 8.
          </p>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={CWND_DATA}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="rtt" tick={{ fontSize: 11 }} />
              <YAxis unit=" MSS" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="cwnd"
                name="Congestion Window (MSS)"
                stroke="#4f46e5"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Practical Lab 2: Live CIDR Subnet Calculator &amp; Challenge
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Experiment with any IPv4 address and prefix length (/8 to /30), then solve the graded subnetting challenge below.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              IPv4 Address
            </label>
            <input
              type="text"
              value={calcIp}
              onChange={(e) => setCalcIp(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              CIDR Prefix (/{calcPrefix})
            </label>
            <input
              type="range"
              min={8}
              max={30}
              value={calcPrefix}
              onChange={(e) => setCalcPrefix(Number(e.target.value))}
              className="w-full accent-indigo-600 mt-2"
            />
          </div>
        </div>

        {cidrResult ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
              <p className="text-slate-500 dark:text-slate-400 font-sans text-[11px]">Subnet Mask</p>
              <p className="font-bold mt-0.5">{cidrResult.mask}</p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
              <p className="font-sans text-[11px]">Network ID</p>
              <p className="font-bold mt-0.5">{cidrResult.network}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
              <p className="text-slate-500 dark:text-slate-400 font-sans text-[11px]">First–Last Host</p>
              <p className="font-bold mt-0.5">
                {cidrResult.firstHost.split('.').slice(2).join('.')}–{cidrResult.lastHost.split('.').slice(2).join('.')}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
              <p className="text-slate-500 dark:text-slate-400 font-sans text-[11px]">Broadcast</p>
              <p className="font-bold mt-0.5">{cidrResult.broadcast}</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
              <p className="font-sans text-[11px]">Usable Hosts</p>
              <p className="font-bold mt-0.5">{cidrResult.usable.toLocaleString()}</p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-rose-500">Enter a valid IPv4 address (e.g., 10.0.4.77).</p>
        )}

        <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-3">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Graded Subnet Challenge: Analyse <code className="font-mono text-indigo-600 dark:text-indigo-400">10.0.4.77/25</code>
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Network Address
              </label>
              <input
                type="text"
                placeholder="e.g. 10.0.4.0"
                value={challengeNet}
                onChange={(e) => setChallengeNet(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Number of Usable Host Addresses
              </label>
              <input
                type="text"
                placeholder="e.g. 126"
                value={challengeUsable}
                onChange={(e) => setChallengeUsable(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Transport Justification: Your university is streaming a live interactive Q&amp;A lecture. Which transport protocol minimizes stutter?
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'tcp', label: 'TCP (Wait & retransmit every dropped frame)' },
              { id: 'udp', label: 'UDP (Low-latency delivery without retransmission stalls)' },
              { id: 'arp', label: 'ARP (Address Resolution Protocol)' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTransportChoice(opt.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  transportChoice === opt.id
                    ? opt.id === 'udp'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <LabVerifier week={2} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 2 Knowledge Check (5 Questions)"
      subtitle="Master OSI/TCP-IP layering, CIDR subnetting, BGP/NAT, and TCP congestion control."
      questions={QUIZ}
      bestScore={state.weeks[2]?.quizBestScore}
      onComplete={(score) => recordQuizResult(2, score)}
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
