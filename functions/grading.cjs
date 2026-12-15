const { createHash } = require("node:crypto");

const COURSE_IDS = ["csc817", "csc723", "discrete-math", "ml", "nlp", "cpp", "env-ai", "python-prog", "stat-comp"];
const sha = (value) => createHash("sha256").update(value).digest("hex");
const modeOf = (record) => record?.mode === "public" ? "public" : "private";

function gradeAnswers(questions, answers) {
  if (!Array.isArray(answers) || answers.length !== questions.length || !questions.length) return null;
  if (questions.some((q, i) => !Number.isInteger(answers[i]) || answers[i] < 0 || answers[i] >= q.options.length)) return null;
  const correctCount = questions.filter((q, i) => q.correctIndex === answers[i]).length;
  return {
    correctCount,
    scorePct: Math.round(100 * correctCount / questions.length),
    feedback: questions.map(({ correctIndex, explanation }) => ({ correctIndex, explanation })),
  };
}

function scoreId(courseId, kind, unitId, credHash) {
  const unit = kind === "lab" ? unitId.replace(/[^a-zA-Z0-9_-]/g, "_") : kind + "__" + unitId;
  return courseId + "__" + unit + "__" + credHash.slice(0, 16);
}

module.exports = { COURSE_IDS, gradeAnswers, scoreId, modeOf, sha };
