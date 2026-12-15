import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import {
  Timestamp, collection, deleteDoc, doc, getDocFromServer,
  getDocsFromServer, query, setDoc, updateDoc, where,
} from "firebase/firestore";

const projectId = "demo-portal-privacy";
if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error("This suite runs only on the Firestore emulator.");
const A = "csc817", B = "cpp";
const idA = "a".repeat(64), idB = "b".repeat(64), idShared = "c".repeat(64), idCreated = "d".repeat(64);
const reset = { boundDeviceId: null, boundDeviceInfo: null, boundAt: null };
let env;
const staff = (role, assignedCourses, active = true) => ({ role, assignedCourses, active });
const credential = (label, allowedCourses, createdBy = "admin") => ({
  studentName: `Synthetic student ${label}`, matricNumber: `DEMO-${label}`,
  allowedCourses, active: true, boundDeviceId: "demo-device-1", boundDeviceInfo: "Test browser",
  boundAt: Timestamp.fromMillis(1), createdAt: Timestamp.fromMillis(1), createdBy,
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId,
    firestore: { rules: await readFile(new URL("../../firestore.rules", import.meta.url), "utf8") },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await Promise.all([
      ["admin", staff("admin", [])], ["lecturer-a", staff("lecturer", [A])],
      ["assistant-b", staff("assistant", [B])], ["disabled", staff("lecturer", [A], false)],
      ["no-courses", staff("lecturer", [])],
    ].map(([id, data]) => setDoc(doc(db, "staff_accounts", id), data)));
    await Promise.all([
      [idA, credential("A", [A])], [idB, credential("B", [B])],
      [idShared, credential("AB", [A, B])],
    ].map(([id, data]) => setDoc(doc(db, "student_credentials", id), data)));
  });
});
after(async () => { await env?.cleanup(); });
const dbFor = (uid, claims) => env.authenticatedContext(uid, claims).firestore();
const all = (db) => collection(db, "student_credentials");
const scoped = (db, course) => query(all(db), where("allowedCourses", "array-contains", course));
const byId = (db, id) => doc(db, "student_credentials", id);
const ids = async (q) => (await assertSucceeds(getDocsFromServer(q))).docs.map((d) => d.id).sort();

test("administrator can still view the full roster", async () => {
  assert.deepEqual(await ids(all(dbFor("admin"))), [idA, idB, idShared]);
});
test("lecturer and TA receive only roster records for their assigned course", async () => {
  assert.deepEqual(await ids(scoped(dbFor("lecturer-a"), A)), [idA, idShared]);
  assert.deepEqual(await ids(scoped(dbFor("assistant-b"), B)), [idB, idShared]);
});
test("roster authorization requires a course assignment and an active staff account", async () => {
  for (const uid of ["lecturer-a", "assistant-b", "disabled", "no-courses", "ordinary-user"]) {
    await assertFails(getDocsFromServer(all(dbFor(uid))));
  }
  await assertFails(getDocsFromServer(scoped(dbFor("lecturer-a"), B)));
  await assertFails(getDocsFromServer(scoped(dbFor("assistant-b"), A)));
  await assertFails(getDocsFromServer(scoped(dbFor("disabled"), A)));
  await assertFails(getDocsFromServer(scoped(env.unauthenticatedContext().firestore(), A)));
});
test("credential owner retains direct access, not roster access", async () => {
  const student = dbFor("student", { learner: idA, learnerDevice: "demo-device-1" });
  await assertSucceeds(getDocFromServer(byId(student, idA)));
  await assertFails(getDocsFromServer(scoped(student, A)));
  await assertFails(getDocFromServer(byId(dbFor("lecturer-a"), idB)));
});
test("course staff can manage allowed records without changing another course's credential", async () => {
  const lecturer = dbFor("lecturer-a"), ta = dbFor("assistant-b"), admin = dbFor("admin");
  await assertSucceeds(setDoc(byId(lecturer, idCreated), credential("NEW", [A], "lecturer-a")));
  await assertSucceeds(updateDoc(byId(lecturer, idCreated), { active: false }));
  await assertSucceeds(updateDoc(byId(ta, idB), reset));
  await assertFails(updateDoc(byId(ta, idB), { active: false }));
  await assertFails(updateDoc(byId(ta, idShared), reset));
  await assertFails(updateDoc(byId(lecturer, idShared), { allowedCourses: [A] }));
  await assertFails(deleteDoc(byId(lecturer, idShared)));
  await assertSucceeds(updateDoc(byId(admin, idShared), reset));
});
