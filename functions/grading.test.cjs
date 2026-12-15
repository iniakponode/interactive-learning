const test = require("node:test");
const assert = require("node:assert/strict");
const { createLearningPortal } = require("./portal.cjs");
const { sha, scoreId } = require("./grading.cjs");

const questions = [
  { id: "q1", question: "First", options: ["A", "B"], correctIndex: 1, explanation: "Why B" },
  { id: "q2", question: "Second", options: ["A", "B"], correctIndex: 0, explanation: "Why A" },
];
const gradeBank = {
  labs: { "week-01": { title: "Lab", referenceSolution: "Private code" } },
  assessments: { q1: { kind: "quiz", questions }, mid: { kind: "midterm", questions } },
};
function harness() {
  const hash = sha("id:secret");
  const student = { uid: "student-" + hash, token: { learner: hash, learnerDevice: "device123" } };
  const staff = { uid: "lecturer", token: {} };
  const items = new Map([
    ["student_credentials/" + hash, { active: true, allowedCourses: ["cpp"], boundDeviceId: "device123", studentName: "Student", matricNumber: "ID" }],
    ["staff_accounts/lecturer", { active: true, role: "lecturer", assignedCourses: ["cpp"] }],
    ["staff_accounts/admin", { active: true, role: "admin", assignedCourses: [] }],
  ]);
  const ref = (key) => ({ key, get: async () => ({ data: () => items.get(key) }) });
  const db = {
    collection: (collection) => ({ doc: (id) => ref(collection + "/" + id) }),
    runTransaction: (callback) => callback({
      get: (ref) => ref.get(),
      set: (ref, data) => items.set(ref.key, data),
      update: (ref, data) => items.set(ref.key, { ...items.get(ref.key), ...data }),
    }),
  };
  const handle = createLearningPortal({
    db,
    createCustomToken: async (uid) => uid,
    banks: { cpp: gradeBank },
    visits: {
      record: async (day, courseId, pages) => { items.set("visits/" + day, { courseId, pages }); },
      report: async () => [{ courseId: "cpp", page: "course", views: 1 }],
    },
    timestamp: () => 0,
  });
  const call = (data, auth = student) => handle({ data: { courseId: "cpp", ...data }, auth });
  return { call, student, staff, items, hash };
}

test("private access requires current course enrolment or assigned staff scope", async () => {
  const { call, student, staff, items, hash } = harness();
  assert.equal((await call({ action: "access" })).mode, "private");
  await assert.rejects(call({ action: "access" }, null), { code: "permission-denied" });
  await assert.rejects(call({ action: "access", courseId: "ml" }, staff), { code: "permission-denied" });
  assert.equal((await call({ action: "access" }, staff)).mode, "private");
  items.get("student_credentials/" + hash).boundDeviceId = "another-device";
  await assert.rejects(call({ action: "access" }, student), { code: "permission-denied" });
});

test("student sign-in validates the key and device already bound to the credential", async () => {
  const { call, student } = harness();
  const login = { action: "signInStudent", matricId: "ID", code: "secret", deviceId: "device123" };
  assert.equal((await call(login, null)).token, student.uid);
  await assert.rejects(call({ ...login, code: "incorrect" }, null), { code: "permission-denied" });
  await assert.rejects(call({ ...login, deviceId: "another-device" }, null), { code: "permission-denied" });
});

test("public mode blocks both delivery and grading and records only public traffic", async () => {
  const { call, items } = harness();
  const quiz = { kind: "quiz", unitId: "q1" };
  assert.equal((await call({ action: "visit", page: "course" }, null)).recorded, false);
  items.set("course_access/cpp", { mode: "public" });
  assert.equal((await call({ action: "access" }, null)).mode, "public");
  assert.equal((await call({ action: "visit", page: "course" }, null)).recorded, true);
  await assert.rejects(call({ action: "visit", page: "week-15" }, null), { code: "invalid-argument" });
  await assert.rejects(call({ action: "material", ...quiz }), { code: "failed-precondition" });
  await assert.rejects(call({ action: "submit", ...quiz, answers: [1, 0] }), { code: "failed-precondition" });
  await assert.rejects(call({ action: "submit", kind: "lab", unitId: "week-01" }), { code: "failed-precondition" });
  items.set("course_access/cpp", { mode: "private" });
  assert.equal((await call({ action: "material", ...quiz })).questions.length, 2);
});

test("server grades answers and retains separate best quiz and midterm scores", async () => {
  const { call, items, hash, staff } = harness();
  const quiz = { kind: "quiz", unitId: "q1" };
  const material = await call({ action: "material", ...quiz });
  assert.equal(material.questions[0].correctIndex, undefined);
  assert.equal(material.questions[0].explanation, undefined);
  await assert.rejects(call({ action: "submit", ...quiz, answers: [1] }), { code: "invalid-argument" });
  await assert.rejects(call({ action: "submit", ...quiz, answers: [2, 0] }), { code: "invalid-argument" });
  const response = await call({ action: "submit", ...quiz, answers: [1, 0], scorePct: 17, studentName: "Wrong" });
  assert.equal(response.scorePct, 100);
  await call({ action: "submit", ...quiz, answers: [0, 0] });
  await call({ action: "submit", kind: "midterm", unitId: "mid", answers: [0, 0] });
  const quizRow = items.get("student_scores/" + scoreId("cpp", "quiz", "q1", hash));
  const examRow = items.get("student_scores/" + scoreId("cpp", "midterm", "mid", hash));
  assert.equal(quizRow.scorePct, 100);
  assert.equal(quizRow.studentName, "Student");
  assert.equal(examRow.scorePct, 50);
  assert.equal(examRow.assessmentKind, "midterm");
  const preview = await call({ action: "submit", ...quiz, answers: [0, 0] }, staff);
  assert.equal(preview.preview, true);
  assert.equal([...items.keys()].filter((key) => key.startsWith("student_scores/")).length, 2);
});

test("lab receipts continue using their existing gradebook record IDs", async () => {
  const { call, items, hash } = harness();
  const id = "student_scores/cpp__week-01__" + hash.slice(0, 16);
  items.set(id, { scorePct: 40 });
  const result = await call({ action: "submit", kind: "lab", unitId: "week-01", scorePct: 70, sha256: sha("receipt") });
  assert.equal(result.saved, true);
  assert.equal(items.get(id).scorePct, 70);
});


test("public batches are validated and only administrators can read visit totals", async () => {
  const { call, items, staff } = harness();
  items.set("course_access/cpp", { mode: "public" });
  assert.equal((await call({ action: "visit", pages: ["course", "week-2", "week-1"] }, null)).recorded, true);
  assert.equal([...items.entries()].find(([key]) => key.startsWith("visits/"))[1].pages.length, 3);
  await assert.rejects(call({ action: "visit", pages: ["course", "week-99"] }, null), { code: "invalid-argument" });
  await assert.rejects(call({ action: "visitsReport", days: 30 }, staff), { code: "permission-denied" });
  await assert.rejects(call({ action: "visitsReport", days: 900 }, { uid: "admin", token: {} }), { code: "invalid-argument" });
  assert.equal((await call({ action: "visitsReport", days: 30 }, { uid: "admin", token: {} })).rows.length, 1);
});
