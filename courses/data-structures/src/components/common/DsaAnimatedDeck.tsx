import React, { useEffect, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DSA_WEEK_ANIMATIONS } from '../../data/dsaAnimations';

interface DsaAnimatedDeckProps {
  week: number;
}

export const DsaAnimatedDeck: React.FC<DsaAnimatedDeckProps> = ({ week }) => {
  const animations = DSA_WEEK_ANIMATIONS[week] ?? [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [voiceOn, setVoiceOn] = useState(false);
  const [predictMode, setPredictMode] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const [predictFeedback, setPredictFeedback] = useState<string | null>(null);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    setSelectedIdx(0);
    setStepIdx(0);
    setPlaying(false);
    setPendingNext(null);
    setPredictFeedback(null);
  }, [week]);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
    setPendingNext(null);
    setPredictFeedback(null);
  }, [selectedIdx]);

  const current = animations[selectedIdx];

  useEffect(() => {
    if (!playing || !current) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % current.steps.length);
    }, Math.round(2400 / speed));
    return () => window.clearInterval(id);
  }, [playing, speed, current]);

  // Mayer's Modality Principle: Optional voice narration synchronized to current step
  useEffect(() => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    if (voiceOn && current) {
      const s = current.steps[stepIdx];
      if (s) {
        const utter = new SpeechSynthesisUtterance(`${s.label}. ${s.detail}`);
        utter.rate = speed === 0.5 ? 0.85 : speed === 1.5 ? 1.18 : 1.0;
        window.speechSynthesis.speak(utter);
      }
    }
    return () => {
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [voiceOn, stepIdx, selectedIdx, week, speed, current, speechSupported]);

  if (!current) return null;

  const step = current.steps[stepIdx] ?? current.steps[0];
  const nodeCount = step.nodes.length;
  const width = 760;
  const height = 164;
  const marginX = 22;
  const gap = 24;
  const boxW = Math.floor((width - marginX * 2 - gap * (nodeCount - 1)) / nodeCount);
  const boxH = 62;
  const boxY = 60;

  const handleStepNext = () => {
    setPlaying(false);
    const nextIdx = (stepIdx + 1) % current.steps.length;
    if (predictMode && nextIdx > stepIdx) {
      setPendingNext(nextIdx);
      setPredictFeedback(null);
      return;
    }
    setPendingNext(null);
    setPredictFeedback(null);
    setStepIdx(nextIdx);
  };

  const handlePredictPick = (pickedIdx: number) => {
    if (pendingNext === null) return;
    const target = current.steps[pendingNext];
    if (pickedIdx === pendingNext) {
      setPredictFeedback(`Correct! Next is "${target.label}" — advancing animation.`);
    } else {
      setPredictFeedback(`Close! The next step is actually "${target.label}" — watch why below.`);
    }
    setStepIdx(pendingNext);
    setPendingNext(null);
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleStepNext();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setPlaying(false);
          setPendingNext(null);
          setStepIdx((prev) => (prev - 1 + current.steps.length) % current.steps.length);
        } else if (e.key === ' ') {
          e.preventDefault();
          setPendingNext(null);
          setPlaying((p) => !p);
        }
      }}
      className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Animated Data Structure &amp; Algorithm Walkthroughs ({animations.length}{' '}
            {animations.length === 1 ? 'Structure' : 'Structures'})
          </p>
          <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5 flex flex-wrap items-center gap-2">
            {current.title}
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
              {step.label} ({stepIdx + 1}/{current.steps.length})
            </span>
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPendingNext(null);
              setStepIdx((prev) => (prev - 1 + current.steps.length) % current.steps.length);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5" />
            Prev
          </button>
          <button
            type="button"
            onClick={() => {
              setPendingNext(null);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={handleStepNext}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Next
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPendingNext(null);
              setPredictFeedback(null);
              setStepIdx(0);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value) as 0.5 | 1 | 1.5)}
            className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={1.5}>1.5×</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setPredictMode((m) => !m);
              setPendingNext(null);
              setPredictFeedback(null);
            }}
            aria-pressed={predictMode}
            title="Predict the next step before it animates (Active Engagement)"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
              predictMode
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            Predict
          </button>
          {speechSupported && (
            <button
              type="button"
              onClick={() => setVoiceOn((v) => !v)}
              aria-pressed={voiceOn}
              title="Read step explanations aloud (Dual-Channel Modality)"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                voiceOn
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              Narrate
            </button>
          )}
        </div>
      </div>

      {/* Multi-Structure Switcher */}
      {animations.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select data structure animation">
          {animations.map((anim, idx) => (
            <button
              key={anim.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                idx === selectedIdx
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {anim.shortLabel}
            </button>
          ))}
        </div>
      )}

      {/* Timeline Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden" aria-hidden="true">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-300"
          style={{ width: `${Math.round(((stepIdx + 1) / current.steps.length) * 100)}%` }}
        />
      </div>

      {/* Naps et al. Responding-Level Checkpoint: Predict Next Step */}
      {pendingNext !== null && (
        <div className="rounded-xl border border-indigo-300 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/40 p-3.5 space-y-2.5">
          <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Predict Step {pendingNext + 1}: Which operation happens right after &quot;{step.label}&quot;?
          </p>
          <div className="flex flex-wrap gap-2">
            {current.steps.map((candidate, idx) =>
              idx === stepIdx ? null : (
                <button
                  key={candidate.label}
                  type="button"
                  onClick={() => handlePredictPick(idx)}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  {candidate.label}
                </button>
              ),
            )}
          </div>
        </div>
      )}

      {predictFeedback && (
        <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 px-3 py-2 text-xs font-medium text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
          {predictFeedback}
        </div>
      )}

      {/* Animated SVG Canvas with Spatial Contiguity In-Diagram Callout */}
      <div className="w-full overflow-x-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[560px] h-auto block"
          role="img"
          aria-label={`${current.title} — ${step.label}`}
        >
          {step.nodes.map((label, idx) => {
            const x = marginX + idx * (boxW + gap);
            const isActive = idx === step.active;
            const isPast = idx < step.active;
            const stroke = isActive ? '#059669' : isPast ? '#0284c7' : '#94a3b8';

            return (
              <g key={`${current.id}-${stepIdx}-${idx}`}>
                {idx < nodeCount - 1 && (
                  <>
                    <line
                      x1={x + boxW}
                      y1={boxY + boxH / 2}
                      x2={x + boxW + gap - 4}
                      y2={boxY + boxH / 2}
                      stroke={idx === step.active || idx === step.active - 1 ? '#059669' : '#94a3b8'}
                      strokeWidth={idx === step.active || idx === step.active - 1 ? 3 : 2}
                      strokeDasharray={idx === step.active || idx === step.active - 1 ? '6 4' : undefined}
                      className={
                        idx === step.active || idx === step.active - 1
                          ? 'animate-pointer-flow'
                          : undefined
                      }
                    />
                    <polygon
                      points={`${x + boxW + gap},${boxY + boxH / 2} ${x + boxW + gap - 7},${boxY + boxH / 2 - 4} ${x + boxW + gap - 7},${boxY + boxH / 2 + 4}`}
                      fill={idx === step.active || idx === step.active - 1 ? '#059669' : '#94a3b8'}
                    />
                  </>
                )}

                {/* Spatial Contiguity Callout directly over active node */}
                {isActive && (
                  <g>
                    <rect
                      x={x + 6}
                      y={12}
                      width={boxW - 12}
                      height={22}
                      rx={11}
                      fill="#059669"
                    />
                    <text
                      x={x + boxW / 2}
                      y={27}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      ▼ FOCUS: STEP {stepIdx + 1}
                    </text>
                  </g>
                )}

                <rect
                  x={x}
                  y={boxY}
                  width={boxW}
                  height={boxH}
                  rx={11}
                  fill={isActive ? 'rgba(5, 150, 105, 0.14)' : isPast ? 'rgba(2, 132, 199, 0.09)' : 'transparent'}
                  stroke={stroke}
                  strokeWidth={isActive ? 2.5 : 1.5}
                />
                <text
                  x={x + boxW / 2}
                  y={boxY + boxH / 2 + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={isActive ? '700' : '600'}
                  className="fill-slate-900 dark:fill-slate-100"
                >
                  {label}
                </text>
                <text
                  x={x + boxW / 2}
                  y={boxY - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill={isActive ? '#059669' : '#64748b'}
                >
                  STAGE {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Structured 3-Part Mental-Model Explanatory Notes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
            1. Action (What Changed)
          </p>
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            {step.label}: <span className="font-mono text-emerald-700 dark:text-emerald-300">{step.nodes[step.active]}</span>
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            2. Why It Matters (Mental Model)
          </p>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{step.detail}</p>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            3. State &amp; Complexity Invariant
          </p>
          <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
            {step.complexity || `Active stage ${step.active + 1} of ${step.nodes.length} · ${step.nodes.join(' → ')}`}
          </p>
        </div>
      </div>

      {/* Synchronized Execution Trace Strip */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Synchronized Step Trace (Click any step to jump)
        </p>
        <div className="grid sm:grid-cols-2 gap-1.5">
          {current.steps.map((s, i) => {
            const active = i === stepIdx;
            return (
              <button
                key={s.label}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => {
                  setPlaying(false);
                  setPendingNext(null);
                  setStepIdx(i);
                }}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white font-bold shadow-xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                }`}
              >
                <span className="font-mono text-[11px]">{active ? '▶' : '•'}</span>
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
