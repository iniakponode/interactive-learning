import { renderBasicVisualizer } from "./components/visualizers_basic.js";
import { createInlinePythonBlock, createPythonRunner } from "./components/python_runner.js";
import { renderTopicQuiz } from "./components/nlp_quizzes.js";
import { renderTopicAnimation } from "./components/nlp_animations.js";
import { exportNlpTranscript, loadLabScores, renderTopicLabAssessment } from "./components/nlp_lab_assessments.js";
import { NLP_LESSON_NOTES } from "./components/nlp_lesson_notes.js";
import { createConceptDiagram } from "./components/concept_diagrams.js";


const PROGRESS_STORAGE_KEY = "nocode_nlp_progress_v1";
const THEME_STORAGE_KEY = "ndu_cs_portal_theme";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { visited: [], evaluated: [], run: [], quizPassed: [] };
    const parsed = JSON.parse(raw);
    return {
      visited: Array.isArray(parsed.visited) ? parsed.visited : [],
      evaluated: Array.isArray(parsed.evaluated) ? parsed.evaluated : [],
      run: Array.isArray(parsed.run) ? parsed.run : [],
      quizPassed: Array.isArray(parsed.quizPassed) ? parsed.quizPassed : [],
    };
  } catch {
    return { visited: [], evaluated: [], run: [], quizPassed: [] };
  }
}

function saveProgress(progress) {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in constrained environments
  }
}

const state = {
  tiers: [],
  topics: [],
  topicsById: new Map(),
  activeTopicId: null,
  currentInputs: {},
  activePresetIdx: null,
  evalSeq: 0,
  debounceTimer: null,
  progress: loadProgress(),
};

const pythonRunner = createPythonRunner({
  getInputs: () => state.currentInputs,
  onRunSuccess: (topicId) => {
    markProgress("run", topicId);
  },
});

function markProgress(bucket, topicId) {
  if (!topicId) return;
  if (!state.progress[bucket].includes(topicId)) {
    state.progress[bucket].push(topicId);
    saveProgress(state.progress);
  }
  updateProgressUI();
}

function updateProgressUI() {
  const total = state.topics.length;
  const hasRegistry = state.topicsById.size > 0;
  const evaluatedCount = hasRegistry
    ? state.progress.evaluated.filter((id) => state.topicsById.has(id)).length
    : state.progress.evaluated.length;
  const runCount = hasRegistry
    ? state.progress.run.filter((id) => state.topicsById.has(id)).length
    : state.progress.run.length;
  const quizCount = hasRegistry
    ? state.progress.quizPassed.filter((id) => state.topicsById.has(id)).length
    : state.progress.quizPassed.length;

  const exploredEl = document.getElementById("progress-explored");
  const runEl = document.getElementById("progress-run");
  const quizEl = document.getElementById("progress-quiz");
  const labsEl = document.getElementById("progress-labs");
  if (exploredEl) {
    exploredEl.textContent = `${evaluatedCount} / ${total} explored`;
  }
  if (runEl) {
    runEl.textContent = `${runCount} / ${total} Python run`;
  }
  if (quizEl) {
    quizEl.textContent = `${quizCount} / ${total} quizzes`;
  }
  if (labsEl) {
    const scores = loadLabScores();
    const gradedPassed = Object.entries(scores).filter(
      ([tid, rec]) => (!hasRegistry || state.topicsById.has(tid)) && (rec?.bestScore ?? 0) >= 70
    ).length;
    labsEl.textContent = `${gradedPassed} / ${total} graded labs`;
  }

  document.querySelectorAll("[data-topic-id]").forEach((btn) => {
    const tid = btn.dataset.topicId;
    btn.classList.toggle("is-active", tid === state.activeTopicId);
    const dot = btn.querySelector(".nav-status-dot");
    if (dot) {
      if (state.progress.run.includes(tid)) {
        dot.textContent = "✓";
        dot.classList.add("is-done");
      } else if (state.progress.evaluated.includes(tid)) {
        dot.textContent = "•";
        dot.classList.remove("is-done");
      } else {
        dot.textContent = "";
        dot.classList.remove("is-done");
      }
    }
  });
}

function renderSidebar() {
  const sidebarEl = document.getElementById("curriculum-sidebar");
  const grouped = new Map();
  state.topics.forEach((topic) => {
    if (!grouped.has(topic.tier)) grouped.set(topic.tier, []);
    grouped.get(topic.tier).push(topic);
  });

  const baseTiers = state.tiers.length ? state.tiers : ["beginner", "intermediate", "advanced"];
  const tierOrder = [...baseTiers];
  grouped.forEach((_, tier) => {
    if (!tierOrder.includes(tier)) tierOrder.push(tier);
  });

  tierOrder.forEach((tier) => {
    let sectionEl = document.querySelector(`[data-testid="tier-${CSS.escape(tier)}"]`);
    if (!sectionEl && sidebarEl) {
      sectionEl = document.createElement("section");
      sectionEl.className = "tier-group";
      sectionEl.dataset.testid = `tier-${tier}`;
      sectionEl.innerHTML = `
        <h2 data-tier-heading="${escapeHtml(tier)}"></h2>
        <div class="tier-topics" data-tier-list="${escapeHtml(tier)}"></div>
      `;
      sidebarEl.appendChild(sectionEl);
    }
    if (!sectionEl) return;

    const tierTopics = grouped.get(tier) || [];
    const headingEl = sectionEl.querySelector(`[data-tier-heading="${CSS.escape(tier)}"]`) || sectionEl.querySelector("h2");
    if (headingEl) {
      const label = tier.charAt(0).toUpperCase() + tier.slice(1);
      if (tierTopics.length === 0) {
        headingEl.textContent = `${label} (0)`;
      } else if (tierTopics.length === 1) {
        headingEl.textContent = `${label} (${tierTopics[0].code} · 1)`;
      } else {
        headingEl.textContent = `${label} (${tierTopics[0].code}–${tierTopics[tierTopics.length - 1].code} · ${tierTopics.length})`;
      }
    }

    const container = sectionEl.querySelector(`[data-tier-list="${CSS.escape(tier)}"]`);
    if (!container) return;
    container.innerHTML = "";

    tierTopics.forEach((topic) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-topic-btn";
      btn.dataset.testid = `nav-topic-${topic.id}`;
      btn.dataset.topicId = topic.id;
      btn.innerHTML = `
        <span class="nav-topic-left">
          <span class="nav-code">${escapeHtml(topic.code)}</span>
          <span class="nav-title">${escapeHtml(topic.title)}</span>
        </span>
        <span class="nav-status-dot" aria-hidden="true"></span>
      `;
      btn.addEventListener("click", () => {
        selectTopic(topic.id);
        const sidebar = document.getElementById("curriculum-sidebar");
        const toggleBtn = document.getElementById("nav-toggle-btn");
        if (sidebar && sidebar.classList.contains("is-open")) {
          sidebar.classList.remove("is-open");
          if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
        }
      });
      container.appendChild(btn);
    });
  });

  updateProgressUI();
}

function renderConceptSection(topic) {
  const container = document.getElementById("concept-content");
  if (!container) return;
  const term = topic.terminology || {};
  const glossary = Array.isArray(term.glossary) ? term.glossary : [];
  const conceptSnippets = term.concept_snippets && typeof term.concept_snippets === "object"
    ? term.concept_snippets
    : {};

  const cards = [
    { key: "what_it_is", heading: "What It Is", text: term.what_it_is || "" },
    { key: "why_it_matters", heading: "Why It Matters", text: term.why_it_matters || "" },
    { key: "real_world_example", heading: "Real-World Example", text: term.real_world_example || "" },
  ];

  const noteParagraphs = Array.isArray(NLP_LESSON_NOTES[topic.id]) ? NLP_LESSON_NOTES[topic.id] : [];
  const notesHtml = noteParagraphs.length
    ? `
    <details class="nlp-lesson-notes">
      <summary>
        <span>Lecturer Lesson Notes <small>(Spoken Lecture Explanation)</small></span>
        <span class="nlp-notes-chevron" aria-hidden="true">▾</span>
      </summary>
      <div class="nlp-lesson-notes-body">
        ${noteParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </div>
    </details>`
    : "";

  container.innerHTML = `
    <div class="concept-cards"></div>
    ${notesHtml}
    <div class="glossary-box">
      <h4>Interactive Glossary (Click any term)</h4>
      <div class="glossary-pills" id="glossary-pills"></div>
      <div class="glossary-detail" id="glossary-detail"></div>
    </div>
  `;

  const cardsContainer = container.querySelector(".concept-cards");
  if (cardsContainer) {
    cards.forEach((card, index) => {
      const article = document.createElement("article");
      article.className = "concept-card";
      article.dataset.conceptCard = card.key;
      article.innerHTML = `
        <h4>${escapeHtml(card.heading)}</h4>
        <p>${escapeHtml(card.text)}</p>
      `;

      const diagram = createConceptDiagram(topic.id, card.key);
      if (diagram) article.appendChild(diagram);

      const cs = conceptSnippets[card.key];
      if (cs && typeof cs.code === "string" && cs.code.trim()) {
        const inlineBlock = createInlinePythonBlock({
          title: cs.title || "1-on-1 Python Equivalent",
          code: cs.code,
          explanation: { topic, scope: { conceptIndex: index } },
          topicId: topic.id,
          label: `${topic.code} — ${card.heading}`,
          testIdPrefix: `concept-${card.key}`,
          loadButtonLabel: "Load in Stage 3 Editor",
          collapsible: true,
          defaultOpen: false,
          onLoadToEditor: (code, label, scope) => pythonRunner.loadSnippetIntoEditor(code, label, scope),
          onRunSuccess: (tid) => markProgress("run", tid),
        });
        article.appendChild(inlineBlock);
      }
      cardsContainer.appendChild(article);
    });
  }

  const pillsEl = container.querySelector("#glossary-pills");
  const detailEl = container.querySelector("#glossary-detail");
  if (!pillsEl || !detailEl || !glossary.length) return;

  function showGlossary(idx) {
    const item = glossary[idx] || glossary[0];
    pillsEl.querySelectorAll(".glossary-pill").forEach((b, i) => {
      b.classList.toggle("is-active", i === idx);
    });
    detailEl.innerHTML = `
      <div><strong>${escapeHtml(item.term)}</strong>: ${escapeHtml(item.definition)}</div>
      <div class="glossary-example">Example: ${escapeHtml(item.example)}</div>
    `;
    if (typeof item.python_snippet === "string" && item.python_snippet.trim()) {
      const glossaryBlock = createInlinePythonBlock({
        title: `1-on-1 Python: ${item.term}`,
        code: item.python_snippet,
        explanation: { topic, scope: { glossary: item } },
        topicId: topic.id,
        label: `${topic.code} — Glossary: ${item.term}`,
        testIdPrefix: "glossary-python",
        loadButtonLabel: "Load in Stage 3 Editor",
        collapsible: false,
        defaultOpen: true,
        onLoadToEditor: (code, label, scope) => pythonRunner.loadSnippetIntoEditor(code, label, scope),
        onRunSuccess: (tid) => markProgress("run", tid),
      });
      detailEl.appendChild(glossaryBlock);
    }
  }

  glossary.forEach((entry, idx) => {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "glossary-pill";
    pill.textContent = entry.term;
    pill.addEventListener("click", () => showGlossary(idx));
    pillsEl.appendChild(pill);
  });

  showGlossary(0);
}

function renderPresets(topic) {
  const bar = document.getElementById("preset-bar");
  if (!bar) return;
  bar.innerHTML = "";
  const presets = Array.isArray(topic.presets) ? topic.presets : [];

  presets.forEach((preset, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `preset-btn ${state.activePresetIdx === idx ? "is-active" : ""}`;
    btn.dataset.testid = `preset-btn-${idx}`;
    btn.textContent = preset.label;
    btn.addEventListener("click", () => {
      state.activePresetIdx = idx;
      state.currentInputs = structuredClone(preset.inputs);
      renderPresets(topic);
      renderControls(topic, state.currentInputs, handleControlChange);
      scheduleEvaluation(0);
    });
    bar.appendChild(btn);
  });
}

function parseSliderValue(ctrl, rawVal) {
  const isInt =
    Number.isInteger(ctrl.min) &&
    Number.isInteger(ctrl.max) &&
    Number.isInteger(ctrl.step ?? 1);
  return isInt ? parseInt(rawVal, 10) : parseFloat(rawVal);
}

function renderControls(topic, values, onChange) {
  const controlsEl = document.querySelector('[data-testid="playground-controls"]');
  if (!controlsEl) return;
  controlsEl.innerHTML = "";

  (topic.controls || []).forEach((ctrl) => {
    const wrapper = document.createElement("div");
    wrapper.className = "control-group";
    if (ctrl.type === "textarea" || ctrl.type === "list" || ctrl.type === "kv_list") {
      wrapper.classList.add("is-wide");
    }

    if (ctrl.type === "toggle") {
      const label = document.createElement("label");
      label.className = "toggle-row";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = Boolean(values[ctrl.name]);
      input.dataset.controlName = ctrl.name;
      input.addEventListener("change", () => onChange(ctrl.name, input.checked, true));
      const span = document.createElement("span");
      span.textContent = ctrl.label;
      label.appendChild(input);
      label.appendChild(span);
      wrapper.appendChild(label);
      controlsEl.appendChild(wrapper);
      return;
    }

    const labelEl = document.createElement("label");
    labelEl.className = "control-label";
    labelEl.textContent = ctrl.label;
    wrapper.appendChild(labelEl);

    if (ctrl.type === "textarea") {
      const ta = document.createElement("textarea");
      ta.className = "control-textarea";
      ta.rows = ctrl.rows || 3;
      ta.maxLength = ctrl.max_length || 4000;
      ta.placeholder = ctrl.placeholder || "";
      ta.value = values[ctrl.name] ?? "";
      ta.dataset.controlName = ctrl.name;
      ta.addEventListener("input", () => onChange(ctrl.name, ta.value, false));
      wrapper.appendChild(ta);
    } else if (ctrl.type === "text") {
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "control-input";
      inp.maxLength = ctrl.max_length || 500;
      inp.placeholder = ctrl.placeholder || "";
      inp.value = values[ctrl.name] ?? "";
      inp.dataset.controlName = ctrl.name;
      inp.addEventListener("input", () => onChange(ctrl.name, inp.value, false));
      wrapper.appendChild(inp);
    } else if (ctrl.type === "select") {
      const sel = document.createElement("select");
      sel.className = "control-select";
      sel.dataset.controlName = ctrl.name;
      let valType = "string";
      (ctrl.options || []).forEach((opt) => {
        if (typeof opt.value === "number") valType = "number";
        const optionEl = document.createElement("option");
        optionEl.value = String(opt.value);
        optionEl.textContent = opt.label;
        if (String(opt.value) === String(values[ctrl.name])) {
          optionEl.selected = true;
        }
        sel.appendChild(optionEl);
      });
      sel.addEventListener("change", () => {
        const nextVal = valType === "number" ? Number(sel.value) : sel.value;
        onChange(ctrl.name, nextVal, true);
      });
      wrapper.appendChild(sel);
    } else if (ctrl.type === "slider") {
      const row = document.createElement("div");
      row.className = "slider-row";

      const range = document.createElement("input");
      range.type = "range";
      range.min = String(ctrl.min);
      range.max = String(ctrl.max);
      range.step = String(ctrl.step ?? 1);
      range.value = String(values[ctrl.name] ?? ctrl.min);
      range.dataset.controlName = ctrl.name;

      const out = document.createElement("output");
      out.className = "slider-value";
      out.dataset.sliderOutputFor = ctrl.name;
      out.textContent = range.value;

      range.addEventListener("input", () => {
        out.textContent = range.value;
        onChange(ctrl.name, parseSliderValue(ctrl, range.value), false);
      });

      const showStepper = Boolean(ctrl.stepper) || ctrl.name === "bpe_merges";
      if (showStepper) {
        const stepAmt = Number(ctrl.step ?? 1);
        const isIntStep =
          Number.isInteger(ctrl.min) &&
          Number.isInteger(ctrl.max) &&
          Number.isInteger(stepAmt);
        const formatStep = (val) => (isIntStep ? Math.round(val) : Number(val.toFixed(4)));

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "stepper-btn";
        minusBtn.textContent = `-${stepAmt}`;
        minusBtn.addEventListener("click", () => {
          const next = Math.max(Number(ctrl.min), formatStep(Number(range.value) - stepAmt));
          range.value = String(next);
          out.textContent = String(next);
          onChange(ctrl.name, next, true);
        });
        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "stepper-btn";
        plusBtn.textContent = `+${stepAmt}`;
        plusBtn.addEventListener("click", () => {
          const next = Math.min(Number(ctrl.max), formatStep(Number(range.value) + stepAmt));
          range.value = String(next);
          out.textContent = String(next);
          onChange(ctrl.name, next, true);
        });
        row.appendChild(minusBtn);
        row.appendChild(range);
        row.appendChild(plusBtn);
        row.appendChild(out);
      } else {
        row.appendChild(range);
        row.appendChild(out);
      }
      wrapper.appendChild(row);
    } else if (ctrl.type === "list") {
      const listWrap = document.createElement("div");
      listWrap.className = "list-editor";
      listWrap.dataset.listFor = ctrl.name;
      const items = Array.isArray(values[ctrl.name]) ? [...values[ctrl.name]] : [];
      const minItems = ctrl.min_items ?? 0;
      const maxItems = ctrl.max_items ?? 20;
      const useShortInput = maxItems > 10;

      function rebuildList(curr) {
        listWrap.innerHTML = "";
        curr.forEach((itemVal, idx) => {
          const row = document.createElement("div");
          row.className = "list-item-row";
          const field = useShortInput ? document.createElement("input") : document.createElement("textarea");
          if (useShortInput) {
            field.type = "text";
            field.className = "control-input";
          } else {
            field.rows = 2;
            field.className = "control-textarea";
          }
          field.placeholder = ctrl.placeholder || "";
          field.value = itemVal;
          field.addEventListener("input", () => {
            curr[idx] = field.value;
            onChange(ctrl.name, [...curr], false);
          });

          const removeBtn = document.createElement("button");
          removeBtn.type = "button";
          removeBtn.textContent = "Remove";
          removeBtn.disabled = curr.length <= minItems;
          removeBtn.addEventListener("click", () => {
            const updated = curr.filter((_, i) => i !== idx);
            onChange(ctrl.name, updated, true);
            rebuildList(updated);
          });

          row.appendChild(field);
          row.appendChild(removeBtn);
          listWrap.appendChild(row);
        });

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.textContent = `+ Add ${ctrl.item_label || "Item"}`;
        addBtn.disabled = curr.length >= maxItems;
        addBtn.addEventListener("click", () => {
          const updated = [...curr, ""];
          onChange(ctrl.name, updated, true);
          rebuildList(updated);
        });
        listWrap.appendChild(addBtn);
      }

      rebuildList(items);
      wrapper.appendChild(listWrap);
    } else if (ctrl.type === "kv_list") {
      const kvWrap = document.createElement("div");
      kvWrap.className = "list-editor";
      kvWrap.dataset.kvFor = ctrl.name;
      const items = Array.isArray(values[ctrl.name])
        ? values[ctrl.name].map((entry) => ({ key: entry.key || "", value: entry.value || "ORG" }))
        : [];
      const minItems = ctrl.min_items ?? 0;
      const maxItems = ctrl.max_items ?? 10;
      const valOpts = Array.isArray(ctrl.value_options) && ctrl.value_options.length
        ? ctrl.value_options
        : ["PERSON", "ORG", "LOC", "PRODUCT", "DATE", "MONEY"];

      function rebuildKv(curr) {
        kvWrap.innerHTML = "";
        curr.forEach((entry, idx) => {
          const row = document.createElement("div");
          row.className = "kv-item-row";

          const keyInput = document.createElement("input");
          keyInput.type = "text";
          keyInput.className = "control-input";
          keyInput.placeholder = ctrl.key_label || "Phrase";
          keyInput.value = entry.key;
          keyInput.addEventListener("input", () => {
            curr[idx] = { ...curr[idx], key: keyInput.value };
            onChange(ctrl.name, curr.map((x) => ({ ...x })), false);
          });

          const valSelect = document.createElement("select");
          valSelect.className = "control-select";
          valOpts.forEach((opt) => {
            const o = document.createElement("option");
            o.value = opt;
            o.textContent = opt;
            if (opt === entry.value) o.selected = true;
            valSelect.appendChild(o);
          });
          valSelect.addEventListener("change", () => {
            curr[idx] = { ...curr[idx], value: valSelect.value };
            onChange(ctrl.name, curr.map((x) => ({ ...x })), true);
          });

          const removeBtn = document.createElement("button");
          removeBtn.type = "button";
          removeBtn.textContent = "Remove";
          removeBtn.disabled = curr.length <= minItems;
          removeBtn.addEventListener("click", () => {
            const updated = curr.filter((_, i) => i !== idx);
            onChange(ctrl.name, updated, true);
            rebuildKv(updated);
          });

          row.appendChild(keyInput);
          row.appendChild(valSelect);
          row.appendChild(removeBtn);
          kvWrap.appendChild(row);
        });

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.textContent = "+ Add Entry";
        addBtn.disabled = curr.length >= maxItems;
        addBtn.addEventListener("click", () => {
          const updated = [...curr, { key: "", value: valOpts[0] }];
          onChange(ctrl.name, updated, true);
          rebuildKv(updated);
        });
        kvWrap.appendChild(addBtn);
      }

      rebuildKv(items);
      wrapper.appendChild(kvWrap);
    }

    if (ctrl.help_text) {
      const help = document.createElement("div");
      help.className = "control-help";
      help.textContent = ctrl.help_text;
      wrapper.appendChild(help);
    }

    controlsEl.appendChild(wrapper);
  });
}

function handleControlChange(name, value, immediate = false) {
  state.currentInputs[name] = value;
  state.activePresetIdx = null;
  document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("is-active"));
  scheduleEvaluation(immediate ? 0 : 180);
}

function updateControlValueFromVisualizer(name, value) {
  state.currentInputs[name] = value;
  state.activePresetIdx = null;
  const topic = state.topicsById.get(state.activeTopicId);
  if (topic) {
    renderPresets(topic);
    renderControls(topic, state.currentInputs, handleControlChange);
  }
  scheduleEvaluation(0);
}

function syncReconciledInputsToDOM(inputsUsed, sentInputs = null) {
  Object.entries(inputsUsed || {}).forEach(([name, val]) => {
    if (sentInputs && sentInputs[name] !== undefined && String(sentInputs[name]) === String(val)) {
      return;
    }
    const el = document.querySelector(`[data-control-name="${CSS.escape(name)}"]`);
    if (!el) return;
    if (el.type === "range") {
      if (Number(el.value) !== Number(val)) {
        el.value = String(val);
        const out = document.querySelector(`[data-slider-output-for="${CSS.escape(name)}"]`);
        if (out) out.textContent = String(val);
      }
    } else if (el.tagName === "SELECT") {
      const nextStr = String(val);
      if (el.value !== nextStr && Array.from(el.options).some((o) => o.value === nextStr)) {
        el.value = nextStr;
      }
    } else if (el.type === "checkbox") {
      el.checked = Boolean(val);
    }
  });
}

function scheduleEvaluation(delayMs = 180) {
  state.evalSeq += 1;
  if (state.debounceTimer) {
    window.clearTimeout(state.debounceTimer);
    state.debounceTimer = null;
  }
  if (delayMs <= 0) {
    evaluatePlayground();
    return;
  }
  state.debounceTimer = window.setTimeout(() => {
    state.debounceTimer = null;
    evaluatePlayground();
  }, delayMs);
}

async function evaluatePlayground() {
  const topic = state.topicsById.get(state.activeTopicId);
  if (!topic) return;

  const seq = ++state.evalSeq;
  const targetTopicId = topic.id;
  const sentInputs = structuredClone(state.currentInputs);
  const outputEl = document.querySelector('[data-testid="playground-output"]');

  try {
    const resp = await fetch(`/api/playground/${encodeURIComponent(targetTopicId)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inputs: sentInputs }),
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const result = await resp.json();

    if (seq !== state.evalSeq || state.activeTopicId !== targetTopicId) {
      return;
    }

    const controlTypeByName = new Map((topic.controls || []).map((c) => [c.name, c.type]));
    const reconciledInputs = result.inputs_used || {};
    Object.entries(reconciledInputs).forEach(([name, val]) => {
      const ctrlType = controlTypeByName.get(name);
      if (ctrlType === "list" || ctrlType === "kv_list") {
        if (state.currentInputs[name] === undefined) {
          state.currentInputs[name] = structuredClone(val);
        }
        return;
      }
      if (
        sentInputs[name] === undefined ||
        ((ctrlType === "slider" || ctrlType === "select" || ctrlType === "toggle") &&
          JSON.stringify(sentInputs[name]) !== JSON.stringify(val))
      ) {
        state.currentInputs[name] = structuredClone(val);
      }
    });
    syncReconciledInputsToDOM(reconciledInputs, sentInputs);
    pythonRunner.onPlaygroundEvaluated(result.synced_python_snippet);

    if (outputEl) {
      const vizOptions = {
        onLoadSnippet: (code, label, scope) => pythonRunner.loadSnippetIntoEditor(code, label, scope),
        onRunSuccess: (tid) => markProgress("run", tid),
      };
      if (result.tier === "advanced") {
        const mod = await import("./components/visualizers_advanced.js");
        if (seq !== state.evalSeq || state.activeTopicId !== targetTopicId) return;
        mod.renderAdvancedVisualizer(outputEl, topic, result, updateControlValueFromVisualizer, vizOptions);
      } else {
        renderBasicVisualizer(outputEl, topic, result, updateControlValueFromVisualizer, vizOptions);
      }
      const sectionDescriptions = new Map((topic.sections ?? []).map(({ id, description }) => [id, description]));
      outputEl.querySelectorAll(".viz-subpanel[data-section-id]").forEach((panel) => {
        const description = sectionDescriptions.get(panel.dataset.sectionId);
        if (!description) return;
        const guide = document.createElement("p");
        guide.className = "section-guide";
        guide.textContent = description;
        const heading = panel.querySelector("h4");
        if (heading) heading.after(guide);
        else panel.prepend(guide);
      });
    }

    markProgress("evaluated", targetTopicId);
  } catch (err) {
    if (outputEl && seq === state.evalSeq && state.activeTopicId === targetTopicId) {
      outputEl.innerHTML = `<div class="inspector-box" style="color:var(--err);">Playground evaluation error: ${escapeHtml(err.message)}</div>`;
    }
  }
}

function selectTopic(topicId) {
  const topic = state.topicsById.get(topicId);
  if (!topic) return;

  state.activeTopicId = topic.id;
  window.CSPortalAuth?.recordPublicPage("topic-" + topic.id);
  state.activePresetIdx = null;
  state.currentInputs = structuredClone(topic.default_inputs || {});

  const codeEl = document.getElementById("active-topic-code");
  const tierEl = document.getElementById("active-topic-tier");
  const titleEl = document.getElementById("active-topic-title");
  const descEl = document.getElementById("active-topic-desc");
  if (codeEl) codeEl.textContent = topic.code;
  if (tierEl) tierEl.textContent = topic.tier;
  if (titleEl) titleEl.textContent = topic.title;
  if (descEl) descEl.textContent = topic.short_description;

  markProgress("visited", topic.id);
  renderConceptSection(topic);
  renderTopicAnimation(document.getElementById("animation-content"), topic.id);
  renderPresets(topic);
  renderControls(topic, state.currentInputs, handleControlChange);
  pythonRunner.loadTopic(topic);
  renderTopicQuiz(document.getElementById("quiz-content"), topic.id, {
    isPassed: state.progress.quizPassed.includes(topic.id),
    onPass: (tid) => markProgress("quizPassed", tid),
  });
  renderTopicLabAssessment(document.getElementById("lab-assessment-content"), topic, {
    onScoreUpdated: () => updateProgressUI(),
  });
  scheduleEvaluation(0);
}

function initThemeToggle() {
  const btn = document.getElementById("theme-toggle-btn");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (btn) btn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  }
  const saved =
    window.localStorage.getItem(THEME_STORAGE_KEY) ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(saved);
  if (btn) {
    btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      applyTheme(next);
    });
  }
}

async function initApp() {
  initThemeToggle();
  const transcriptBtn = document.getElementById("export-transcript-btn");
  if (transcriptBtn) {
    transcriptBtn.addEventListener("click", () => {
      exportNlpTranscript(state.topics, state.progress);
    });
  }
  const navToggleBtn = document.getElementById("nav-toggle-btn");
  const sidebar = document.getElementById("curriculum-sidebar");
  if (navToggleBtn && sidebar) {
    navToggleBtn.addEventListener("click", () => {
      const next = !sidebar.classList.contains("is-open");
      sidebar.classList.toggle("is-open", next);
      navToggleBtn.setAttribute("aria-expanded", next ? "true" : "false");
    });
  }

  try {
    const resp = await fetch("/api/topics");
    if (!resp.ok) throw new Error(`Failed to load curriculum: HTTP ${resp.status}`);
    const payload = await resp.json();
    state.tiers =
      Array.isArray(payload.tiers) && payload.tiers.length
        ? payload.tiers
        : ["beginner", "intermediate", "advanced"];
    state.topics = Array.isArray(payload.topics) ? payload.topics : [];
    state.topicsById = new Map(state.topics.map((t) => [t.id, t]));
    renderSidebar();
    if (state.topics.length) {
      selectTopic(state.topics[0].id);
    }
  } catch (err) {
    const outputEl = document.querySelector('[data-testid="playground-output"]');
    if (outputEl) {
      outputEl.innerHTML = `<div class="inspector-box" style="color:var(--err);">Failed to initialize platform: ${escapeHtml(err.message)}</div>`;
    }
  }
}

initApp();
