import React, { useState } from 'react';
import { Loader2, Play, Terminal } from 'lucide-react';
import { PythonEditor } from './PythonEditor';
import { runCppCode } from '../../engine/cppEngine';

interface PythonLabRunnerProps {
  title: string;
  subtitle: string;
  filename: string;
  starterCode: string;
  defaultStdin?: string;
  height?: string;
  onRunResult?: (res: { ok: boolean; stdout: string; stderr: string; code: string }) => void;
}

export const PythonLabRunner: React.FC<PythonLabRunnerProps> = ({
  title,
  subtitle,
  filename,
  starterCode,
  defaultStdin = '',
  height = '340px',
  onRunResult,
}) => {
  const [code, setCode] = useState(starterCode);
  const [stdinText, setStdinText] = useState(defaultStdin);
  const [running, setRunning] = useState(false);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');

  const handleRun = () => {
    setRunning(true);
    setStderr('');
    try {
      const res = runCppCode(code, stdinText);
      setStdout(res.stdout || '(Program exited with code 0 — no stdout)');
      setStderr(res.stderr);
      onRunResult?.({ ok: res.ok, stdout: res.stdout, stderr: res.stderr, code });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setStderr(msg);
      onRunResult?.({ ok: false, stdout: '', stderr: msg, code });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        </div>
        <button
          type="button"
          disabled={running}
          onClick={handleRun}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          {running ? 'Compiling & Running...' : 'Compile & Run C++17'}
        </button>
      </div>

      <PythonEditor
        value={code}
        onChange={setCode}
        defaultValue={starterCode}
        title={filename}
        height={height}
      />

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
          Simulated Standard Input (<code>std::cin</code> — optional):
        </label>
        <input
          type="text"
          value={stdinText}
          onChange={(e) => setStdinText(e.target.value)}
          placeholder="e.g., 12 8 (space- or newline-separated inputs for std::cin)"
          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs space-y-2">
        <p className="text-slate-400 font-semibold">C++17 Sandbox Console Output (Offline Instant Engine):</p>
        <pre className="text-emerald-300 whitespace-pre-wrap leading-relaxed">
          {stdout || 'Click "Compile & Run C++17" to execute standard C++17 code right in your browser...'}
        </pre>
        {stderr && (
          <pre className="text-rose-400 whitespace-pre-wrap border-t border-slate-800 pt-2">
            {stderr}
          </pre>
        )}
      </div>
    </div>
  );
};
