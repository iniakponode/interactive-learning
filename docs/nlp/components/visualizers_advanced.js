/**
 * Stage 2: Bespoke Interactive SVG & Matrix Visualizers for Advanced Topics
 */

import { createInlinePythonBlock } from "./python_runner.js";
import advancedExtRenderers from "./visualizers_advanced_ext.js";

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function metricCard(label, value) {
  return `
    <div class="metric-card">
      <div class="metric-label">${escapeHtml(label)}</div>
      <div class="metric-value">${escapeHtml(value)}</div>
    </div>
  `;
}

const uiState = {
  a2Cell: null, // { row, col, sentence }
  a2LastQIdx: null,
  a3RowIdx: 0,
  a4ChunkIdx: 0,
};

/* -------------------------------------------------------------------------
 * A1: Sequence Modeling, Next-Token Prediction & Perplexity
 * ------------------------------------------------------------------------- */
function renderA1(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const inp = result.inputs_used || {};
  const candidates = Array.isArray(v.next_token_candidates) ? v.next_token_candidates : [];
  const promptTokens = Array.isArray(v.prompt_tokens) ? v.prompt_tokens : [];
  const newTokens = Array.isArray(v.new_generated_tokens) ? v.new_generated_tokens : [];
  const surprises = Array.isArray(v.token_surprises) ? v.token_surprises : [];
  const steps = Array.isArray(v.generation_steps) ? v.generation_steps : [];
  const perplexity = Number(v.perplexity ?? s.perplexity ?? 1.0);
  const avgBits = Number(v.avg_surprise_bits ?? 0.0);
  const maxCandProb = Math.max(
    ...candidates.map((c) => Number(c.prob || 0)),
    0.001
  );

  const barsHtml = candidates.length
    ? candidates
        .map((cand) => {
          const tok = String(cand.token ?? "");
          const prob = Number(cand.prob ?? 0);
          const rawProb = Number(cand.raw_prob ?? 0);
          const isSpecial = tok === "</s>" || tok === "<s>" || Boolean(cand.is_eos);
          const pct = Math.max(2, Math.min(100, (prob / maxCandProb) * 100));
          return `
            <button
              type="button"
              class="bar-row-btn ${isSpecial ? "is-disabled-token" : ""}"
              data-a1-candidate-token="${escapeHtml(tok)}"
              ${isSpecial ? "disabled" : ""}
              title="${isSpecial ? "Special boundary token (cannot append to prompt)" : `Click to append '${escapeHtml(tok)}' to prompt prefix`}"
            >
              <span class="a1-tok-label">
                <code>${escapeHtml(tok)}</code>
                ${isSpecial ? '<span class="badge">EOS</span>' : ""}
              </span>
              <span class="bar-track"><span class="bar-fill" style="display:block;width:${pct.toFixed(1)}%"></span></span>
              <span class="a1-prob-val">${(prob * 100).toFixed(1)}% <span class="muted">(${rawProb.toFixed(2)})</span></span>
            </button>
          `;
        })
        .join("")
    : '<p class="muted">No candidate tokens available.</p>';

  const promptPills = promptTokens.length
    ? promptTokens
        .map((t) => `<span class="token-pill token-color-0">${escapeHtml(t)}</span>`)
        .join("")
    : '<span class="badge badge-warn">&lt;s&gt; (BOS fallback)</span>';

  const genPills = newTokens.length
    ? newTokens
        .map((t, idx) => `<span class="token-pill is-kept" title="Generated step ${idx + 1}">${escapeHtml(t)}</span>`)
        .join("")
    : '<span class="muted">(stopped immediately or no new tokens)</span>';

  const pplPct = Math.max(4, Math.min(100, (Math.log2(Math.max(1.0, perplexity)) / 10.0) * 100));
  const pplBadgeClass = perplexity <= 8 ? "badge-ok" : perplexity <= 30 ? "badge-accent" : "badge-warn";

  const surpriseRows = surprises.length
    ? `
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Context</th>
              <th>Token</th>
              <th>P(w | ctx)</th>
              <th>Surprise (bits)</th>
              <th>Backoff</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${surprises
              .map(
                (item) => `
              <tr>
                <td>${Number(item.index) + 1}</td>
                <td><code>${escapeHtml((item.context || []).join(" ") || "<s>")}</code></td>
                <td><strong><code>${escapeHtml(item.token)}</code></strong></td>
                <td>${Number(item.prob || 0).toFixed(4)}</td>
                <td>${Number(item.surprise_bits || 0).toFixed(2)}</td>
                <td><span class="badge">${escapeHtml(item.backoff_level)}</span></td>
                <td><span class="badge ${item.in_vocab ? "badge-ok" : "badge-warn"}">${item.in_vocab ? "In Vocab" : "OOV"}</span></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
    : '<p class="muted">Evaluation sentence is empty — Perplexity defaults to 1.000.</p>';

  const stepsHtml = steps.length
    ? `
      <div class="pill-wrap" style="margin-top:0.45rem;">
        ${steps
          .map(
            (st) => `
          <span class="badge ${st.is_eos ? "badge-warn" : ""}">
            Step ${Number(st.step)}: ${escapeHtml(st.backoff_level)} → <strong>${escapeHtml(st.chosen)}</strong>
          </span>
        `
          )
          .join("")}
      </div>
    `
    : "";

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("A1: Order / Backoff", `N=${s.order ?? inp.order ?? 2} (${v.backoff_level || "unigram"})`)}
        ${metricCard("Temp / Top-K", `T=${Number(inp.temperature ?? 0.8).toFixed(1)} | K=${inp.top_k ?? 5}`)}
        ${metricCard("Generated Tokens", `${newTokens.length}${s.stopped_on_eos ? " (EOS)" : ""}`)}
        ${metricCard("Perplexity", perplexity.toFixed(3))}
      </div>

      <div class="viz-subpanel" data-section-id="next_token_probs">
        <h4>A1: Next-Token Probability Distribution (Click a word bar to extend prompt)</h4>
        <div class="muted" style="font-size:0.82rem;margin-bottom:0.5rem;">
          Active context: <code>${escapeHtml((v.active_context || []).join(" ") || (v.used_bos_fallback ? "<s> (empty prompt)" : "unigram backoff"))}</code>
          | Backoff level: <span class="badge badge-accent">${escapeHtml(v.backoff_level || "unigram")}</span>
        </div>
        <div class="bar-list">${barsHtml}</div>
      </div>

      <div class="viz-subpanel" data-section-id="generation">
        <h4>Autoregressive Generation Continuation (Seed = 42)</h4>
        <div class="pill-wrap" style="margin-bottom:0.5rem;">
          ${promptPills}
          <span class="muted" style="align-self:center;">→</span>
          ${genPills}
        </div>
        <div class="inspector-box mono-box">Generated text: ${v.generated_text ? escapeHtml(v.generated_text) : '<em class="muted">(empty)</em>'}</div>
        ${stepsHtml}
      </div>

      <div class="viz-subpanel" data-section-id="perplexity_surprise">
        <h4>Perplexity Gauge &amp; Token-by-Token Surprise</h4>
        <div class="a1-ppl-gauge">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">
            <span><strong>Perplexity:</strong> <code>${perplexity.toFixed(3)}</code></span>
            <span class="badge ${pplBadgeClass}">Avg Surprise: ${avgBits.toFixed(2)} bits/token</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pplPct.toFixed(1)}%"></div></div>
        </div>
        ${surpriseRows}
      </div>
    </div>
  `;

  const panelEl = container.querySelector(".viz-panel");
  if (panelEl) {
    panelEl.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-a1-candidate-token]");
      if (!btn || btn.disabled) return;
      const tok = btn.dataset.a1CandidateToken || "";
      if (!tok || tok === "</s>" || tok === "<s>") return;
      const currentPrefix = String(inp.prefix ?? "").trim();
      const combined = currentPrefix ? `${currentPrefix} ${tok}` : tok;
      const nextPrefix = combined.length > 300 ? combined.slice(0, 300).trimEnd() : combined;
      if (typeof onControlChange === "function") {
        onControlChange("prefix", nextPrefix);
      }
    });
  }
}

/* -------------------------------------------------------------------------
 * A2: Self-Attention Mechanism & Weight Visualization
 * ------------------------------------------------------------------------- */
function renderA2(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const inp = result.inputs_used || {};
  const tokens = Array.isArray(v.tokens) ? v.tokens : [];
  const weights = Array.isArray(v.weights) ? v.weights : [];
  const rawScores = Array.isArray(v.raw_scores) ? v.raw_scores : [];
  const maskMatrix = Array.isArray(v.mask_matrix) ? v.mask_matrix : [];
  const topAttended = Array.isArray(v.top_attended) ? v.top_attended : [];
  const blendedV = Array.isArray(v.blended_v) ? v.blended_v : [];
  const featureLabels = Array.isArray(v.feature_labels)
    ? v.feature_labels
    : ["is_pronoun", "is_entity", "is_verb", "pos_norm"];
  const n = tokens.length;
  const qIdx = n > 0 ? Math.max(0, Math.min(Number(v.selected_query_idx ?? 0), n - 1)) : 0;
  const sentence = String(inp.sentence ?? "");
  const causalMask = Boolean(v.causal_mask ?? inp.causal_mask);

  if (n === 0) {
    uiState.a2Cell = null;
    uiState.a2LastQIdx = null;
    container.innerHTML = `
      <div class="viz-panel">
        <div class="metrics-strip">
          ${metricCard("A2: Tokens", 0)}
          ${metricCard("Head Mode", v.head_mode || inp.head_mode || "entity_pronoun")}
          ${metricCard("Causal Mask", causalMask ? "ON" : "OFF")}
          ${metricCard("Active Query", "N/A")}
        </div>
        <div class="viz-subpanel" data-section-id="attention_arcs">
          <h4>A2: Self-Attention Arcs &amp; Matrix</h4>
          <p class="muted">No tokens found in the input sentence. Enter one or more words to compute Q, K, V attention weights.</p>
        </div>
      </div>
    `;
    return;
  }

  let activeCell = uiState.a2Cell;
  const qChanged = uiState.a2LastQIdx !== null && qIdx !== uiState.a2LastQIdx;
  if (
    !activeCell ||
    activeCell.sentence !== sentence ||
    activeCell.row >= n ||
    activeCell.col >= n ||
    (activeCell.row !== qIdx && (activeCell.row <= 15 || qChanged))
  ) {
    const bestCol = topAttended.length ? Number(topAttended[0].key_idx ?? qIdx) : qIdx;
    activeCell = { row: qIdx, col: Math.min(bestCol, n - 1), sentence };
    uiState.a2Cell = activeCell;
  }
  uiState.a2LastQIdx = qIdx;

  const pillsHtml = tokens
    .map(
      (tok, i) => `
      <button
        type="button"
        class="token-pill token-color-${i % 8} ${i === qIdx ? "is-selected" : ""}"
        data-a2-token-idx="${i}"
      >
        <span class="muted">[${i}]</span>
        <span>${escapeHtml(tok)}</span>
      </button>
    `
    )
    .join("");

  // SVG Attention Arcs (guarding n == 1 so we never divide by n - 1)
  const svgW = Math.max(540, n * 68);
  const svgH = 192;
  const padX = 48;
  const baseY = 144;
  const nodeX = (idx) => {
    if (n === 1) return svgW / 2;
    return padX + (idx / (n - 1)) * (svgW - padX * 2);
  };

  const activeRowWeights = Array.isArray(weights[qIdx]) ? weights[qIdx] : [];
  const activeRowMasks = Array.isArray(maskMatrix[qIdx]) ? maskMatrix[qIdx] : [];

  const svgArcs = tokens
    .map((tok, j) => {
      const w = Number(activeRowWeights[j] ?? 0);
      const isMasked = Boolean(activeRowMasks[j]);
      const x1 = nodeX(qIdx);
      const x2 = nodeX(j);

      if (j === qIdx) {
        const strokeW = Math.max(1.2, 1.2 + w * 5.0);
        const opacity = Math.max(0.25, Math.min(0.95, 0.2 + w * 0.8));
        return `<path d="M ${x1.toFixed(1)},${(baseY - 12).toFixed(1)} C ${(x1 - 30).toFixed(1)},${(baseY - 72).toFixed(1)} ${(x1 + 30).toFixed(1)},${(baseY - 72).toFixed(1)} ${x1.toFixed(1)},${(baseY - 12).toFixed(1)}" fill="none" stroke="#1d4ed8" stroke-width="${strokeW.toFixed(2)}" stroke-opacity="${opacity.toFixed(2)}" />`;
      }
      const dist = Math.abs(x2 - x1);
      const archY = Math.max(18, baseY - 24 - Math.min(108, dist * 0.34));
      const midX = (x1 + x2) / 2;
      if (isMasked) {
        return `<path d="M ${x1.toFixed(1)},${(baseY - 10).toFixed(1)} Q ${midX.toFixed(1)},${archY.toFixed(1)} ${x2.toFixed(1)},${(baseY - 10).toFixed(1)}" fill="none" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="4 4" />`;
      }
      const strokeW = Math.max(1.0, 1.0 + w * 6.5);
      const opacity = Math.max(0.15, Math.min(0.98, 0.12 + w * 0.92));
      return `<path d="M ${x1.toFixed(1)},${(baseY - 10).toFixed(1)} Q ${midX.toFixed(1)},${archY.toFixed(1)} ${x2.toFixed(1)},${(baseY - 10).toFixed(1)}" fill="none" stroke="#2563eb" stroke-width="${strokeW.toFixed(2)}" stroke-opacity="${opacity.toFixed(2)}" />`;
    })
    .join("");

  const svgNodes = tokens
    .map((tok, j) => {
      const cx = nodeX(j);
      const w = Number(activeRowWeights[j] ?? 0);
      const isQuery = j === qIdx;
      const isMasked = Boolean(activeRowMasks[j]);
      const fill = isQuery ? "#1d4ed8" : isMasked ? "#e2e8f0" : "#ffffff";
      const stroke = isQuery ? "#1e3a8a" : isMasked ? "#94a3b8" : "#2563eb";
      const textFill = isQuery ? "#ffffff" : "#0f172a";
      return `
        <g class="a2-svg-node" data-a2-svg-idx="${j}" style="cursor:pointer;">
          <circle cx="${cx.toFixed(1)}" cy="${baseY}" r="${isQuery ? 13 : 10}" fill="${fill}" stroke="${stroke}" stroke-width="${isQuery ? 2.5 : 1.5}" />
          <text x="${cx.toFixed(1)}" y="${baseY + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="${textFill}">${j}</text>
          <text x="${cx.toFixed(1)}" y="${baseY + 28}" text-anchor="middle" font-size="11" font-weight="${isQuery ? "700" : "500"}" fill="#0f172a">${escapeHtml(tok.slice(0, 10))}</text>
          <text x="${cx.toFixed(1)}" y="${baseY + 42}" text-anchor="middle" font-size="9.5" fill="#475569">${isMasked ? "masked" : w.toFixed(2)}</text>
        </g>
      `;
    })
    .join("");

  // N x N Attention Heatmap
  const headerCols = tokens
    .map((tok, j) => `<th title="Key [${j}] ${escapeHtml(tok)}">${escapeHtml(tok)}<sub>${j}</sub></th>`)
    .join("");

  const matrixRows = tokens
    .map((rowTok, i) => {
      const isRowActive = i === qIdx;
      const cells = tokens
        .map((_, j) => {
          const w = Number((weights[i] && weights[i][j]) ?? 0);
          const isMasked = Boolean(maskMatrix[i] && maskMatrix[i][j]);
          const isSelected = activeCell.row === i && activeCell.col === j;
          const classes = [
            "attn-cell",
            isRowActive ? "is-active-row" : "",
            isMasked ? "is-masked" : "",
            isSelected ? "is-selected" : "",
          ]
            .filter(Boolean)
            .join(" ");
          const bgStyle = isMasked
            ? ""
            : `background: rgba(37, 99, 235, ${(0.06 + w * 0.86).toFixed(2)}); color: ${w >= 0.45 ? "#ffffff" : "#0f172a"};`;
          return `
            <td
              class="${classes}"
              style="${bgStyle}"
              data-a2-cell="1"
              data-attn-row="${i}"
              data-attn-col="${j}"
              title="Query[${i}] '${escapeHtml(rowTok)}' → Key[${j}] '${escapeHtml(tokens[j])}'"
            >${isMasked ? "—" : w.toFixed(2)}</td>
          `;
        })
        .join("");
      return `<tr class="${isRowActive ? "is-active-row" : ""}"><th>${escapeHtml(rowTok)}<sub>${i}</sub></th>${cells}</tr>`;
    })
    .join("");

  const topBarsHtml = topAttended
    .map((item) => {
      const w = Number(item.weight ?? 0);
      return `
        <div class="bar-row">
          <span><code>[${item.key_idx}] ${escapeHtml(item.token)}</code></span>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, w * 100).toFixed(1)}%"></div></div>
          <span>${w.toFixed(3)}</span>
        </div>
      `;
    })
    .join("");

  const blendedHtml = blendedV
    .map(
      (val, d) => `
      <span class="badge badge-accent">${escapeHtml(featureLabels[d] || `d${d}`)}: <strong>${Number(val).toFixed(4)}</strong></span>
    `
    )
    .join("");

  const describeCell = (r, c) => {
    const isMasked = Boolean(maskMatrix[r] && maskMatrix[r][c]);
    const raw = Number((rawScores[r] && rawScores[r][c]) ?? 0);
    const w = Number((weights[r] && weights[r][c]) ?? 0);
    return `
      <strong>Query[${r}]</strong> (<code>${escapeHtml(tokens[r])}</code>) →
      <strong>Key[${c}]</strong> (<code>${escapeHtml(tokens[c])}</code>) |
      Scaled Score <code>Q·K/√d_k</code>: <code>${raw.toFixed(4)}</code> |
      Mask: <span class="badge ${isMasked ? "badge-warn" : "badge-ok"}">${isMasked ? "Masked (future j > i)" : "Visible"}</span> |
      Softmax Weight <code>α</code>: <strong>${w.toFixed(4)}</strong>
    `;
  };

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("A2: Query Token", `[${qIdx}] ${tokens[qIdx]}`)}
        ${metricCard("Tokens", n)}
        ${metricCard("Head Mode", v.head_mode || inp.head_mode || "entity_pronoun")}
        ${metricCard("Causal Mask", causalMask ? "ON (Left-Only)" : "OFF (Bidirectional)")}
      </div>

      <div class="viz-subpanel" data-section-id="attention_arcs">
        <h4>A2: Select Query Token &amp; Inspect Attention Arcs</h4>
        <div class="pill-wrap" style="margin-bottom:0.65rem;">${pillsHtml}</div>
        <div class="svg-scroll-wrap">
          <svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Self-Attention Arc Diagram">
            <line x1="20" y1="${baseY}" x2="${svgW - 20}" y2="${baseY}" stroke="#e2e8f0" stroke-width="1.5" />
            ${svgArcs}
            ${svgNodes}
          </svg>
        </div>
      </div>

      <div class="viz-subpanel" data-section-id="attention_matrix">
        <h4>N×N Self-Attention Weight Heatmap (Click any cell to inspect score &amp; softmax)</h4>
        <div class="table-scroll">
          <table class="matrix-table">
            <thead>
              <tr><th>Q \\ K</th>${headerCols}</tr>
            </thead>
            <tbody>${matrixRows}</tbody>
          </table>
        </div>
        <div class="inspector-box" id="a2-cell-inspector">${describeCell(activeCell.row, activeCell.col)}</div>
      </div>

      <div class="viz-subpanel" data-section-id="context_blending">
        <h4>Top Attended Keys &amp; Context Blending <code>V_out[${qIdx}]</code></h4>
        <div class="bar-list" style="margin-bottom:0.65rem;">${topBarsHtml}</div>
        <div class="pill-wrap">${blendedHtml}</div>
      </div>
    </div>
  `;

  const panelEl = container.querySelector(".viz-panel");
  const inspectorEl = container.querySelector("#a2-cell-inspector");
  if (panelEl) {
    panelEl.addEventListener("click", (ev) => {
      const pill = ev.target.closest("[data-a2-token-idx]");
      if (pill) {
        const idx = Number(pill.dataset.a2TokenIdx);
        if (idx <= 15 && typeof onControlChange === "function") {
          uiState.a2Cell = { row: idx, col: idx, sentence };
          onControlChange("selected_query_idx", idx);
        }
        return;
      }

      const svgNode = ev.target.closest("[data-a2-svg-idx]");
      if (svgNode) {
        const idx = Number(svgNode.dataset.a2SvgIdx);
        if (idx <= 15 && typeof onControlChange === "function") {
          uiState.a2Cell = { row: idx, col: idx, sentence };
          onControlChange("selected_query_idx", idx);
        }
        return;
      }

      const cell = ev.target.closest("[data-a2-cell]");
      if (cell) {
        const r = Number(cell.dataset.attnRow);
        const c = Number(cell.dataset.attnCol);
        uiState.a2Cell = { row: r, col: c, sentence };
        panelEl.querySelectorAll("[data-a2-cell].is-selected").forEach((el) => el.classList.remove("is-selected"));
        cell.classList.add("is-selected");
        if (inspectorEl) {
          inspectorEl.innerHTML = describeCell(r, c);
        }
        if (r !== qIdx && r <= 15 && typeof onControlChange === "function") {
          onControlChange("selected_query_idx", r);
        }
      }
    });
  }
}

/* -------------------------------------------------------------------------
 * A3: Positional Encoding & Transformer Block Intuition
 * ------------------------------------------------------------------------- */
function renderA3(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const inp = result.inputs_used || {};
  const tokens = Array.isArray(v.tokens) ? v.tokens : [];
  const revTokens = Array.isArray(v.reversed_tokens) ? v.reversed_tokens : [];
  const stages = Array.isArray(v.stages) ? v.stages : [];
  const pe = Array.isArray(v.positional_encoding) ? v.positional_encoding : [];
  const orderComp = v.order_comparison || {};
  const orderDiff = Number(orderComp.l2_diff ?? s.order_diff ?? 0.0);
  const enablePos = Boolean(v.enable_positional_encoding ?? inp.enable_positional_encoding);
  const dModel = Number(v.d_model ?? inp.d_model ?? 8);
  const activeStageNum = Number(v.stage ?? inp.stage ?? 2);
  const n = tokens.length;

  const isSymmetric = n <= 1 || tokens.join(" ") === revTokens.join(" ");
  let diffBadge = "";
  if (n === 0) {
    diffBadge = '<span class="badge">Empty Sentence</span>';
  } else if (isSymmetric) {
    diffBadge = `<span class="badge">Symmetric / Single Token: L2 = ${orderDiff.toFixed(6)}</span>`;
  } else if (!enablePos) {
    diffBadge = `<span class="badge badge-warn">PosEnc OFF — Order Blind! L2 = ${orderDiff.toFixed(6)}</span>`;
  } else {
    diffBadge = `<span class="badge badge-ok">PosEnc ON — Order Sensitive! L2 = ${orderDiff.toFixed(6)}</span>`;
  }

  const stepperHtml = (stages.length
    ? stages
    : [1, 2, 3, 4, 5].map((k) => ({ stage: k, name: `Stage ${k}` }))
  )
    .map(
      (st) => `
      <button
        type="button"
        class="a3-stage-btn ${Number(st.stage) === activeStageNum ? "is-active" : ""}"
        data-a3-stage="${Number(st.stage)}"
      >
        <strong>${Number(st.stage)}.</strong> ${escapeHtml(st.name)}
      </button>
    `
    )
    .join("");

  const activeStageObj =
    stages.find((st) => Number(st.stage) === activeStageNum) || stages[0] || { vectors: [], layernorm_stats: [] };
  const activeVectors = Array.isArray(activeStageObj.vectors) ? activeStageObj.vectors : [];
  const lnStats = Array.isArray(activeStageObj.layernorm_stats) ? activeStageObj.layernorm_stats : [];

  // Compact SVG PosEnc Wave Preview (d = 0..min(3, dModel-1))
  let svgPreviewHtml = '<p class="muted">Enter tokens to plot sinusoidal positional encoding waves.</p>';
  if (n > 0 && pe.length > 0) {
    const svgW = Math.max(460, n * 64);
    const svgH = 148;
    const padX = 36;
    const padY = 20;
    const plotH = svgH - padY * 2;
    const midY = svgH / 2;
    const waveColors = ["#2563eb", "#16a34a", "#d97706", "#7c3aed"];
    const posX = (pos) => (n === 1 ? svgW / 2 : padX + (pos / (n - 1)) * (svgW - padX * 2));
    const valY = (val) => midY - Number(val) * (plotH / 2 - 4);
    const dimsToPlot = Math.min(4, dModel);

    const polylines = [];
    for (let d = 0; d < dimsToPlot; d += 1) {
      const color = waveColors[d % waveColors.length];
      const pts = pe.map((row, pos) => `${posX(pos).toFixed(1)},${valY(row[d] ?? 0).toFixed(1)}`).join(" ");
      const dots = pe
        .map(
          (row, pos) =>
            `<circle cx="${posX(pos).toFixed(1)}" cy="${valY(row[d] ?? 0).toFixed(1)}" r="3.2" fill="${color}" />`
        )
        .join("");
      polylines.push(
        n > 1
          ? `<polyline fill="none" stroke="${color}" stroke-width="2" points="${pts}" />${dots}`
          : dots
      );
    }

    const posLabels = tokens
      .map(
        (tok, pos) =>
          `<text x="${posX(pos).toFixed(1)}" y="${svgH - 4}" text-anchor="middle" font-size="10" fill="#475569">${pos}:${escapeHtml(tok.slice(0, 7))}</text>`
      )
      .join("");

    svgPreviewHtml = `
      <div class="svg-scroll-wrap" style="margin-bottom:0.65rem;">
        <svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Sinusoidal Positional Encoding Waves">
          <line x1="${padX}" y1="${midY}" x2="${svgW - padX}" y2="${midY}" stroke="#cbd5e1" stroke-dasharray="4 3" />
          ${polylines.join("")}
          ${posLabels}
        </svg>
      </div>
    `;
  }

  // PosEnc Matrix Heatmap
  const peHeatmapHtml =
    n > 0 && pe.length > 0
      ? `
      <div class="table-scroll">
        <table class="matrix-table">
          <thead>
            <tr>
              <th>Pos (Token)</th>
              ${Array.from({ length: dModel }, (_, d) => `<th>d${d}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${pe
              .map(
                (row, pos) => `
              <tr>
                <th>${pos}: ${escapeHtml(tokens[pos])}</th>
                ${row
                  .map((val) => {
                    const num = Number(val);
                    const alpha = Math.min(0.85, Math.abs(num) * 0.78);
                    const bg =
                      num >= 0
                        ? `rgba(37, 99, 235, ${alpha.toFixed(2)})`
                        : `rgba(217, 119, 6, ${alpha.toFixed(2)})`;
                    const fg = alpha >= 0.48 ? "#ffffff" : "#0f172a";
                    return `<td style="background:${bg};color:${fg};">${num.toFixed(2)}</td>`;
                  })
                  .join("")}
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
      : "";

  // Active Stage Vector Matrix
  if (uiState.a3RowIdx >= n) uiState.a3RowIdx = 0;
  const stageVectorTable =
    n > 0 && activeVectors.length > 0
      ? `
      <div class="table-scroll">
        <table class="matrix-table">
          <thead>
            <tr>
              <th>Token</th>
              ${Array.from({ length: dModel }, (_, d) => `<th>d${d}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${activeVectors
              .map(
                (vec, i) => `
              <tr data-a3-row-idx="${i}" class="${i === uiState.a3RowIdx ? "is-active-row" : ""}" style="cursor:pointer;">
                <th>[${i}] ${escapeHtml(tokens[i])}</th>
                ${vec.map((val) => `<td>${Number(val).toFixed(3)}</td>`).join("")}
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="inspector-box mono-box" id="a3-row-inspector">
        Stage ${activeStageNum} vec[${escapeHtml(tokens[uiState.a3RowIdx])}]: [${(activeVectors[uiState.a3RowIdx] || []).map((x) => Number(x).toFixed(4)).join(", ")}]
      </div>
    `
      : '<p class="muted">No token vectors to display.</p>';

  const lnStatsHtml = lnStats.length
    ? `
      <div class="table-scroll" style="margin-top:0.65rem;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Token</th>
              <th>Pre-LN Mean</th>
              <th>Pre-LN Var</th>
              <th>Post-LN Mean</th>
              <th>Post-LN Var</th>
            </tr>
          </thead>
          <tbody>
            ${lnStats
              .map(
                (st) => `
              <tr>
                <td><code>${escapeHtml(st.token)}</code></td>
                <td>${Number(st.pre_mean).toFixed(4)}</td>
                <td>${Number(st.pre_var).toFixed(4)}</td>
                <td>${Number(st.post_mean).toFixed(4)}</td>
                <td>${Number(st.post_var).toFixed(4)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
    : "";

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("A3: Order L2 Diff", orderDiff.toFixed(6))}
        ${metricCard("Tokens", n)}
        ${metricCard("d_model", dModel)}
        ${metricCard("PosEnc", enablePos ? "ON" : "OFF")}
      </div>

      <div class="viz-subpanel" id="a3-order-diff" data-section-id="order_comparison">
        <h4>A3: Order-Sensitivity Comparison (Forward vs Reversed)</h4>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;margin-bottom:0.45rem;">
          ${diffBadge}
        </div>
        <div class="mono-box">
          Forward: <code>${escapeHtml(JSON.stringify(tokens))}</code> vs Reversed: <code>${escapeHtml(JSON.stringify(revTokens))}</code>
        </div>
      </div>

      <div class="viz-subpanel" data-section-id="transformer_stages">
        <h4>5-Stage Transformer Block Stepper (Click a stage to sync &amp; inspect)</h4>
        <div class="a3-stepper" style="margin-bottom:0.65rem;">${stepperHtml}</div>
        ${stageVectorTable}
        ${lnStatsHtml}
      </div>

      <div class="viz-subpanel" data-section-id="positional_encoding">
        <h4>Positional Encoding Sinusoidal Waves &amp; Matrix (${enablePos ? "Added at Stage 2" : "Bypassed — PosEnc OFF"})</h4>
        ${svgPreviewHtml}
        ${peHeatmapHtml}
      </div>
    </div>
  `;

  const panelEl = container.querySelector(".viz-panel");
  const rowInspector = container.querySelector("#a3-row-inspector");
  if (panelEl) {
    panelEl.addEventListener("click", (ev) => {
      const stageBtn = ev.target.closest("[data-a3-stage]");
      if (stageBtn) {
        const nextStage = Number(stageBtn.dataset.a3Stage);
        if (typeof onControlChange === "function" && nextStage >= 1 && nextStage <= 5) {
          onControlChange("stage", nextStage);
        }
        return;
      }

      const rowEl = ev.target.closest("[data-a3-row-idx]");
      if (rowEl && rowInspector) {
        const idx = Number(rowEl.dataset.a3RowIdx);
        uiState.a3RowIdx = idx;
        panelEl.querySelectorAll("[data-a3-row-idx]").forEach((tr) => tr.classList.remove("is-active-row"));
        rowEl.classList.add("is-active-row");
        const vec = activeVectors[idx] || [];
        rowInspector.innerHTML = `Stage ${activeStageNum} vec[${escapeHtml(tokens[idx])}]: [${vec.map((x) => Number(x).toFixed(4)).join(", ")}]`;
      }
    });
  }
}

/* -------------------------------------------------------------------------
 * A4: Retrieval-Augmented Generation (RAG) & Prompt Pipeline
 * ------------------------------------------------------------------------- */
function renderA4(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const chunks = Array.isArray(v.chunks) ? v.chunks : [];
  const rankedChunks = Array.isArray(v.ranked_chunks) ? v.ranked_chunks : [];
  const promptSections = v.prompt_sections || {};
  const refused = Boolean(v.refused ?? s.refused);
  const bestScore = Number(s.best_score ?? 0);
  const citedSources = Array.isArray(v.cited_sources) ? v.cited_sources : [];

  if (uiState.a4ChunkIdx >= chunks.length) {
    uiState.a4ChunkIdx = 0;
  }

  const chunkCardsHtml = chunks.length
    ? chunks
        .map((ch) => {
          const isInspected = Number(ch.global_index) === uiState.a4ChunkIdx;
          const retrievedBadge = ch.is_retrieved
            ? '<span class="badge badge-ok">Top-K</span>'
            : '<span class="badge">Not Selected</span>';
          const overlapBadge =
            Number(ch.overlap_count) > 0
              ? `<span class="badge badge-accent">${ch.overlap_count} overlap</span>`
              : "";
          return `
            <button
              type="button"
              class="a4-chunk-card ${ch.is_retrieved ? "is-retrieved" : ""} ${isInspected ? "is-inspected" : ""}"
              data-a4-chunk-idx="${Number(ch.global_index)}"
            >
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.35rem;flex-wrap:wrap;margin-bottom:0.3rem;">
                <strong>${escapeHtml(ch.citation)}</strong>
                <span>${retrievedBadge} ${overlapBadge}</span>
              </div>
              <div class="muted" style="font-size:0.78rem;margin-bottom:0.25rem;">
                Words [${ch.word_start}..${ch.word_end}] (${ch.word_count} words) | Cosine: <strong>${Number(ch.score || 0).toFixed(4)}</strong>
              </div>
              <div style="font-size:0.82rem;line-height:1.4;">${escapeHtml(ch.text)}</div>
            </button>
          `;
        })
        .join("")
    : '<p class="muted">No non-empty documents in the knowledge base to chunk.</p>';

  const maxScore = Math.max(...rankedChunks.map((c) => Number(c.score || 0)), 0.001);
  const rankingHtml = rankedChunks.length
    ? rankedChunks
        .map((ch) => {
          const score = Number(ch.score || 0);
          const pct = Math.max(2, Math.min(100, (score / maxScore) * 100));
          const terms = (ch.matched_terms || [])
            .map((t) => `<span class="badge">${escapeHtml(t)}</span>`)
            .join(" ");
          return `
            <div class="a4-rank-row ${ch.is_retrieved ? "is-retrieved" : ""}">
              <div class="bar-row">
                <span><strong>#${ch.rank}</strong> <code>${escapeHtml(ch.citation)}</code></span>
                <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
                <span>${score.toFixed(4)}</span>
              </div>
              <div class="pill-wrap" style="margin-top:0.25rem;">
                ${ch.is_retrieved ? '<span class="badge badge-ok">Injected into Prompt</span>' : ""}
                ${terms || '<span class="muted" style="font-size:0.78rem;">No overlapping query terms</span>'}
              </div>
            </div>
          `;
        })
        .join("")
    : '<p class="muted">Retrieval skipped because no chunks exist.</p>';

  const describeChunk = (idx) => {
    const ch = chunks[idx];
    if (!ch) {
      return '<span class="muted">No chunk selected.</span>';
    }
    const words = Array.isArray(ch.words) ? ch.words : [];
    const overlapN = Number(ch.overlap_count || 0);
    const wordHtml = words
      .map((w, wi) =>
        wi < overlapN
          ? `<span class="badge badge-accent" title="Overlapped from previous chunk">${escapeHtml(w)}</span>`
          : `<span>${escapeHtml(w)}</span>`
      )
      .join(" ");
    const contribs = Array.isArray(ch.term_contributions) ? ch.term_contributions : [];
    const contribHtml = contribs.length
      ? contribs
          .map((c) => `<code>${escapeHtml(c.term)}</code> (+${Number(c.contribution).toFixed(4)})`)
          .join(", ")
      : "None";
    return `
      <div><strong>${escapeHtml(ch.citation)}</strong> — Cosine Score: <code>${Number(ch.score || 0).toFixed(4)}</code></div>
      <div style="margin:0.35rem 0;line-height:1.6;">${wordHtml}</div>
      <div class="muted" style="font-size:0.8rem;">Matched term contributions: ${contribHtml}</div>
    `;
  };

  const answerBanner = refused
    ? `
      <div class="inspector-box" style="border-color:#fcd34d;background:var(--warn-soft);">
        <div style="margin-bottom:0.3rem;"><span class="badge badge-warn">Hallucination Guardrail Triggered</span></div>
        <strong>${escapeHtml(v.answer || s.answer || "Insufficient evidence in knowledge base (refused to hallucinate).")}</strong>
      </div>
    `
    : `
      <div class="inspector-box" style="border-color:#86efac;background:var(--ok-soft);">
        <div style="margin-bottom:0.35rem;display:flex;flex-wrap:wrap;gap:0.35rem;align-items:center;">
          <span class="badge badge-ok">Grounded Answer</span>
          ${citedSources.map((cit) => `<span class="badge badge-accent">${escapeHtml(cit)}</span>`).join("")}
        </div>
        <div>${escapeHtml(v.answer || s.answer || "")}</div>
      </div>
    `;

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("A4: Grounding", refused ? "Refused" : "Grounded")}
        ${metricCard("Source Docs", `${s.non_empty_doc_count ?? 0}/${s.doc_count ?? 0}`)}
        ${metricCard("Chunks (Stride)", `${chunks.length} (stride ${s.stride ?? 14})`)}
        ${metricCard("Best Cosine", bestScore.toFixed(4))}
      </div>

      <div class="viz-subpanel" data-section-id="chunking">
        <h4>A4: Document Chunking &amp; Overlap Strip (Click a chunk to inspect overlap &amp; matches)</h4>
        <div class="a4-chunk-grid">${chunkCardsHtml}</div>
        <div class="inspector-box" id="a4-chunk-inspector">${describeChunk(uiState.a4ChunkIdx)}</div>
      </div>

      <div class="viz-subpanel" data-section-id="retrieval_ranking">
        <h4>TF-IDF Retrieval Ranking (Top-${s.top_k ?? 2} Cutoff | Refusal Threshold &lt; 0.08)</h4>
        <div class="bar-list">${rankingHtml}</div>
      </div>

      <div class="viz-subpanel" data-section-id="grounded_prompt">
        <h4>Assembled Grounded Prompt &amp; Simulated Answer</h4>
        <div class="prompt-inspector">
          <div class="prompt-block"><strong>SYSTEM</strong>
${escapeHtml(promptSections.system || "")}</div>
          <div class="prompt-block"><strong>RETRIEVED CONTEXT</strong>
${promptSections.context ? escapeHtml(promptSections.context) : '<em class="muted">(empty context)</em>'}</div>
          <div class="prompt-block"><strong>USER QUESTION</strong>
${escapeHtml(promptSections.question || "")}</div>
        </div>
        ${answerBanner}
      </div>
    </div>
  `;

  const panelEl = container.querySelector(".viz-panel");
  const inspectorEl = container.querySelector("#a4-chunk-inspector");
  if (panelEl) {
    panelEl.addEventListener("click", (ev) => {
      const card = ev.target.closest("[data-a4-chunk-idx]");
      if (!card) return;
      const idx = Number(card.dataset.a4ChunkIdx);
      uiState.a4ChunkIdx = idx;
      panelEl.querySelectorAll("[data-a4-chunk-idx].is-inspected").forEach((el) => el.classList.remove("is-inspected"));
      card.classList.add("is-inspected");
      if (inspectorEl) {
        inspectorEl.innerHTML = describeChunk(idx);
      }
    });
  }
}

/* -------------------------------------------------------------------------
 * Public Dispatcher
 * ------------------------------------------------------------------------- */
const RENDERERS = {
  "language-modeling": renderA1,
  "self-attention": renderA2,
  "transformer-block": renderA3,
  "rag-pipeline": renderA4,
  ...advancedExtRenderers,
};

function attachSectionSnippets(container, topic, result, options = {}) {
  const sectionSnippets = result?.section_snippets;
  if (!sectionSnippets || typeof sectionSnippets !== "object") return;

  container.querySelectorAll(".viz-subpanel[data-section-id]").forEach((subpanel) => {
    const sectionId = subpanel.dataset.sectionId;
    const code = sectionId ? sectionSnippets[sectionId] : "";
    if (typeof code !== "string" || !code.trim()) return;

    const block = createInlinePythonBlock({
      title: "Python Equivalent for This Step",
      code,
      explanation: { topic, scope: { section: topic.sections?.find(item => item.id === sectionId) } },
      topicId: topic.id,
      label: `${topic.code} — ${sectionId}`,
      testIdPrefix: `section-${sectionId}`,
      loadButtonLabel: "Load in Editor",
      collapsible: true,
      defaultOpen: false,
      onLoadToEditor: options.onLoadSnippet,
      onRunSuccess: options.onRunSuccess,
    });
    block.classList.add("section-python-drawer");
    block.addEventListener("click", (ev) => ev.stopPropagation());
    subpanel.appendChild(block);
  });
}

export function renderAdvancedVisualizer(container, topic, result, onControlChange, options = {}) {
  if (!container) return;
  const renderer = RENDERERS[topic.id];
  if (renderer) {
    renderer(container, result, onControlChange, options);
  } else {
    container.innerHTML = `
      <div class="viz-panel">
        <div class="viz-subpanel">
          <h4>Summary (${escapeHtml(topic.code)})</h4>
          <pre class="mono-box">${escapeHtml(JSON.stringify(result.summary || {}, null, 2))}</pre>
        </div>
      </div>
    `;
  }
  attachSectionSnippets(container, topic, result, options);
}
