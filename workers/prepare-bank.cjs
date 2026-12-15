const fs = require("node:fs");
const path = require("node:path");
const { COURSE_IDS } = require("../functions/grading.cjs");

require("../functions/verify-bank.cjs");

const imports = COURSE_IDS.map((id, index) =>
  `import bank${index} from "../functions/assessment-bank/${id}.json" with { type: "json" };`);
const bankEntries = COURSE_IDS.map((id, index) => `  "${id}": bank${index},`);
const source = [
  ...imports,
  'import nlpLabs from "../functions/assessment-bank/nlp-labs.cjs";',
  "export { nlpLabs };",
  "export const banks = {",
  ...bankEntries,
  "};",
  "",
].join("\n");
fs.writeFileSync(path.join(__dirname, "bank.mjs"), source);
