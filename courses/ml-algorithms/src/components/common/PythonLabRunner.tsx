import React, { useState } from 'react';
import { Loader2, Play, Terminal } from 'lucide-react';
import { PythonEditor } from './PythonEditor';
import { runPythonCode } from '../../engines/pyodideEngine';

interface PythonLabRunnerProps {
  title: string;
  subtitle: string;
  filename: string;
  starterCode: string;
  height?: string;
  onRunResult?: (res: { ok: boolean; stdout: string; stderr: string; code: string }) => void;
}

export const PythonLabRunner: React.FC<PythonLabRunnerProps> = ({
  title,
  subtitle,
  filename,
  starterCode,
  height = '340px',
  onRunResult,
}) => {
  const [code, setCode] = useState(starterCode);
  const [running, setRunning] = useState(false);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');

  const handleRun = async () => {
    setRunning(true);
    setStderr('');
    setStdout('Loading Python 3 (Pyodide WebAssembly) & executing...');
    try {
      const res = await runPythonCode(code);
      setStdout(res.stdout || '(Execution completed with no stdout)');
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
            <Terminal className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          {running ? 'Running Python 3...' : 'Run Python & Verify'}
        </button>
      </div>

      <PythonEditor
        value={code}
        onChange={setCode}
        defaultValue={starterCode}
        title={filename}
        height={height}
      />

      <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs space-y-2">
        <p className="text-slate-400 font-semibold">Python 3 Console Output (Pyodide WASM):</p>
        <pre className="text-emerald-300 whitespace-pre-wrap leading-relaxed">
          {stdout || 'Click "Run Python & Verify" to execute real Python 3 code in your browser...'}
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
