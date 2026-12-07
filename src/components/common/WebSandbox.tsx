import React, { useEffect, useId, useMemo, useState } from 'react';
import { Monitor, Play, Smartphone, Tablet, Terminal, Trash2 } from 'lucide-react';

interface ConsoleEntry {
  level: 'log' | 'warn' | 'error';
  message: string;
}

interface WebSandboxProps {
  htmlCode: string;
  cssCode?: string;
  jsCode?: string;
  title?: string;
  height?: string;
  showConsole?: boolean;
  showViewportToggle?: boolean;
  networkDelayMs?: number;
}

export const WebSandbox: React.FC<WebSandboxProps> = ({
  htmlCode,
  cssCode = '',
  jsCode = '',
  title = 'Live Browser Preview',
  height = '320px',
  showConsole = true,
  showViewportToggle = true,
  networkDelayMs = 0,
}) => {
  const sandboxId = useId();
  const [runKey, setRunKey] = useState(0);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);

  useEffect(() => {
    const handler = (ev: MessageEvent) => {
      if (ev.data && ev.data.__csc817SandboxId === sandboxId) {
        setLogs((prev) => [
          ...prev.slice(-40),
          { level: ev.data.level || 'log', message: String(ev.data.message) },
        ]);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [sandboxId]);

  const srcDoc = useMemo(() => {
    const safeId = JSON.stringify(sandboxId);
    const delay = Number(networkDelayMs) || 0;
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      margin: 0;
      padding: 16px;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.5;
    }
    ${cssCode}
  </style>
</head>
<body>
  ${htmlCode}
  <script>
    (function() {
      const id = ${safeId};
      const send = (level, args) => {
        try {
          const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ');
          parent.postMessage({ __csc817SandboxId: id, level, message: msg }, '*');
        } catch (e) {}
      };
      ['log', 'warn', 'error'].forEach(level => {
        const orig = console[level];
        console[level] = function(...args) {
          send(level, args);
          orig.apply(console, args);
        };
      });
      window.addEventListener('error', (e) => send('error', [e.message]));
      window.addEventListener('unhandledrejection', (e) => send('error', ['Unhandled Promise Rejection:', e.reason]));
      window.__SIMULATED_DELAY_MS = ${delay};
    })();
  </script>
  <script>
    try {
      ${jsCode}
    } catch (err) {
      console.error(err.message || err);
    }
  </script>
</body>
</html>`;
  }, [htmlCode, cssCode, jsCode, sandboxId, networkDelayMs]);

  const widthClass =
    viewport === 'mobile'
      ? 'w-[375px] max-w-full mx-auto border-x border-slate-300 dark:border-slate-700'
      : viewport === 'tablet'
      ? 'w-[768px] max-w-full mx-auto border-x border-slate-300 dark:border-slate-700'
      : 'w-full';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-xs flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-100/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span>{title}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {showViewportToggle && (
            <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                title="Mobile (375px)"
                className={`p-1 rounded-md cursor-pointer ${
                  viewport === 'mobile'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                title="Tablet (768px)"
                className={`p-1 rounded-md cursor-pointer ${
                  viewport === 'tablet'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                title="Desktop (100%)"
                className={`p-1 rounded-md cursor-pointer ${
                  viewport === 'desktop'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setLogs([]);
              setRunKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Play className="w-3 h-3" />
            Run
          </button>
        </div>
      </div>

      <div className="bg-slate-100 dark:bg-slate-950 overflow-x-auto">
        <iframe
          key={runKey}
          title={title}
          sandbox="allow-scripts allow-forms allow-modals"
          srcDoc={srcDoc}
          style={{ height }}
          className={`block bg-white transition-all duration-200 ${widthClass}`}
        />
      </div>

      {showConsole && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 font-mono text-xs">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800 text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              Sandbox Console ({logs.length})
            </span>
            <button
              type="button"
              onClick={() => setLogs([])}
              className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </button>
          </div>
          <div className="max-h-28 overflow-y-auto p-2.5 space-y-1">
            {logs.length === 0 ? (
              <p className="text-slate-500 italic">
                Console output from your code will appear here...
              </p>
            ) : (
              logs.map((entry, idx) => (
                <div
                  key={idx}
                  className={
                    entry.level === 'error'
                      ? 'text-rose-400'
                      : entry.level === 'warn'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                  }
                >
                  <span className="opacity-50 mr-1.5">&gt;</span>
                  <span className="whitespace-pre-wrap">{entry.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
