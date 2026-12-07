/**
 * Intermediate Tier Extension Visualizers (I5–I8).
 */
import { escapeHtml, metricCard } from "./visualizers_basic.js";

function renderI5(container, result, _onControlChange, _options) {
  const s = result.summary || {};
  const v = result.visual_data || {};

  const posLabel = String(v.positive_label ?? s.positive_label ?? "positive");
  const negLabel = String(v.negative_label ?? s.negative_label ?? "negative");
  const threshold = Number(v.threshold ?? s.threshold ?? 0.5);
  const lossHistory = Array.isArray(v.loss_history) ? v.loss_history : [];
  const sigCurve = Array.isArray(v.sigmoid_curve) ? v.sigmoid_curve : [];
  const cm = v.confusion_matrix || { tp: 0, fp: 0, tn: 0, fn: 0 };
  const metrics = v.metrics || {};
  const evalPreds = Array.isArray(v.eval_predictions) ? v.eval_predictions : [];
  const testPred = v.test_prediction || {};
  const contribs = Array.isArray(testPred.contributions) ? testPred.contributions : [];
  const topPos = Array.isArray(v.top_positive_weights) ? v.top_positive_weights : [];
  const topNeg = Array.isArray(v.top_negative_weights) ? v.top_negative_weights : [];

  const acc = Number(metrics.accuracy ?? s.accuracy ?? 0);
  const prec = Number(metrics.precision ?? s.precision ?? 0);
  const rec = Number(metrics.recall ?? s.recall ?? 0);
  const f1 = Number(metrics.f1 ?? s.f1 ?? 0);
  const finalLoss = Number(s.final_loss ?? (lossHistory.length ? lossHistory[lossHistory.length - 1].loss : 0));
  const testProb = Number(testPred.probability ?? s.test_probability ?? 0.5);
  const testLogit = Number(testPred.logit ?? 0);
  const bias = Number(testPred.bias ?? v.bias ?? 0);
  const predName = String(testPred.predicted_label ?? s.test_prediction ?? posLabel);
  const isPos = Boolean(testPred.is_positive ?? testProb >= threshold);

  // Build dual SVG: Left = Loss Curve, Right = Sigmoid Curve + Threshold + Test Point
  const svgW = 520;
  const svgH = 210;

  // Left chart bounds (BCE Loss)
  const lx0 = 38;
  const lx1 = 236;
  const ly0 = 26;
  const ly1 = 176;
  const maxLoss = Math.max(0.1, ...lossHistory.map((pt) => Number(pt.loss || 0)));
  const minLoss = Math.min(0, ...lossHistory.map((pt) => Number(pt.loss || 0)));
  const lossSpan = Math.max(1e-6, maxLoss - minLoss);
  const lossPoints = lossHistory
    .map((pt, idx) => {
      const denom = Math.max(1, lossHistory.length - 1);
      const px = lx0 + (idx / denom) * (lx1 - lx0);
      const py = ly1 - ((Number(pt.loss || 0) - minLoss) / lossSpan) * (ly1 - ly0);
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(" ");

  // Right chart bounds (Sigmoid Curve)
  const rx0 = 286;
  const rx1 = 496;
  const ry0 = 26;
  const ry1 = 176;
  const zMin = -6;
  const zMax = 6;
  const sigPoints = sigCurve
    .map((pt) => {
      const zClamped = Math.max(zMin, Math.min(zMax, Number(pt.z || 0)));
      const px = rx0 + ((zClamped - zMin) / (zMax - zMin)) * (rx1 - rx0);
      const py = ry1 - Number(pt.p || 0) * (ry1 - ry0);
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(" ");

  const threshY = ry1 - Math.max(0, Math.min(1, threshold)) * (ry1 - ry0);
  const testZClamped = Math.max(zMin, Math.min(zMax, testLogit));
  const testPx = rx0 + ((testZClamped - zMin) / (zMax - zMin)) * (rx1 - rx0);
  const testPy = ry1 - Math.max(0, Math.min(1, testProb)) * (ry1 - ry0);
  const midRx = (rx0 + rx1) / 2;

  const svgHtml = `
    <div class="svg-wrap">
      <svg class="embedding-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Gradient Descent Loss and Sigmoid Curve">
        <text x="${lx0}" y="16" font-size="11" font-weight="700" fill="#0f172a">BCE Loss over ${lossHistory.length} Epochs</text>
        <line x1="${lx0}" y1="${ly0}" x2="${lx0}" y2="${ly1}" stroke="#cbd5e1" />
        <line x1="${lx0}" y1="${ly1}" x2="${lx1}" y2="${ly1}" stroke="#cbd5e1" />
        ${lossPoints ? `<polyline fill="none" stroke="#2563eb" stroke-width="2.2" points="${lossPoints}" />` : ""}
        <text x="${lx0}" y="${ly1 + 14}" font-size="10" fill="#475569">Epoch 1</text>
        <text x="${lx1 - 38}" y="${ly1 + 14}" font-size="10" fill="#475569">Epoch ${lossHistory.length}</text>
        <text x="4" y="${ly0 + 6}" font-size="9.5" fill="#475569">${maxLoss.toFixed(2)}</text>
        <text x="4" y="${ly1}" font-size="9.5" fill="#475569">${minLoss.toFixed(2)}</text>

        <text x="${rx0}" y="16" font-size="11" font-weight="700" fill="#0f172a">Sigmoid Curve &amp; Threshold (${threshold.toFixed(2)})</text>
        <line x1="${rx0}" y1="${ry0}" x2="${rx0}" y2="${ry1}" stroke="#cbd5e1" />
        <line x1="${rx0}" y1="${ry1}" x2="${rx1}" y2="${ry1}" stroke="#cbd5e1" />
        <line x1="${midRx}" y1="${ry0}" x2="${midRx}" y2="${ry1}" stroke="#e2e8f0" stroke-dasharray="3 3" />
        <line x1="${rx0}" y1="${threshY.toFixed(1)}" x2="${rx1}" y2="${threshY.toFixed(1)}" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="5 3" />
        ${sigPoints ? `<polyline fill="none" stroke="#0f766e" stroke-width="2.2" points="${sigPoints}" />` : ""}
        <circle cx="${testPx.toFixed(1)}" cy="${testPy.toFixed(1)}" r="5" fill="${isPos ? "#16a34a" : "#dc2626"}" stroke="#ffffff" stroke-width="1.5" />
        <text x="${rx0}" y="${ry1 + 14}" font-size="10" fill="#475569">z=-6</text>
        <text x="${midRx - 8}" y="${ry1 + 14}" font-size="10" fill="#475569">z=0</text>
        <text x="${rx1 - 24}" y="${ry1 + 14}" font-size="10" fill="#475569">z=+6</text>
        <text x="${rx0 - 20}" y="${threshY.toFixed(1)}" font-size="9" font-weight="700" fill="#b45309">${threshold.toFixed(2)}</text>
      </svg>
    </div>
  `;

  // Waterfall for test_text contributions
  const maxAbsWeight = Math.max(0.5, ...contribs.map((c) => Math.abs(Number(c.weight || 0))));
  const waterfallHtml = contribs.length
    ? contribs
        .map((c) => {
          const w = Number(c.weight || 0);
          const pct = Math.min(100, (Math.abs(w) / maxAbsWeight) * 100);
          return `
          <div class="waterfall-row">
            <div><code>${escapeHtml(c.word)}</code></div>
            <div class="waterfall-track">
              <div class="waterfall-neg-zone">
                ${w < 0 ? `<div class="waterfall-bar-neg" style="width:${pct.toFixed(1)}%"></div>` : ""}
              </div>
              <div class="waterfall-pos-zone">
                ${w >= 0 ? `<div class="waterfall-bar-pos" style="width:${pct.toFixed(1)}%"></div>` : ""}
              </div>
            </div>
            <span style="text-align:right;font-family:monospace;">${w >= 0 ? "+" : ""}${w.toFixed(3)}</span>
          </div>
        `;
        })
        .join("")
    : '<p class="muted">No known vocabulary words matched in the test message (only baseline bias applies).</p>';

  const vocabPillsHtml = `
    <div style="margin-top:0.65rem;display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;">
      <span class="muted" style="font-size:0.8rem;">Top +${escapeHtml(posLabel)}:</span>
      ${
        topPos.length
          ? topPos.map((item) => `<span class="badge badge-ok">${escapeHtml(item.word)} (${Number(item.weight).toFixed(2)})</span>`).join("")
          : '<span class="muted">none</span>'
      }
      <span class="muted" style="font-size:0.8rem;margin-left:0.4rem;">Top ${escapeHtml(negLabel)}:</span>
      ${
        topNeg.length
          ? topNeg.map((item) => `<span class="badge badge-err">${escapeHtml(item.word)} (${Number(item.weight).toFixed(2)})</span>`).join("")
          : '<span class="muted">none</span>'
      }
    </div>
  `;

  const tp = Number(cm.tp ?? 0);
  const fp = Number(cm.fp ?? 0);
  const tn = Number(cm.tn ?? 0);
  const fn = Number(cm.fn ?? 0);
  const total = tp + fp + tn + fn;

  const cmDescriptions = {
    tp: `True Positive (TP = ${tp}): Actually ${posLabel} AND predicted ${posLabel}. Correctly caught positive cases.`,
    fn: `False Negative (FN = ${fn}): Actually ${posLabel}, but predicted ${negLabel}. Missed positive cases (hurts Recall).`,
    fp: `False Positive (FP = ${fp}): Actually ${negLabel}, but predicted ${posLabel}. False alarms (hurts Precision).`,
    tn: `True Negative (TN = ${tn}): Actually ${negLabel} AND predicted ${negLabel}. Correctly cleared negative cases.`,
  };

  const evalRowsHtml = evalPreds.length
    ? `
      <div class="table-scroll" style="margin-top:0.65rem;">
        <table class="data-table">
          <thead><tr><th>Evaluation Message</th><th>True</th><th>P(${escapeHtml(posLabel)})</th><th>Predicted</th><th>Outcome</th></tr></thead>
          <tbody>
            ${evalPreds
              .map((row) => {
                const outcome = String(row.outcome || "");
                const badgeCls = outcome === "TP" || outcome === "TN" ? "badge-ok" : "badge-err";
                return `
                <tr>
                  <td>${escapeHtml(row.text)}</td>
                  <td><span class="badge ${Number(row.true_label) === 1 ? "badge-accent" : ""}">${escapeHtml(row.true_name)}</span></td>
                  <td><code>${Number(row.prob ?? 0).toFixed(3)}</code></td>
                  <td>${escapeHtml(row.pred_name)}</td>
                  <td><span class="badge ${badgeCls}">${escapeHtml(outcome)}</span></td>
                </tr>
              `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `
    : '<p class="muted">No evaluation rows available.</p>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Accuracy", `${(acc * 100).toFixed(1)}%`)}
        ${metricCard("Precision", `${(prec * 100).toFixed(1)}%`)}
        ${metricCard("Recall", `${(rec * 100).toFixed(1)}%`)}
        ${metricCard("F1 Score", f1.toFixed(3))}
        ${metricCard("Final Loss", finalLoss.toFixed(4))}
        ${metricCard(`P(${posLabel})`, `${(testProb * 100).toFixed(1)}%`)}
      </div>

      <div class="viz-subpanel" data-section-id="sigmoid_training">
        <h4>Training Loss &amp; Sigmoid Decision Curve</h4>
        ${svgHtml}
      </div>

      <div class="viz-subpanel" data-section-id="test_prediction">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.6rem;margin-bottom:0.6rem;">
          <span class="badge ${isPos ? "badge-ok" : "badge-err"}" style="font-size:0.9rem;padding:0.25rem 0.7rem;">
            ${escapeHtml(predName.toUpperCase())}
          </span>
          <span class="muted">
            P(${escapeHtml(posLabel)}) = <strong>${testProb.toFixed(4)}</strong> |
            logit z = <code>${testLogit >= 0 ? "+" : ""}${testLogit.toFixed(3)}</code> (bias = <code>${bias >= 0 ? "+" : ""}${bias.toFixed(3)}</code>) |
            cutoff = <code>${threshold.toFixed(2)}</code>
          </span>
        </div>
        <div class="bar-list">${waterfallHtml}</div>
        ${vocabPillsHtml}
      </div>

      <div class="viz-subpanel" data-section-id="confusion_matrix">
        <h4>Interactive 2&times;2 Confusion Matrix (Click any cell to inspect)</h4>
        <div class="table-scroll">
          <table class="matrix-table" id="i5-cm-table">
            <thead>
              <tr>
                <th>Actual \\ Predicted</th>
                <th>Pred: ${escapeHtml(posLabel)}</th>
                <th>Pred: ${escapeHtml(negLabel)}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Actual: ${escapeHtml(posLabel)}</th>
                <td class="dp-cell is-selected" data-cm-cell="tp" style="background:#dcfce7;color:#14532d;font-weight:700;">TP: ${tp}</td>
                <td class="dp-cell" data-cm-cell="fn" style="background:#fef3c7;color:#78350f;font-weight:700;">FN: ${fn}</td>
              </tr>
              <tr>
                <th>Actual: ${escapeHtml(negLabel)}</th>
                <td class="dp-cell" data-cm-cell="fp" style="background:#fee2e2;color:#7f1d1d;font-weight:700;">FP: ${fp}</td>
                <td class="dp-cell" data-cm-cell="tn" style="background:#dcfce7;color:#14532d;font-weight:700;">TN: ${tn}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="inspector-box" id="i5-cm-inspector">${escapeHtml(cmDescriptions.tp)}</div>
      </div>

      <div class="viz-subpanel" data-section-id="eval_metrics">
        <h4>Accuracy, Precision, Recall &amp; F1 Breakdown</h4>
        <div class="inspector-box" style="margin-top:0;">
          <div><strong>Accuracy</strong> = (TP + TN) / Total = (${tp} + ${tn}) / ${total} = <code>${acc.toFixed(4)}</code></div>
          <div><strong>Precision</strong> = TP / (TP + FP) = ${tp} / (${tp} + ${fp}) = <code>${prec.toFixed(4)}</code></div>
          <div><strong>Recall</strong> = TP / (TP + FN) = ${tp} / (${tp} + ${fn}) = <code>${rec.toFixed(4)}</code></div>
          <div><strong>F1 Score</strong> = 2 &middot; P &middot; R / (P + R) = <code>${f1.toFixed(4)}</code></div>
        </div>
        ${evalRowsHtml}
      </div>
    </div>
  `;

  const cmTable = container.querySelector("#i5-cm-table");
  const cmInspector = container.querySelector("#i5-cm-inspector");
  if (cmTable && cmInspector) {
    cmTable.addEventListener("click", (ev) => {
      const cell = ev.target.closest("[data-cm-cell]");
      if (!cell) return;
      const key = cell.dataset.cmCell;
      if (!key || !cmDescriptions[key]) return;
      cmTable.querySelectorAll("[data-cm-cell]").forEach((td) => td.classList.remove("is-selected"));
      cell.classList.add("is-selected");
      cmInspector.textContent = cmDescriptions[key];
    });
  }
}

function renderI6(container, result, _onControlChange, _options) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const scheme = String(v.scheme ?? s.scheme ?? "pos_hmm");
  const states = Array.isArray(v.states) ? v.states : [];
  const tokens = Array.isArray(v.tokens) ? v.tokens : [];
  const startProbs = Array.isArray(v.start_probs) ? v.start_probs : [];
  const transMatrix = Array.isArray(v.transition_matrix) ? v.transition_matrix : [];
  const emissionRows = Array.isArray(v.emission_rows) ? v.emission_rows : [];
  const trellis = Array.isArray(v.trellis) ? v.trellis : [];
  const bestPath = Array.isArray(v.best_path) ? v.best_path : [];
  const bioTokens = Array.isArray(v.bio_tokens) ? v.bio_tokens : [];
  const nerSpans = Array.isArray(v.ner_spans) ? v.ner_spans : [];

  const bestLogProb = Number(s.best_log_prob ?? 0);
  const smoothing = Number(s.smoothing ?? 0.5);
  const oovCount = Number(s.oov_count ?? 0);

  const startMap = {};
  startProbs.forEach((sp) => {
    startMap[String(sp.tag)] = Number(sp.prob ?? 0);
  });

  const probsHtml = tokens.length
    ? `
      <div style="margin-bottom:0.65rem;font-size:0.86rem;" class="muted">
        Add-alpha smoothing <code>alpha = ${smoothing.toFixed(2)}</code> |
        Start &amp; Tag-to-Tag Transition Probabilities <code>P(next | prev)</code>:
      </div>
      <div class="table-scroll">
        <table class="matrix-table">
          <thead>
            <tr>
              <th>From \\ To</th>
              ${states.map((st) => `<th>${escapeHtml(st)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>START</th>
              ${states.map((st) => `<td><code>${(startMap[st] ?? 0).toFixed(3)}</code></td>`).join("")}
            </tr>
            ${transMatrix
              .map((row, rIdx) => {
                const fromTag = states[rIdx] ?? "";
                return `
                  <tr>
                    <th>${escapeHtml(fromTag)}</th>
                    ${(Array.isArray(row) ? row : [])
                      .map((cell) => `<td><code>${Number(cell.prob ?? 0).toFixed(3)}</code></td>`)
                      .join("")}
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
      <div style="margin:0.75rem 0 0.35rem;font-size:0.86rem;" class="muted">
        Per-Token Emission Probabilities <code>P(word | tag)</code>:
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>Token</th>
              <th>Vocab Status</th>
              ${states.map((st) => `<th>${escapeHtml(st)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${emissionRows
              .map((row) => {
                const oovBadge = row.is_oov
                  ? `<span class="badge badge-warn">OOV (&lt;UNK&gt;)${row.clue_applied ? " + clue" : ""}</span>`
                  : `<span class="badge badge-ok">In Vocab</span>`;
                return `
                  <tr>
                    <td><strong>${escapeHtml(row.token)}</strong></td>
                    <td>${oovBadge}</td>
                    ${(Array.isArray(row.emissions) ? row.emissions : [])
                      .map((em) => `<td><code>${Number(em.prob ?? 0).toFixed(4)}</code></td>`)
                      .join("")}
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `
    : '<p class="muted">Enter one or more words to compute smoothed transition and emission probabilities.</p>';

  // Determine default selected trellis cell (winning tag on last token)
  let defaultR = -1;
  let defaultC = tokens.length ? tokens.length - 1 : -1;
  if (defaultC >= 0 && bestPath[defaultC]) {
    defaultR = states.indexOf(bestPath[defaultC].tag);
  }

  function formatCellInspector(r, c) {
    const row = trellis[r];
    const cell = row && Array.isArray(row.cells) ? row.cells[c] : null;
    if (!cell) return "Click any cell in the Viterbi trellis to inspect its DP score and backpointer.";
    const lp = Number(cell.log_prob ?? 0);
    const prevLp = Number(cell.prev_best_log_prob ?? 0);
    const transLp = Number(cell.trans_log_prob ?? 0);
    const emitLp = Number(cell.emit_log_prob ?? 0);
    const breakdown =
      c === 0
        ? `start_logP(${transLp.toFixed(3)}) + emit_logP(${emitLp.toFixed(3)})`
        : `prev_delta(${prevLp.toFixed(3)}) + trans_logP(${transLp.toFixed(3)}) + emit_logP(${emitLp.toFixed(3)})`;
    return `Token[${c}] = "${String(cell.token ?? "")}" | State = ${String(row.state ?? "")} | delta = ${lp.toFixed(3)} | Backpointer = ${String(cell.backpointer ?? "START")} | Breakdown: ${breakdown}`;
  }

  const trellisHtml = tokens.length
    ? `
      <div class="pill-wrap" style="margin-bottom:0.65rem;">
        ${bestPath
          .map(
            (bpItem) =>
              `<span class="token-pill"><strong>${escapeHtml(bpItem.token)}</strong> <span class="badge badge-accent">${escapeHtml(bpItem.tag)}</span></span>`
          )
          .join("")}
      </div>
      <div class="table-scroll">
        <table class="matrix-table" id="i6-viterbi-table">
          <thead>
            <tr>
              <th>State \\ Token</th>
              ${tokens.map((t, idx) => `<th>[${idx}] ${escapeHtml(t.token)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${trellis
              .map((row, rIdx) => {
                const cells = Array.isArray(row.cells) ? row.cells : [];
                return `
                  <tr>
                    <th>${escapeHtml(row.state)}</th>
                    ${cells
                      .map((cell, cIdx) => {
                        const lp = Number(cell.log_prob);
                        const lpText = Number.isFinite(lp) ? lp.toFixed(2) : "-inf";
                        const isSel = rIdx === defaultR && cIdx === defaultC;
                        const cls = `dp-cell${cell.on_path ? " is-path" : ""}${isSel ? " is-selected" : ""}`;
                        return `
                          <td class="${cls}" data-i6-r="${rIdx}" data-i6-c="${cIdx}" style="cursor:pointer;">
                            <div><strong>${lpText}</strong></div>
                            <div class="muted" style="font-size:0.72rem;">&larr; ${escapeHtml(cell.backpointer || "START")}</div>
                          </td>
                        `;
                      })
                      .join("")}
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="inspector-box" id="i6-viterbi-inspector">${escapeHtml(
        defaultR >= 0 && defaultC >= 0 ? formatCellInspector(defaultR, defaultC) : "Click any trellis cell to inspect."
      )}</div>
    `
    : '<p class="muted">Enter words to build the Viterbi dynamic programming trellis.</p>';

  function nerClassFor(label) {
    if (label === "PER" || label === "PERSON") return "ner-PERSON";
    if (label === "ORG") return "ner-ORG";
    if (label === "LOC") return "ner-LOC";
    return "ner-PRODUCT";
  }

  function explainBioToken(item) {
    const tag = String(item.bio_tag || "O");
    if (tag.startsWith("B-")) {
      return `Token "${item.token}" is tagged ${tag} (Begin ${tag.slice(2)} entity).${item.repaired ? " (Repaired from stray I- tag.)" : ""}`;
    }
    if (tag.startsWith("I-")) {
      return `Token "${item.token}" is tagged ${tag} (Inside/continuation of ${tag.slice(2)} entity).`;
    }
    return `Token "${item.token}" is tagged O (Outside any named entity).`;
  }

  const bioHtml = tokens.length
    ? `
      <div class="pill-wrap" id="i6-bio-pills">
        ${bioTokens
          .map((bt, idx) => {
            const tag = String(bt.bio_tag || "O");
            const isEntity = tag !== "O";
            const badgeCls = tag.startsWith("B-") ? "badge-accent" : isEntity ? "badge-ok" : "";
            return `
              <button type="button" class="token-pill" data-i6-bio-idx="${idx}" style="cursor:pointer;">
                <span>${escapeHtml(bt.token)}</span>
                <span class="badge ${badgeCls}">${escapeHtml(tag)}</span>
              </button>
            `;
          })
          .join("")}
      </div>
      <div style="margin-top:0.75rem;display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;" id="i6-ner-spans">
        <span class="muted" style="font-size:0.84rem;">Merged Entities:</span>
        ${
          nerSpans.length
            ? nerSpans
                .map(
                  (sp, idx) => `
                  <button type="button" class="ner-chip ${nerClassFor(sp.label)}" data-i6-span-idx="${idx}" style="cursor:pointer;border:none;">
                    <strong>${escapeHtml(sp.text)}</strong>
                    <span>[${escapeHtml(sp.label)}]</span>
                  </button>
                `
                )
                .join("")
            : '<span class="muted">No multi-word or named entities detected (all tokens tagged O).</span>'
        }
      </div>
      <div class="inspector-box" id="i6-span-inspector">${escapeHtml(
        bioTokens.length ? explainBioToken(bioTokens[0]) : "Click any BIO token or entity chip to inspect span rules."
      )}</div>
    `
    : '<p class="muted">Enter words to inspect BIO sequence tags and multi-word entity spans.</p>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Scheme", scheme === "ner_bio" ? "NER BIO" : "POS HMM")}
        ${metricCard("Tokens", tokens.length)}
        ${metricCard("Best Log-Prob", tokens.length ? bestLogProb.toFixed(2) : "0.00")}
        ${metricCard("NER Spans / OOV", `${nerSpans.length} / ${oovCount}`)}
      </div>

      <div class="viz-subpanel" data-section-id="hmm_probs">
        <h4>Smoothed Transition &amp; Emission Probabilities</h4>
        ${probsHtml}
      </div>

      <div class="viz-subpanel" data-section-id="viterbi_trellis">
        <h4>Interactive Viterbi DP Trellis &amp; Backpointers</h4>
        ${trellisHtml}
      </div>

      <div class="viz-subpanel" data-section-id="bio_ner_spans">
        <h4>BIO Sequence Tagging &amp; Multi-Word Entity Spans</h4>
        ${bioHtml}
      </div>
    </div>
  `;

  const trellisTable = container.querySelector("#i6-viterbi-table");
  const trellisInspector = container.querySelector("#i6-viterbi-inspector");
  if (trellisTable && trellisInspector) {
    trellisTable.addEventListener("click", (ev) => {
      const td = ev.target.closest("[data-i6-r][data-i6-c]");
      if (!td) return;
      const r = Number(td.dataset.i6R);
      const c = Number(td.dataset.i6C);
      trellisTable.querySelectorAll(".dp-cell").forEach((el) => el.classList.remove("is-selected"));
      td.classList.add("is-selected");
      trellisInspector.textContent = formatCellInspector(r, c);
    });
  }

  const bioWrap = container.querySelector("#i6-bio-pills");
  const spanWrap = container.querySelector("#i6-ner-spans");
  const spanInspector = container.querySelector("#i6-span-inspector");
  if (spanInspector && bioWrap) {
    bioWrap.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-i6-bio-idx]");
      if (!btn) return;
      const idx = Number(btn.dataset.i6BioIdx);
      if (bioTokens[idx]) {
        spanInspector.textContent = explainBioToken(bioTokens[idx]);
      }
    });
  }
  if (spanInspector && spanWrap) {
    spanWrap.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-i6-span-idx]");
      if (!btn) return;
      const idx = Number(btn.dataset.i6SpanIdx);
      const sp = nerSpans[idx];
      if (sp) {
        spanInspector.textContent = `Entity "${sp.text}" [${sp.label}] covers tokens ${sp.start_tok}..${sp.end_tok} via BIO sequence: ${(sp.bio_tags || []).join(" -> ")}.`;
      }
    });
  }
}

function renderI7TreeSvg(treeRoot) {
  if (!treeRoot) return '<p class="muted">No constituency tree available.</p>';
  const leaves = [];
  let maxDepth = 0;

  function assignLayout(node, depth) {
    maxDepth = Math.max(maxDepth, depth);
    const children = Array.isArray(node.children) ? node.children : [];
    if (!children.length) {
      const x = 44 + leaves.length * 78;
      leaves.push(node);
      return { node, depth, x, children: [] };
    }
    const laidChildren = children.map((ch) => assignLayout(ch, depth + 1));
    const x = laidChildren.reduce((acc, ch) => acc + ch.x, 0) / laidChildren.length;
    return { node, depth, x, children: laidChildren };
  }

  const laid = assignLayout(treeRoot, 0);
  const svgW = Math.max(320, leaves.length * 78 + 40);
  const levelH = 54;
  const svgH = Math.max(160, (maxDepth + 2) * levelH + 24);

  const lines = [];
  const boxes = [];

  function drawNode(item) {
    const cx = item.x;
    const cy = 28 + item.depth * levelH;
    for (const ch of item.children) {
      const chY = 28 + ch.depth * levelH;
      lines.push(
        `<line x1="${cx.toFixed(1)}" y1="${(cy + 13).toFixed(1)}" x2="${ch.x.toFixed(1)}" y2="${(chY - 13).toFixed(1)}" stroke="#94a3b8" stroke-width="1.6" />`
      );
      drawNode(ch);
    }
    const sym = String(item.node.symbol || "");
    const boxW = Math.max(36, sym.length * 8 + 14);
    const isRoot = item.depth === 0;
    boxes.push(
      `<rect x="${(cx - boxW / 2).toFixed(1)}" y="${(cy - 12).toFixed(1)}" width="${boxW}" height="24" rx="6" fill="${isRoot ? "#dbeafe" : "#f1f5f9"}" stroke="${isRoot ? "#1d4ed8" : "#64748b"}" stroke-width="1.3" />`
    );
    boxes.push(
      `<text x="${cx.toFixed(1)}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">${escapeHtml(sym)}</text>`
    );
    if (item.node.word) {
      const wy = cy + levelH - 10;
      lines.push(
        `<line x1="${cx.toFixed(1)}" y1="${(cy + 12).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(wy - 12).toFixed(1)}" stroke="#cbd5e1" stroke-dasharray="3 2" />`
      );
      boxes.push(
        `<text x="${cx.toFixed(1)}" y="${(wy + 3).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="#0f766e">${escapeHtml(item.node.word)}</text>`
      );
    }
  }

  drawNode(laid);
  return `
    <div class="svg-scroll-wrap">
      <svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Constituency Parse Tree">
        ${lines.join("")}
        ${boxes.join("")}
      </svg>
    </div>
  `;
}

function renderI7DepsSvg(tokens, deps) {
  if (!tokens.length) return '<p class="muted">No tokens to draw dependency arcs.</p>';
  const spacing = 84;
  const svgW = Math.max(320, tokens.length * spacing + 40);
  const baseY = 148;
  const svgH = 196;
  const xFor = (idx) => 46 + idx * spacing;

  const arcSvg = [];
  deps.forEach((dep, dIdx) => {
    const depIdx = Number(dep.dep_idx);
    const headIdx = Number(dep.head_idx);
    const dx = xFor(depIdx);
    if (headIdx < 0) {
      arcSvg.push(
        `<line x1="${dx.toFixed(1)}" y1="26" x2="${dx.toFixed(1)}" y2="${baseY - 18}" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#i7-dep-arrow)" />`
      );
      arcSvg.push(
        `<rect x="${(dx - 22).toFixed(1)}" y="6" width="44" height="18" rx="4" fill="#dbeafe" stroke="#1d4ed8" />`
      );
      arcSvg.push(
        `<text x="${dx.toFixed(1)}" y="19" text-anchor="middle" font-size="10" font-weight="700" fill="#1e3a8a" data-i7-dep-idx="${dIdx}" style="cursor:pointer;">ROOT</text>`
      );
      return;
    }
    const hx = xFor(headIdx);
    const span = Math.max(1, Math.abs(depIdx - headIdx));
    const archH = Math.min(106, 26 + span * 20);
    const midX = (hx + dx) / 2;
    const ctrlY = baseY - 18 - archH;
    const labelY = baseY - 18 - archH * 0.55;
    arcSvg.push(
      `<path d="M ${hx.toFixed(1)},${baseY - 16} Q ${midX.toFixed(1)},${ctrlY.toFixed(1)} ${dx.toFixed(1)},${baseY - 18}" fill="none" stroke="#0f766e" stroke-width="1.7" marker-end="url(#i7-dep-arrow)" />`
    );
    arcSvg.push(
      `<rect x="${(midX - 20).toFixed(1)}" y="${(labelY - 10).toFixed(1)}" width="40" height="16" rx="4" fill="#ffffff" stroke="#0f766e" stroke-width="1" />`
    );
    arcSvg.push(
      `<text x="${midX.toFixed(1)}" y="${(labelY + 1).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f766e" data-i7-dep-idx="${dIdx}" style="cursor:pointer;">${escapeHtml(dep.relation)}</text>`
    );
  });

  const tokSvg = tokens
    .map((tok, idx) => {
      const tx = xFor(idx);
      return `
        <rect x="${(tx - 32).toFixed(1)}" y="${baseY - 14}" width="64" height="28" rx="6" fill="#f8fafc" stroke="#cbd5e1" />
        <text x="${tx.toFixed(1)}" y="${baseY + 4}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0f172a">${escapeHtml(tok)}</text>
      `;
    })
    .join("");

  return `
    <div class="svg-scroll-wrap">
      <svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" id="i7-dep-svg" role="img" aria-label="Dependency Arcs">
        <defs>
          <marker id="i7-dep-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#0f766e" />
          </marker>
        </defs>
        ${arcSvg.join("")}
        ${tokSvg}
      </svg>
    </div>
  `;
}

function renderI7(container, result, _onControlChange, _options) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const tokens = Array.isArray(v.tokens) ? v.tokens : [];
  const lexicalTags = Array.isArray(v.lexical_tags) ? v.lexical_tags : [];
  const binaryRules = Array.isArray(v.binary_rules_used) ? v.binary_rules_used : [];
  const ckyChart = Array.isArray(v.cky_chart) ? v.cky_chart : [];
  const trees = Array.isArray(v.trees) ? v.trees : [];
  const deps = Array.isArray(v.dependencies) ? v.dependencies : [];
  const showDeps = Boolean(v.show_dependencies ?? s.show_dependencies ?? true);
  const parsedOk = Boolean(s.parsed_ok ?? trees.length > 0);
  const isAmbiguous = Boolean(s.is_ambiguous ?? trees.length > 1);

  const grammarHtml = tokens.length
    ? `
      <div class="pill-wrap" style="margin-bottom:0.65rem;">
        ${lexicalTags
          .map((item) => {
            const tags = Array.isArray(item.tags) ? item.tags : [];
            const badge = item.is_oov
              ? '<span class="badge badge-warn">OOV</span>'
              : tags.map((t) => `<span class="badge badge-ok">${escapeHtml(t)}</span>`).join("");
            return `<span class="token-pill"><strong>${escapeHtml(item.token)}</strong> ${badge}</span>`;
          })
          .join("")}
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>CNF Rule</th><th>Uses in Chart</th></tr></thead>
          <tbody>
            ${binaryRules
              .map(
                (r) => `
                  <tr>
                    <td><code>${escapeHtml(r.lhs)} &rarr; ${escapeHtml(r.rhs1)} ${escapeHtml(r.rhs2)}</code></td>
                    <td><code>${Number(r.count ?? 0)}</code></td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
    : '<p class="muted">Enter a sentence to check tokens against the CFG lexicon and CNF rules.</p>';

  function formatCkyCell(i, j) {
    const cell = ckyChart[i] && ckyChart[i][j];
    if (!cell || j < i) return "Select a valid upper-triangular cell (i <= j).";
    const syms = Array.isArray(cell.symbols) ? cell.symbols : [];
    if (!syms.length) return `Span [${i}..${j}] "${cell.span_text}": empty (no valid phrase).`;
    const parts = syms.map((symObj) => {
      const derivLabels = (symObj.derivations || []).map((d) => d.label).join("; ");
      return `${symObj.symbol} (${derivLabels})`;
    });
    return `Span [${i}..${j}] "${cell.span_text}" -> ${parts.join(" | ")}`;
  }

  const ckyTableHtml = tokens.length
    ? `
      <div class="table-scroll">
        <table class="matrix-table" id="i7-cky-table">
          <thead>
            <tr>
              <th>i \\ j</th>
              ${tokens.map((tok, j) => `<th>[${j}] ${escapeHtml(tok)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${ckyChart
              .map(
                (row, i) => `
                  <tr>
                    <th>[${i}] ${escapeHtml(tokens[i] || "")}</th>
                    ${(Array.isArray(row) ? row : [])
                      .map((cell, j) => {
                        if (j < i) {
                          return '<td style="background:#f8fafc;color:#94a3b8;">&mdash;</td>';
                        }
                        const syms = Array.isArray(cell.symbols) ? cell.symbols : [];
                        const totalDeriv = syms.reduce((acc, item) => acc + (item.derivations?.length || 0), 0);
                        const isTop = i === 0 && j === tokens.length - 1 && syms.some((x) => x.symbol === "S");
                        const symNames = syms.map((x) => escapeHtml(x.symbol)).join(", ");
                        return `
                          <td class="dp-cell${isTop ? " is-path is-selected" : ""}" data-i7-i="${i}" data-i7-j="${j}" style="cursor:pointer;">
                            <div>${symNames || '<span class="muted">&empty;</span>'}</div>
                            ${totalDeriv > 1 ? `<span class="badge badge-warn" style="font-size:0.7rem;">${totalDeriv} ways</span>` : ""}
                          </td>
                        `;
                      })
                      .join("")}
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="inspector-box" id="i7-cky-inspector">${escapeHtml(
        tokens.length ? formatCkyCell(0, tokens.length - 1) : "Click a CKY cell to inspect split rules."
      )}</div>
    `
    : '<p class="muted">Enter words to build the CKY parse chart.</p>';

  const treeSectionHtml = trees.length
    ? `
      <div id="i7-tree-toggle" style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.75rem;">
        ${trees
          .map(
            (t, idx) => `
              <button type="button" class="preset-btn ${idx === 0 ? "is-active" : ""}" data-i7-tree-idx="${idx}">
                Tree #${idx + 1}: ${escapeHtml(t.label)}
              </button>
            `
          )
          .join("")}
      </div>
      <div id="i7-tree-svg-wrap" style="margin-top:0.6rem;">${renderI7TreeSvg(trees[0].root)}</div>
      <div class="mono-box inspector-box" id="i7-tree-bracket">${escapeHtml(trees[0].bracketed)}</div>
      <div class="muted" id="i7-tree-interp" style="margin-top:0.35rem;font-size:0.86rem;">${escapeHtml(trees[0].interpretation)}</div>
    `
    : `
      <div class="inspector-box" style="margin-top:0.75rem;">
        <span class="badge badge-warn">No Full S Parse</span>
        <span style="margin-left:0.4rem;">${
          tokens.length
            ? "Could not derive S over the entire sentence (check OOV words or ungrammatical word order)."
            : "Enter a sentence such as 'I saw the man with a telescope'."
        }</span>
      </div>
    `;

  const depHtml = !showDeps
    ? '<p class="muted">Dependency arc extraction is turned off (enable "Extract Dependency Arcs" to view).</p>'
    : !parsedOk
      ? '<p class="muted">Dependency arcs require at least one valid S constituency parse tree.</p>'
      : `
        ${renderI7DepsSvg(tokens, deps)}
        <div class="table-scroll" style="margin-top:0.6rem;">
          <table class="data-table">
            <thead><tr><th>Head</th><th>Relation</th><th>Dependent</th><th>Meaning</th></tr></thead>
            <tbody>
              ${deps
                .map(
                  (d, idx) => `
                    <tr data-i7-dep-idx="${idx}" style="cursor:pointer;">
                      <td><strong>${escapeHtml(d.head_token)}</strong></td>
                      <td><span class="badge badge-accent">${escapeHtml(d.relation)}</span></td>
                      <td><strong>${escapeHtml(d.dep_token)}</strong></td>
                      <td>${escapeHtml(d.explanation)}</td>
                    </tr>
                  `
                )
                .join("")}
            </tbody>
          </table>
        </div>
        <div class="inspector-box" id="i7-dep-inspector">${escapeHtml(
          deps.length ? `${deps[0].head_token} --[${deps[0].relation}]--> ${deps[0].dep_token}: ${deps[0].explanation}` : ""
        )}</div>
      `;

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Tokens", tokens.length)}
        ${metricCard("Parse Trees", trees.length)}
        ${metricCard("Ambiguity", parsedOk ? (isAmbiguous ? `Yes (${trees.length} trees)` : "Unambiguous") : "Ungrammatical")}
        ${metricCard("Dependencies", deps.length)}
      </div>

      <div class="viz-subpanel" data-section-id="cfg_grammar">
        <h4>CNF Context-Free Grammar Rules &amp; Lexicon Check</h4>
        ${grammarHtml}
      </div>

      <div class="viz-subpanel" data-section-id="cky_chart">
        <h4>Interactive CKY Parse Chart &amp; Constituency Tree Toggle</h4>
        ${ckyTableHtml}
        ${treeSectionHtml}
      </div>

      <div class="viz-subpanel" data-section-id="dependency_arcs">
        <h4>SVG Dependency Arcs (Head &rarr; Dependent)</h4>
        ${depHtml}
      </div>
    </div>
  `;

  const ckyTable = container.querySelector("#i7-cky-table");
  const ckyInspector = container.querySelector("#i7-cky-inspector");
  if (ckyTable && ckyInspector) {
    ckyTable.addEventListener("click", (ev) => {
      const td = ev.target.closest("[data-i7-i][data-i7-j]");
      if (!td) return;
      const i = Number(td.dataset.i7I);
      const j = Number(td.dataset.i7J);
      ckyTable.querySelectorAll(".dp-cell").forEach((el) => el.classList.remove("is-selected"));
      td.classList.add("is-selected");
      ckyInspector.textContent = formatCkyCell(i, j);
    });
  }

  const treeToggle = container.querySelector("#i7-tree-toggle");
  const treeSvgWrap = container.querySelector("#i7-tree-svg-wrap");
  const treeBracket = container.querySelector("#i7-tree-bracket");
  const treeInterp = container.querySelector("#i7-tree-interp");
  if (treeToggle && treeSvgWrap && treeBracket && treeInterp) {
    treeToggle.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-i7-tree-idx]");
      if (!btn) return;
      const idx = Number(btn.dataset.i7TreeIdx);
      const tr = trees[idx];
      if (!tr) return;
      treeToggle.querySelectorAll("[data-i7-tree-idx]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      treeSvgWrap.innerHTML = renderI7TreeSvg(tr.root);
      treeBracket.textContent = tr.bracketed || "";
      treeInterp.textContent = tr.interpretation || "";
    });
  }

  const depInspector = container.querySelector("#i7-dep-inspector");
  const depSection = container.querySelector('[data-section-id="dependency_arcs"]');
  if (depInspector && depSection) {
    depSection.addEventListener("click", (ev) => {
      const target = ev.target.closest("[data-i7-dep-idx]");
      if (!target) return;
      const idx = Number(target.dataset.i7DepIdx);
      const d = deps[idx];
      if (d) {
        depInspector.textContent = `${d.head_token} --[${d.relation}]--> ${d.dep_token}: ${d.explanation}`;
      }
    });
  }
}

function renderI8SemanticSvg(semNet) {
  const nodes = Array.isArray(semNet.nodes) ? semNet.nodes : [];
  const edges = Array.isArray(semNet.edges) ? semNet.edges : [];
  if (!semNet.enabled) {
    return '<p class="muted">Semantic Network builder is turned off (enable "Build Semantic Network &amp; Frame Inheritance" to inspect).</p>';
  }
  if (!nodes.length) {
    return '<p class="muted">No concept nodes extracted from the current statements.</p>';
  }

  const cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(nodes.length))));
  const rows = Math.ceil(nodes.length / cols);
  const colW = 148;
  const rowH = 82;
  const svgW = Math.max(340, cols * colW + 40);
  const svgH = Math.max(180, rows * rowH + 36);

  const posMap = {};
  nodes.forEach((nd, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    posMap[nd.id] = { x: 84 + c * colW, y: 46 + r * rowH };
  });

  const edgeSvg = edges
    .map((e) => {
      const p1 = posMap[e.from];
      const p2 = posMap[e.to];
      if (!p1 || !p2) return "";
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2 - 8;
      return `
        <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#64748b" stroke-width="1.5" marker-end="url(#i8-sem-arrow)" />
        <text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="middle" font-size="9.5" fill="#475569">${escapeHtml(e.relation)}</text>
      `;
    })
    .join("");

  const nodeSvg = nodes
    .map((nd) => {
      const p = posMap[nd.id];
      const isInst = nd.kind === "instance";
      return `
        <g data-i8-frame-node="${escapeHtml(nd.id)}" style="cursor:pointer;">
          <rect x="${p.x - 46}" y="${p.y - 16}" width="92" height="32" rx="${isInst ? 16 : 6}" fill="${isInst ? "#dbeafe" : "#f1f5f9"}" stroke="${isInst ? "#1d4ed8" : "#475569"}" stroke-width="1.5" />
          <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">${escapeHtml(nd.label)}</text>
        </g>
      `;
    })
    .join("");

  return `
    <div class="svg-scroll-wrap">
      <svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Semantic Network Graph">
        <defs>
          <marker id="i8-sem-arrow" markerWidth="7" markerHeight="7" refX="26" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#475569" />
          </marker>
        </defs>
        ${edgeSvg}
        ${nodeSvg}
      </svg>
    </div>
  `;
}

function renderI8(container, result, _onControlChange, _options) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const translations = Array.isArray(v.translations) ? v.translations : [];
  const resolution = v.resolution || {};
  const steps = Array.isArray(resolution.steps) ? resolution.steps : [];
  const semNet = v.semantic_network || { enabled: false, nodes: [], edges: [] };
  const semNodes = Array.isArray(semNet.nodes) ? semNet.nodes : [];

  const proved = Boolean(resolution.proved ?? s.proved);
  const stopReason = String(resolution.stop_reason ?? s.stop_reason ?? "NOT_PROVED");
  const negGoalCnf = Array.isArray(v.negated_goal_cnf) ? v.negated_goal_cnf : [];

  const transHtml = translations.length
    ? `
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>English Statement</th><th>FOL Formula</th><th>Clause Form (CNF)</th><th>Status</th></tr></thead>
          <tbody>
            ${translations
              .map((tr) => {
                const st = String(tr.status || "ok");
                const cls = st === "ok" ? "badge-ok" : st === "duplicate" || st === "tautology" ? "badge-accent" : "badge-warn";
                return `
                  <tr>
                    <td>${escapeHtml(tr.english)}</td>
                    <td><div class="mono-box">${escapeHtml(tr.fol || "—")}</div></td>
                    <td><div class="mono-box">${escapeHtml((tr.cnf_clauses || []).join("; ") || "—")}</div></td>
                    <td><span class="badge ${cls}">${escapeHtml(st)}</span></td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `
    : '<p class="muted">Add one or more English facts or rules above to translate into FOL and CNF.</p>';

  const goalBoxHtml = `
    <div class="inspector-box" style="margin-top:0.65rem;">
      <div><strong>Query:</strong> ${escapeHtml(v.query_english || "(none)")}</div>
      <div><strong>Query FOL:</strong> <code>${escapeHtml(v.query_fol || "UNPARSEABLE")}</code></div>
      <div><strong>Negated Goal (CNF):</strong> <code>${escapeHtml(negGoalCnf.join("; ") || "N/A")}</code></div>
    </div>
  `;

  function formatStepInspector(step) {
    if (!step) return "Click any resolution step to inspect parent clauses, eliminated literals, and unification.";
    const substStr = JSON.stringify(step.substitution || {});
    return `Step #${step.step_num}: [${step.clause_a_id}] (${step.clause_a_text}) + [${step.clause_b_id}] (${step.clause_b_text}) | Cancelled: ${step.resolved_literal} | Unification: ${substStr} => [${step.resolvent_id}] ${step.resolvent_text}`;
  }

  const proofBadgeCls = proved ? "badge-ok" : "badge-warn";
  const proofBanner = `
    <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin-bottom:0.6rem;">
      <span class="badge ${proofBadgeCls}">${escapeHtml(stopReason)}</span>
      <span class="muted" style="font-size:0.86rem;">
        Strategy: <code>${escapeHtml(resolution.proof_strategy || s.proof_strategy || "set_of_support")}</code> |
        Steps used: <strong>${steps.length}</strong> / ${Number(resolution.step_cap ?? s.max_steps ?? 25)}
      </span>
    </div>
  `;

  const stepsHtml = steps.length
    ? `
      <div class="trace-list" id="i8-step-list">
        ${steps
          .map(
            (st, idx) => `
              <button type="button" class="trace-step ${st.is_empty_clause ? "is-changed" : ""}" data-i8-step-idx="${idx}" style="text-align:left;width:100%;max-width:100%;cursor:pointer;">
                <div class="trace-step-head">
                  <strong>Step #${Number(st.step_num)}: [${escapeHtml(st.clause_a_id)}] + [${escapeHtml(st.clause_b_id)}] &rarr; [${escapeHtml(st.resolvent_id)}]</strong>
                  <span class="badge ${st.is_empty_clause ? "badge-ok" : "badge-accent"}">${escapeHtml(st.is_empty_clause ? "[]" : "resolvent")}</span>
                </div>
                <div class="mono-box">${escapeHtml(st.resolvent_text)}</div>
              </button>
            `
          )
          .join("")}
      </div>
      <div class="inspector-box" id="i8-step-inspector">${escapeHtml(formatStepInspector(steps[steps.length - 1]))}</div>
    `
    : `<p class="muted">No resolution steps were generated (${escapeHtml(stopReason)}).</p>`;

  function formatFrameHtml(nd) {
    if (!nd) return '<span class="muted">Select a node to inspect direct and inherited frame slots.</span>';
    const directEntries = Object.entries(nd.direct_slots || {});
    const inhList = Array.isArray(nd.inherited_slots) ? nd.inherited_slots : [];
    const overrides = Array.isArray(nd.overridden_slots) ? nd.overridden_slots : [];
    return `
      <div><strong>Frame:</strong> ${escapeHtml(nd.label)} <span class="badge">${escapeHtml(nd.kind)}</span></div>
      <div style="margin-top:0.35rem;display:flex;flex-wrap:wrap;gap:0.35rem;align-items:center;">
        <span class="muted">Direct slots:</span>
        ${
          directEntries.length
            ? directEntries.map(([k, val]) => `<span class="badge badge-accent">${escapeHtml(k)}: ${escapeHtml(val)}</span>`).join("")
            : '<span class="muted">none</span>'
        }
      </div>
      <div style="margin-top:0.35rem;display:flex;flex-wrap:wrap;gap:0.35rem;align-items:center;">
        <span class="muted">Inherited (via IS-A):</span>
        ${
          inhList.length
            ? inhList.map((item) => `<span class="badge badge-ok">${escapeHtml(item.slot)}: ${escapeHtml(item.value)} (from ${escapeHtml(item.from_node)})</span>`).join("")
            : '<span class="muted">none</span>'
        }
      </div>
      ${
        overrides.length
          ? `<div style="margin-top:0.35rem;"><span class="badge badge-warn">Overrides: ${escapeHtml(overrides.join(", "))}</span></div>`
          : ""
      }
    `;
  }

  const semHtml = `
    ${renderI8SemanticSvg(semNet)}
    ${
      semNet.enabled && semNodes.length
        ? `
          <div class="pill-wrap" id="i8-frame-pills" style="margin-top:0.65rem;">
            ${semNodes
              .map(
                (nd) =>
                  `<button type="button" class="token-pill" data-i8-frame-node="${escapeHtml(nd.id)}" style="cursor:pointer;">${escapeHtml(nd.label)}</button>`
              )
              .join("")}
          </div>
          <div class="inspector-box" id="i8-frame-inspector">${formatFrameHtml(semNodes[0])}</div>
        `
        : ""
    }
  `;

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Parsed Premises", Number(s.parsed_statements ?? 0))}
        ${metricCard("CNF Clauses", Number(s.cnf_clause_count ?? 0))}
        ${metricCard("Proof Verdict", proved ? "PROVED ([])" : stopReason)}
        ${metricCard("Proof Steps", steps.length)}
      </div>

      <div class="viz-subpanel" data-section-id="fol_cnf_translation">
        <h4>English &rarr; First-Order Logic (FOL) &rarr; Clause Form (CNF)</h4>
        ${transHtml}
        ${goalBoxHtml}
      </div>

      <div class="viz-subpanel" data-section-id="resolution_proof">
        <h4>Step-Capped Resolution Refutation Trace</h4>
        ${proofBanner}
        ${stepsHtml}
      </div>

      <div class="viz-subpanel" data-section-id="semantic_network">
        <h4>Semantic Network &amp; Frame Inheritance Inspector</h4>
        ${semHtml}
      </div>
    </div>
  `;

  const stepList = container.querySelector("#i8-step-list");
  const stepInspector = container.querySelector("#i8-step-inspector");
  if (stepList && stepInspector) {
    stepList.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-i8-step-idx]");
      if (!btn) return;
      const idx = Number(btn.dataset.i8StepIdx);
      if (steps[idx]) {
        stepInspector.textContent = formatStepInspector(steps[idx]);
      }
    });
  }

  const semSection = container.querySelector('[data-section-id="semantic_network"]');
  const frameInspector = container.querySelector("#i8-frame-inspector");
  if (semSection && frameInspector) {
    const nodeById = {};
    semNodes.forEach((nd) => {
      nodeById[nd.id] = nd;
    });
    semSection.addEventListener("click", (ev) => {
      const target = ev.target.closest("[data-i8-frame-node]");
      if (!target) return;
      const nid = target.dataset.i8FrameNode;
      if (nid && nodeById[nid]) {
        frameInspector.innerHTML = formatFrameHtml(nodeById[nid]);
      }
    });
  }
}

export default {
  "logistic-regression-eval": renderI5,
  "hmm-viterbi-bio": renderI6,
  "cfg-syntactic-parsing": renderI7,
  "predicate-logic-resolution": renderI8,
};
