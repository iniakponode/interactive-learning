// Shared by the React courses and the standalone NLP course.
export function fromWalkthrough(title, steps, introduction = "") {
  return {
    title, introduction,
    frames: steps.map((step, index) => ({
      title: step.label.replace(/^\s*\d+[.)]\s*/, ""),
      explanation: step.detail,
      note: step.formula || step.spec || step.complexity,
      items: step.nodes.map((value, slot) => ({
        value, focus: slot === step.active,
        previous: steps[index - 1]?.nodes[slot],
      })),
    })),
  };
}

export function fromFigure(figure) {
  if (figure.rows) {
    return {
      title: figure.title,
      introduction: "Follow one row at a time. Look at the column headings before comparing the values.",
      takeaway: figure.caption,
      frames: figure.rows.map((row, index) => ({
        title: row[0],
        table: { headers: figure.headers, rows: figure.rows.slice(0, index + 1) },
      })),
    };
  }

  const frames = figure.steps.map((step, index) => ({
    title: step, sequence: figure.steps.slice(0, index + 1),
  }));
  if (figure.outcomes?.length) {
    frames.push({
      title: "Compare the possible outcomes",
      sequence: figure.steps,
      outcomes: figure.outcomes,
    });
  }
  return {
    title: figure.title,
    introduction: "Follow the example in order. The highlighted box shows where you are.",
    takeaway: figure.caption,
    frames,
  };
}

const styles =
  ":host { display:block; --ap-ink:#17233a; --ap-muted:#455773; --ap-panel:#f2f6fd; --ap-border:#b6c6dd; --ap-accent:#1d4ed8; --ap-on:#fff; }" +
  ":host-context(.dark), :host-context([data-theme=dark]) { --ap-ink:#eef4ff; --ap-muted:#c1d1e7; --ap-panel:#161f32; --ap-border:#475a76; --ap-accent:#93c5fd; --ap-on:#111827; }" +
  "* { box-sizing:border-box } section {color:var(--ap-ink); background:var(--ap-panel); border:1px solid var(--ap-border); border-radius:.85rem; padding:clamp(.75rem,3vw,1.25rem); line-height:1.5;}" +
  "h3,h4,p,ol {margin:0} h3 {font-size:1.15rem} h4 {font-size:1.06rem} p {overflow-wrap:anywhere} .lead {color:var(--ap-muted);margin-top:.35rem}" +
  ".toolbar {display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.85rem 0} .toolbar label {display:inline-flex;align-items:center;gap:.4rem} button,select {font:inherit;color:inherit;background:transparent;border:1px solid var(--ap-border);border-radius:.45rem;padding:.35rem .58rem;max-width:100%}" +
  "button:not(:disabled) {cursor:pointer} button:disabled {opacity:.55} button:focus-visible,select:focus-visible, input:focus-visible {outline:2px solid var(--ap-accent);outline-offset:2px} .primary {background:var(--ap-accent);color:var(--ap-on);border-color:var(--ap-accent)}" +
  ".progress {display:flex;gap:.65rem;align-items:center;color:var(--ap-muted);font-size:.9rem} progress {width:100%;accent-color:var(--ap-accent)}" +
  ".frame {margin-top:.75rem;padding:.85rem;border:1px solid var(--ap-border);border-radius:.65rem;min-width:0} .frame > * + * {margin-top:.55rem} .prompt {color:var(--ap-accent);font-weight:600} .note {color:var(--ap-muted);font-size:.94rem}" +
  ".items {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.5rem} .item,.sequence li {padding:.5rem;border-radius:.45rem;border:1px solid var(--ap-border);overflow-wrap:anywhere} .current {border-color:var(--ap-accent)!important;box-shadow:inset 3px 0 var(--ap-accent);font-weight:650} .cue {display:block;color:var(--ap-muted);font-size:.8rem;font-weight:500}" +
  ".sequence {display:grid;gap:.4rem;list-style:none;padding:0} .arrow {display:block;color:var(--ap-accent);margin:.15rem 0;text-align:center} .table-scroll {overflow-x:auto} table {border-collapse:collapse;width:100%;text-align:left;font-size:.92rem} td,th {padding:.4rem;border-bottom:1px solid var(--ap-border);vertical-align:top;min-width:3rem;overflow-wrap:anywhere} thead {color:var(--ap-muted)}" +
  ".takeaway {border-inline-start:3px solid var(--ap-accent);padding-inline-start:.65rem} .timeline {margin-top:.75rem} .statement {padding:.6rem;background:var(--ap-on);border:1px solid var(--ap-border);border-radius:.4rem;margin-bottom:0;white-space:pre-wrap;overflow-wrap:anywhere} .value {white-space:pre-wrap} [hidden] {display:none!important}" +
  "@media (prefers-reduced-motion:no-preference) { .current {animation:show .32s ease-out} @keyframes show { from {opacity:.65;transform:translateY(3px)} to {opacity:1;transform:translateY(0)} } }";

export function mountLessonAnimation(host, examples) {
  const usable = examples.filter(example => example.frames.length);
  if (!usable.length) return () => {};
  const doc = host.ownerDocument;
  const view = doc.defaultView;
  const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const element = (tag, text, className) => {
    const node = doc.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const button = (text, action, className) => {
    const node = element("button", text, className);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  };
  const option = (text, value) => {
    const node = element("option", text);
    node.value = String(value);
    return node;
  };
  const label = (text, input) => {
    const node = element("label", text);
    node.append(input);
    return node;
  };

  let example = usable[0];
  let frameIndex = 0;
  let playing = false;
  let timer;
  let predicting = false;
  let waiting = false;
  let readAloud;

  const style = element("style", styles);
  const section = element("section");
  section.setAttribute("aria-label", "Guided lesson animation");
  const title = element("h3");
  const lead = element("p", "", "lead");
  const choose = element("select");
  usable.forEach((entry, index) => choose.append(option(entry.title, index)));
  const chooseGroup = element("div", "", "toolbar");
  chooseGroup.append(label("Example", choose));
  chooseGroup.hidden = usable.length < 2;

  const controls = element("div", "", "toolbar");
  const back = button("Previous", () => go(frameIndex - 1));
  const play = button("Play", togglePlay);
  const next = button("Next step", advance, "primary");
  const restart = button("Start over", () => go(0));
  const speed = element("select");
  speed.append(option("Slow", .65), option("Standard", 1), option("Fast", 1.4));
  speed.value = "1";
  const prediction = element("input");
  prediction.type = "checkbox";
  const speedGroup = label("Pace", speed);
  controls.append(back, next, restart, play, speedGroup, label("Pause to predict", prediction));
  if (view?.speechSynthesis && view.SpeechSynthesisUtterance) {
    controls.append(button("Read this step", () => {
      pause();
      render();
      cancelReading();
      const frame = example.frames[frameIndex];
      const row = frame.table?.rows.at(-1);
      const values = row ? row.map((value, index) => frame.table.headers[index] + ": " + value).join(". ") : "";
      const focus = frame.items?.find(item => item.focus)?.value;
      readAloud = new view.SpeechSynthesisUtterance([
        frame.title, frame.explanation, values, focus, frame.note,
        frameIndex === example.frames.length - 1 ? example.takeaway : "",
      ].filter(Boolean).join(". "));
      view.speechSynthesis.speak(readAloud);
    }));
  }

  const progressRow = element("div", "", "progress");
  const count = element("span");
  const progress = element("progress");
  progress.setAttribute("aria-label", "Animation progress");
  progressRow.append(count, progress);
  const prompt = element("p", "", "prompt");
  prompt.setAttribute("role", "status");
  const framePanel = element("div", "", "frame");
  framePanel.setAttribute("aria-live", "polite");
  const jump = element("select");
  const jumpGroup = label("Go to step ", jump);
  jumpGroup.className = "timeline";
  section.append(title, lead, chooseGroup, controls, progressRow, prompt, framePanel, jumpGroup);
  root.replaceChildren(style, section);

  function renderTable({ headers, rows }) {
    const wrapper = element("div", "", "table-scroll");
    const table = element("table");
    table.setAttribute("aria-label", example.title);
    const heading = table.createTHead().insertRow();
    headers.forEach(value => {
      const cell = element("th", value);
      cell.scope = "col";
      heading.append(cell);
    });
    const body = table.createTBody();
    rows.forEach(([name, ...values], index) => {
      const row = body.insertRow();
      const cell = element("th", name);
      cell.scope = "row";
      row.append(cell);
      values.forEach(value => { row.insertCell().textContent = value; });
      if (index === rows.length - 1) {
        row.className = "current";
        row.setAttribute("aria-current", "step");
      }
    });
    wrapper.append(table);
    return wrapper;
  }

  function renderVisual(frame) {
    if (frame.table) framePanel.append(renderTable(frame.table));
    if (frame.items) {
      const group = element("div", "", "items");
      const changes = element("ul");
      frame.items.forEach(item => {
        const tile = element("div", "", item.focus ? "item current" : "item");
        if (item.label) tile.append(element("span", item.label, "cue"));
        if (item.focus) tile.append(element("span", item.label ? "Changed in this step" : "Focus for this step", "cue"));
        tile.append(element("div", item.value, "value"));
        if (item.previous && item.previous !== item.value) {
          changes.append(element("li", (item.label ? item.label + ": " : "") + item.previous + " → " + item.value));
        }
        group.append(tile);
      });
      framePanel.append(group);
      if (changes.childElementCount) {
        const comparison = element("details");
        comparison.append(element("summary", "Compare with the previous frame"), changes);
        framePanel.append(comparison);
      }
    }
    if (frame.sequence) {
      const list = element("ol", "", "sequence");
      list.setAttribute("role", "list");
      frame.sequence.forEach((step, index) => {
        const item = element("li", step, index === frame.sequence.length - 1 ? "current" : "");
        if (index > 0) {
          const arrow = element("span", "↓", "arrow");
          arrow.setAttribute("aria-hidden", "true");
          const separator = element("li");
          list.append(separator);
          separator.setAttribute("aria-hidden", "true");
          separator.append(arrow);
        }
        list.append(item);
      });
      framePanel.append(list);
    }
    if (frame.outcomes) {
      const group = element("div", "", "items");
      const result = element("p", "Choose a condition to see what happens.", "takeaway");
      result.setAttribute("role", "status");
      const choices = [];
      frame.outcomes.forEach(outcome => {
        const choice = button(outcome.condition, () => {
          choices.forEach(control => control.setAttribute("aria-pressed", String(control === choice)));
          result.textContent = outcome.result;
        });
        choice.setAttribute("aria-pressed", "false");
        choices.push(choice);
        group.append(choice);
      });
      framePanel.append(group, result);
    }
  }

  function render() {
    const frame = example.frames[frameIndex];
    const last = frameIndex === example.frames.length - 1;
    title.textContent = example.title;
    lead.textContent = example.introduction || "Step through the example. Each frame explains the highlighted detail.";
    count.textContent = "Step " + (frameIndex + 1) + " of " + example.frames.length;
    progress.max = example.frames.length;
    progress.value = frameIndex + 1;
    back.disabled = frameIndex === 0;
    next.disabled = last;
    next.textContent = waiting ? "Reveal next step" : "Next step";
    play.textContent = playing ? "Pause" : last ? "Replay" : "Play";
    play.hidden = predicting;
    speedGroup.hidden = predicting;
    jumpGroup.hidden = predicting;
    jump.value = String(frameIndex);
    prompt.textContent = waiting ? frame.question || "Before revealing the next step, explain what you expect to happen and why." : "";
    prompt.hidden = !waiting;
    framePanel.setAttribute("aria-live", playing ? "off" : "polite");
    framePanel.replaceChildren(element("h4", frame.title));
    if (frame.statement) {
      const statement = element("pre", "", "statement");
      statement.append(element("code", frame.statement));
      framePanel.append(statement);
    }
    if (frame.explanation) framePanel.append(element("p", frame.explanation));
    renderVisual(frame);
    if (frame.note) framePanel.append(element("p", frame.note, "note"));
    if (last && example.takeaway) framePanel.append(element("p", example.takeaway, "takeaway"));
  }

  function cancelReading() {
    if (readAloud) view.speechSynthesis.cancel();
    readAloud = undefined;
  }

  function pause() {
    playing = false;
    view.clearTimeout(timer);
  }

  function go(index) {
    pause();
    cancelReading();
    waiting = false;
    frameIndex = Math.max(0, Math.min(index, example.frames.length - 1));
    render();
  }

  function advance() {
    if (frameIndex >= example.frames.length - 1) return;
    if (predicting && !waiting) {
      waiting = true;
      render();
    } else {
      go(frameIndex + 1);
    }
  }

  function schedule() {
    view.clearTimeout(timer);
    const frame = example.frames[frameIndex];
    const words = [frame.title, frame.explanation, frame.note, ...(frame.items || []).map(x => x.value),
      ...(frame.table?.rows.at(-1) || [])]
      .filter(Boolean).join(" ").split(/\s+/).length;
    timer = view.setTimeout(() => {
      if (!playing) return;
      frameIndex++;
      cancelReading();
      if (frameIndex === example.frames.length - 1) pause();
      render();
      if (playing) schedule();
    }, Math.max(4200, words * 290) / Number(speed.value));
  }

  function togglePlay() {
    if (playing) pause();
    else {
      if (frameIndex === example.frames.length - 1) frameIndex = 0;
      if (example.frames.length < 2) return;
      playing = true;
      schedule();
    }
    render();
  }

  function selectExample(index) {
    example = usable[index];
    jump.replaceChildren(...example.frames.map((frame, i) => option((i + 1) + ". " + frame.title, i)));
    go(0);
  }

  choose.addEventListener("change", () => selectExample(Number(choose.value)));
  jump.addEventListener("change", () => go(Number(jump.value)));
  speed.addEventListener("change", () => { if (playing) schedule(); });
  prediction.addEventListener("change", () => {
    predicting = prediction.checked;
    waiting = false;
    pause();
    render();
  });
  section.addEventListener("keydown", event => {
    if (event.target !== section || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      if (event.key === "ArrowLeft") go(frameIndex - 1);
      else advance();
    }
  });
  section.tabIndex = 0;
  selectExample(0);
  return () => {
    pause();
    cancelReading();
    root.replaceChildren();
  };
}
