/**
 * Stage 3: 1-to-1 Python Snippet Runner Component + Reusable Inline 1-on-1 Python Block
 */

import { createPythonExplanation } from './python_explanations.js';

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Create a self-contained inline 1-on-1 Python snippet block with Run & Load in Editor buttons.
 * Uses distinct inline test IDs so Stage 3 data-testid selectors remain globally unique.
 */
export function createInlinePythonBlock({
  title = "1-on-1 Python Equivalent",
  code = "",
  topicId = null,
  label = "",
  testIdPrefix = "",
  loadButtonLabel = "Load in Stage 3 Editor",
  onLoadToEditor = null,
  onRunSuccess = null,
  collapsible = true,
  defaultOpen = false,
  editable = false,
  explanation = null,
}) {
  const safeCode = String(code ?? "");
  const attrPrefix = testIdPrefix ? String(testIdPrefix) : "";
  const runAttr = attrPrefix ? `data-inline-testid="${escapeHtml(attrPrefix)}-run-btn"` : "";
  const loadAttr = attrPrefix ? `data-inline-testid="${escapeHtml(attrPrefix)}-load-btn"` : "";
  const statusAttr = attrPrefix ? `data-inline-testid="${escapeHtml(attrPrefix)}-status"` : "";
  const stdoutAttr = attrPrefix ? `data-inline-testid="${escapeHtml(attrPrefix)}-stdout"` : "";
  const stderrAttr = attrPrefix ? `data-inline-testid="${escapeHtml(attrPrefix)}-stderr"` : "";

  const innerHtml = `
    ${editable
      ? `<textarea class="python-editor" rows="7" spellcheck="false" aria-label="${escapeHtml(title)}">${escapeHtml(safeCode)}</textarea>`
      : `<pre class="inline-python-code"><code>${escapeHtml(safeCode)}</code></pre>`}
    <div class="inline-python-actions">
      <button type="button" class="inline-python-run-btn" ${runAttr}>Run</button>
      <button type="button" class="inline-python-load-btn" ${loadAttr}>${editable ? "Reset example" : escapeHtml(loadButtonLabel)}</button>
      <span class="inline-python-status" ${statusAttr}></span>
    </div>
    <pre class="inline-python-stdout" ${stdoutAttr} hidden></pre>
    <pre class="inline-python-stderr" ${stderrAttr} hidden></pre>
  `;

  let rootEl;
  if (collapsible) {
    rootEl = document.createElement("details");
    rootEl.className = "inline-python-drawer";
    if (defaultOpen) rootEl.open = true;
    rootEl.innerHTML = `
      <summary class="inline-python-summary">${escapeHtml(title)}</summary>
      <div class="inline-python-body">${innerHtml}</div>
    `;
  } else {
    rootEl = document.createElement("div");
    rootEl.className = "inline-python-box";
    rootEl.innerHTML = `
      <div class="inline-python-title">${escapeHtml(title)}</div>
      <div class="inline-python-body">${innerHtml}</div>
    `;
  }

  const runBtn = rootEl.querySelector(".inline-python-run-btn");
  const loadBtn = rootEl.querySelector(".inline-python-load-btn");
  const statusEl = rootEl.querySelector(".inline-python-status");
  const stdoutEl = rootEl.querySelector(".inline-python-stdout");
  const stderrEl = rootEl.querySelector(".inline-python-stderr");
  const editor = rootEl.querySelector("textarea");

  function setInlineStatus(text, kind = "neutral") {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.remove("is-ok", "is-err");
    if (kind === "ok") statusEl.classList.add("is-ok");
    if (kind === "err") statusEl.classList.add("is-err");
  }

  if (runBtn) {
    runBtn.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      runBtn.disabled = true;
      setInlineStatus("In progress...");
      if (stdoutEl) {
        stdoutEl.textContent = "";
        stdoutEl.hidden = true;
      }
      if (stderrEl) {
        stderrEl.textContent = "";
        stderrEl.hidden = true;
      }

      try {
        const resp = await fetch("/api/run-python", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: editor ? editor.value : safeCode,
            topic_id: topicId,
            timeout_sec: 5.0,
          }),
        });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const res = await resp.json();
        const duration = Number(res.duration_ms ?? 0).toFixed(1);

        if (stdoutEl) {
          if (res.stdout) {
            stdoutEl.textContent = res.stdout;
            stdoutEl.hidden = false;
          } else if (res.ok) {
            stdoutEl.textContent = "(no output)";
            stdoutEl.hidden = false;
          }
        }
        if (stderrEl && res.stderr) {
          stderrEl.textContent = res.stderr;
          stderrEl.hidden = false;
        }

        if (res.timed_out) {
          setInlineStatus(`Timed out (${duration} ms)`, "err");
        } else if (res.ok) {
          setInlineStatus(`OK (${duration} ms)`, "ok");
          if (typeof onRunSuccess === "function" && topicId) {
            onRunSuccess(topicId);
          }
        } else {
          setInlineStatus(`Error (exit ${res.exit_code}, ${duration} ms)`, "err");
        }
      } catch (err) {
        setInlineStatus(`Failed: ${err.message}`, "err");
        if (stderrEl) {
          stderrEl.textContent = String(err);
          stderrEl.hidden = false;
        }
      } finally {
        runBtn.disabled = false;
      }
    });
  }

  if (loadBtn) {
    loadBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (editor) {
        editor.value = safeCode;
        editor.focus();
        return;
      }
      const targetLabel = label || title;
      if (typeof onLoadToEditor === "function") {
        onLoadToEditor(safeCode, targetLabel, explanation?.scope);
      } else {
        rootEl.dispatchEvent(
          new CustomEvent("nlp:load-snippet", {
            bubbles: true,
            detail: { code: safeCode, label: targetLabel },
          })
        );
      }
    });
  }

  if (!explanation) return rootEl;

  const guide = createPythonExplanation(explanation.topic, safeCode, explanation.scope);
  if (!collapsible) {
    rootEl.querySelector('.inline-python-body').append(guide);
    return rootEl;
  }

  // Keep the guide visible even when the code drawer is closed.
  const group = document.createElement('div');
  group.className = 'inline-python-with-guide';
  group.append(rootEl, guide);
  return group;
}

export function createPythonRunner({ getInputs, onRunSuccess }) {
  const mappingsContainer = document.getElementById("code-mappings-container");
  const syncBtn = document.querySelector('[data-testid="sync-python-btn"]');
  const resetBtn = document.querySelector('[data-testid="reset-python-btn"]');
  const runBtn = document.querySelector('[data-testid="run-python-btn"]');
  const autoSyncToggle = document.getElementById("auto-sync-toggle");
  const statusEl = document.querySelector('[data-testid="python-status"]');
  const scopeBadgeEl = document.getElementById("python-scope-badge");
  const editorEl = document.querySelector('[data-testid="python-editor"]');
  const explanationEl = document.getElementById('python-editor-explanation');
  const stdoutEl = document.querySelector('[data-testid="python-stdout"]');
  const stderrEl = document.querySelector('[data-testid="python-stderr"]');

  let activeTopic = null;
  let isDirty = false;
  let lastSyncedSnippet = "";
  let explainedSource = "";

  function updateExplanation(scope) {
    if (!explanationEl || !activeTopic || !editorEl) return;
    explainedSource = editorEl.value;
    explanationEl.hidden = !explainedSource.trim();
    explanationEl.replaceChildren(createPythonExplanation(activeTopic, explainedSource, scope));
  }

  function setStatus(text, kind = "neutral") {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.remove("status-ok", "status-err");
    if (kind === "ok") statusEl.classList.add("status-ok");
    if (kind === "err") statusEl.classList.add("status-err");
  }

  function setScopeBadge(label) {
    if (!scopeBadgeEl) return;
    const clean = String(label ?? "").trim();
    if (clean) {
      scopeBadgeEl.textContent = `Loaded: ${clean}`;
      scopeBadgeEl.hidden = false;
    } else {
      scopeBadgeEl.textContent = "";
      scopeBadgeEl.hidden = true;
    }
  }

  function renderCodeMappings(topic) {
    if (!mappingsContainer) return;
    const mappings = topic.code_mappings || [];
    if (!mappings.length) {
      mappingsContainer.innerHTML = "";
      return;
    }

    const rows = mappings
      .map(
        (m) => `
          <tr>
            <td><code>${escapeHtml(m.control)}</code></td>
            <td><code>${escapeHtml(m.python_symbol)}</code></td>
            <td>${escapeHtml(m.explanation)}</td>
          </tr>
        `
      )
      .join("");

    mappingsContainer.innerHTML = `
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>Playground Control</th>
              <th>Python Variable</th>
              <th>1-to-1 Mapping</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function loadTopic(topic) {
    activeTopic = topic;
    lastSyncedSnippet = topic.python_snippet || "";
    isDirty = false;
    if (editorEl) {
      editorEl.value = lastSyncedSnippet;
    }
    if (stdoutEl) stdoutEl.textContent = "";
    if (stderrEl) stderrEl.textContent = "";
    setScopeBadge("");
    setStatus("Ready");
    renderCodeMappings(topic);
    updateExplanation();
  }

  function onPlaygroundEvaluated(syncedSnippet) {
    if (!syncedSnippet) return;
    lastSyncedSnippet = syncedSnippet;
    if (autoSyncToggle && autoSyncToggle.checked && !isDirty) {
      if (editorEl) {
        editorEl.value = syncedSnippet;
      }
      setScopeBadge("");
      setStatus("Auto-synced with Playground");
      updateExplanation();
    } else if (isDirty) {
      setStatus("Playground updated (click Sync to overwrite manual edits)");
    }
  }

  async function syncNow() {
    if (!activeTopic) return;
    const inputs = typeof getInputs === "function" ? getInputs() : {};
    setStatus("Syncing...");
    try {
      const resp = await fetch(
        `/api/topics/${encodeURIComponent(activeTopic.id)}/render-snippet`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ inputs }),
        }
      );
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const data = await resp.json();
      lastSyncedSnippet = data.python_snippet;
      if (editorEl) {
        editorEl.value = data.python_snippet;
      }
      isDirty = false;
      setScopeBadge("");
      setStatus("Synced with Playground");
      updateExplanation();
    } catch (err) {
      setStatus(`Sync error: ${err.message}`, "err");
    }
  }

  function resetToDefault() {
    if (!activeTopic) return;
    lastSyncedSnippet = activeTopic.python_snippet || "";
    if (editorEl) {
      editorEl.value = lastSyncedSnippet;
    }
    isDirty = false;
    if (stdoutEl) stdoutEl.textContent = "";
    if (stderrEl) stderrEl.textContent = "";
    setScopeBadge("");
    setStatus("Reset to default");
    updateExplanation();
  }

  function loadSnippetIntoEditor(code, label = "", scope) {
    if (!editorEl) return;
    editorEl.value = String(code ?? "");
    isDirty = editorEl.value !== lastSyncedSnippet;
    if (stdoutEl) stdoutEl.textContent = "";
    if (stderrEl) stderrEl.textContent = "";
    setScopeBadge(label);
    setStatus(label ? "Loaded snippet in editor" : "Loaded snippet");
    updateExplanation(scope);
    try {
      editorEl.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch {
      editorEl.scrollIntoView();
    }
    try {
      editorEl.focus({ preventScroll: true });
    } catch {
      editorEl.focus();
    }
  }

  async function runCode() {
    if (!activeTopic || !editorEl) return;
    if (runBtn) runBtn.disabled = true;
    setStatus("Running...");
    if (stdoutEl) stdoutEl.textContent = "";
    if (stderrEl) stderrEl.textContent = "";

    try {
      const resp = await fetch("/api/run-python", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: editorEl.value,
          topic_id: activeTopic.id,
          timeout_sec: 5.0,
        }),
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const res = await resp.json();
      if (stdoutEl) stdoutEl.textContent = res.stdout || "";
      if (stderrEl) stderrEl.textContent = res.stderr || "";

      const duration = Number(res.duration_ms ?? 0).toFixed(1);
      if (res.timed_out) {
        setStatus(`Timed out (${duration} ms)`, "err");
      } else if (res.ok) {
        setStatus(`OK (exit 0, ${duration} ms)`, "ok");
        if (typeof onRunSuccess === "function") {
          onRunSuccess(activeTopic.id);
        }
      } else {
        setStatus(`Error (exit ${res.exit_code}, ${duration} ms)`, "err");
      }
    } catch (err) {
      setStatus(`Request failed: ${err.message}`, "err");
      if (stderrEl) stderrEl.textContent = String(err);
    } finally {
      if (runBtn) runBtn.disabled = false;
    }
  }

  if (editorEl) {
    editorEl.addEventListener("input", () => {
      isDirty = editorEl.value !== lastSyncedSnippet;
      if (explanationEl) explanationEl.hidden = editorEl.value !== explainedSource || !explainedSource.trim();
      if (!isDirty) {
        setScopeBadge("");
      }
    });
  }
  if (syncBtn) syncBtn.addEventListener("click", syncNow);
  if (resetBtn) resetBtn.addEventListener("click", resetToDefault);
  if (runBtn) runBtn.addEventListener("click", runCode);

  return {
    loadTopic,
    onPlaygroundEvaluated,
    syncNow,
    resetToDefault,
    loadSnippetIntoEditor,
    runCode,
  };
}
