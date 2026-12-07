/**
 * Browser-side Pyodide WebAssembly bridge for static GitHub Pages hosting.
 * Intercepts /api/* calls made by app.js, python_runner.js, and regex-primer.js
 * when running without a FastAPI backend, using:
 *   1. ./data/topics-bundle.json for instant first-paint topic & default playground loading.
 *   2. Pyodide v0.27.4 + ./data/nlp_app_bundle.zip for live custom playground evaluation
 *      and arbitrary Python 3 stdlib code execution right in the browser.
 */

const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/";
const PYODIDE_SCRIPT_URL = `${PYODIDE_INDEX_URL}pyodide.js`;

const nativeFetch = window.fetch.bind(window);
let bundlePromise = null;
let pyodidePromise = null;
let pyodideReady = false;

function setEngineStatus(text, state = "idle") {
  const el = document.getElementById("engine-status-pill");
  if (!el) return;
  el.textContent = text;
  el.dataset.state = state;
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

async function loadTopicsBundle() {
  if (!bundlePromise) {
    bundlePromise = nativeFetch("./data/topics-bundle.json").then((resp) => {
      if (!resp.ok) throw new Error(`Could not load topics-bundle.json (HTTP ${resp.status})`);
      return resp.json();
    });
  }
  return bundlePromise;
}

function loadPyodideScript() {
  if (typeof window.loadPyodide === "function") return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${PYODIDE_SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Pyodide script")), {
        once: true,
      });
      return;
    }
    const script = document.createElement("script");
    script.src = PYODIDE_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Pyodide WebAssembly runtime"));
    document.head.appendChild(script);
  });
}

async function getPyodide() {
  if (!pyodidePromise) {
    setEngineStatus("Loading Python 3 WASM...", "loading");
    pyodidePromise = (async () => {
      await loadPyodideScript();
      const pyodide = await window.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      const zipResp = await nativeFetch("./data/nlp_app_bundle.zip");
      if (!zipResp.ok) {
        throw new Error(`Could not load nlp_app_bundle.zip (HTTP ${zipResp.status})`);
      }
      const zipBuf = await zipResp.arrayBuffer();
      pyodide.unpackArchive(zipBuf, "zip", { extractDir: "/nlp_app" });
      await pyodide.runPythonAsync(`
import sys, json, io, time, traceback, contextlib
if "/nlp_app" not in sys.path:
    sys.path.insert(0, "/nlp_app")

from app.curriculum import get_topic, normalize_inputs
from app.nlp_engine import evaluate_topic
from app.snippets import render_snippet, render_section_snippets

def _nlp_eval_playground(topic_id, inputs_json):
    inputs = json.loads(inputs_json) if inputs_json else {}
    topic = get_topic(topic_id)
    cid = topic["id"]
    normalized = normalize_inputs(cid, inputs)
    result = evaluate_topic(cid, normalized)
    snippet = render_snippet(cid, normalized)
    section_snippets = render_section_snippets(cid, normalized)
    return json.dumps({
        "topic_id": cid,
        "tier": topic["tier"],
        "status": "ok",
        "inputs_used": result.get("inputs_used", normalized),
        "summary": result.get("summary", {}),
        "visual_data": result.get("visual_data", {}),
        "synced_python_snippet": snippet,
        "section_snippets": section_snippets,
    }, ensure_ascii=False)

def _nlp_render_snippet(topic_id, inputs_json):
    inputs = json.loads(inputs_json) if inputs_json else {}
    topic = get_topic(topic_id)
    cid = topic["id"]
    normalized = normalize_inputs(cid, inputs)
    return json.dumps({
        "topic_id": cid,
        "python_snippet": render_snippet(cid, normalized),
        "section_snippets": render_section_snippets(cid, normalized),
    }, ensure_ascii=False)

def _nlp_run_user_python(code_str):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    t0 = time.perf_counter()
    ok = True
    exit_code = 0
    ns = {"__name__": "__main__"}
    try:
        with contextlib.redirect_stdout(stdout_buf), contextlib.redirect_stderr(stderr_buf):
            exec(compile(code_str, "<playground.py>", "exec"), ns, ns)
    except SystemExit as exc:
        code_val = exc.code if isinstance(exc.code, int) else (0 if exc.code is None else 1)
        exit_code = code_val
        ok = (exit_code == 0)
    except Exception:
        ok = False
        exit_code = 1
        traceback.print_exc(file=stderr_buf)
    duration_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    out = stdout_buf.getvalue()
    err = stderr_buf.getvalue()
    if len(out) > 64000:
        out = out[:64000] + "\\n... [output truncated at 64,000 chars]"
    if len(err) > 64000:
        err = err[:64000] + "\\n... [stderr truncated at 64,000 chars]"
    return json.dumps({
        "ok": ok,
        "exit_code": exit_code,
        "stdout": out,
        "stderr": err,
        "timed_out": False,
        "duration_ms": duration_ms,
    }, ensure_ascii=False)
`);
      pyodideReady = true;
      setEngineStatus("Python 3 WASM Ready", "ready");
      return pyodide;
    })().catch((err) => {
      pyodidePromise = null;
      setEngineStatus("Python WASM Error", "error");
      throw err;
    });
  }
  return pyodidePromise;
}

function inputsMatchDefaults(requestedInputs, defaultInputs) {
  if (!requestedInputs || Object.keys(requestedInputs).length === 0) return true;
  try {
    const keysA = Object.keys(requestedInputs).sort();
    const keysB = Object.keys(defaultInputs || {}).sort();
    if (keysA.length !== keysB.length) return false;
    for (let i = 0; i < keysA.length; i++) {
      const k = keysA[i];
      if (k !== keysB[i]) return false;
      if (JSON.stringify(requestedInputs[k]) !== JSON.stringify(defaultInputs[k])) return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function handleStaticApi(pathname, options) {
  const method = (options?.method || "GET").toUpperCase();
  let body = {};
  if (options?.body && typeof options.body === "string") {
    try {
      body = JSON.parse(options.body);
    } catch {
      body = {};
    }
  }

  // 1. GET /api/topics
  if (pathname === "/api/topics" && method === "GET") {
    const bundle = await loadTopicsBundle();
    return jsonResponse({ tiers: bundle.tiers, topics: bundle.topics });
  }

  // 2. POST /api/playground/{topic_id}
  const pgMatch = pathname.match(/^\/api\/playground\/([^/]+)$/);
  if (pgMatch && method === "POST") {
    const topicId = decodeURIComponent(pgMatch[1]);
    const bundle = await loadTopicsBundle();
    const cached = bundle.default_playgrounds?.[topicId];
    if (cached && !pyodideReady && inputsMatchDefaults(body.inputs, cached.inputs_used)) {
      return jsonResponse(cached);
    }
    try {
      const pyodide = await getPyodide();
      pyodide.globals.set("_req_tid", topicId);
      pyodide.globals.set("_req_inputs", JSON.stringify(body.inputs || {}));
      const resJson = await pyodide.runPythonAsync("_nlp_eval_playground(_req_tid, _req_inputs)");
      return jsonResponse(JSON.parse(resJson));
    } catch (err) {
      return jsonResponse({ detail: String(err?.message || err) }, 500);
    }
  }

  // 3. POST /api/topics/{topic_id}/render-snippet
  const snipMatch = pathname.match(/^\/api\/topics\/([^/]+)\/render-snippet$/);
  if (snipMatch && method === "POST") {
    const topicId = decodeURIComponent(snipMatch[1]);
    try {
      const pyodide = await getPyodide();
      pyodide.globals.set("_req_tid", topicId);
      pyodide.globals.set("_req_inputs", JSON.stringify(body.inputs || {}));
      const resJson = await pyodide.runPythonAsync("_nlp_render_snippet(_req_tid, _req_inputs)");
      return jsonResponse(JSON.parse(resJson));
    } catch (err) {
      return jsonResponse({ detail: String(err?.message || err) }, 500);
    }
  }

  // 4. POST /api/run-python
  if (pathname === "/api/run-python" && method === "POST") {
    try {
      const pyodide = await getPyodide();
      pyodide.globals.set("_req_code", String(body.code || ""));
      const resJson = await pyodide.runPythonAsync("_nlp_run_user_python(_req_code)");
      return jsonResponse(JSON.parse(resJson));
    } catch (err) {
      return jsonResponse(
        {
          ok: false,
          exit_code: 1,
          stdout: "",
          stderr: `Browser Python engine error: ${String(err?.message || err)}`,
          timed_out: false,
          duration_ms: 0,
        },
        200
      );
    }
  }

  return jsonResponse({ detail: `Unknown static API route: ${pathname}` }, 404);
}

// Install fetch interceptor when running in static mode (GitHub Pages / local preview)
if (window.__NLP_STATIC_MODE__ !== false) {
  setEngineStatus("Engine: Instant Cache", "idle");
  window.fetch = function interceptedFetch(input, init) {
    const rawUrl = typeof input === "string" ? input : input?.url || "";
    try {
      const parsed = new URL(rawUrl, window.location.origin);
      if (parsed.pathname.startsWith("/api/")) {
        return handleStaticApi(parsed.pathname, init);
      }
    } catch {
      // Fall through to native fetch
    }
    return nativeFetch(input, init);
  };
}
