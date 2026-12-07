/**
 * Stage 2: Bespoke Interactive Visualizers for Beginner & Intermediate Topics
 */

import { createInlinePythonBlock } from "./python_runner.js";
import beginnerExtRenderers from "./visualizers_beginner_ext.js";
import intermediateExtRenderers from "./visualizers_intermediate_ext.js";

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

/* -------------------------------------------------------------------------
 * B1: Text Preprocessing & Normalization
 * ------------------------------------------------------------------------- */
function renderB1(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const stages = Array.isArray(v.stages) ? v.stages : [];
  const tokens = Array.isArray(v.tokens) ? v.tokens : [];
  const metrics = v.metrics || {};

  const stageHtml = stages
    .map(
      (st) => `
      <div class="trace-step ${st.changed ? "is-changed" : ""}">
        <div class="trace-step-head">
          <span>[${st.index}] ${escapeHtml(st.name)}</span>
          <span>
            <span class="badge ${st.changed ? "badge-accent" : ""}">${st.changed ? "Changed" : st.index === 0 ? "Input" : "Unchanged"}</span>
            <span class="badge">${st.char_count} chars</span>
          </span>
        </div>
        <div class="mono-box">${st.text === "" ? '<em class="muted">(empty string)</em>' : escapeHtml(st.text)}</div>
      </div>
    `
    )
    .join("");

  const tokensHtml = tokens.length
    ? tokens
        .map((tok, i) => `<span class="token-pill token-color-${i % 8}">${escapeHtml(tok)}</span>`)
        .join("")
    : '<span class="muted">No tokens produced.</span>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Raw Chars", s.raw_char_count ?? metrics.raw_chars ?? 0)}
        ${metricCard("Normalized Chars", s.normalized_char_count ?? metrics.normalized_chars ?? 0)}
        ${metricCard("Char Reduction", `${metrics.char_reduction_pct ?? 0}%`)}
        ${metricCard("Final Tokens", s.token_count ?? tokens.length)}
      </div>
      <div class="viz-subpanel" data-section-id="pipeline_trace">
        <h4>Step-by-Step Normalization Pipeline</h4>
        <div class="trace-list">${stageHtml}</div>
      </div>
      <div class="viz-subpanel" data-section-id="normalized_tokens">
        <h4>Normalized Output Tokens (${tokens.length})</h4>
        <div class="pill-wrap">${tokensHtml}</div>
      </div>
    </div>
  `;
}

/* -------------------------------------------------------------------------
 * B2: Tokenization & Subword BPE
 * ------------------------------------------------------------------------- */
function renderB2(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const tokens = Array.isArray(v.tokens) ? v.tokens : [];
  const mergeLog = Array.isArray(v.merge_log) ? v.merge_log : [];
  const breakdown = Array.isArray(v.bpe_word_breakdown) ? v.bpe_word_breakdown : [];
  const bpeMerges = Number(result.inputs_used?.bpe_merges ?? 6);
  const strategy = s.strategy || result.inputs_used?.strategy || "bpe_subword";

  const pillsHtml = tokens.length
    ? tokens
        .map(
          (item) => `
          <button
            type="button"
            class="token-pill token-color-${item.id % 8}"
            data-token-id="${item.id}"
            data-token-idx="${item.index}"
          >
            <span>${escapeHtml(item.token)}</span>
            <span class="muted">#${item.id}</span>
          </button>
        `
        )
        .join("")
    : '<span class="muted">No tokens produced for empty input.</span>';

  const mergeSection =
    strategy === "bpe_subword"
      ? `
      <div class="viz-subpanel" data-section-id="bpe_merges">
        <div class="stage-header" style="margin-bottom:0.5rem;padding-bottom:0.4rem;">
          <h4>BPE Merge Log (${mergeLog.length} merges applied)</h4>
          <div>
            <button type="button" class="stepper-btn" id="bpe-step-minus" ${bpeMerges <= 0 ? "disabled" : ""}>-1 Merge</button>
            <button type="button" class="stepper-btn" id="bpe-step-plus" ${bpeMerges >= 15 ? "disabled" : ""}>+1 Merge</button>
          </div>
        </div>
        ${
          mergeLog.length
            ? `<div class="table-scroll">
                <table class="data-table">
                  <thead><tr><th>Step</th><th>Pair</th><th>Merged Token</th><th>Freq</th></tr></thead>
                  <tbody>
                    ${mergeLog
                      .map(
                        (m) => `
                        <tr>
                          <td>${m.step}</td>
                          <td><code>${escapeHtml(m.pair[0])}</code> + <code>${escapeHtml(m.pair[1])}</code></td>
                          <td><code>${escapeHtml(m.merged)}</code></td>
                          <td>${m.freq}</td>
                        </tr>
                      `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>`
            : '<p class="muted">0 BPE merges applied. Increase BPE merges to see pairs combine.</p>'
        }
        ${
          breakdown.length
            ? `<div style="margin-top:0.75rem;">
                <strong>Word Breakdown:</strong>
                <div class="pill-wrap" style="margin-top:0.35rem;">
                  ${breakdown
                    .map(
                      (wb) =>
                        `<span class="badge">${escapeHtml(wb.word)} (×${wb.count}): ${escapeHtml(wb.pieces.join(" | "))}</span>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }
      </div>`
      : "";

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Strategy", strategy)}
        ${metricCard("Token Count", s.token_count ?? tokens.length)}
        ${metricCard("Vocabulary Size", s.vocab_size ?? 0)}
        ${metricCard("Compression (chars/tok)", Number(s.compression_ratio ?? 0).toFixed(2))}
      </div>
      <div class="viz-subpanel" data-section-id="token_pills">
        <h4>Token Pills (Click any token to inspect ID &amp; occurrences)</h4>
        <div class="pill-wrap" id="b2-token-pills">${pillsHtml}</div>
        <div class="inspector-box" id="b2-token-inspector">Click a token pill above to highlight all matching IDs and inspect details.</div>
      </div>
      ${mergeSection}
    </div>
  `;

  const pillsContainer = container.querySelector("#b2-token-pills");
  const inspectorEl = container.querySelector("#b2-token-inspector");
  if (pillsContainer && inspectorEl) {
    pillsContainer.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-token-id]");
      if (!btn) return;
      const tid = Number(btn.dataset.tokenId);
      const matching = tokens.filter((t) => t.id === tid);
      pillsContainer.querySelectorAll("[data-token-id]").forEach((el) => {
        el.classList.toggle("is-selected", Number(el.dataset.tokenId) === tid);
      });
      const sample = matching[0];
      if (sample) {
        inspectorEl.innerHTML = `
          <strong>Token:</strong> <code>${escapeHtml(sample.token)}</code> |
          <strong>ID:</strong> <code>#${sample.id}</code> |
          <strong>Count:</strong> ${matching.length} |
          <strong>Positions:</strong> [${matching.map((m) => m.index).join(", ")}]
        `;
      }
    });
  }

  const minusBtn = container.querySelector("#bpe-step-minus");
  const plusBtn = container.querySelector("#bpe-step-plus");
  if (minusBtn && typeof onControlChange === "function") {
    minusBtn.addEventListener("click", () => onControlChange("bpe_merges", Math.max(0, bpeMerges - 1)));
  }
  if (plusBtn && typeof onControlChange === "function") {
    plusBtn.addEventListener("click", () => onControlChange("bpe_merges", Math.min(15, bpeMerges + 1)));
  }
}

/* -------------------------------------------------------------------------
 * B3: Stopwords & N-grams
 * ------------------------------------------------------------------------- */
function renderB3(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const stream = Array.isArray(v.token_stream) ? v.token_stream : [];
  const ngrams = Array.isArray(v.ngrams) ? v.ngrams : [];
  const freqs = Array.isArray(v.frequency_counts) ? v.frequency_counts : [];
  const customList = Array.isArray(result.inputs_used?.custom_stopwords)
    ? result.inputs_used.custom_stopwords
    : [];

  const streamHtml = stream.length
    ? stream
        .map(
          (item) => `
          <button
            type="button"
            class="token-pill ${item.kept ? "is-kept" : "is-removed"}"
            data-toggle-stopword="${escapeHtml(item.token)}"
            title="Click to toggle '${escapeHtml(item.token)}' in Custom Stopwords"
          >
            ${escapeHtml(item.token)}
          </button>
        `
        )
        .join("")
    : '<span class="muted">No alphanumeric tokens found.</span>';

  const ngramHtml = ngrams.length
    ? ngrams
        .map((g, i) => `<span class="token-pill token-color-${i % 8}">${escapeHtml(g.label)}</span>`)
        .join("")
    : `<span class="muted">Not enough kept tokens to form N=${s.n ?? 2} N-grams.</span>`;

  const maxFreq = freqs.length ? Math.max(...freqs.map((f) => f.count), 1) : 1;
  const freqHtml = freqs.length
    ? freqs
        .slice(0, 12)
        .map(
          (f) => `
          <div class="bar-row">
            <code>${escapeHtml(f.ngram)}</code>
            <div class="bar-track"><div class="bar-fill" style="width:${(f.count / maxFreq) * 100}%"></div></div>
            <span><strong>${f.count}</strong></span>
          </div>
        `
        )
        .join("")
    : '<span class="muted">No N-gram frequencies to chart.</span>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Raw Tokens", s.raw_token_count ?? stream.length)}
        ${metricCard("Removed Stopwords", s.removed_count ?? 0)}
        ${metricCard("Kept Tokens", s.kept_count ?? 0)}
        ${metricCard(`N=${s.n ?? 2} N-grams`, s.ngram_count ?? ngrams.length)}
      </div>
      <div class="viz-subpanel" data-section-id="token_filter">
        <h4>Interactive Token Filter Strip (Click any token to toggle in Custom Stopwords)</h4>
        <div class="pill-wrap" id="b3-token-strip">${streamHtml}</div>
      </div>
      <div class="viz-subpanel" data-section-id="ngrams">
        <h4>Sliding-Window N-grams (N = ${s.n ?? 2})</h4>
        <div class="pill-wrap">${ngramHtml}</div>
      </div>
      <div class="viz-subpanel" data-section-id="frequency_counts">
        <h4>Top N-gram Frequencies</h4>
        <div class="bar-list">${freqHtml}</div>
      </div>
    </div>
  `;

  const stripEl = container.querySelector("#b3-token-strip");
  if (stripEl && typeof onControlChange === "function") {
    stripEl.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-toggle-stopword]");
      if (!btn) return;
      const word = btn.dataset.toggleStopword;
      const lowerSet = new Set(customList.map((w) => w.trim().toLowerCase()));
      let nextList;
      if (lowerSet.has(word)) {
        nextList = customList.filter((w) => w.trim().toLowerCase() !== word);
      } else {
        nextList = [...customList, word].slice(0, 20);
      }
      onControlChange("custom_stopwords", nextList);
    });
  }
}

/* -------------------------------------------------------------------------
 * B4: Vocabulary & Bag-of-Words
 * ------------------------------------------------------------------------- */
function renderB4(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const vocab = Array.isArray(v.vocab) ? v.vocab : [];
  const matrix = Array.isArray(v.matrix) ? v.matrix : [];
  const docs = Array.isArray(v.documents) ? v.documents : [];

  const maxCell = Math.max(
    1,
    ...matrix.flatMap((row) => (Array.isArray(row) ? row : [0]))
  );

  let matrixHtml = '<p class="muted">Add at least one document with matching words to display the BoW matrix.</p>';
  if (matrix.length && vocab.length) {
    const headerCells = vocab.map((w) => `<th>${escapeHtml(w)}</th>`).join("");
    const bodyRows = matrix
      .map((row, rIdx) => {
        const cells = row
          .map((val, cIdx) => {
            const alpha = val > 0 ? Math.min(0.82, 0.14 + (val / maxCell) * 0.68) : 0;
            const bg = val > 0 ? `rgba(29, 78, 216, ${alpha.toFixed(2)})` : "#ffffff";
            const fg = val > 0 && alpha > 0.45 ? "#ffffff" : "#0f172a";
            return `<td class="bow-cell" data-doc="${rIdx}" data-col="${cIdx}" style="background:${bg};color:${fg}">${val}</td>`;
          })
          .join("");
        return `<tr><th>Doc ${rIdx}</th>${cells}</tr>`;
      })
      .join("");
    matrixHtml = `
      <div class="table-scroll">
        <table class="matrix-table" id="b4-bow-matrix">
          <thead><tr><th>Document</th>${headerCells}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Documents", s.doc_count ?? docs.length)}
        ${metricCard("Vocabulary Size", s.vocab_size ?? vocab.length)}
        ${metricCard("Mode", s.binary_mode ? "Binary (0/1)" : "Counts")}
        ${metricCard("Sparsity", `${Number(s.sparsity_pct ?? 0).toFixed(1)}%`)}
      </div>
      <div class="viz-subpanel" data-section-id="bow_matrix">
        <h4>Document × Vocabulary Heatmap Matrix (Click a cell to inspect)</h4>
        ${matrixHtml}
        <div class="inspector-box" id="b4-cell-inspector">Click any matrix cell to highlight that term in its document and view the document's vector.</div>
      </div>
    </div>
  `;

  const tableEl = container.querySelector("#b4-bow-matrix");
  const inspectorEl = container.querySelector("#b4-cell-inspector");
  if (tableEl && inspectorEl) {
    tableEl.addEventListener("click", (ev) => {
      const cell = ev.target.closest("[data-doc][data-col]");
      if (!cell) return;
      const r = Number(cell.dataset.doc);
      const c = Number(cell.dataset.col);
      tableEl.querySelectorAll(".bow-cell").forEach((td) => td.classList.remove("is-selected"));
      cell.classList.add("is-selected");
      const docObj = docs[r];
      const term = vocab[c];
      const count = matrix[r]?.[c] ?? 0;
      if (docObj) {
        inspectorEl.innerHTML = `
          <div><strong>Doc ${r}</strong> | Term: <code>${escapeHtml(term)}</code> | Value: <strong>${count}</strong></div>
          <div style="margin-top:0.3rem;"><strong>Text:</strong> ${escapeHtml(docObj.text)}</div>
          <div style="margin-top:0.3rem;"><strong>Dense Vector:</strong> <code>[${docObj.vector.join(", ")}]</code></div>
        `;
      }
    });
  }
}

/* -------------------------------------------------------------------------
 * B5: Edit Distance (Levenshtein)
 * ------------------------------------------------------------------------- */
function renderB5(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const dp = Array.isArray(v.dp_matrix) ? v.dp_matrix : [];
  const rowLabels = Array.isArray(v.row_labels) ? v.row_labels : [""];
  const colLabels = Array.isArray(v.col_labels) ? v.col_labels : [""];
  const cells = Array.isArray(v.cells) ? v.cells : [];
  const ops = Array.isArray(v.operations) ? v.operations : [];

  const headerCols = colLabels
    .map((ch, j) => `<th>${j === 0 ? "∅" : escapeHtml(ch)}</th>`)
    .join("");
  const rowsHtml = dp
    .map((row, i) => {
      const tds = row
        .map((val, j) => {
          const onPath = Boolean(cells[i]?.[j]?.on_path);
          return `<td class="dp-cell ${onPath ? "is-path" : ""}" data-dp-r="${i}" data-dp-c="${j}">${val}</td>`;
        })
        .join("");
      const label = i === 0 ? "∅" : escapeHtml(rowLabels[i] ?? "");
      return `<tr><th>${label}</th>${tds}</tr>`;
    })
    .join("");

  const opBadgeClass = {
    match: "badge-ok",
    substitute: "badge-warn",
    delete: "badge-err",
    insert: "badge-accent",
  };

  const opsHtml = ops.length
    ? ops
        .map(
          (op) =>
            `<span class="badge ${opBadgeClass[op.op] || ""}">${escapeHtml(op.label)}</span>`
        )
        .join(" ")
    : '<span class="muted">Strings are both empty (0 operations).</span>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Edit Distance", s.distance ?? 0)}
        ${metricCard("Similarity", `${(Number(s.similarity ?? 0) * 100).toFixed(1)}%`)}
        ${metricCard("Sub Cost", s.sub_cost ?? 1)}
        ${metricCard("Operations", ops.length)}
      </div>
      <div class="viz-subpanel" data-section-id="dp_matrix">
        <h4>Dynamic Programming Matrix (Blue = Optimal Path; click any cell to inspect recurrence)</h4>
        <div class="table-scroll">
          <table class="matrix-table" id="b5-dp-table">
            <thead><tr><th></th>${headerCols}</tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="inspector-box" id="b5-cell-inspector">Click any cell (i, j) to see Delete / Insert / Match-or-Substitute candidates.</div>
      </div>
      <div class="viz-subpanel" data-section-id="alignment_ops">
        <h4>Optimal Alignment Operations</h4>
        <div class="pill-wrap">${opsHtml}</div>
      </div>
    </div>
  `;

  const dpTable = container.querySelector("#b5-dp-table");
  const inspectorEl = container.querySelector("#b5-cell-inspector");
  if (dpTable && inspectorEl) {
    dpTable.addEventListener("click", (ev) => {
      const td = ev.target.closest("[data-dp-r][data-dp-c]");
      if (!td) return;
      const r = Number(td.dataset.dpR);
      const c = Number(td.dataset.dpC);
      dpTable.querySelectorAll(".dp-cell").forEach((el) => el.classList.remove("is-selected"));
      td.classList.add("is-selected");
      const meta = cells[r]?.[c];
      if (!meta) return;
      const cand = meta.candidates || {};
      const parts = [];
      if (cand.delete !== null && cand.delete !== undefined) parts.push(`Delete: ${cand.delete}`);
      if (cand.insert !== null && cand.insert !== undefined) parts.push(`Insert: ${cand.insert}`);
      if (cand.diag !== null && cand.diag !== undefined) {
        parts.push(`${cand.diag_is_match ? "Match" : "Substitute"}: ${cand.diag}`);
      }
      inspectorEl.innerHTML = `
        <strong>Cell (${r}, ${c}) = ${meta.value}</strong>
        ${meta.on_path ? '<span class="badge badge-accent">On Optimal Path</span>' : ""}
        <div class="muted" style="margin-top:0.25rem;">
          ${parts.length ? `Recurrence candidates → ${parts.join(" | ")}` : "Base origin cell (0, 0) = 0"}
        </div>
      `;
    });
  }
}

/* -------------------------------------------------------------------------
 * I1: TF-IDF & Cosine Similarity
 * ------------------------------------------------------------------------- */
function renderI1(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const ranked = Array.isArray(v.ranked_docs) ? v.ranked_docs : [];
  const breakdown = Array.isArray(v.term_breakdown) ? v.term_breakdown : [];
  const inspectedIdx = v.inspected_doc_index;

  const docsHtml = ranked.length
    ? ranked
        .map((d) => {
          const isSelected = d.doc_index === inspectedIdx;
          const pct = Math.max(0, Math.min(100, d.score * 100));
          return `
          <button type="button" class="ranked-doc-card ${isSelected ? "is-inspected" : ""}" data-inspect-doc="${d.doc_index}">
            <div style="display:flex;justify-content:space-between;gap:0.5rem;align-items:center;">
              <strong>#${d.rank} Doc ${d.doc_index}</strong>
              <span class="badge badge-accent">score = ${Number(d.score).toFixed(4)}</span>
            </div>
            <div style="margin:0.35rem 0;font-size:0.86rem;">${escapeHtml(d.text)}</div>
            <div class="bar-track" style="margin-bottom:0.35rem;"><div class="bar-fill" style="width:${pct}%"></div></div>
            <div class="pill-wrap">
              ${
                d.shared_terms?.length
                  ? d.shared_terms.map((t) => `<span class="badge badge-ok">${escapeHtml(t)}</span>`).join("")
                  : '<span class="muted" style="font-size:0.78rem;">No shared query terms</span>'
              }
            </div>
          </button>
        `;
        })
        .join("")
    : '<p class="muted">No documents provided.</p>';

  const breakdownHtml = breakdown.length
    ? `
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>Term</th><th>TF</th><th>DF</th><th>IDF</th><th>Weight</th><th>In Query</th></tr></thead>
          <tbody>
            ${breakdown
              .map(
                (row) => `
              <tr>
                <td><code>${escapeHtml(row.term)}</code></td>
                <td>${row.tf}</td>
                <td>${row.df}</td>
                <td>${Number(row.idf).toFixed(4)}</td>
                <td><strong>${Number(row.weight).toFixed(4)}</strong></td>
                <td>${row.in_query ? '<span class="badge badge-ok">Yes</span>' : '<span class="muted">No</span>'}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
    : '<p class="muted">No terms found in inspected document.</p>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Documents", s.num_documents ?? ranked.length)}
        ${metricCard("Vocab Size", s.vocab_size ?? 0)}
        ${metricCard("Top Doc", s.top_doc_index !== null && s.top_doc_index !== undefined ? `Doc ${s.top_doc_index}` : "None")}
        ${metricCard("Top Score", Number(s.top_score ?? 0).toFixed(4))}
      </div>
      <div class="viz-subpanel" data-section-id="ranked_docs">
        <h4>Ranked Document Similarity (Click a card to inspect its term weights)</h4>
        <div class="ranked-doc-list" id="i1-ranked-list">${docsHtml}</div>
      </div>
      <div class="viz-subpanel" data-section-id="term_breakdown">
        <h4>Term Weight Breakdown ${inspectedIdx !== null && inspectedIdx !== undefined ? `(Doc ${inspectedIdx})` : ""}</h4>
        ${breakdownHtml}
      </div>
    </div>
  `;

  const listEl = container.querySelector("#i1-ranked-list");
  if (listEl && typeof onControlChange === "function") {
    listEl.addEventListener("click", (ev) => {
      const card = ev.target.closest("[data-inspect-doc]");
      if (!card) return;
      onControlChange("inspect_doc_index", Number(card.dataset.inspectDoc));
    });
  }
}

/* -------------------------------------------------------------------------
 * I2: Sentiment & Text Classification
 * ------------------------------------------------------------------------- */
function renderI2(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const mode = s.mode || v.mode || "lexicon";
  const prediction = s.prediction || v.prediction || "positive";
  const contribs = Array.isArray(v.contributions) ? v.contributions : [];
  const corpus = Array.isArray(v.train_corpus) ? v.train_corpus : [];

  const maxAbs = Math.max(1.0, ...contribs.map((c) => Math.abs(c.weight || 0)));
  const waterfallHtml = contribs.length
    ? contribs
        .map((c) => {
          const w = Number(c.weight || 0);
          const pct = Math.min(100, (Math.abs(w) / maxAbs) * 100);
          return `
          <div class="waterfall-row">
            <div>
              <code>${escapeHtml(c.token)}</code>
              ${c.negated ? '<span class="badge badge-warn">NEG</span>' : ""}
            </div>
            <div class="waterfall-track">
              <div class="waterfall-neg-zone">
                ${w < 0 ? `<div class="waterfall-bar-neg" style="width:${pct}%"></div>` : ""}
              </div>
              <div class="waterfall-pos-zone">
                ${w >= 0 ? `<div class="waterfall-bar-pos" style="width:${pct}%"></div>` : ""}
              </div>
            </div>
            <span style="text-align:right;font-family:monospace;">${w >= 0 ? "+" : ""}${w.toFixed(3)}</span>
          </div>
        `;
        })
        .join("")
    : '<p class="muted">No sentiment-bearing or evidence tokens matched.</p>';

  const metricsHtml =
    mode === "lexicon"
      ? `
        ${metricCard("Mode", "Lexicon")}
        ${metricCard("Prediction", prediction.toUpperCase())}
        ${metricCard("Total Score", Number(s.score ?? 0).toFixed(2))}
        ${metricCard("Evidence Tokens", contribs.length)}
      `
      : `
        ${metricCard("Mode", `Naive Bayes (α=${s.alpha ?? 1.0})`)}
        ${metricCard("Prediction", prediction.toUpperCase())}
        ${metricCard("P(positive)", Number(s.prob_positive ?? 0.5).toFixed(3))}
        ${metricCard("P(negative)", Number(s.prob_negative ?? 0.5).toFixed(3))}
      `;

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">${metricsHtml}</div>
      <div class="viz-subpanel" data-section-id="evidence_waterfall">
        <div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:0.65rem;">
          <span class="badge ${prediction === "positive" ? "badge-ok" : "badge-err"}" style="font-size:0.9rem;padding:0.25rem 0.7rem;">
            ${prediction.toUpperCase()}
          </span>
          <span class="muted">Per-Word Evidence Waterfall (${mode === "lexicon" ? "Lexicon weights" : "NB log-odds pos/neg"})</span>
        </div>
        <div class="bar-list">${waterfallHtml}</div>
      </div>
      <div class="viz-subpanel" data-section-id="training_corpus">
        <details>
          <summary style="cursor:pointer;font-weight:700;">Inspect Mini Training Corpus (${corpus.length} labeled examples)</summary>
          <div class="table-scroll" style="margin-top:0.6rem;">
            <table class="data-table">
              <thead><tr><th>Label</th><th>Sentence</th></tr></thead>
              <tbody>
                ${corpus
                  .map(
                    (row) => `
                  <tr>
                    <td><span class="badge ${row.label === "positive" ? "badge-ok" : "badge-err"}">${escapeHtml(row.label)}</span></td>
                    <td>${escapeHtml(row.text)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>
  `;
}

/* -------------------------------------------------------------------------
 * I3: POS & NER Span Tagging
 * ------------------------------------------------------------------------- */
function renderI3(container, result) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const text = String(v.text ?? "");
  const posTokens = Array.isArray(v.pos_tokens) ? v.pos_tokens : [];
  const nerSpans = Array.isArray(v.ner_spans) ? v.ner_spans : [];

  // Build annotated inline text from NER spans
  let annotatedHtml = "";
  if (!text) {
    annotatedHtml = '<span class="muted">(empty text)</span>';
  } else if (!nerSpans.length) {
    annotatedHtml = escapeHtml(text);
  } else {
    let cursor = 0;
    nerSpans.forEach((sp, idx) => {
      if (sp.start > cursor) {
        annotatedHtml += escapeHtml(text.slice(cursor, sp.start));
      }
      annotatedHtml += `<button type="button" class="ner-chip ner-${escapeHtml(sp.label)}" data-ner-idx="${idx}">${escapeHtml(sp.text)} <span class="badge">${escapeHtml(sp.label)}</span></button>`;
      cursor = sp.end;
    });
    if (cursor < text.length) {
      annotatedHtml += escapeHtml(text.slice(cursor));
    }
  }

  const posHtml = posTokens.length
    ? posTokens
        .map(
          (p, idx) => `
        <button type="button" class="token-pill" data-pos-idx="${idx}">
          <span>${escapeHtml(p.token)}</span>
          <span class="badge badge-accent">${escapeHtml(p.tag)}</span>
        </button>
      `
        )
        .join("")
    : '<span class="muted">POS tagging disabled or no tokens found.</span>';

  const nerRows = nerSpans.length
    ? `
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>Entity</th><th>Label</th><th>Span</th><th>Rule Source</th></tr></thead>
          <tbody>
            ${nerSpans
              .map(
                (sp) => `
              <tr>
                <td><strong>${escapeHtml(sp.text)}</strong></td>
                <td><span class="ner-chip ner-${escapeHtml(sp.label)}">${escapeHtml(sp.label)}</span></td>
                <td><code>[${sp.start}:${sp.end}]</code></td>
                <td><code>${escapeHtml(sp.rule)}</code></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
    : '<p class="muted">NER extraction disabled or no entities detected.</p>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("POS Tokens", s.pos_count ?? posTokens.length)}
        ${metricCard("NER Entities", s.ner_count ?? nerSpans.length)}
        ${metricCard("Custom Gazetteer", s.custom_gazetteer_count ?? 0)}
      </div>
      <div class="viz-subpanel" data-section-id="annotated_ner">
        <h4>Annotated NER View &amp; Rule Inspector</h4>
        <div style="line-height:1.9;font-size:0.95rem;" id="i3-annotated-text">${annotatedHtml}</div>
        <div class="inspector-box" id="i3-rule-inspector">Click any NER entity chip or POS token pill to inspect which rule fired.</div>
      </div>
      <div class="viz-subpanel" data-section-id="pos_tokens">
        <h4>Part-of-Speech (POS) Tokens</h4>
        <div class="pill-wrap" id="i3-pos-pills">${posHtml}</div>
      </div>
      <div class="viz-subpanel" data-section-id="ner_table">
        <h4>Extracted Named Entities</h4>
        ${nerRows}
      </div>
    </div>
  `;

  const panelEl = container.querySelector(".viz-panel");
  const inspectorEl = container.querySelector("#i3-rule-inspector");
  if (panelEl && inspectorEl) {
    panelEl.addEventListener("click", (ev) => {
      const nerBtn = ev.target.closest("[data-ner-idx]");
      if (nerBtn) {
        const sp = nerSpans[Number(nerBtn.dataset.nerIdx)];
        if (sp) {
          inspectorEl.innerHTML = `<strong>NER Entity:</strong> "${escapeHtml(sp.text)}" → <strong>${escapeHtml(sp.label)}</strong> | Span: <code>[${sp.start}:${sp.end}]</code> | Fired Rule: <code>${escapeHtml(sp.rule)}</code>`;
        }
        return;
      }
      const posBtn = ev.target.closest("[data-pos-idx]");
      if (posBtn) {
        const p = posTokens[Number(posBtn.dataset.posIdx)];
        if (p) {
          inspectorEl.innerHTML = `<strong>POS Token:</strong> "${escapeHtml(p.token)}" → <strong>${escapeHtml(p.tag)}</strong> | Fired Rule: <code>${escapeHtml(p.rule)}</code>`;
        }
      }
    });
  }
}

/* -------------------------------------------------------------------------
 * I4: Co-occurrence Word Vectors (PPMI)
 * ------------------------------------------------------------------------- */
function renderI4(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const points = Array.isArray(v.points) ? v.points : [];
  const neighbors = Array.isArray(v.nearest_neighbors) ? v.nearest_neighbors : [];
  const analogy = v.analogy || {};
  const sim = v.similarity || {};

  const width = 520;
  const height = 320;
  const pad = 42;
  const cx = width / 2;
  const cy = height / 2;
  const scaleX = (width - pad * 2) / 2;
  const scaleY = (height - pad * 2) / 2;

  const svgPoints = points
    .map((pt) => {
      const px = cx + Number(pt.x || 0) * scaleX;
      const py = cy - Number(pt.y || 0) * scaleY;
      const fill = pt.highlighted ? "#1d4ed8" : "#64748b";
      const radius = pt.highlighted ? 6 : 4;
      const weight = pt.highlighted ? "700" : "500";
      return `
        <g class="i4-point" data-word="${escapeHtml(pt.word)}" style="cursor:pointer;">
          <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${radius}" fill="${fill}" stroke="#ffffff" stroke-width="1.5" />
          <text x="${(px + 7).toFixed(1)}" y="${(py + 4).toFixed(1)}" font-size="11" font-weight="${weight}" fill="#0f172a">${escapeHtml(pt.word)}</text>
        </g>
      `;
    })
    .join("");

  const neighborsHtml = neighbors.length
    ? neighbors
        .map((nb) => {
          const pct = Math.max(0, Math.min(100, nb.similarity * 100));
          return `
          <div class="bar-row">
            <code>${escapeHtml(nb.word)}</code>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
            <span>${Number(nb.similarity).toFixed(3)}</span>
          </div>
        `;
        })
        .join("")
    : `<p class="muted">Word '${escapeHtml(sim.word_a || "")}' is not in the selected mini-corpus vocabulary.</p>`;

  const analogyHtml = analogy.available
    ? (analogy.candidates || [])
        .map(
          (cand, idx) =>
            `<span class="badge ${idx === 0 ? "badge-ok" : "badge-accent"}">#${idx + 1} ${escapeHtml(cand.word)} (${Number(cand.similarity).toFixed(3)})</span>`
        )
        .join(" ")
    : `<span class="muted">Analogy unavailable — missing word(s): ${escapeHtml((analogy.missing_words || []).join(", ") || "none")}</span>`;

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Vocab Size", s.vocab_size ?? points.length)}
        ${metricCard("Window Size", s.window_size ?? 2)}
        ${metricCard(`Cosine(${sim.word_a || "?"}, ${sim.word_b || "?"})`, Number(s.similarity_ab ?? 0).toFixed(4))}
        ${metricCard("Top Analogy", s.analogy_top_word || "N/A")}
      </div>
      <div class="viz-subpanel" data-section-id="embedding_map">
        <h4>2D Co-occurrence Word Map (Click any point to set Word A)</h4>
        <div class="svg-wrap">
          <svg class="embedding-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="2D Word Embedding Scatter Plot">
            <line x1="${pad}" y1="${cy}" x2="${width - pad}" y2="${cy}" stroke="#cbd5e1" stroke-dasharray="4 3" />
            <line x1="${cx}" y1="${pad}" x2="${cx}" y2="${height - pad}" stroke="#cbd5e1" stroke-dasharray="4 3" />
            ${svgPoints}
          </svg>
        </div>
      </div>
      <div class="viz-subpanel" data-section-id="nearest_neighbors">
        <h4>Nearest Neighbors to <code>${escapeHtml(sim.word_a || "")}</code></h4>
        <div class="bar-list">${neighborsHtml}</div>
      </div>
      <div class="viz-subpanel" data-section-id="vector_analogy">
        <h4>Vector Analogy: <code>${escapeHtml(analogy.a || "")} - ${escapeHtml(analogy.b || "")} + ${escapeHtml(analogy.c || "")}</code></h4>
        <div class="pill-wrap">${analogyHtml}</div>
      </div>
    </div>
  `;

  container.querySelectorAll(".i4-point").forEach((g) => {
    g.addEventListener("click", () => {
      if (typeof onControlChange === "function" && g.dataset.word) {
        onControlChange("word_a", g.dataset.word);
      }
    });
  });
}

/* -------------------------------------------------------------------------
 * Public Dispatcher
 * ------------------------------------------------------------------------- */
function renderCompletion(container, result) {
  const v = result.visual_data || {};
  const showSlots = result.inputs_used?.show_slots !== false;
  container.innerHTML = `<div class="inspector-box">${escapeHtml(result.summary?.scope || "")}</div>`;
  Object.entries(v).forEach(([key, value]) => {
    if (!showSlots && key === "final_slots") return;
    const panel = document.createElement("section");
    panel.className = "viz-subpanel";
    panel.dataset.sectionId = key;
    const rows = Array.isArray(value) ? value : Object.entries(value).map(([slot, val]) => ({slot, value: val}));
    const filtered = rows.map(row => Object.fromEntries(Object.entries(row).filter(([k]) => showSlots || k !== "slots")));
    const columns = [...new Set(filtered.flatMap(row => Object.keys(row)))];
    panel.innerHTML = `<h4>${escapeHtml(key.replaceAll("_", " "))}</h4>` +
      (filtered.length ? `<div style="overflow-x:auto"><table class="data-table"><thead><tr>${columns.map(c => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead><tbody>${filtered.map(row => `<tr>${columns.map(c => `<td>${escapeHtml(typeof row[c] === "object" ? JSON.stringify(row[c]) : row[c] ?? "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : '<p class="muted">No matches or state yet.</p>');
    container.appendChild(panel);
  });
}

const RENDERERS = {
  "lexical-semantics-ie": renderCompletion,
  "chatbots-intent-slots": renderCompletion,
  "text-normalization": renderB1,
  tokenization: renderB2,
  "stopwords-ngrams": renderB3,
  "bag-of-words": renderB4,
  "edit-distance": renderB5,
  "tfidf-similarity": renderI1,
  "text-classification": renderI2,
  "pos-ner-tagging": renderI3,
  "word-embeddings": renderI4,
  ...beginnerExtRenderers,
  ...intermediateExtRenderers,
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

export function renderBasicVisualizer(container, topic, result, onControlChange, options = {}) {
  if (!container) return;
  const renderer = RENDERERS[topic.id];
  if (renderer) {
    renderer(container, result, onControlChange, options);
  } else {
    container.innerHTML = `
      <div class="viz-subpanel">
        <h4>Summary (${escapeHtml(topic.code)})</h4>
        <pre class="mono-box">${escapeHtml(JSON.stringify(result.summary || {}, null, 2))}</pre>
      </div>
    `;
  }
  attachSectionSnippets(container, topic, result, options);
}
