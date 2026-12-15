/**
 * No-Code NLP Graded Practical Lab Assessments (All 25 Topics)
 * Students configure no-code NLP pipeline parameters to beat target thresholds
 * on visible + hidden test corpora, with Independent/Guided tracking and SHA-256 receipts.
 */

const LAB_SCORES_KEY = "nocode_nlp_lab_scores_v1";
const PROFILE_KEY = "nocode_nlp_student_profile_v1";

function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

import { loadNlpAssessment, nlpAssessmentError } from "./assessment_access.js";

export function loadLabScores() {
  try {
    const raw = window.localStorage.getItem(LAB_SCORES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLabScore(topicId, scorePct, mode) {
  const scores = loadLabScores();
  const prev = scores[topicId];
  const prevBest = prev?.bestScore ?? -1;
  const nextBest = Math.max(prevBest, scorePct);
  const nextMode =
    scorePct > prevBest
      ? mode
      : scorePct === prevBest && prev?.mode === "guided" && mode === "independent"
      ? "independent"
      : prev?.mode ?? mode;
  scores[topicId] = {
    bestScore: nextBest,
    mode: nextMode,
    attempts: (prev?.attempts ?? 0) + 1,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(LAB_SCORES_KEY, JSON.stringify(scores));
  } catch {
    // ignore
  }
  return scores;
}

function loadProfile() {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : { studentName: "NLP Student", matricNumber: "CS-NLP-001" };
  } catch {
    return { studentName: "NLP Student", matricNumber: "CS-NLP-001" };
  }
}

function saveProfile(profile) {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportNlpTranscript(topics, progress) {
  const profile = loadProfile();
  const scores = loadLabScores();
  const rows = topics
    .map((t) => {
      const s = scores[t.id];
      const labStr = s ? `${s.bestScore}% (${s.mode === "guided" ? "Guided" : "Independent"})` : "Not attempted";
      const pyDone = progress.run.includes(t.id) ? "Yes" : "No";
      const quizDone = progress.quizPassed.includes(t.id) ? "Passed" : "Pending";
      return `| ${t.code} | ${t.title} | ${labStr} | ${pyDone} | ${quizDone} |`;
    })
    .join("\n");

  const gradedList = Object.values(scores);
  const avgLab = gradedList.length
    ? Math.round(gradedList.reduce((sum, x) => sum + x.bestScore, 0) / gradedList.length)
    : 0;

  const md = `# No-Code NLP Learning Platform — Course Assessment Transcript

- **Course:** No-Code NLP Learning Platform (25 Topics)
- **Student Name:** ${profile.studentName || "Student"}
- **Student / Matric ID:** ${profile.matricNumber || "N/A"}
- **Generated (UTC):** ${new Date().toISOString()}
- **Graded Practical Pipelines Completed:** ${gradedList.length} / ${topics.length} (Average Best Score: ${avgLab}%)
- **Quizzes Passed:** ${progress.quizPassed.length} / ${topics.length}

## Topic-by-Topic Practical Assessment Breakdown

| Code | Topic | Graded Pipeline | Python Run | Quiz |
| :--- | :--- | :---: | :---: | :---: |
${rows}
`;

  downloadBlob(md, `nocode-nlp-transcript-${new Date().toISOString().slice(0, 10)}.md`, "text/markdown;charset=utf-8");
}

export async function renderTopicLabAssessment(container, topic, { onScoreUpdated } = {}) {
  if (!container || !topic) return;
  const data = await loadNlpAssessment(container, "lab", topic.id);
  if (!data) return;
  const spec = data.assessment;
  if (!spec) {
    container.innerHTML = `<p class="muted">No graded practical challenge configured for this topic.</p>`;
    return;
  }

  const draftKey = `nocode_nlp_draft_${topic.id}`;
  let currentConfig = structuredClone(spec.starterConfig);
  try {
    const saved = window.localStorage.getItem(draftKey);
    if (saved) currentConfig = { ...currentConfig, ...JSON.parse(saved) };
  } catch {
    // ignore
  }

  let hintLevel = 0;
  let solutionRevealed = false;
  let lastResult = null;
  let lastReceipt = null;

  function persistDraft() {
    try {
      window.localStorage.setItem(draftKey, JSON.stringify(currentConfig));
    } catch {
      // ignore
    }
  }

  function render() {
    const profile = loadProfile();
    const scores = loadLabScores();
    const best = scores[topic.id];
    const totalWeight = spec.testCases.reduce((s, t) => s + t.weight, 0);

    const controlsHtml = spec.controls
      .map((ctrl) => {
        const val = currentConfig[ctrl.key];
        if (ctrl.type === "checkbox") {
          return `<label class="lab-ctrl-row"><input type="checkbox" data-ctrl-key="${escapeHtml(ctrl.key)}" ${val ? "checked" : ""}> <span>${escapeHtml(ctrl.label)}</span></label>`;
        }
        if (ctrl.type === "select") {
          const opts = (ctrl.options || [])
            .map((o) => `<option value="${escapeHtml(o)}" ${String(val) === String(o) ? "selected" : ""}>${escapeHtml(o)}</option>`)
            .join("");
          return `<label class="lab-ctrl-field"><span>${escapeHtml(ctrl.label)}</span><select data-ctrl-key="${escapeHtml(ctrl.key)}">${opts}</select></label>`;
        }
        return `<label class="lab-ctrl-field"><span>${escapeHtml(ctrl.label)}</span><input type="number" data-ctrl-key="${escapeHtml(ctrl.key)}" value="${escapeHtml(val)}" min="${ctrl.min ?? ""}" max="${ctrl.max ?? ""}" step="${ctrl.step ?? "any"}"></label>`;
      })
      .join("");

    const resultsHtml = lastResult
      ? `
      <div class="lab-results-box">
        <div class="lab-results-header">
          <div>
            <div class="lab-score-label">Auto-Grader Score (${lastResult.mode === "independent" ? "Independent Attempt" : "Guided Attempt"})</div>
            <div class="lab-score-big">${lastResult.scorePct}% <span>(${lastResult.earnedWeight}/${lastResult.totalWeight} pts)</span></div>
          </div>
          <div class="lab-receipt-actions">
            <button type="button" class="lab-btn lab-btn-primary" data-action="export-md">Export Receipt (.md)</button>
            <button type="button" class="lab-btn" data-action="export-json">Export Receipt (.json)</button>
          </div>
        </div>
        <div class="lab-progress-bar"><div class="lab-progress-fill" style="width:${lastResult.scorePct}%"></div></div>
        <ul class="lab-test-list">
          ${lastResult.tests
            .map(
              (t) => `
            <li class="lab-test-item ${t.passed ? "is-pass" : "is-fail"}">
              <span>${t.passed ? "✓" : "✗"} ${escapeHtml(t.label)} ${t.hidden ? '<span class="lab-hidden-tag">Hidden</span>' : ""}</span>
              <strong>${t.passed ? `+${t.weight}%` : `0/${t.weight}%`}</strong>
            </li>`
            )
            .join("")}
        </ul>
        <div class="lab-sha-row">SHA-256 Digest: <code>${escapeHtml(lastReceipt.sha256.slice(0, 28))}…</code></div>
      </div>`
      : "";

    container.innerHTML = `
      <div class="lab-assessment-card" data-testid="nlp-lab-assessment">
        <div class="lab-card-top">
          <div>
            <div class="lab-badges">
              <span class="lab-badge lab-badge-accent">Graded Practical Pipeline</span>
              <span class="lab-badge">${spec.testCases.length} Automated Checks (${totalWeight}% Weight)</span>
              <span class="lab-badge lab-badge-ok">SHA-256 Receipt</span>
            </div>
            <h4 class="lab-title">${escapeHtml(spec.title)}</h4>
            <p class="lab-prompt">${escapeHtml(spec.prompt)}</p>
          </div>
          <div class="lab-best-box">
            ${
              best
                ? `<div class="lab-best-label">Best Recorded</div><div class="lab-best-val">${best.bestScore}% <small>(${best.mode === "independent" ? "Independent" : "Guided"})</small></div>`
                : `<div class="lab-best-empty">Not yet graded</div>`
            }
          </div>
        </div>

        <div class="lab-identity-grid">
          <label class="lab-ctrl-field">
            <span>Student Name (for Receipt)</span>
            <input type="text" data-profile="studentName" value="${escapeHtml(profile.studentName)}">
          </label>
          <label class="lab-ctrl-field">
            <span>Student / Matric ID</span>
            <input type="text" data-profile="matricNumber" value="${escapeHtml(profile.matricNumber)}">
          </label>
        </div>

        <div class="lab-controls-panel">
          <div class="lab-controls-heading">Configure No-Code Pipeline Parameters</div>
          <div class="lab-controls-grid">${controlsHtml}</div>
        </div>

        <div class="lab-actions-bar">
          <div class="lab-actions-group">
            <button type="button" class="lab-btn lab-btn-primary" data-action="grade" data-testid="nlp-grade-btn">Submit &amp; Grade Pipeline</button>
            <button type="button" class="lab-btn" data-action="reset">Reset Starter</button>
          </div>
          <div class="lab-actions-group">
            ${hintLevel < 2 ? `<button type="button" class="lab-btn lab-btn-warn" data-action="hint">${hintLevel === 0 ? "Show Hint 1" : "Show Hint 2"}</button>` : ""}
            <button type="button" class="lab-btn" data-action="toggle-ref">${solutionRevealed ? "Hide Reference Config" : "Show Reference Config"}</button>
          </div>
        </div>

        ${
          hintLevel > 0
            ? `<div class="lab-hint-box"><strong>Hint 1:</strong> ${escapeHtml(spec.hints[0])}${hintLevel >= 2 ? `<br><strong>Hint 2:</strong> ${escapeHtml(spec.hints[1])}` : ""}</div>`
            : ""
        }

        ${
          solutionRevealed
            ? `<div class="lab-ref-box">
                <div class="lab-ref-top">
                  <span>Reference Configuration (Viewing marks attempt as <strong>Guided</strong>)</span>
                  <button type="button" class="lab-btn lab-btn-primary" data-action="load-ref">Apply Reference Config</button>
                </div>
                <pre>${escapeHtml(JSON.stringify(spec.referenceConfig, null, 2))}</pre>
              </div>`
            : ""
        }

        ${resultsHtml}
      </div>
    `;

    // Bind profile inputs
    container.querySelectorAll("[data-profile]").forEach((input) => {
      input.addEventListener("input", () => {
        const p = loadProfile();
        p[input.dataset.profile] = input.value;
        saveProfile(p);
      });
    });

    // Bind pipeline controls
    container.querySelectorAll("[data-ctrl-key]").forEach((el) => {
      el.addEventListener("change", () => {
        const key = el.dataset.ctrlKey;
        if (el.type === "checkbox") currentConfig[key] = el.checked;
        else if (el.type === "number") currentConfig[key] = Number(el.value);
        else currentConfig[key] = el.value;
        persistDraft();
      });
    });

    // Bind actions
    const gradeBtn = container.querySelector('[data-action="grade"]');
    if (gradeBtn) {
      gradeBtn.addEventListener("click", async () => {
        const mode = solutionRevealed ? "guided" : "independent";
        gradeBtn.disabled = true;
        gradeBtn.textContent = "Grading…";
        try {
          const result = await window.CSPortalAuth.gradeNlpLab(topic.id, topic.code, currentConfig, mode);
          if (!container.contains(gradeBtn)) return;
          const { tests, earnedWeight, totalWeight, scorePct, receipt, saved } = result;
          lastResult = { tests, earnedWeight, totalWeight, scorePct, mode };
          lastReceipt = receipt;
          if (saved) onScoreUpdated?.(saveLabScore(topic.id, scorePct, mode));
          render();
        } catch (error) {
          if (!container.contains(gradeBtn)) return;
          gradeBtn.disabled = false;
          gradeBtn.textContent = nlpAssessmentError(error) + " Retry grading";
        }
      });
    }

    const resetBtn = container.querySelector('[data-action="reset"]');
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        currentConfig = structuredClone(spec.starterConfig);
        persistDraft();
        lastResult = null;
        lastReceipt = null;
        render();
      });
    }

    const hintBtn = container.querySelector('[data-action="hint"]');
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        hintLevel = Math.min(2, hintLevel + 1);
        render();
      });
    }

    const refBtn = container.querySelector('[data-action="toggle-ref"]');
    if (refBtn) {
      refBtn.addEventListener("click", () => {
        solutionRevealed = !solutionRevealed;
        render();
      });
    }

    const loadRefBtn = container.querySelector('[data-action="load-ref"]');
    if (loadRefBtn) {
      loadRefBtn.addEventListener("click", () => {
        solutionRevealed = true;
        currentConfig = structuredClone(spec.referenceConfig);
        persistDraft();
        render();
      });
    }

    const mdBtn = container.querySelector('[data-action="export-md"]');
    if (mdBtn && lastReceipt) {
      mdBtn.addEventListener("click", () => {
        const rows = lastReceipt.tests
          .map((t) => `| ${t.id} | ${t.label}${t.hidden ? " (Hidden)" : ""} | ${t.weight}% | ${t.passed ? "PASS" : "FAIL"} |`)
          .join("\n");
        const md = `# No-Code NLP Practical Pipeline Assessment Receipt

- **Course:** No-Code NLP Learning Platform
- **Topic:** ${lastReceipt.topicCode} — ${lastReceipt.title}
- **Student Name:** ${lastReceipt.studentName}
- **Student / Matric ID:** ${lastReceipt.matricNumber}
- **Timestamp (UTC):** ${lastReceipt.timestampUtc}
- **Attempt Mode:** ${lastReceipt.attemptMode === "independent" ? "Independent" : "Guided (Reference Viewed)"}
- **Auto-Graded Score:** **${lastReceipt.scorePct}%** (${lastReceipt.earnedWeight}/${lastReceipt.totalWeight} weight)
- **SHA-256 Verification Digest:** \`${lastReceipt.sha256}\`

## Automated Criteria Breakdown

| Test ID | Criterion | Weight | Result |
| :--- | :--- | :---: | :---: |
${rows}

## Submitted Pipeline Configuration

\`\`\`json
${JSON.stringify(lastReceipt.submittedConfig, null, 2)}
\`\`\`
`;
        downloadBlob(md, `nocode-nlp-${topic.id}-receipt.md`, "text/markdown;charset=utf-8");
      });
    }

    const jsonBtn = container.querySelector('[data-action="export-json"]');
    if (jsonBtn && lastReceipt) {
      jsonBtn.addEventListener("click", () => {
        downloadBlob(JSON.stringify(lastReceipt, null, 2), `nocode-nlp-${topic.id}-receipt.json`, "application/json;charset=utf-8");
      });
    }
  }

  render();
}
