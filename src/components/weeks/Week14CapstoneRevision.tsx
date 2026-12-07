import React, { useEffect, useState } from 'react';
import { Layers, Play } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { CapstoneStudio } from '../assessments/CapstoneStudio';
import { FinalMockExam } from '../assessments/FinalMockExam';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Full-Stack Integration & Defending Design Decisions',
    plainEnglish:
      'In Week 14, every piece you built across the semester comes together: a clean accessible frontend talking over HTTPS to a reverse proxy (Nginx), a validated Python server, a normalized SQLite/PostgreSQL database, and documented APIs—backed by real performance and security evidence.',
    keyPoints: [
      'Demonstrate a working deployed prototype rather than just slides.',
      'Explain WHY you chose your architecture (e.g., Modular Monolith + SQLite/PostgreSQL + Nginx) and what trade-offs you accepted.',
    ],
    academicNote:
      'Defending engineering trade-offs with quantitative evidence is the core MSc Week 14 learning outcome.',
  },
  {
    title: 'Structure of an MSc Systems Technical Report',
    plainEnglish:
      'A strong postgraduate technical report tells a clear, evidence-backed story: what problem you solved, how you designed the system, how you tested security and performance, and what limitations remain for future work.',
    keyPoints: [
      'Sections: Abstract → Problem & Requirements → System Architecture & DB Schema → API & Security Implementation → Controlled Performance Evaluation (p50/p95/p99) → Limitations & Conclusion.',
      'Always include reproducible setup instructions (README + requirements/Dockerfile) so examiners can run your code.',
    ],
    academicNote:
      'Honest discussion of threats to validity and experimental limitations strengthens academic credibility.',
  },
  {
    title: 'Peer Critique & Viva / Defense Readiness',
    plainEnglish:
      'During your project demonstration, examiners and peers will test your understanding across the entire Internet stack—from DNS and TLS down to SQL indexes and OWASP defenses. Practice explaining your system clearly in plain English!',
    keyPoints: [
      'Be ready to trace one user click from browser DOM → DNS → TLS 1.3 → Nginx → Python route → SQL index → JSON response.',
      'Be ready to demonstrate at least one automated route test, one security mitigation, and one uncached vs. cached metric.',
    ],
    academicNote:
      'Use the Capstone Readiness Studio (Tab 3) and Comprehensive Final Mock Exam (Tab 4) below to verify readiness.',
  },
];

const TRACE_STAGES = [
  { label: '1. Accessible UI', weeks: 'Weeks 5–7', detail: 'Semantic HTML, WCAG labels, responsive mobile-first CSS, and async/await Fetch with loading/error states.' },
  { label: '2. Network & DNS', weeks: 'Weeks 1–3', detail: 'Packet switching, IPv4/IPv6 routing, Regional IXP peering, and cached DNS A/AAAA resolution.' },
  { label: '3. HTTP/3 & TLS 1.3', weeks: 'Week 4', detail: '1-RTT encrypted TLS 1.3 handshake, ETag/Cache-Control headers, and QUIC multiplexed streams.' },
  { label: '4. Nginx & Security', weeks: 'Weeks 11–12', detail: 'Reverse proxy TLS termination, CSP/HSTS/SameSite headers, rate limiting, and least-privilege secrets.' },
  { label: '5. Python API & SQL', weeks: 'Weeks 8–10, 13', detail: 'Validated Flask/FastAPI routes, parameterized SQLite/PostgreSQL queries with B-Tree indexes, SSE push, and p50/p95/p99 monitoring.' },
];

export const Week14CapstoneRevision: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[13];
  const [stageIdx, setStageIdx] = useState(0);
  const [tourPlaying, setTourPlaying] = useState(false);

  useEffect(() => {
    if (!tourPlaying) return;
    if (stageIdx >= TRACE_STAGES.length - 1) {
      setTourPlaying(false);
      return;
    }
    const t = setTimeout(() => setStageIdx((s) => s + 1), 850);
    return () => clearTimeout(t);
  }, [tourPlaying, stageIdx]);

  const visualizer = (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Interactive End-to-End Request Trace Across All 14 Weeks
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Animate or click any stage below to see how every week of CSC 817 connects in a single real-world transaction.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setStageIdx(0);
            setTourPlaying(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          Auto-Play Tour
        </button>
      </div>
      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${((stageIdx + 1) / TRACE_STAGES.length) * 100}%` }}
        />
      </div>

      <div className="grid sm:grid-cols-5 gap-2">
        {TRACE_STAGES.map((st, idx) => (
          <button
            key={st.label}
            type="button"
            onClick={() => setStageIdx(idx)}
            className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
              stageIdx === idx
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
            }`}
          >
            <p className="font-bold">{st.label}</p>
            <p className={`text-[10px] mt-0.5 font-mono ${stageIdx === idx ? 'text-indigo-200' : 'text-slate-500'}`}>
              {st.weeks}
            </p>
          </button>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-slate-950 text-slate-100 text-sm">
        <span className="font-mono text-emerald-400 font-bold mr-2">
          [{TRACE_STAGES[stageIdx].weeks}] {TRACE_STAGES[stageIdx].label}:
        </span>
        {TRACE_STAGES[stageIdx].detail}
      </div>
    </div>
  );

  return (
    <LessonLayout
      meta={meta}
      concepts={CONCEPTS}
      visualizer={visualizer}
      lab={<CapstoneStudio />}
      quiz={<FinalMockExam />}
      onNavigateWeek={onNavigateWeek}
    />
  );
};
