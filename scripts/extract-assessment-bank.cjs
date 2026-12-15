// One-time migration of the pre-access-control course sources into a private bank.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const ts = require(process.env.ASSESSMENT_TYPESCRIPT || "typescript");

const revision = process.argv[2];
const migrate = process.argv.includes("--migrate");
if (!revision) throw new Error("Supply the Git revision containing the original assessment sources.");
const apps = {
  csc817: "src",
  csc723: "courses/data-structures/src",
  "discrete-math": "courses/discrete-math/src",
  ml: "courses/ml-algorithms/src",
  cpp: "courses/cpp/src",
  "env-ai": "courses/environmental-ai/src",
  "python-prog": "courses/python/src",
  "stat-comp": "courses/statistics/src",
  nlp: "docs/nlp/components",
};
const bankDir = "functions/assessment-bank";
fs.mkdirSync(bankDir, { recursive: true });
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
const files = git("ls-tree", "-r", "--name-only", revision).trim().split(/\r?\n/);
function readNode(node, source) {
  return vm.runInNewContext("(" + node.getText(source) + ")", Object.create(null), { timeout: 1000 });
}
function propertyNames(node) {
  if (!ts.isObjectLiteralExpression(node)) return [];
  return node.properties.filter(ts.isPropertyAssignment).map((prop) => prop.name.text);
}
function applyEdits(file, oldText, replacements) {
  if (!migrate || !replacements.length) return;
  let output = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  for (const edit of replacements) {
    const original = oldText.slice(edit.start, edit.end).replace(/\r\n/g, "\n");
    if (output.includes(original)) {
      if (output.indexOf(original) !== output.lastIndexOf(original)) throw new Error("Ambiguous source in " + file);
      output = output.replace(original, () => edit.text);
    } else if (!output.includes(edit.text)) {
      throw new Error("Local changes in " + file);
    }
  }
  fs.writeFileSync(file, output);
}

for (const [courseId, directory] of Object.entries(apps)) {
  const bank = { labs: {}, assessments: {} };
  for (const file of files.filter((file) => file.startsWith(directory + "/") && /\.[jt]sx?$/.test(file))) {
    const oldText = git("show", revision + ":" + file);
    if (!/LAB_ASSESSMENTS|correctIndex:|TOPIC_QUIZZES/.test(oldText)) continue;
    const source = ts.createSourceFile(file, oldText, ts.ScriptTarget.Latest, true);
    const replacements = [];
    const replace = (node, text) => replacements.push({ start: node.getStart(source), end: node.end, text });
    function addAssessment(id, kind, questions) {
      if (!/^[a-zA-Z0-9_-]{1,60}$/.test(id) || bank.assessments[id] || !questions.length ||
          new Set(questions.map((q) => q.id)).size !== questions.length ||
          questions.some((q) => !Array.isArray(q.options) || !Number.isInteger(q.correctIndex) ||
            q.correctIndex < 0 || q.correctIndex >= q.options.length)) {
        throw new Error("Invalid or duplicate assessment " + courseId + "/" + id + " in " + file);
      }
      bank.assessments[id] = { kind, questions };
    }
    function walk(node) {
      if (ts.isVariableDeclaration(node) && node.initializer && /^[A-Z\d_]+_LAB_ASSESSMENTS$/.test(node.name.getText(source))) {
        const value = readNode(node.initializer, source);
        if (courseId === "nlp") {
          const helper = source.statements.find((statement) => ts.isFunctionDeclaration(statement) && statement.name?.text === "runNormPipeline");
          fs.writeFileSync(path.join(bankDir, "nlp-labs.cjs"),
            helper.getText(source) + "\nmodule.exports = " + node.initializer.getText(source) + ";\n");
        }
        for (const [key, item] of Object.entries(value)) {
          bank.labs[courseId === "nlp" ? key : "week-" + String(key).padStart(2, "0")] = item;
        }
        replace(node.initializer, "{}");
        return;
      }
      if (ts.isVariableDeclaration(node) && node.initializer && node.name.getText(source) === "TOPIC_QUIZZES") {
        for (const [id, items] of Object.entries(readNode(node.initializer, source))) {
          addAssessment(id, "quiz", items.map(({ q, options, answer, explain }, i) => ({
            id: String(i), question: q, options, correctIndex: answer, explanation: explain,
          })));
        }
        replace(node.initializer, "{}");
        return;
      }
      if (courseId !== "nlp" && ts.isArrayLiteralExpression(node) && node.elements.length &&
          node.elements.every((child) => propertyNames(child).includes("correctIndex")) &&
          !/FinalMockExam/.test(file)) {
        const questions = readNode(node, source);
        const kind = /Mid(?:Semester|Course)Exam/.test(file) ? "midterm" : "quiz";
        addAssessment(questions[0].id, kind, questions);
        replace(node, JSON.stringify([{
          id: questions[0].id, question: "", options: [], correctIndex: -1, explanation: "",
        }]));
        return;
      }
      ts.forEachChild(node, walk);
    }
    walk(source);
    applyEdits(file, oldText, replacements);
  }
  if (!Object.keys(bank.labs).length || !Object.keys(bank.assessments).length) throw new Error("Incomplete bank for " + courseId);
  fs.writeFileSync(path.join(bankDir, courseId + ".json"), JSON.stringify(bank, null, 2) + "\n");
  const kinds = Object.values(bank.assessments);
  console.log(courseId, Object.keys(bank.labs).length, "labs,", kinds.filter((a) => a.kind === "quiz").length,
    "quizzes,", kinds.filter((a) => a.kind === "midterm").length, "midterms");
}
