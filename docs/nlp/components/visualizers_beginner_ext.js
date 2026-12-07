/**
 * Beginner Tier Extension Visualizers:
 *   - B6: regex-fsa-morphology
 *   - B7: noisy-channel-spelling
 */

import { escapeHtml, metricCard } from "./visualizers_basic.js";

/* -------------------------------------------------------------------------
 * B6: Regular Expressions, Finite-State Automata, Soundex & Morphology
 * ------------------------------------------------------------------------- */
const DFA_QUICK_SAMPLES = {
  identifier: ["alice_01", "2026_bad", "_valid"],
  number: ["42.50", "100", "42."],
  email: ["ada@uni.edu.ng", "bad-email@", "user@host"],
  date: ["2026-05-12", "2026-5-1", "2026/05/12"],
};

function buildHighlightedRegexText(text, matches) {
  if (!text) return '<em class="muted">(empty input text)</em>';
  if (!matches.length) return escapeHtml(text);
  let cursor = 0;
  const parts = [];
  for (const m of matches) {
    const start = Math.max(cursor, Number(m.start ?? 0));
    const end = Math.max(start, Number(m.end ?? start));
    if (start > cursor) {
      parts.push(escapeHtml(text.slice(cursor, start)));
    }
    if (end > start) {
      parts.push(
        `<mark data-b6-match-idx="${m.index}" style="background:#dbeafe;color:#1e3a8a;padding:0 2px;border-radius:3px;cursor:pointer;">${escapeHtml(
          text.slice(start, end)
        )}</mark>`
      );
      cursor = end;
    }
  }
  if (cursor < text.length) {
    parts.push(escapeHtml(text.slice(cursor)));
  }
  return parts.join("");
}

function buildDfaSvg(dfa) {
  const states = Array.isArray(dfa.states) ? dfa.states : [];
  const edges = Array.isArray(dfa.edges) ? dfa.edges : [];
  const topStates = states.filter((st) => !st.is_error);
  const errState = states.find((st) => st.is_error);

  const spacing = topStates.length > 6 ? 78 : 94;
  const startX = 68;
  const topY = 76;
  const errY = 176;
  const width = Math.max(520, startX + topStates.length * spacing + 40);
  const height = 220;

  const pos = {};
  topStates.forEach((st, idx) => {
    pos[st.id] = { x: startX + idx * spacing, y: topY };
  });
  if (errState) {
    pos[errState.id] = { x: width / 2, y: errY };
  }

  const edgeSvg = edges
    .map((ed) => {
      const p1 = pos[ed.from];
      const p2 = pos[ed.to];
      if (!p1 || !p2) return "";
      const stroke = ed.traversed ? "#1d4ed8" : "#94a3b8";
      const strokeW = ed.traversed ? "2.2" : "1.3";
      const labelColor = ed.traversed ? "#1e3a8a" : "#475569";

      if (ed.is_self_loop) {
        const cx = p1.x;
        const cy = p1.y - 22;
        return `
          <path d="M ${(cx - 10).toFixed(1)} ${cy.toFixed(1)} C ${(cx - 22).toFixed(1)} ${(cy - 34).toFixed(1)}, ${(cx + 22).toFixed(1)} ${(cy - 34).toFixed(1)}, ${(cx + 10).toFixed(1)} ${cy.toFixed(1)}"
            fill="none" stroke="${stroke}" stroke-width="${strokeW}" marker-end="url(#b6-arrow-${ed.traversed ? "active" : "idle"})" />
          <text x="${cx.toFixed(1)}" y="${(cy - 31).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="${labelColor}">${escapeHtml(ed.label)}</text>
        `;
      }

      // Backward arc (e.g. email q5 -> q4)
      if (p2.x < p1.x && p2.y === p1.y) {
        const midX = (p1.x + p2.x) / 2;
        const curveY = p1.y + 42;
        return `
          <path d="M ${(p1.x - 10).toFixed(1)} ${(p1.y + 18).toFixed(1)} Q ${midX.toFixed(1)} ${curveY.toFixed(1)} ${(p2.x + 10).toFixed(1)} ${(p2.y + 18).toFixed(1)}"
            fill="none" stroke="${stroke}" stroke-width="${strokeW}" marker-end="url(#b6-arrow-${ed.traversed ? "active" : "idle"})" />
          <text x="${midX.toFixed(1)}" y="${(curveY - 4).toFixed(1)}" text-anchor="middle" font-size="10" fill="${labelColor}">${escapeHtml(ed.label)}</text>
        `;
      }

      const x1 = p1.x + 22;
      const x2 = p2.x - 24;
      const midX = (x1 + x2) / 2;
      return `
        <line x1="${x1.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${p2.y.toFixed(1)}"
          stroke="${stroke}" stroke-width="${strokeW}" marker-end="url(#b6-arrow-${ed.traversed ? "active" : "idle"})" />
        <text x="${midX.toFixed(1)}" y="${(p1.y - 10).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="${labelColor}">${escapeHtml(ed.label)}</text>
      `;
    })
    .join("");

  const startPos = pos[dfa.start_state || "q0"];
  const startArrow = startPos
    ? `<line x1="12" y1="${startPos.y}" x2="${(startPos.x - 24).toFixed(1)}" y2="${startPos.y}" stroke="#0f172a" stroke-width="2" marker-end="url(#b6-arrow-start)" />`
    : "";

  // Error transitions from trace
  const traceErrEdges = (dfa.trace || [])
    .filter((step) => step.to_state === "q_err" && step.from_state !== "q_err")
    .slice(0, 1)
    .map((step) => {
      const p1 = pos[step.from_state];
      const p2 = pos.q_err;
      if (!p1 || !p2) return "";
      const mx = (p1.x + p2.x) / 2 + 12;
      const my = (p1.y + p2.y) / 2;
      return `
        <line x1="${p1.x.toFixed(1)}" y1="${(p1.y + 22).toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${(p2.y - 24).toFixed(1)}"
          stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#b6-arrow-err)" />
        <text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" font-size="10" font-weight="600" fill="#dc2626">other</text>
      `;
    })
    .join("");

  const stateNodes = states
    .map((st) => {
      const pt = pos[st.id];
      if (!pt) return "";
      let fill = "#f8fafc";
      let stroke = "#64748b";
      if (st.is_error) {
        fill = st.visited ? "#fee2e2" : "#f8fafc";
        stroke = st.visited ? "#dc2626" : "#94a3b8";
      } else if (st.is_final && st.is_accept) {
        fill = "#dcfce7";
        stroke = "#16a34a";
      } else if (st.visited) {
        fill = "#dbeafe";
        stroke = "#1d4ed8";
      }
      const sw = st.is_final ? "2.6" : "1.6";
      const innerAccept = st.is_accept
        ? `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="16" fill="none" stroke="${stroke}" stroke-width="1.4" />`
        : "";
      return `
        <g data-b6-state="${escapeHtml(st.id)}" style="cursor:pointer;">
          <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="21" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />
          ${innerAccept}
          <text x="${pt.x.toFixed(1)}" y="${(pt.y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">${escapeHtml(st.id)}</text>
        </g>
      `;
    })
    .join("");

  return `
    <div class="svg-scroll-wrap">
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-label="Deterministic Finite Automaton State Diagram">
        <defs>
          <marker id="b6-arrow-idle" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#94a3b8" />
          </marker>
          <marker id="b6-arrow-active" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#1d4ed8" />
          </marker>
          <marker id="b6-arrow-start" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#0f172a" />
          </marker>
          <marker id="b6-arrow-err" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#dc2626" />
          </marker>
        </defs>
        ${startArrow}
        ${edgeSvg}
        ${traceErrEdges}
        ${stateNodes}
      </svg>
    </div>
  `;
}

function renderB6(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const matches = Array.isArray(v.regex_matches) ? v.regex_matches : [];
  const dfa = v.dfa || {};
  const dfaTrace = Array.isArray(dfa.trace) ? dfa.trace : [];
  const dfaStates = Array.isArray(dfa.states) ? dfa.states : [];
  const soundexTokens = Array.isArray(v.soundex_tokens) ? v.soundex_tokens : [];
  const soundexGroups = Array.isArray(v.soundex_groups) ? v.soundex_groups : [];
  const morph = Array.isArray(v.morphology) ? v.morphology : [];
  const dfaType = dfa.dfa_type || s.dfa_type || "identifier";
  const samples = DFA_QUICK_SAMPLES[dfaType] || DFA_QUICK_SAMPLES.identifier;

  const regexStatusHtml = v.regex_valid
    ? `<div class="mono-box" id="b6-regex-highlighted">${buildHighlightedRegexText(v.text || "", matches)}</div>`
    : `<div class="badge badge-err" style="margin-bottom:0.5rem;">Invalid Regex Pattern: ${escapeHtml(v.regex_error || "syntax error")}</div>`;

  const matchPillsHtml = matches.length
    ? matches
        .slice(0, 24)
        .map(
          (m) =>
            `<button type="button" class="token-pill token-color-${m.index % 8}" data-b6-match-idx="${m.index}">${escapeHtml(
              m.match
            )} <span class="muted">[${m.start}:${m.end}]</span></button>`
        )
        .join("")
    : '<span class="muted">No regex matches found for the current pattern and text.</span>';

  const matchTableHtml = matches.length
    ? `<div class="table-scroll" style="margin-top:0.5rem;">
        <table class="data-table">
          <thead><tr><th>#</th><th>Match</th><th>Span</th><th>Capture Groups</th></tr></thead>
          <tbody>
            ${matches
              .slice(0, 20)
              .map(
                (m) => `
                <tr data-b6-match-idx="${m.index}" style="cursor:pointer;">
                  <td>${m.index}</td>
                  <td><code>${escapeHtml(m.match)}</code></td>
                  <td><code>[${m.start}:${m.end}]</code></td>
                  <td>${m.groups && m.groups.length ? escapeHtml(JSON.stringify(m.groups)) : '<span class="muted">none</span>'}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`
    : "";

  const dfaSampleBtns = samples
    .map(
      (sample) =>
        `<button type="button" class="stepper-btn" data-b6-dfa-sample="${escapeHtml(sample)}">Test ${escapeHtml(sample)}</button>`
    )
    .join("");

  const tracePillsHtml = dfaTrace.length
    ? dfaTrace
        .map(
          (st, idx) => `
          <button type="button" class="token-pill ${st.to_state === "q_err" ? "is-removed" : st.accepted_so_far ? "is-kept" : ""}" data-b6-dfa-step="${idx}">
            ${st.step}. <code>${escapeHtml(st.char)}</code>: ${escapeHtml(st.from_state)} &rarr; ${escapeHtml(st.to_state)}
          </button>`
        )
        .join("")
    : '<span class="muted">Empty DFA input stays at start state q0 (REJECT).</span>';

  const soundexPillsHtml = soundexTokens.length
    ? soundexTokens
        .map(
          (item) =>
            `<button type="button" class="token-pill" data-b6-soundex="${escapeHtml(item.soundex)}">${escapeHtml(
              item.token
            )} <span class="badge badge-accent">${escapeHtml(item.soundex)}</span></button>`
        )
        .join("")
    : '<span class="muted">No alphabetic words found for Soundex coding.</span>';

  const soundexGroupHtml = soundexGroups.length
    ? soundexGroups
        .slice(0, 12)
        .map(
          (g) =>
            `<button type="button" class="badge ${g.words.length > 1 ? "badge-ok" : ""}" data-b6-soundex="${escapeHtml(
              g.code
            )}" style="cursor:pointer;">${escapeHtml(g.code)}: ${escapeHtml(g.words.join(", "))}</button>`
        )
        .join(" ")
    : "";

  const morphTableHtml = morph.length
    ? `<div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>Token</th><th>Stem (${s.use_porter_rules ? "Porter Rules" : "Basic Strip"})</th><th>Rule Lemma</th><th>Same?</th><th>Applied Rules</th></tr></thead>
          <tbody>
            ${morph
              .map(
                (row) => `
                <tr>
                  <td><strong>${escapeHtml(row.token)}</strong></td>
                  <td><code>${escapeHtml(row.stem)}</code></td>
                  <td><code>${escapeHtml(row.lemma)}</code></td>
                  <td><span class="badge ${row.differs ? "badge-warn" : "badge-ok"}">${row.differs ? "Differs" : "Match"}</span></td>
                  <td class="muted">${escapeHtml(row.stem_rule)} | ${escapeHtml(row.lemma_rule)}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`
    : '<p class="muted">Enter alphabetic words in Input Text to compare stemming vs. lemmatization.</p>';

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Regex Matches", v.regex_valid ? (s.match_count ?? matches.length) : "Invalid")}
        ${metricCard("DFA Verdict", `${dfa.accepted ? "ACCEPT" : "REJECT"} (${dfa.final_state || "q0"})`)}
        ${metricCard("Soundex Codes", s.unique_soundex_count ?? soundexGroups.length)}
        ${metricCard("Stem vs Lemma Diffs", s.stem_lemma_diff_count ?? 0)}
      </div>

      <div class="viz-subpanel" data-section-id="regex_matches">
        <h4>Regex Pattern Matches (Click any match to inspect span &amp; groups)</h4>
        ${regexStatusHtml}
        <div class="pill-wrap" id="b6-match-pills" style="margin-top:0.55rem;">${matchPillsHtml}</div>
        ${matchTableHtml}
        <div class="inspector-box" id="b6-regex-inspector">Click a match chip or row to inspect its character indices and capture groups.</div>
      </div>

      <div class="viz-subpanel" data-section-id="dfa_trace">
        <div class="stage-header" style="margin-bottom:0.5rem;padding-bottom:0.4rem;">
          <h4>DFA State Machine: ${escapeHtml(dfa.pattern_label || dfaType)}</h4>
          <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">${dfaSampleBtns}</div>
        </div>
        ${buildDfaSvg(dfa)}
        <div class="pill-wrap" id="b6-dfa-steps" style="margin-top:0.6rem;">${tracePillsHtml}</div>
        <div class="inspector-box" id="b6-dfa-inspector">
          Final verdict: <strong>${dfa.accepted ? "ACCEPT" : "REJECT"}</strong> at state <code>${escapeHtml(
            dfa.final_state || "q0"
          )}</code>. Click any circle or step pill above to inspect state transitions.
        </div>
      </div>

      <div class="viz-subpanel" data-section-id="soundex_codes">
        <h4>Soundex Phonetic Codes (Click a code to highlight sound-alike words)</h4>
        <div class="pill-wrap" id="b6-soundex-pills">${soundexPillsHtml}</div>
        ${soundexGroupHtml ? `<div style="margin-top:0.55rem;" id="b6-soundex-groups"><strong>Grouped Sound-Alikes:</strong> ${soundexGroupHtml}</div>` : ""}
        <div class="inspector-box" id="b6-soundex-inspector">Click any token or group badge to see which words share the same Soundex pronunciation code.</div>
      </div>

      <div class="viz-subpanel" data-section-id="morphology_comparison">
        <h4>Morphology: Suffix Stemming vs. Rule-Based Lemmatization</h4>
        ${morphTableHtml}
      </div>
    </div>
  `;

  // Wire match inspector
  const regexInsp = container.querySelector("#b6-regex-inspector");
  const selectMatch = (idx) => {
    const item = matches[idx];
    if (!item || !regexInsp) return;
    regexInsp.innerHTML = `
      <strong>Match #${item.index}:</strong> <code>${escapeHtml(item.match)}</code> |
      <strong>Span:</strong> <code>[${item.start}, ${item.end})</code> |
      <strong>Groups:</strong> <code>${escapeHtml(JSON.stringify(item.groups || []))}</code>
    `;
  };
  container.querySelectorAll("[data-b6-match-idx]").forEach((el) => {
    el.addEventListener("click", () => selectMatch(Number(el.dataset.b6MatchIdx)));
  });

  // Wire DFA samples, state circles, and trace steps
  container.querySelectorAll("[data-b6-dfa-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (typeof onControlChange === "function") {
        onControlChange("dfa_input", btn.dataset.b6DfaSample || "");
      }
    });
  });

  const dfaInsp = container.querySelector("#b6-dfa-inspector");
  container.querySelectorAll("[data-b6-state]").forEach((node) => {
    node.addEventListener("click", () => {
      const sid = node.dataset.b6State;
      const meta = dfaStates.find((st) => st.id === sid);
      if (meta && dfaInsp) {
        dfaInsp.innerHTML = `
          <strong>State <code>${escapeHtml(meta.id)}</code>:</strong> ${escapeHtml(meta.label)} |
          <strong>Accept State?</strong> ${meta.is_accept ? "Yes" : "No"} |
          <strong>Visited?</strong> ${meta.visited ? "Yes" : "No"}
        `;
      }
    });
  });

  container.querySelectorAll("[data-b6-dfa-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.b6DfaStep);
      const step = dfaTrace[idx];
      if (step && dfaInsp) {
        dfaInsp.innerHTML = `
          <strong>Step ${step.step}:</strong> Read character <code>${escapeHtml(step.char)}</code> (${escapeHtml(
          step.char_class
        )}) &rarr; Transition <code>${escapeHtml(step.from_state)}</code> &rarr; <code>${escapeHtml(
          step.to_state
        )}</code> (${step.accepted_so_far ? "Currently Accepting" : "Not Accepting"})
        `;
      }
    });
  });

  // Wire Soundex highlight
  const sdxInsp = container.querySelector("#b6-soundex-inspector");
  container.querySelectorAll("[data-b6-soundex]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.b6Soundex;
      container.querySelectorAll("#b6-soundex-pills [data-b6-soundex]").forEach((pill) => {
        pill.classList.toggle("is-selected", pill.dataset.b6Soundex === code);
      });
      const grp = soundexGroups.find((g) => g.code === code);
      if (grp && sdxInsp) {
        sdxInsp.innerHTML = `<strong>Soundex ${escapeHtml(grp.code)}:</strong> ${escapeHtml(
          grp.words.join(", ")
        )} (${grp.words.length} unique word${grp.words.length === 1 ? "" : "s"})`;
      }
    });
  });
}

/* -------------------------------------------------------------------------
 * B7: Noisy-Channel Spelling Correction
 * ------------------------------------------------------------------------- */
function buildChannelSvg(cand, observedWord, mode) {
  const width = 540;
  const height = 152;
  if (!cand) {
    return `
      <div class="svg-scroll-wrap">
        <svg width="${width}" height="96" viewBox="0 0 ${width} 96" aria-label="Noisy Channel Flow Diagram">
          <rect x="16" y="18" width="508" height="60" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
          <text x="270" y="53" text-anchor="middle" font-size="13" fill="#475569">No candidate correction found within edit limit.</text>
        </svg>
      </div>
    `;
  }
  return `
    <div class="svg-scroll-wrap">
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-label="Noisy Channel Probability Decomposition">
        <defs>
          <marker id="b7-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#1d4ed8" />
          </marker>
        </defs>
        <rect x="12" y="24" width="114" height="84" rx="8" fill="#eff6ff" stroke="#93c5fd" />
        <text x="69" y="47" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Prior P(w)</text>
        <text x="69" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${escapeHtml(cand.word)}</text>
        <text x="69" y="88" text-anchor="middle" font-size="11" fill="#334155">${Number(cand.prior_prob).toFixed(5)}</text>

        <line x1="126" y1="66" x2="152" y2="66" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#b7-arrow)" />

        <rect x="156" y="24" width="130" height="84" rx="8" fill="#fefce8" stroke="#fde047" />
        <text x="221" y="47" text-anchor="middle" font-size="11" font-weight="700" fill="#854d0e">Channel P(x|w)</text>
        <text x="221" y="68" text-anchor="middle" font-size="11" fill="#0f172a">${escapeHtml(cand.word)} &rarr; ${escapeHtml(observedWord || "?")}</text>
        <text x="221" y="88" text-anchor="middle" font-size="11" fill="#334155">d=${cand.edit_distance}: ${Number(cand.channel_likelihood).toFixed(5)}</text>

        <line x1="286" y1="66" x2="312" y2="66" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#b7-arrow)" />

        <rect x="316" y="24" width="96" height="84" rx="8" fill="#f0fdf4" stroke="#86efac" />
        <text x="364" y="47" text-anchor="middle" font-size="11" font-weight="700" fill="#166534">Soundex</text>
        <text x="364" y="68" text-anchor="middle" font-size="11" fill="#0f172a">${escapeHtml(cand.phonetic_code)}</text>
        <text x="364" y="88" text-anchor="middle" font-size="11" fill="#334155">${Number(cand.phonetic_boost).toFixed(1)}x boost</text>

        <line x1="412" y1="66" x2="436" y2="66" stroke="#1d4ed8" stroke-width="1.8" marker-end="url(#b7-arrow)" />

        <rect x="440" y="24" width="88" height="84" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8" />
        <text x="484" y="47" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">Posterior</text>
        <text x="484" y="70" text-anchor="middle" font-size="15" font-weight="700" fill="#1d4ed8">${(Number(cand.posterior_prob) * 100).toFixed(1)}%</text>
        <text x="484" y="88" text-anchor="middle" font-size="10" fill="#334155">${escapeHtml(mode)}</text>

        <text x="270" y="134" text-anchor="middle" font-size="11" fill="#475569">Rank #${cand.rank} | log10(score) = ${Number(cand.log_score).toFixed(3)} | Corpus count = ${cand.corpus_count}</text>
      </svg>
    </div>
  `;
}

function buildEditInspectorHtml(cand, observedWord, observedSoundex, mode) {
  if (!cand) {
    return `<div class="inspector-box">No candidates matched <code>${escapeHtml(observedWord || "(empty)")}</code> within the allowed edit distance.</div>`;
  }
  const opBadgeClass = {
    match: "badge-ok",
    substitute: "badge-warn",
    delete: "badge-err",
    insert: "badge-accent",
    transpose: "badge-accent",
  };
  const opsHtml = (cand.operations || [])
    .map((op) => `<span class="badge ${opBadgeClass[op.op] || ""}">${escapeHtml(op.label)}</span>`)
    .join(" ");

  return `
    ${buildChannelSvg(cand, observedWord, mode)}
    <div class="inspector-box" style="margin-top:0.55rem;">
      <div>
        <strong>Candidate #${cand.rank}:</strong> <code>${escapeHtml(cand.word)}</code> |
        <strong>Edits:</strong> ${cand.edit_distance} |
        <strong>Prior P(w):</strong> ${Number(cand.prior_prob).toFixed(5)} |
        <strong>Channel P(x|w):</strong> ${Number(cand.channel_likelihood).toFixed(5)} |
        <strong>Soundex:</strong> <code>${escapeHtml(observedSoundex || "N/A")}</code> vs <code>${escapeHtml(cand.phonetic_code)}</code>
        (${cand.phonetic_match ? "Match" : "No match"}) |
        <strong>log10:</strong> ${Number(cand.log_score).toFixed(3)}
      </div>
      <div class="pill-wrap" style="margin-top:0.45rem;">${opsHtml}</div>
    </div>
  `;
}

function renderB7(container, result, onControlChange) {
  const s = result.summary || {};
  const v = result.visual_data || {};
  const candidates = Array.isArray(v.candidates) ? v.candidates : [];
  const corpusStats = v.corpus_stats || {};
  const topPriors = Array.isArray(corpusStats.top_priors) ? corpusStats.top_priors : [];
  const observed = v.observed_word || s.observed_word || "";
  const observedSoundex = v.observed_soundex || s.observed_soundex || "";
  const mode = v.channel_mode || s.channel_mode || "noisy_channel";

  let selectedIdx = 0;

  const candRowsHtml = candidates.length
    ? `<div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>Rank</th><th>Candidate</th><th>Edits</th><th>P(word)</th><th>P(typo|word)</th><th>Soundex</th><th>Posterior</th></tr></thead>
          <tbody>
            ${candidates
              .map(
                (c, idx) => `
                <tr data-b7-cand-idx="${idx}" class="${idx === 0 ? "is-selected" : ""}" style="cursor:pointer;">
                  <td>#${c.rank}</td>
                  <td><strong>${escapeHtml(c.word)}</strong></td>
                  <td>${c.edit_distance}</td>
                  <td>${Number(c.prior_prob).toFixed(5)}</td>
                  <td>${Number(c.channel_likelihood).toFixed(5)}</td>
                  <td><span class="badge ${c.phonetic_match ? "badge-ok" : ""}">${escapeHtml(c.phonetic_code)}</span></td>
                  <td><strong>${(Number(c.posterior_prob) * 100).toFixed(1)}%</strong></td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="bar-list" style="margin-top:0.6rem;">
        ${candidates
          .map(
            (c, idx) => `
            <button type="button" class="bar-row-btn" data-b7-cand-idx="${idx}" style="border:1px solid var(--border-soft);border-radius:6px;padding:0.35rem 0.5rem;background:${
              idx === 0 ? "#eff6ff" : "#ffffff"
            };cursor:pointer;">
              <code>#${c.rank} ${escapeHtml(c.word)}</code>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, Number(c.posterior_prob) * 100).toFixed(1)}%"></div></div>
              <span><strong>${(Number(c.posterior_prob) * 100).toFixed(1)}%</strong></span>
            </button>`
          )
          .join("")}
      </div>`
    : '<p class="muted">No candidates found within the current edit distance limit. Try increasing Maximum Edit Distance or typing a closer English word.</p>';

  const maxPrior = topPriors.length ? Math.max(...topPriors.map((p) => Number(p.prior_prob || 0)), 0.0001) : 1;
  const priorsHtml = topPriors.length
    ? topPriors
        .map(
          (p) => `
          <button type="button" class="bar-row-btn" data-b7-test-word="${escapeHtml(
            p.word
          )}" style="border:1px solid var(--border-soft);border-radius:6px;padding:0.32rem 0.5rem;background:${
            p.is_candidate ? "#f0fdf4" : "#ffffff"
          };cursor:pointer;">
            <span><code>${escapeHtml(p.word)}</code> ${p.is_candidate ? '<span class="badge badge-ok">Cand</span>' : ""}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${((Number(p.prior_prob) / maxPrior) * 100).toFixed(1)}%"></div></div>
            <span>${(Number(p.prior_prob) * 100).toFixed(2)}%</span>
          </button>`
        )
        .join("")
    : "";

  container.innerHTML = `
    <div class="viz-panel">
      <div class="metrics-strip">
        ${metricCard("Observed Word", `${observed || "(none)"} (${v.is_known_word ? "Known" : "Typo/OOV"})`)}
        ${metricCard("Top Correction", s.best_correction ?? "None")}
        ${metricCard("Top Posterior", `${(Number(s.best_probability ?? 0) * 100).toFixed(1)}%`)}
        ${metricCard("Candidates Found", `${s.candidate_count ?? candidates.length} / ${s.total_candidates_found ?? candidates.length}`)}
      </div>

      <div class="viz-subpanel" data-section-id="channel_candidates">
        <h4>Ranked Spelling Candidates (Click any candidate to inspect its channel score)</h4>
        ${candRowsHtml}
      </div>

      <div class="viz-subpanel" data-section-id="edit_breakdown">
        <h4>Noisy-Channel Decomposition &amp; Edit Operations</h4>
        <div id="b7-edit-inspector">${buildEditInspectorHtml(candidates[selectedIdx], observed, observedSoundex, mode)}</div>
      </div>

      <div class="viz-subpanel" data-section-id="corpus_priors">
        <h4>Corpus Word Priors P(word) (Vocab: ${corpusStats.vocab_size ?? 0} words; click any word to test)</h4>
        <div class="bar-list">${priorsHtml}</div>
      </div>
    </div>
  `;

  const editInsp = container.querySelector("#b7-edit-inspector");
  container.querySelectorAll("[data-b7-cand-idx]").forEach((el) => {
    el.addEventListener("click", () => {
      selectedIdx = Number(el.dataset.b7CandIdx);
      const chosen = candidates[selectedIdx];
      if (chosen && editInsp) {
        editInsp.innerHTML = buildEditInspectorHtml(chosen, observed, observedSoundex, mode);
      }
      container.querySelectorAll("[data-b7-cand-idx]").forEach((row) => {
        const active = Number(row.dataset.b7CandIdx) === selectedIdx;
        if (row.tagName === "BUTTON") {
          row.style.background = active ? "#eff6ff" : "#ffffff";
        } else {
          row.classList.toggle("is-selected", active);
        }
      });
    });
  });

  container.querySelectorAll("[data-b7-test-word]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (typeof onControlChange === "function") {
        onControlChange("word", btn.dataset.b7TestWord || "");
      }
    });
  });
}

export default {
  "regex-fsa-morphology": renderB6,
  "noisy-channel-spelling": renderB7,
};
