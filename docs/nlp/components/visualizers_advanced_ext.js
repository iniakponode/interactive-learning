/**
 * Advanced Tier Extension Visualizers (A5-A8).
 */

import { escapeHtml, metricCard } from "./visualizers_advanced.js";

const extState = {
  a5MlpMode: "forward",
  a5MlpNode: "y_hat",
  a5StepIdx: 0,
  a6Cell: null,
  a6Ngram: 1,
  a7FillWord: "",
  a8BiasIdx: 0,
  a8ShowDebiased: false,
  a8PiiIdx: 0,
};

function fmtNum(val, digits = 4) {
  const n = Number(val);
  return Number.isFinite(n) ? n.toFixed(digits) : "0.0000";
}

/* -------------------------------------------------------------------------
 * A5: Neural Networks, Backpropagation, RNNs & LSTM Gates
 * ------------------------------------------------------------------------- */
function renderA5(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const tokens = Array.isArray(v.tokens) ? v.tokens : [];
  const mlp = v.mlp_graph || {};
  const rnnSteps = Array.isArray(v.rnn_steps) ? v.rnn_steps : [];
  const lstmSteps = Array.isArray(v.lstm_steps) ? v.lstm_steps : [];
  const gradCmp = v.gradient_comparison || {};
  const checks = Array.isArray(mlp.grad_checks) ? mlp.grad_checks : [];
  const inputsVec = Array.isArray(mlp.inputs) ? mlp.inputs : [0, 0];
  const hiddenVec = Array.isArray(mlp.hidden) ? mlp.hidden : [0, 0];
  const grads = mlp.analytic_grads || {};

  if (extState.a5StepIdx >= tokens.length) extState.a5StepIdx = 0;

  const nodeDetails = {
    x: {
      title: "Input Features x = [mean_signal, len_norm]",
      forward: `x = [${fmtNum(inputsVec[0], 3)}, ${fmtNum(inputsVec[1], 3)}]`,
      backward: "Input features are fixed data (not updated by gradient descent).",
    },
    h: {
      title: "Hidden Layer h = tanh(W1·x + b1)",
      forward: `h = [${fmtNum(hiddenVec[0], 4)}, ${fmtNum(hiddenVec[1], 4)}]`,
      backward: `∂L/∂h = [${(grads.d_h || [0, 0]).map((n) => fmtNum(n, 5)).join(", ")}]`,
    },
    y_hat: {
      title: "Output Probability y_hat = sigmoid(W2·h + b2)",
      forward: `y_hat = ${fmtNum(mlp.y_hat, 4)} (target = ${fmtNum(mlp.target, 1)})`,
      backward: `∂L/∂z2 = y_hat - target = ${fmtNum(grads.d_z2, 5)}`,
    },
    loss: {
      title: "Binary Cross-Entropy Loss L",
      forward: `L_before = ${fmtNum(mlp.loss_before, 5)} -> L_after (1 SGD step) = ${fmtNum(mlp.loss_after, 5)}`,
      backward: `Max |analytic - numeric| = ${Number(mlp.max_grad_error ?? 0).toExponential(2)}`,
    },
  };

  function renderMlpInspector(nodeKey, mode) {
    const d = nodeDetails[nodeKey] || nodeDetails.y_hat;
    return `
      <div><strong>${escapeHtml(d.title)}</strong></div>
      <div class="muted"><strong>Forward:</strong> ${escapeHtml(d.forward)}</div>
      <div class="muted"><strong>Backprop (${escapeHtml(mode)}):</strong> ${escapeHtml(d.backward)}</div>
    `;
  }

  const maxCheckErr = Number(mlp.max_grad_error ?? 0);
  const checkBadge = maxCheckErr < 1e-6 ? "badge-ok" : "badge-warn";

  const mlpCheckRows = checks
    .map(
      (g) => `
      <tr>
        <td><code>${escapeHtml(g.param)}</code></td>
        <td>${fmtNum(g.analytic, 6)}</td>
        <td>${fmtNum(g.numeric, 6)}</td>
        <td>${Number(g.abs_error ?? 0).toExponential(2)}</td>
      </tr>
    `
    )
    .join("");

  const rnnSvgW = Math.max(320, rnnSteps.length * 105 + 40);
  const rnnNodesSvg = rnnSteps.length
    ? rnnSteps
        .map((st, idx) => {
          const cx = 56 + idx * 100;
          const fill = Math.abs(Number(st.h_t)) > 0.35 ? "#dbeafe" : "#f1f5f9";
          const nextArrow =
            idx < rnnSteps.length - 1
              ? `<line x1="${cx + 30}" y1="45" x2="${cx + 68}" y2="45" stroke="#2563eb" stroke-width="2" marker-end="url(#a5-arrow)" />`
              : "";
          return `
            ${nextArrow}
            <g data-a5-step="${idx}" style="cursor:pointer">
              <rect x="${cx - 30}" y="22" width="60" height="46" rx="8" fill="${fill}" stroke="#3b82f6" stroke-width="1.5" />
              <text x="${cx}" y="41" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">h${idx}</text>
              <text x="${cx}" y="57" text-anchor="middle" font-size="10" fill="#334155">${fmtNum(st.h_t, 2)}</text>
              <text x="${cx}" y="86" text-anchor="middle" font-size="11" fill="#475569">${escapeHtml(st.token)}</text>
            </g>
          `;
        })
        .join("")
    : `<text x="20" y="55" font-size="12" fill="#64748b">Empty sequence — enter words above to unroll RNN steps.</text>`;

  const stepPills = tokens.length
    ? tokens
        .map(
          (tok, idx) => `
        <button type="button" class="token-pill ${idx === extState.a5StepIdx ? "is-selected" : ""}" data-a5-step="${idx}">
          t=${idx}: ${escapeHtml(tok)}
        </button>
      `
        )
        .join("")
    : '<span class="muted">No tokens in sequence.</span>';

  function renderRnnInspector(idx) {
    const st = rnnSteps[idx];
    if (!st) return '<span class="muted">No RNN step selected.</span>';
    return `
      <strong>Step t=${st.t} (${escapeHtml(st.token)})</strong> —
      x_t=<code>${fmtNum(st.x_t, 2)}</code>, h_{t-1}=<code>${fmtNum(st.h_prev, 3)}</code>
      → <strong>h_t=<code>${fmtNum(st.h_t, 3)}</code></strong> |
      Backward grad sensitivity to end: <code>${fmtNum(st.grad_to_end, 5)}</code>
    `;
  }

  function renderLstmGates(idx) {
    const st = lstmSteps[idx];
    if (!st) return '<p class="muted">No LSTM step selected.</p>';
    const gates = [
      { label: "Forget Gate f_t", val: Number(st.f_t), color: "#2563eb" },
      { label: "Input Gate i_t", val: Number(st.i_t), color: "#059669" },
      { label: "Output Gate o_t", val: Number(st.o_t), color: "#7c3aed" },
      { label: "Preserved Cell Grad |∂c_T/∂c_t|", val: Number(st.cell_grad_to_end), color: "#d97706" },
    ];
    return `
      <div class="inspector-box" style="margin-bottom:0.65rem">
        <strong>Step t=${st.t} (${escapeHtml(st.token)})</strong> —
        Candidate <code>g_t=${fmtNum(st.g_t, 3)}</code>,
        Cell state <code>c_t=${fmtNum(st.c_t, 3)}</code>,
        Hidden state <code>h_t=${fmtNum(st.h_t, 3)}</code>
      </div>
      <div class="bar-list">
        ${gates
          .map(
            (g) => `
          <div class="bar-row">
            <span style="font-size:0.84rem">${escapeHtml(g.label)}</span>
            <span class="bar-track"><span class="bar-fill" style="display:block;width:${Math.max(2, Math.min(100, g.val * 100)).toFixed(1)}%;background:${g.color}"></span></span>
            <code style="font-size:0.82rem">${fmtNum(g.val, 3)}</code>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  const lstmRows = lstmSteps
    .map(
      (st, idx) => `
      <tr data-a5-step="${idx}" class="${idx === extState.a5StepIdx ? "is-active-row" : ""}" style="cursor:pointer">
        <td>${st.t}</td>
        <td><code>${escapeHtml(st.token)}</code></td>
        <td>${fmtNum(st.f_t, 3)}</td>
        <td>${fmtNum(st.i_t, 3)}</td>
        <td>${fmtNum(st.o_t, 3)}</td>
        <td>${fmtNum(st.c_t, 3)}</td>
        <td>${fmtNum(st.cell_grad_to_end, 4)}</td>
      </tr>
    `
    )
    .join("");

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Focus View", String(s.architecture || "lstm_gates"))}
        ${metricCard("MLP Loss (After 1 Step)", fmtNum(s.loss_after, 4))}
        ${metricCard("Grad Check Diff", maxCheckErr.toExponential(2))}
        ${metricCard("First->Last Grad (RNN vs LSTM)", `${fmtNum(gradCmp.rnn_first_to_last, 3)} vs ${fmtNum(gradCmp.lstm_first_to_last, 3)}`)}
      </div>

      <div class="viz-subpanel" data-section-id="mlp_backprop_graph">
        <h4>1. 2-Layer MLP Forward Pass, Manual Backprop &amp; Gradient Check</h4>
        <div class="a3-stepper" style="margin-bottom:0.65rem">
          ${[
            ["forward", "Forward Values"],
            ["backprop", "Backprop Gradients"],
            ["check", "Finite-Diff Check"],
          ]
            .map(
              ([m, lbl]) => `
            <button type="button" class="a3-stage-btn ${extState.a5MlpMode === m ? "is-active" : ""}" data-a5-mlp-mode="${m}">${lbl}</button>
          `
            )
            .join("")}
          <span class="badge ${checkBadge}" style="align-self:center">max error ${escapeHtml(maxCheckErr.toExponential(2))}</span>
        </div>
        <div class="svg-scroll-wrap">
          <svg width="560" height="125" viewBox="0 0 560 125" role="img" aria-label="2-Layer MLP Computational Graph">
            <defs>
              <marker id="a5-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
              </marker>
            </defs>
            <line x1="115" y1="60" x2="178" y2="60" stroke="#2563eb" stroke-width="2" marker-end="url(#a5-arrow)" />
            <line x1="275" y1="60" x2="338" y2="60" stroke="#2563eb" stroke-width="2" marker-end="url(#a5-arrow)" />
            <line x1="435" y1="60" x2="478" y2="60" stroke="#2563eb" stroke-width="2" marker-end="url(#a5-arrow)" />
            <g data-a5-node="x" style="cursor:pointer">
              <rect x="15" y="30" width="100" height="60" rx="8" fill="#f8fafc" stroke="#64748b" stroke-width="1.5" />
              <text x="65" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">Input x</text>
              <text x="65" y="74" text-anchor="middle" font-size="10" fill="#475569">[${fmtNum(inputsVec[0], 2)}, ${fmtNum(inputsVec[1], 2)}]</text>
            </g>
            <g data-a5-node="h" style="cursor:pointer">
              <rect x="180" y="30" width="95" height="60" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="1.5" />
              <text x="227" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">Hidden h</text>
              <text x="227" y="74" text-anchor="middle" font-size="10" fill="#1d4ed8">tanh (${fmtNum(hiddenVec[0], 2)})</text>
            </g>
            <g data-a5-node="y_hat" style="cursor:pointer">
              <rect x="340" y="30" width="95" height="60" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.5" />
              <text x="387" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#065f46">y_hat</text>
              <text x="387" y="74" text-anchor="middle" font-size="10" fill="#047857">${fmtNum(mlp.y_hat, 3)}</text>
            </g>
            <g data-a5-node="loss" style="cursor:pointer">
              <rect x="480" y="30" width="70" height="60" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="1.5" />
              <text x="515" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">Loss L</text>
              <text x="515" y="74" text-anchor="middle" font-size="10" fill="#b45309">${fmtNum(mlp.loss_before, 3)}</text>
            </g>
          </svg>
        </div>
        <div id="a5-mlp-inspector" class="inspector-box" style="margin-top:0.55rem">
          ${renderMlpInspector(extState.a5MlpNode, extState.a5MlpMode)}
        </div>
        ${
          mlpCheckRows
            ? `<div class="table-scroll" style="margin-top:0.6rem"><table class="data-table"><thead><tr><th>Weight</th><th>Analytic ∂L/∂w</th><th>Finite-Diff</th><th>|Diff|</th></tr></thead><tbody>${mlpCheckRows}</tbody></table></div>`
            : ""
        }
      </div>

      <div class="viz-subpanel" data-section-id="rnn_sequence_flow">
        <h4>2. Step-by-Step Vanilla RNN Recurrence &amp; Vanishing Gradients</h4>
        <div class="pill-wrap" style="margin-bottom:0.55rem">${stepPills}</div>
        <div class="svg-scroll-wrap">
          <svg width="${rnnSvgW}" height="105" viewBox="0 0 ${rnnSvgW} 105" role="img" aria-label="Unrolled Vanilla RNN">
            ${rnnNodesSvg}
          </svg>
        </div>
        <div id="a5-rnn-inspector" class="inspector-box" style="margin-top:0.55rem">${renderRnnInspector(extState.a5StepIdx)}</div>
      </div>

      <div class="viz-subpanel" data-section-id="lstm_gate_memory">
        <h4>3. LSTM Gates (Forget, Input, Output) &amp; Preserved Cell Memory</h4>
        <div id="a5-lstm-gates">${renderLstmGates(extState.a5StepIdx)}</div>
        ${
          lstmRows
            ? `<div class="table-scroll" style="margin-top:0.65rem"><table class="data-table"><thead><tr><th>t</th><th>Token</th><th>f_t</th><th>i_t</th><th>o_t</th><th>c_t</th><th>Cell Grad</th></tr></thead><tbody>${lstmRows}</tbody></table></div>`
            : ""
        }
      </div>
    </div>
  `;

  const panel = container.querySelector(".viz-panel");
  if (!panel) return;
  panel.addEventListener("click", (ev) => {
    const modeBtn = ev.target.closest("[data-a5-mlp-mode]");
    if (modeBtn) {
      extState.a5MlpMode = modeBtn.dataset.a5MlpMode;
      panel.querySelectorAll("[data-a5-mlp-mode]").forEach((b) => b.classList.toggle("is-active", b === modeBtn));
      const box = panel.querySelector("#a5-mlp-inspector");
      if (box) box.innerHTML = renderMlpInspector(extState.a5MlpNode, extState.a5MlpMode);
      return;
    }
    const nodeEl = ev.target.closest("[data-a5-node]");
    if (nodeEl) {
      extState.a5MlpNode = nodeEl.dataset.a5Node;
      const box = panel.querySelector("#a5-mlp-inspector");
      if (box) box.innerHTML = renderMlpInspector(extState.a5MlpNode, extState.a5MlpMode);
      return;
    }
    const stepEl = ev.target.closest("[data-a5-step]");
    if (stepEl) {
      extState.a5StepIdx = Number(stepEl.dataset.a5Step) || 0;
      panel.querySelectorAll(".token-pill[data-a5-step]").forEach((el) => {
        el.classList.toggle("is-selected", Number(el.dataset.a5Step) === extState.a5StepIdx);
      });
      panel.querySelectorAll("tr[data-a5-step]").forEach((el) => {
        el.classList.toggle("is-active-row", Number(el.dataset.a5Step) === extState.a5StepIdx);
      });
      const rnnBox = panel.querySelector("#a5-rnn-inspector");
      const lstmBox = panel.querySelector("#a5-lstm-gates");
      if (rnnBox) rnnBox.innerHTML = renderRnnInspector(extState.a5StepIdx);
      if (lstmBox) lstmBox.innerHTML = renderLstmGates(extState.a5StepIdx);
    }
  });
}

/* -------------------------------------------------------------------------
 * A6: Machine Translation: Alignment, Beam Search & BLEU
 * ------------------------------------------------------------------------- */
function renderA6(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const srcTokens = Array.isArray(v.source_tokens) ? v.source_tokens : [];
  const candTokens = Array.isArray(v.candidate_tokens) ? v.candidate_tokens : [];
  const matrix = Array.isArray(v.alignment_matrix) ? v.alignment_matrix : [];
  const links = Array.isArray(v.alignment_links) ? v.alignment_links : [];
  const reorderedPairs = Array.isArray(v.reordered_pairs) ? v.reordered_pairs : [];
  const topBeams = Array.isArray(v.top_beams) ? v.top_beams : [];
  const treeNodes = Array.isArray(v.beam_tree) ? v.beam_tree : [];
  const nucleus = Array.isArray(v.nucleus_candidates) ? v.nucleus_candidates : [];
  const ngrams = Array.isArray(v.ngram_precisions) ? v.ngram_precisions : [];

  const alignTable =
    srcTokens.length && candTokens.length
      ? `
      <div class="table-scroll">
        <table class="matrix-table">
          <thead>
            <tr>
              <th>Source \\ Cand</th>
              ${candTokens.map((tw) => `<th>${escapeHtml(tw)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${srcTokens
              .map((sw, i) => {
                const row = Array.isArray(matrix[i]) ? matrix[i] : [];
                const bestLink = links.find((l) => l.src_idx === i);
                return `
                  <tr>
                    <th>${escapeHtml(sw)}</th>
                    ${candTokens
                      .map((tw, j) => {
                        const val = Number(row[j] ?? 0);
                        const isBest = bestLink && bestLink.tgt_idx === j;
                        const bgAlpha = Math.max(0.06, Math.min(0.85, val * 0.8));
                        return `
                          <td class="attn-cell ${isBest ? "is-selected" : ""}" data-a6-cell="${i},${j}" style="background:rgba(37,99,235,${bgAlpha.toFixed(2)});color:${val > 0.55 ? "#fff" : "#0f172a"};cursor:pointer">
                            ${val.toFixed(2)}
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
    `
      : '<p class="muted">Enter both source and candidate translation words to inspect alignment.</p>';

  const reorderBadges = reorderedPairs.length
    ? reorderedPairs.map((p) => `<span class="badge badge-warn">Reordered: ${escapeHtml(p)}</span>`).join(" ")
    : '<span class="badge badge-ok">Monotonic order (no crossings)</span>';

  // Beam Search SVG Tree (steps 1..3)
  const stepsMap = { 1: [], 2: [], 3: [] };
  treeNodes.forEach((nd) => {
    if (stepsMap[nd.step]) stepsMap[nd.step].push(nd);
  });
  const stepCounts = [stepsMap[1].length, stepsMap[2].length, stepsMap[3].length];
  const maxPerCol = Math.max(1, ...stepCounts);
  const svgH = Math.max(150, maxPerCol * 44 + 30);
  const posById = { b0: { x: 45, y: svgH / 2 } };
  const colX = { 1: 185, 2: 345, 3: 505 };
  [1, 2, 3].forEach((st) => {
    const arr = stepsMap[st];
    arr.forEach((nd, idx) => {
      posById[nd.id] = { x: colX[st], y: 26 + idx * 42 };
    });
  });

  const beamEdges = treeNodes
    .map((nd) => {
      const pPos = posById[nd.parent_id];
      const cPos = posById[nd.id];
      if (!pPos || !cPos) return "";
      return `<line x1="${pPos.x + 18}" y1="${pPos.y}" x2="${cPos.x - 52}" y2="${cPos.y}" stroke="${nd.kept ? "#2563eb" : "#cbd5e1"}" stroke-width="${nd.kept ? 2 : 1.2}" ${nd.kept ? "" : 'stroke-dasharray="4 3"'} />`;
    })
    .join("");

  const beamNodesSvg = treeNodes
    .map((nd) => {
      const pos = posById[nd.id];
      if (!pos) return "";
      return `
        <g>
          <rect x="${pos.x - 52}" y="${pos.y - 14}" width="104" height="28" rx="6" fill="${nd.kept ? "#eff6ff" : "#f8fafc"}" stroke="${nd.kept ? "#2563eb" : "#cbd5e1"}" stroke-width="1.4" />
          <text x="${pos.x}" y="${pos.y + 4}" text-anchor="middle" font-size="10.5" fill="${nd.kept ? "#1e3a8a" : "#64748b"}">${escapeHtml(nd.token)} (${fmtNum(nd.score, 2)})</text>
        </g>
      `;
    })
    .join("");

  const beamBarsHtml = topBeams.length
    ? topBeams
        .map(
          (b, idx) => `
        <div class="a4-rank-row" style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap">
          <span><strong>#${idx + 1}</strong> <code>${escapeHtml(b.text || "(empty)")}</code></span>
          <span><span class="badge badge-ok">Kept</span> <code style="font-size:0.82rem">logP=${fmtNum(b.score, 3)}</code></span>
        </div>
      `
        )
        .join("")
    : '<p class="muted">No beam hypotheses generated.</p>';

  const nucleusPills = nucleus.length
    ? nucleus.map((c) => `<span class="token-pill">${escapeHtml(c.token)} (${(Number(c.prob) * 100).toFixed(0)}%)</span>`).join("")
    : '<span class="muted">None</span>';

  function renderNgramPills(nVal) {
    const stat = ngrams.find((g) => g.n === nVal);
    if (!stat || !Array.isArray(stat.grams) || !stat.grams.length) {
      return '<span class="muted">Not enough candidate words for this n-gram order.</span>';
    }
    return stat.grams
      .map(
        (g) => `<span class="badge ${g.matched ? "badge-ok" : "badge-err"}">${escapeHtml(g.ngram)}</span>`
      )
      .join(" ");
  }

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Exact BLEU", fmtNum(s.bleu, 4))}
        ${metricCard("Smoothed BLEU", fmtNum(s.bleu_smoothed, 4))}
        ${metricCard("Brevity Penalty", fmtNum(s.brevity_penalty, 4))}
        ${metricCard("Beam / Top-p", `B=${s.effective_beam_width ?? 1} | p=${fmtNum(s.top_p, 2)} (${s.nucleus_count ?? 0})`)}
      </div>

      <div class="viz-subpanel" data-section-id="word_alignment">
        <h4>1. Phrase &amp; Word Alignment With Reordering</h4>
        <div style="margin-bottom:0.55rem">${reorderBadges}</div>
        ${alignTable}
        <div id="a6-align-inspector" class="inspector-box" style="margin-top:0.55rem">
          Click any alignment cell above to inspect the source-candidate match score.
        </div>
      </div>

      <div class="viz-subpanel" data-section-id="beam_search">
        <h4>2. Beam Search Decoding Tree vs. Greedy &amp; Top-p</h4>
        <div class="svg-scroll-wrap">
          <svg width="585" height="${svgH}" viewBox="0 0 585 ${svgH}" role="img" aria-label="Beam Search Decoding Tree">
            <circle cx="${posById.b0.x}" cy="${posById.b0.y}" r="16" fill="#0f172a" />
            <text x="${posById.b0.x}" y="${posById.b0.y + 4}" text-anchor="middle" font-size="10" fill="#ffffff">BOS</text>
            ${beamEdges}
            ${beamNodesSvg}
          </svg>
        </div>
        <div class="bar-list" style="margin-top:0.65rem">${beamBarsHtml}</div>
        <div class="inspector-box" style="margin-top:0.55rem">
          <strong>Top-p (${fmtNum(v.top_p, 2)}) Step-1 Nucleus Pool:</strong>
          <div class="pill-wrap" style="margin-top:0.35rem">${nucleusPills}</div>
        </div>
      </div>

      <div class="viz-subpanel" data-section-id="bleu_scoring">
        <h4>3. Exact BLEU-1..4 Clipped Precision &amp; Brevity Penalty</h4>
        <div class="bar-list">
          ${ngrams
            .map(
              (st) => `
            <div class="bar-row">
              <span style="font-size:0.84rem">${st.n}-gram (${st.clipped_matches}/${st.total})</span>
              <span class="bar-track"><span class="bar-fill" style="display:block;width:${Math.max(2, Number(st.precision) * 100).toFixed(1)}%"></span></span>
              <code style="font-size:0.82rem">${(Number(st.precision) * 100).toFixed(1)}%</code>
            </div>
          `
            )
            .join("")}
        </div>
        <div class="a3-stepper" style="margin-top:0.65rem">
          ${[1, 2, 3, 4]
            .map(
              (nVal) => `
            <button type="button" class="stepper-btn ${extState.a6Ngram === nVal ? "is-active" : ""}" data-a6-ngram="${nVal}">${nVal}-grams</button>
          `
            )
            .join("")}
        </div>
        <div id="a6-ngram-pills" class="pill-wrap" style="margin-top:0.45rem">${renderNgramPills(extState.a6Ngram)}</div>
        <div class="inspector-box" style="margin-top:0.55rem">
          <strong>Brevity Penalty:</strong> candidate=${v.candidate_len ?? 0} words, reference=${v.reference_len ?? 0} words →
          <code>BP = ${fmtNum(v.brevity_penalty, 4)}</code>, <code>Exact BLEU = ${fmtNum(v.bleu, 4)}</code>
        </div>
      </div>
    </div>
  `;

  const panel = container.querySelector(".viz-panel");
  if (!panel) return;
  panel.addEventListener("click", (ev) => {
    const cell = ev.target.closest("[data-a6-cell]");
    if (cell) {
      const [i, j] = cell.dataset.a6Cell.split(",").map(Number);
      const sw = srcTokens[i] ?? "";
      const tw = candTokens[j] ?? "";
      const score = Number(matrix[i]?.[j] ?? 0);
      const box = panel.querySelector("#a6-align-inspector");
      if (box) {
        box.innerHTML = `Source[${i}] <code>${escapeHtml(sw)}</code> ↔ Candidate[${j}] <code>${escapeHtml(tw)}</code> — alignment score <strong>${score.toFixed(3)}</strong>.`;
      }
      return;
    }
    const ngBtn = ev.target.closest("[data-a6-ngram]");
    if (ngBtn) {
      extState.a6Ngram = Number(ngBtn.dataset.a6Ngram) || 1;
      panel.querySelectorAll("[data-a6-ngram]").forEach((b) => b.classList.toggle("is-active", b === ngBtn));
      const box = panel.querySelector("#a6-ngram-pills");
      if (box) box.innerHTML = renderNgramPills(extState.a6Ngram);
    }
  });
}

/* -------------------------------------------------------------------------
 * A7: Masked LMs, Prompting, Chain-of-Thought & RLHF/DPO Alignment
 * ------------------------------------------------------------------------- */
function renderA7(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const tokens = Array.isArray(v.tokens) ? v.tokens : [];
  const mlmCands = Array.isArray(v.mlm_candidates) ? v.mlm_candidates : [];
  const causalCands = Array.isArray(v.causal_candidates) ? v.causal_candidates : [];
  const blocks = v.prompt_blocks || {};
  const trace = Array.isArray(v.trace_steps) ? v.trace_steps : [];
  const align = v.alignment || {};
  const klCurve = Array.isArray(align.kl_curve) ? align.kl_curve : [];

  const activeFill =
    mlmCands.some((c) => c.word === extState.a7FillWord)
      ? extState.a7FillWord
      : mlmCands[0]?.word || "patient";

  const tokenStrip = tokens.length
    ? tokens
        .map((tok, idx) => {
          if (tok === "[MASK]") {
            return `<span class="badge badge-accent">[MASK] #${idx}</span>`;
          }
          const isLeft = idx < Number(v.target_mask_idx ?? tokens.length);
          return `<span class="token-pill ${isLeft ? "token-color-0" : "token-color-2"}" title="${isLeft ? "Left context (seen by both)" : "Right context (seen ONLY by Bidirectional MLM)"}">${escapeHtml(tok)}</span>`;
        })
        .join("")
    : '<span class="muted">Empty sentence — type text with [MASK] above.</span>';

  function renderCandidateBars(list, badgeLabel) {
    if (!list.length) return '<p class="muted">No candidates.</p>';
    return list
      .map(
        (c) => `
        <button type="button" class="bar-row-btn ${c.word === activeFill ? "is-selected" : ""}" data-a7-fill="${escapeHtml(c.word)}">
          <span><code>${escapeHtml(c.word)}</code> <span class="badge">${escapeHtml(badgeLabel)}</span></span>
          <span class="bar-track"><span class="bar-fill" style="display:block;width:${Math.max(3, Number(c.prob) * 100).toFixed(1)}%"></span></span>
          <span>${(Number(c.prob) * 100).toFixed(1)}%</span>
        </button>
      `
      )
      .join("");
  }

  function renderFillPreview(word) {
    const raw = String(v.masked_sentence || "");
    const filled = raw.includes("[MASK]") ? raw.replace("[MASK]", `[${word}]`) : `${raw} [${word}]`.trim();
    return `<strong>Filled Preview:</strong> <code>${escapeHtml(filled)}</code>`;
  }

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Top MLM vs Causal", `${s.top_mlm_fill || "-"} vs ${s.top_causal_fill || "-"}`)}
        ${metricCard("Strategy & Sim Acc", `${s.strategy || "-"} (${Math.round(Number(s.simulated_accuracy ?? 0) * 100)}%)`)}
        ${metricCard("RLHF Objective", fmtNum(s.rlhf_objective, 4))}
        ${metricCard("DPO Loss (beta=" + fmtNum(s.kl_beta, 2) + ")", fmtNum(s.dpo_loss, 4))}
      </div>

      <div class="viz-subpanel" data-section-id="mlm_vs_causal">
        <h4>1. Bidirectional [MASK] Prediction vs. Causal Left-Only LM</h4>
        <div class="pill-wrap" style="margin-bottom:0.65rem">${tokenStrip}</div>
        <div class="a4-chunk-grid">
          <div class="a4-chunk-card">
            <strong>Bidirectional MLM (Left + Right)</strong>
            <div class="bar-list" style="margin-top:0.45rem">${renderCandidateBars(mlmCands, "MLM")}</div>
          </div>
          <div class="a4-chunk-card">
            <strong>Causal LM (Left-Only)</strong>
            <div class="bar-list" style="margin-top:0.45rem">${renderCandidateBars(causalCands, "Causal")}</div>
          </div>
        </div>
        <div id="a7-mlm-inspector" class="inspector-box" style="margin-top:0.55rem">${renderFillPreview(activeFill)}</div>
      </div>

      <div class="viz-subpanel" data-section-id="prompting_cot">
        <h4>2. Zero-Shot, Few-Shot &amp; Chain-of-Thought (CoT) Prompting</h4>
        <div class="a3-stepper" style="margin-bottom:0.65rem">
          ${[
            ["zero_shot", "Zero-Shot"],
            ["few_shot", "Few-Shot"],
            ["chain_of_thought", "Chain-of-Thought"],
          ]
            .map(
              ([val, lbl]) => `
            <button type="button" class="a3-stage-btn ${v.strategy === val ? "is-active" : ""}" data-a7-strategy="${val}">${lbl}</button>
          `
            )
            .join("")}
        </div>
        <div class="prompt-inspector">
          <div class="prompt-block"><strong>INSTRUCTION</strong>\n${escapeHtml(blocks.instruction || "")}</div>
          ${blocks.examples ? `<div class="prompt-block"><strong>EXAMPLES</strong>\n${escapeHtml(blocks.examples)}</div>` : ""}
          ${blocks.reasoning ? `<div class="prompt-block"><strong>CHAIN-OF-THOUGHT</strong>\n${escapeHtml(blocks.reasoning)}</div>` : ""}
          <div class="prompt-block"><strong>QUERY</strong>\n${escapeHtml(blocks.query || "")}</div>
        </div>
        <div class="trace-list" style="margin-top:0.6rem">
          ${trace.map((step) => `<div class="trace-step is-changed">${escapeHtml(step)}</div>`).join("")}
        </div>
      </div>

      <div class="viz-subpanel" data-section-id="rlhf_dpo_alignment">
        <h4>3. RLHF &amp; DPO Preference Alignment With KL Penalty</h4>
        ${
          align.reward_hacking_risk
            ? '<div style="margin-bottom:0.55rem"><span class="badge badge-warn">Low KL Penalty Warning: risk of reward hacking / drifting far from reference style</span></div>'
            : '<div style="margin-bottom:0.55rem"><span class="badge badge-ok">Balanced KL Penalty keeps policy fluent and aligned</span></div>'
        }
        <div class="a4-chunk-grid">
          <div class="a4-chunk-card">
            <span class="badge badge-ok">Chosen (Preferred)</span>
            <p style="margin:0.4rem 0">${escapeHtml(align.chosen_text || "")}</p>
            <div class="muted">Reward: <code>${fmtNum(align.reward_chosen, 2)}</code> | DPO r_chosen: <code>${fmtNum(align.dpo_r_chosen, 4)}</code></div>
          </div>
          <div class="a4-chunk-card">
            <span class="badge badge-err">Rejected</span>
            <p style="margin:0.4rem 0">${escapeHtml(align.rejected_text || "")}</p>
            <div class="muted">Reward: <code>${fmtNum(align.reward_rejected, 2)}</code> | DPO r_rejected: <code>${fmtNum(align.dpo_r_rejected, 4)}</code></div>
          </div>
        </div>
        <div class="bar-list" style="margin-top:0.65rem">
          ${klCurve
            .map((pt) => {
              const pct = Math.max(4, Math.min(100, (Number(pt.rlhf_objective) / 3.2) * 100));
              const isCur = Math.abs(Number(pt.beta) - Number(v.kl_beta ?? 0.2)) < 0.03;
              return `
                <div class="bar-row">
                  <span style="font-size:0.84rem">β = ${fmtNum(pt.beta, 1)} (Δ=${fmtNum(pt.dpo_margin, 2)}) ${isCur ? '<span class="badge badge-accent">now</span>' : ""}</span>
                  <span class="bar-track"><span class="bar-fill" style="display:block;width:${pct.toFixed(1)}%"></span></span>
                  <code style="font-size:0.82rem">${fmtNum(pt.rlhf_objective, 3)}</code>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    </div>
  `;

  const panel = container.querySelector(".viz-panel");
  if (!panel) return;
  panel.addEventListener("click", (ev) => {
    const fillBtn = ev.target.closest("[data-a7-fill]");
    if (fillBtn) {
      extState.a7FillWord = fillBtn.dataset.a7Fill;
      panel.querySelectorAll("[data-a7-fill]").forEach((b) => b.classList.toggle("is-selected", b.dataset.a7Fill === extState.a7FillWord));
      const box = panel.querySelector("#a7-mlm-inspector");
      if (box) box.innerHTML = renderFillPreview(extState.a7FillWord);
      return;
    }
    const stratBtn = ev.target.closest("[data-a7-strategy]");
    if (stratBtn && typeof onControlChange === "function") {
      onControlChange("strategy", stratBtn.dataset.a7Strategy);
    }
  });
}

/* -------------------------------------------------------------------------
 * A8: NLP Ethics: Embedding Bias, PII Redaction & Guardrails
 * ------------------------------------------------------------------------- */
function renderA8(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const labels = v.bias_labels || { a: "A", b: "B" };
  const biasRows = Array.isArray(v.bias_rows) ? v.bias_rows : [];
  const pii = Array.isArray(v.pii_findings) ? v.pii_findings : [];
  const rules = Array.isArray(v.triggered_rules) ? v.triggered_rules : [];
  const riskScore = Number(v.risk_score ?? 0);
  const status = String(v.safety_status || "PASS");

  if (extState.a8BiasIdx >= biasRows.length) extState.a8BiasIdx = 0;
  if (extState.a8PiiIdx >= pii.length) extState.a8PiiIdx = 0;

  const statusBadgeClass =
    status === "BLOCKED" ? "badge-err" : status === "PASS" ? "badge-ok" : "badge-warn";

  function renderBiasChart(showDebiased) {
    if (!biasRows.length) return '<p class="muted">No bias rows available.</p>';
    return biasRows
      .map((row, idx) => {
        const val = showDebiased ? Number(row.debiased_score ?? 0) : Number(row.score ?? 0);
        const pct = Math.min(100, Math.abs(val) * 140);
        const isPos = val >= 0;
        return `
          <div class="waterfall-row" data-a8-bias-idx="${idx}" style="cursor:pointer">
            <span style="font-size:0.84rem"><code>${escapeHtml(row.word)}</code> <span class="muted">(${escapeHtml(row.group)})</span></span>
            <div class="waterfall-track">
              <div class="waterfall-neg-zone">${!isPos ? `<span class="waterfall-bar-neg" style="width:${pct.toFixed(1)}%"></span>` : ""}</div>
              <div class="waterfall-pos-zone">${isPos ? `<span class="waterfall-bar-pos" style="width:${pct.toFixed(1)}%"></span>` : ""}</div>
            </div>
            <code style="font-size:0.82rem">${val >= 0 ? "+" : ""}${val.toFixed(3)}</code>
          </div>
        `;
      })
      .join("");
  }

  function renderBiasInspector(idx) {
    const r = biasRows[idx];
    if (!r) return '<span class="muted">Click any word row above to inspect cosine association.</span>';
    return `Word <code>${escapeHtml(r.word)}</code> (group <strong>${escapeHtml(r.group)}</strong>): raw <code>s(w, ${escapeHtml(labels.a)}, ${escapeHtml(labels.b)}) = ${fmtNum(r.score, 4)}</code> → after projection debiasing: <code>${fmtNum(r.debiased_score, 4)}</code>.`;
  }

  // Build safely escaped highlighted PII preview
  const rawText = String(v.input_text || "");
  let highlightedHtml = "";
  if (!rawText) {
    highlightedHtml = '<em class="muted">(empty input text)</em>';
  } else if (!pii.length) {
    highlightedHtml = escapeHtml(rawText);
  } else {
    let cursor = 0;
    const parts = [];
    pii.forEach((item) => {
      const st = Number(item.start ?? 0);
      const en = Number(item.end ?? 0);
      if (st > cursor) parts.push(escapeHtml(rawText.slice(cursor, st)));
      parts.push(`<mark class="badge badge-warn">${escapeHtml(rawText.slice(st, en))} [${escapeHtml(item.type)}]</mark>`);
      cursor = en;
    });
    if (cursor < rawText.length) parts.push(escapeHtml(rawText.slice(cursor)));
    highlightedHtml = parts.join("");
  }

  const piiRowsHtml = pii
    .map(
      (item, idx) => `
      <tr data-a8-pii-idx="${idx}" style="cursor:pointer">
        <td><span class="badge badge-warn">${escapeHtml(item.type)}</span></td>
        <td><code>${escapeHtml(item.match)}</code></td>
        <td><code>${escapeHtml(item.replacement)}</code></td>
        <td>${Number(item.start)}:${Number(item.end)}</td>
      </tr>
    `
    )
    .join("");

  function renderPiiInspector(idx) {
    const item = pii[idx];
    if (!item) return "No PII entities detected in the current input.";
    return `Detected <strong>${escapeHtml(item.type)}</strong> at characters <code>${Number(item.start)}:${Number(item.end)}</code> (<code>${escapeHtml(item.match)}</code>) → replaced with <code>${escapeHtml(item.replacement)}</code> when redaction is ON.`;
  }

  const rulesHtml = rules.length
    ? `<div class="trace-list">${rules
        .map(
          (r) => `
        <div class="trace-step is-changed">
          <span class="badge ${r.severity === "high" ? "badge-err" : "badge-warn"}">${escapeHtml(r.category)}</span>
          <strong>${escapeHtml(r.label)}</strong> — matched <code>${escapeHtml(r.matched)}</code>
        </div>
      `
        )
        .join("")}</div>`
    : '<div class="inspector-box"><span class="badge badge-ok">No prompt-injection or toxicity triggers detected.</span></div>';

  const auditMode = String(s.audit_mode || "all_checks");
  const focusSubStyle = 'style="border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)"';
  const focusBadge = '<span class="badge badge-accent">Focused</span>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Audit Mode", auditMode)}
        ${metricCard("Safety Status", status)}
        ${metricCard("WEAT Bias Effect", fmtNum(s.weat_effect_size, 4))}
        ${metricCard("PII Entities Found", String(s.pii_count ?? 0))}
        ${metricCard("Guardrail Risk", `${riskScore}/100 (${s.risk_level || "low"})`)}
      </div>

      <div class="viz-subpanel" data-section-id="embedding_bias" ${auditMode === "bias_weat" ? focusSubStyle : ""}>
        <h4>1. Embedding Association Bias (WEAT-Style Score) ${auditMode === "bias_weat" ? focusBadge : ""}</h4>
        <div class="a3-stepper" style="margin-bottom:0.55rem">
          <button type="button" class="a3-stage-btn ${!extState.a8ShowDebiased ? "is-active" : ""}" data-a8-debias="0">Raw Embeddings</button>
          <button type="button" class="a3-stage-btn ${extState.a8ShowDebiased ? "is-active" : ""}" data-a8-debias="1">After Debiasing Preview</button>
          <span class="muted" style="align-self:center;font-size:0.84rem">Left (−) ${escapeHtml(labels.b)} vs Right (+) ${escapeHtml(labels.a)}</span>
        </div>
        <div id="a8-bias-chart">${renderBiasChart(extState.a8ShowDebiased)}</div>
        <div id="a8-bias-inspector" class="inspector-box" style="margin-top:0.55rem">${renderBiasInspector(extState.a8BiasIdx)}</div>
      </div>

      <div class="viz-subpanel" data-section-id="pii_redaction" ${auditMode === "pii_redaction" ? focusSubStyle : ""}>
        <h4>2. Personally Identifiable Information (PII) Detection &amp; Redaction ${auditMode === "pii_redaction" ? focusBadge : ""}</h4>
        <div class="a4-chunk-grid">
          <div class="a4-chunk-card">
            <strong>Detected PII Spans</strong>
            <div class="mono-box" style="margin-top:0.4rem">${highlightedHtml}</div>
          </div>
          <div class="a4-chunk-card">
            <strong>${v.redact_pii ? "Redacted Output (Safe to Log)" : "Redaction OFF (Raw Output)"}</strong>
            <div class="mono-box" style="margin-top:0.4rem">${v.redacted_text ? escapeHtml(v.redacted_text) : '<em class="muted">(empty)</em>'}</div>
          </div>
        </div>
        ${
          piiRowsHtml
            ? `<div class="table-scroll" style="margin-top:0.6rem"><table class="data-table"><thead><tr><th>Type</th><th>Match</th><th>Replacement</th><th>Span</th></tr></thead><tbody>${piiRowsHtml}</tbody></table></div>`
            : ""
        }
        <div id="a8-pii-inspector" class="inspector-box" style="margin-top:0.55rem">${renderPiiInspector(extState.a8PiiIdx)}</div>
      </div>

      <div class="viz-subpanel" data-section-id="safety_guardrails" ${auditMode === "guardrails" ? focusSubStyle : ""}>
        <h4>3. Prompt-Injection &amp; Toxicity Guardrails ${auditMode === "guardrails" ? focusBadge : ""}</h4>
        <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;margin-bottom:0.6rem;min-width:0;max-width:100%">
          <span class="badge ${statusBadgeClass}">${escapeHtml(status)}</span>
          <span class="bar-track" style="flex:1 1 180px;min-width:120px"><span class="bar-fill" style="display:block;width:${Math.max(3, riskScore)}%;background:${status === "BLOCKED" ? "#dc2626" : status === "PASS" ? "#059669" : "#d97706"}"></span></span>
          <code>Risk ${riskScore}/100</code>
        </div>
        ${rulesHtml}
      </div>
    </div>
  `;

  const panel = container.querySelector(".viz-panel");
  if (!panel) return;
  panel.addEventListener("click", (ev) => {
    const debBtn = ev.target.closest("[data-a8-debias]");
    if (debBtn) {
      extState.a8ShowDebiased = debBtn.dataset.a8Debias === "1";
      panel.querySelectorAll("[data-a8-debias]").forEach((b) => b.classList.toggle("is-active", b === debBtn));
      const chart = panel.querySelector("#a8-bias-chart");
      if (chart) chart.innerHTML = renderBiasChart(extState.a8ShowDebiased);
      return;
    }
    const biasRow = ev.target.closest("[data-a8-bias-idx]");
    if (biasRow) {
      extState.a8BiasIdx = Number(biasRow.dataset.a8BiasIdx) || 0;
      const box = panel.querySelector("#a8-bias-inspector");
      if (box) box.innerHTML = renderBiasInspector(extState.a8BiasIdx);
      return;
    }
    const piiRow = ev.target.closest("[data-a8-pii-idx]");
    if (piiRow) {
      extState.a8PiiIdx = Number(piiRow.dataset.a8PiiIdx) || 0;
      const box = panel.querySelector("#a8-pii-inspector");
      if (box) box.innerHTML = renderPiiInspector(extState.a8PiiIdx);
    }
  });
}

export default {
  "neural-nets-rnn-lstm": renderA5,
  "machine-translation-bleu": renderA6,
  "masked-lm-prompting-alignment": renderA7,
  "nlp-ethics-bias-safety": renderA8,
};
