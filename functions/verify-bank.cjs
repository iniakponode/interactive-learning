const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { COURSE_IDS, gradeAnswers } = require("./grading.cjs");

for (const courseId of COURSE_IDS) {
  const file = join(__dirname, "assessment-bank", courseId + ".json");
  const bank = JSON.parse(readFileSync(file, "utf8"));
  const entries = Object.values(bank.assessments);
  if (!Object.keys(bank.labs).length || !entries.some((item) => item.kind === "quiz") ||
      (courseId !== "nlp" && !entries.some((item) => item.kind === "midterm"))) {
    throw new Error("Incomplete assessment bank for " + courseId);
  }
  for (const item of entries) {
    if (!item.questions.every((question) => question.question) ||
        gradeAnswers(item.questions, item.questions.map((q) => q.correctIndex))?.scorePct !== 100) {
      throw new Error("Invalid grading key for " + courseId);
    }
  }
}
const nlp = require("./assessment-bank/nlp-labs.cjs");
for (const spec of Object.values(nlp)) {
  for (const test of spec.testCases) {
    if (!test.check(spec.referenceConfig)) throw new Error("Invalid NLP lab reference for " + spec.title);
  }
}
console.log("Verified nine private assessment banks.");
