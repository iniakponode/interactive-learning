// Lightweight lazy loader for real Python 3 in the browser via Pyodide WebAssembly

declare global {
  interface Window {
    loadPyodide?: (config?: { indexURL?: string }) => Promise<PyodideInterface>;
  }
}

export interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (msg: string) => void }) => void;
  setStderr: (options: { batched: (msg: string) => void }) => void;
}

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/';
let pyodidePromise: Promise<PyodideInterface> | null = null;

function injectScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(
        new Error(
          'Could not load Pyodide WebAssembly runtime. Ensure internet access on first run so the browser can cache Python 3.'
        )
      );
    document.head.appendChild(script);
  });
}

export async function getPyodide(): Promise<PyodideInterface> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      if (!window.loadPyodide) {
        await injectScript(`${PYODIDE_CDN}pyodide.js`);
      }
      if (!window.loadPyodide) {
        throw new Error('Pyodide loader failed to initialize.');
      }
      return await window.loadPyodide({ indexURL: PYODIDE_CDN });
    })();
  }
  return pyodidePromise;
}

export async function runPythonCode(code: string): Promise<{
  ok: boolean;
  stdout: string;
  stderr: string;
  result?: string;
}> {
  const py = await getPyodide();
  const outLines: string[] = [];
  const errLines: string[] = [];

  py.setStdout({ batched: (msg: string) => outLines.push(msg) });
  py.setStderr({ batched: (msg: string) => errLines.push(msg) });

  try {
    const res = await py.runPythonAsync(code);
    return {
      ok: true,
      stdout: outLines.join('\n'),
      stderr: errLines.join('\n'),
      result: res !== undefined && res !== null ? String(res) : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      stdout: outLines.join('\n'),
      stderr: err instanceof Error ? err.message : String(err),
    };
  }
}
