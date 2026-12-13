import React, { useEffect, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';

export interface AnimStep {
  label: string;
  nodes: string[];
  active: number;
  detail: string;
  formula?: string;
}

interface AnimatedStepWalkthroughProps {
  title: string;
  subtitle?: string;
  steps: AnimStep[];
  accentColor?: string;
}

export const AnimatedStepWalkthrough: React.FC<AnimatedStepWalkthroughProps> = ({
  title,
  subtitle,
  steps,
  accentColor = '#d97706',
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [voiceOn, setVoiceOn] = useState(false);
  const [predictMode, setPredictMode] = useState(false);
  const [pendingNext, setPendingNext] = useState<number | null>(null);
  const [predictFeedback, setPredictFeedback] = useState<string | null>(null);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
    setPendingNext(null);
    setPredictFeedback(null);
  }, [title]);

  useEffect(() => {
    if (!playing) return;
    const intervalMs = Math.round(2400 / speed);
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % steps.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [playing, speed, steps.length]);

  useEffect(() => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    if (voiceOn && steps[stepIdx]) {
      const s = steps[stepIdx];
      const utter = new SpeechSynthesisUtterance(`${s.label}. ${s.detail}`);
      utter.rate = speed === 0.5 ? 0.85 : speed === 1.5 ? 1.18 : 1.0;
      window.speechSynthesis.speak(utter);
    }
    return () => {
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [voiceOn, stepIdx, speed, steps, speechSupported]);

  const step = steps[stepIdx] ?? steps[0];
  const nodeCount = step.nodes.length;
  const width = 760;
  const height = 164;
  const marginX = 24;
  const gap = 26;
  const boxW = Math.floor((width - marginX * 2 - gap * (nodeCount - 1)) / nodeCount);
  const boxH = 62;
  const boxY = 60;

  const handleStepNext = () => {
    setPlaying(false);
    const nextIdx = (stepIdx + 1) % steps.length;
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
    const target = steps[pendingNext];
    if (pickedIdx === pendingNext) {
      setPredictFeedback(`Correct! Next is "${target.label}" — advancing animation.`);
    } else {
      setPredictFeedback(`Close! The next step is "${target.label}" — see why below.`);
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
          setStepIdx((prev) => (prev - 1 + steps.length) % steps.length);
        } else if (e.key === ' ') {
          e.preventDefault();
          setPendingNext(null);
          setPlaying((p) => !p);
        }
      }}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
            {title}
            <span
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full text-white"
              style={{ backgroundColor: accentColor }}
            >
              {step.label} ({stepIdx + 1}/{steps.length})
            </span>
          </h4>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPendingNext(null);
              setStepIdx((prev) => (prev - 1 + steps.length) % steps.length);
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
            style={{ backgroundColor: accentColor }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg hover:opacity-90 text-white text-xs font-bold cursor-pointer"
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
            title="Predict the next step before it animates"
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
              title="Read step explanations aloud"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                voiceOn
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              Narrate
            </button>
          )}
        </div>
      </div>

      {/* VisuAlgo-style Timeline Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden" aria-hidden="true">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${Math.round(((stepIdx + 1) / steps.length) * 100)}%`,
            backgroundColor: accentColor,
          }}
        />
      </div>

      {pendingNext !== null && (
        <div className="rounded-xl border border-indigo-300 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/40 p-3.5 space-y-2.5">
          <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Predict Step {pendingNext + 1}: Which step happens right after &quot;{step.label}&quot;?
          </p>
          <div className="flex flex-wrap gap-2">
            {steps.map((candidate, idx) =>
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

      <div className="w-full overflow-x-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[560px] h-auto block"
          role="img"
          aria-label={`${title} — ${step.label}`}
        >
          {step.nodes.map((label, idx) => {
            const x = marginX + idx * (boxW + gap);
            const isActive = idx === step.active;
            const isPast = idx < step.active;
            const stroke = isActive ? accentColor : isPast ? '#059669' : '#94a3b8';

            return (
              <g key={`${stepIdx}-${idx}`}>
                {idx < nodeCount - 1 && (
                  <>
                    <line
                      x1={x + boxW}
                      y1={boxY + boxH / 2}
                      x2={x + boxW + gap - 4}
                      y2={boxY + boxH / 2}
                      stroke={idx === step.active || idx === step.active - 1 ? accentColor : '#94a3b8'}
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
                      fill={idx === step.active || idx === step.active - 1 ? accentColor : '#94a3b8'}
                    />
                  </>
                )}

                {isActive && (
                  <g>
                    <rect
                      x={x + 6}
                      y={12}
                      width={boxW - 12}
                      height={22}
                      rx={11}
                      fill={accentColor}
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
                  fill={isActive ? 'rgba(217, 119, 6, 0.14)' : isPast ? 'rgba(5, 150, 105, 0.10)' : 'transparent'}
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
                  fill={isActive ? accentColor : '#64748b'}
                >
                  STAGE {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Structured 3-Part Explanatory Notes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            1. Action (What Changed)
          </p>
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            {step.label}: <span className="font-mono" style={{ color: accentColor }}>{step.nodes[step.active]}</span>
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
            3. Key Formula / State Snapshot
          </p>
          <p className="font-mono text-[11px]" style={{ color: accentColor }}>
            {step.formula || `Stage ${step.active + 1} of ${step.nodes.length} · ${step.nodes.join(' → ')}`}
          </p>
        </div>
      </div>

      {/* Synchronized Step Trace */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Synchronized Step Trace (Click any step to jump)
        </p>
        <div className="grid sm:grid-cols-2 gap-1.5">
          {steps.map((s, idx) => {
            const active = idx === stepIdx;
            return (
              <button
                key={s.label}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => {
                  setPlaying(false);
                  setPendingNext(null);
                  setStepIdx(idx);
                }}
                style={active ? { backgroundColor: accentColor } : undefined}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'text-white font-bold shadow-xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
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
