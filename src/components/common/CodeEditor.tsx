import React, { useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { xml } from '@codemirror/lang-xml';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { useProgress } from '../../store/progressStore';

export type EditorLanguage =
  | 'html'
  | 'css'
  | 'javascript'
  | 'json'
  | 'xml'
  | 'python'
  | 'sql'
  | 'text';

interface CodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  language: EditorLanguage;
  title?: string;
  height?: string;
  defaultValue?: string;
  readOnly?: boolean;
  actions?: React.ReactNode;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  title,
  height = '280px',
  defaultValue,
  readOnly = false,
  actions,
}) => {
  const { state } = useProgress();
  const [copied, setCopied] = useState(false);

  const extensions = useMemo(() => {
    switch (language) {
      case 'html':
        return [html()];
      case 'css':
        return [css()];
      case 'javascript':
        return [javascript({ jsx: false })];
      case 'json':
        return [json()];
      case 'xml':
        return [xml()];
      case 'python':
        return [python()];
      case 'sql':
        return [sql()];
      default:
        return [];
    }
  }, [language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-xs">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-100/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-block px-2 py-0.5 rounded-md font-mono font-semibold uppercase tracking-wide bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {language}
          </span>
          {title && (
            <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
              {title}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {actions}
          {defaultValue !== undefined && !readOnly && (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              title="Reset to starter code"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="hidden sm:inline text-emerald-600 dark:text-emerald-400">
                  Copied
                </span>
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
        extensions={extensions}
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
