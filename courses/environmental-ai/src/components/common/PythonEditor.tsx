import React, { useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { useProgress } from '../../store/progressStore';

interface PythonEditorProps {
  value: string;
  onChange: (val: string) => void;
  defaultValue?: string;
  title?: string;
  height?: string;
  readOnly?: boolean;
  actions?: React.ReactNode;
}

export const PythonEditor: React.FC<PythonEditorProps> = ({
  value,
  onChange,
  defaultValue,
  title = 'solution.py',
  height = '320px',
  readOnly = false,
  actions,
}) => {
  const { state } = useProgress();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-xs">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-100/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-block px-2 py-0.5 rounded-md font-mono font-semibold uppercase tracking-wide bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            Python 3
          </span>
          <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {actions}
          {defaultValue !== undefined && !readOnly && (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              title="Reset starter code"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="hidden sm:inline text-emerald-600 dark:text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
      <CodeMirror
        value={value}
        height={height}
        theme={state.theme === 'dark' ? oneDark : 'light'}
        extensions={[python()]}
        onChange={(v) => onChange(v)}
        editable={!readOnly}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLine: true,
          autocompletion: true,
          foldGutter: true,
        }}
        className="text-sm"
      />
    </div>
  );
};
