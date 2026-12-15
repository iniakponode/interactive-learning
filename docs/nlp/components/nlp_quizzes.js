/**
 * Syllabus-aligned Knowledge Check Quizzes for all 25 No-Code NLP topics (B1-B7, I1-I10, A1-A8).
 * Aligned with standard university NLP curricula (Jurafsky & Martin 3rd Ed.,
 * CMU 11-411, and Stanford CS224N).
 */

import { loadNlpAssessment, nlpAssessmentError } from "./assessment_access.js";

export async function renderTopicQuiz(containerEl, topicId, { isPassed, onPass }) {
  const data = await loadNlpAssessment(containerEl, "quiz", topicId);
  if (!data) return;
  const questions = data.questions.map((question) => ({ q: question.question, options: question.options }));
  let selected = new Array(questions.length).fill(null);
  let submitted = false;
  let result;
  let message = "";

  function draw() {
    const score = result?.correctCount ?? 0;

    containerEl.innerHTML = `
      <div class="quiz-list">
        ${questions
          .map((item, qIdx) => {
            const picked = selected[qIdx];
            const isCorrect = submitted && picked === item.answer;
            return `
              <div class="quiz-card">
                <p class="quiz-question"><strong>Q${qIdx + 1}.</strong> ${escapeHtml(item.q)}</p>
                <div class="quiz-options" role="radiogroup" aria-label="Question ${qIdx + 1}">
                  ${item.options
                    .map((opt, oIdx) => {
                      const checked = picked === oIdx;
                      let stateClass = "";
                      if (submitted) {
                        if (oIdx === item.answer) stateClass = "is-correct";
                        else if (checked && oIdx !== item.answer) stateClass = "is-wrong";
                      }
                      return `
                        <label class="quiz-option ${checked ? "is-selected" : ""} ${stateClass}">
                          <input type="radio" name="nlp-q-${topicId}-${qIdx}" value="${oIdx}" ${checked ? "checked" : ""} ${submitted ? "disabled" : ""}>
                          <span>${escapeHtml(opt)}</span>
                        </label>
                      `;
                    })
                    .join("")}
                </div>
                ${
                  submitted
                    ? `<p class="quiz-feedback ${isCorrect ? "is-ok" : "is-err"}">
                        <strong>${isCorrect ? "Correct:" : "Review:"}</strong> ${escapeHtml(item.explain)}
                      </p>`
                    : ""
                }
              </div>
            `;
          })
          .join("")}
      </div>
      <div class="quiz-actions">
        <p role="status">${escapeHtml(message)}</p>
        ${
          !submitted
            ? `<button type="button" class="primary" id="quiz-submit-btn">Check Answers</button>`
            : `<button type="button" id="quiz-retry-btn">Retry Quiz</button>
               <span class="quiz-score-pill ${score === questions.length ? "is-ok" : ""}">
                 Score: ${score} / ${questions.length} ${score === questions.length ? "· Mastery Verified ✓" : ""}
               </span>`
        }
        ${isPassed && !submitted ? `<span class="quiz-score-pill is-ok">Previously Mastered ✓</span>` : ""}
      </div>
    `;

    containerEl.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.addEventListener("change", () => {
        const parts = input.name.split("-");
        const qIdx = Number(parts[parts.length - 1]);
        selected[qIdx] = Number(input.value);
        draw();
      });
    });

    const submitBtn = containerEl.querySelector("#quiz-submit-btn");
    if (submitBtn) {
      submitBtn.addEventListener("click", async () => {
        if (selected.some((v) => v === null)) {
          message = "Select an answer for every question.";
          draw();
          return;
        }
        const status = containerEl.querySelector('[role="status"]');
        submitBtn.disabled = true;
        containerEl.querySelectorAll('input[type="radio"]').forEach((input) => { input.disabled = true; });
        status.textContent = "Submitting answers…";
        try {
          result = await window.CSPortalAuth.submitAssessment("quiz", topicId, selected);
          if (!containerEl.contains(status)) return;
          result.feedback.forEach((feedback, index) => {
            questions[index].answer = feedback.correctIndex;
            questions[index].explain = feedback.explanation;
          });
          message = result.preview ? "Staff preview. No student score was recorded." : "Score saved.";
          submitted = true;
          if (result.saved && result.correctCount === questions.length) onPass?.(topicId);
          draw();
        } catch (error) {
          if (!containerEl.contains(status)) return;
          message = nlpAssessmentError(error);
          draw();
        }
      });
    }

    const retryBtn = containerEl.querySelector("#quiz-retry-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        selected = new Array(questions.length).fill(null);
        submitted = false;
        result = undefined;
        message = "";
        draw();
      });
    }
  }

  draw();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
