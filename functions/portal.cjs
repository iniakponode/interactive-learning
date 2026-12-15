const { COURSE_IDS, modeOf, gradeAnswers, scoreId, sha } = require("./grading.cjs");

class PortalError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function createLearningPortal({ db, createCustomToken, banks, nlpLabs, visits, timestamp }) {
  const doc = (collection, id) => db.collection(collection).doc(id);
  const fail = (code, message) => { throw new PortalError(code, message); };
  const bounded = (value, min, max) => typeof value === "string" && value.length >= min && value.length <= max;
  const safeId = (value) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,60}$/.test(value);

  function getBank(courseId) {
    const bank = banks[courseId];
    if (!bank) fail("unavailable", "The assessment bank is unavailable. Contact your lecturer.");
    return bank;
  }

  function gradeNlpLab(unitId, config) {
    const spec = Object.hasOwn(nlpLabs, unitId) && nlpLabs[unitId];
    if (!spec || !config || typeof config !== "object" || Array.isArray(config)) {
      fail("invalid-argument", "Select a valid lab configuration.");
    }
    const validated = {};
    for (const field of spec.controls) {
      const value = config[field.key];
      const allowed = field.type === "checkbox" ? typeof value === "boolean" :
        field.type === "number" ? Number.isFinite(value) && value >= field.min && value <= field.max :
        field.options?.includes(value);
      if (!allowed) fail("invalid-argument", "Choose a valid value for " + field.label + ".");
      validated[field.key] = value;
    }
    const tests = spec.testCases.map(({ check, id, label, hidden, weight }) => ({
      id, label, hidden: Boolean(hidden), weight, passed: Boolean(check(validated)),
    }));
    const earnedWeight = tests.filter((test) => test.passed).reduce((sum, test) => sum + test.weight, 0);
    const totalWeight = tests.reduce((sum, test) => sum + test.weight, 0);
    return { tests, earnedWeight, totalWeight, scorePct: Math.round(100 * earnedWeight / totalWeight), title: spec.title, submittedConfig: validated };
  }

  async function signIn(data) {
    const { matricId, code, deviceId, deviceInfo, courseId } = data;
    if (!bounded(matricId, 1, 60) || !bounded(code, 1, 128) || !bounded(deviceId, 8, 128)) {
      fail("invalid-argument", "Enter your Matric ID and Personal Access Key.");
    }
    const hash = sha(matricId.toLowerCase() + ":" + code);
    const ref = doc("student_credentials", hash);
    const student = await db.runTransaction(async (tx) => {
      const record = (await tx.get(ref)).data();
      if (!record?.active || (courseId && !record.allowedCourses?.includes(courseId))) {
        fail("permission-denied", "Check your access key and course enrolment.");
      }
      if (record.boundDeviceId && record.boundDeviceId !== deviceId) {
        fail("permission-denied", "This credential is assigned to another device. Ask your lecturer or TA to reset it.");
      }
      if (!record.boundDeviceId) {
        tx.update(ref, { boundDeviceId: deviceId, boundDeviceInfo: String(deviceInfo || "").slice(0, 200), boundAt: timestamp() });
      }
      return record;
    });
    const token = await createCustomToken("student-" + hash, { learner: hash, learnerDevice: deviceId });
    return { token, name: student.studentName, matricId: student.matricNumber, unlockedCourses: student.allowedCourses, credHash: hash };
  }

  async function staffFor(auth, read) {
    if (!auth || auth.token.learner) return null;
    const staff = (await read(doc("staff_accounts", auth.uid))).data();
    return staff?.active ? staff : null;
  }

  async function courseIdentity(auth, courseId, read) {
    const hash = auth?.token.learner;
    if (typeof hash === "string" && /^[a-f0-9]{64}$/.test(hash) && auth.uid === "student-" + hash) {
      const student = (await read(doc("student_credentials", hash))).data();
      if (student?.active && student.boundDeviceId && student.boundDeviceId === auth.token.learnerDevice &&
          student.allowedCourses?.includes(courseId)) return { ...student, hash };
    } else {
      const staff = await staffFor(auth, read);
      if (staff?.role === "admin" || (["lecturer", "assistant"].includes(staff?.role) && staff.assignedCourses?.includes(courseId))) {
        return { staff: true };
      }
    }
    fail("permission-denied", "Sign in with an account authorised for this course.");
  }

  async function assertPrivate(courseRef, read) {
    if (modeOf((await read(courseRef)).data()) === "public") {
      fail("failed-precondition", "Graded activities are locked while this course is public.");
    }
  }

  return async function learningPortal({ data, auth }) {
    if (!data || typeof data !== "object") fail("invalid-argument", "A request is required.");
    const { action, courseId, kind, unitId } = data;
    const read = (ref) => ref.get();
    if (action === "signInStudent") return signIn(data);
    if (action === "visitsReport") {
      if ((await staffFor(auth, read))?.role !== "admin") fail("permission-denied", "Administrator access is required.");
      if (![7, 30, 90].includes(data.days)) fail("invalid-argument", "Select a valid reporting period.");
      const start = new Date(Date.now() - (data.days - 1) * 86_400_000).toISOString().slice(0, 10);
      return { rows: await visits.report(start) };
    }
    if (!COURSE_IDS.includes(courseId)) fail("invalid-argument", "Select a valid course.");
    const courseRef = doc("course_access", courseId);

    if (action === "visit") {
      const pages = data.pages ?? [data.page];
      if (!Array.isArray(pages) || !pages.length || pages.length > 12) {
        fail("invalid-argument", "Select up to 12 pages.");
      }
      function validPage(page) {
        if (page === "course") return true;
        if (typeof page !== "string") return false;
        return courseId === "nlp" ? page.startsWith("topic-") &&
          Object.hasOwn(getBank(courseId).labs, page.slice(6)) : /^week-(?:[1-9]|1[0-4])$/.test(page);
      }
      if (!pages.every(validPage)) fail("invalid-argument", "Select a valid page.");
      if (modeOf((await courseRef.get()).data()) !== "public") return { recorded: false };
      await visits.record(new Date().toISOString().slice(0, 10), courseId, pages);
      return { recorded: true };
    }

    if (action === "access") {
      const mode = modeOf((await courseRef.get()).data());
      if (mode === "private") await courseIdentity(auth, courseId, read);
      return { mode };
    }

    if (!["material", "submit"].includes(action) || !["quiz", "midterm", "lab"].includes(kind) || !safeId(unitId)) {
      fail("invalid-argument", "Select a valid assessment.");
    }
    if (action === "material") {
      await assertPrivate(courseRef, read);
      await courseIdentity(auth, courseId, read);
      const bank = getBank(courseId);
      if (kind === "lab") return { assessment: Object.hasOwn(bank.labs, unitId) ? bank.labs[unitId] : null };
      const entry = Object.hasOwn(bank.assessments, unitId) && bank.assessments[unitId];
      if (!entry || entry.kind !== kind) fail("not-found", "This assessment is unavailable.");
      return { questions: entry.questions.map(({ id, question, options, weekRef }) => ({
        id, question, options, ...(weekRef == null ? {} : { weekRef }),
      })) };
    }

    return db.runTransaction(async (tx) => {
      const readInTransaction = (ref) => tx.get(ref);
      await assertPrivate(courseRef, readInTransaction);
      const student = await courseIdentity(auth, courseId, readInTransaction);
      const bank = getBank(courseId);
      let result;
      let digest;
      let attemptMode = "independent";
      if (kind === "lab" && courseId === "nlp") {
        result = gradeNlpLab(unitId, data.config);
        attemptMode = data.attemptMode === "guided" ? "guided" : "independent";
        const payload = {
          course: "No-Code NLP Learning Platform", topicId: unitId, topicCode: String(data.topicCode || "").slice(0, 20),
          title: result.title, studentName: student.studentName || "Staff preview", matricNumber: student.matricNumber || "N/A",
          timestampUtc: new Date().toISOString(), attemptMode, scorePct: result.scorePct,
          earnedWeight: result.earnedWeight, totalWeight: result.totalWeight, tests: result.tests,
          submittedConfig: result.submittedConfig,
        };
        digest = sha(JSON.stringify(payload));
        result.receipt = { ...payload, sha256: digest };
      } else if (kind === "lab") {
        const lab = Object.values(bank.labs).find((item) => item.id === unitId || item.unitId === unitId || item.topicId === unitId);
        if (!lab && !Object.hasOwn(bank.labs, unitId)) fail("not-found", "This lab is unavailable.");
        if (!Number.isFinite(data.scorePct) || data.scorePct < 0 || data.scorePct > 100 ||
            !/^[a-f0-9]{64}$/.test(data.sha256 || "")) fail("invalid-argument", "Invalid lab receipt.");
        result = { scorePct: data.scorePct };
        digest = data.sha256;
        attemptMode = data.attemptMode === "guided" ? "guided" : "independent";
      } else {
        const entry = Object.hasOwn(bank.assessments, unitId) && bank.assessments[unitId];
        if (!entry || entry.kind !== kind) fail("not-found", "This assessment is unavailable.");
        result = gradeAnswers(entry.questions, data.answers);
        if (!result) fail("invalid-argument", "Select one valid answer for every question.");
        digest = sha(JSON.stringify([courseId, kind, unitId, student.hash, data.answers, result.scorePct]));
      }
      if (student.staff) return { ...result, preview: true };
      const ref = doc("student_scores", scoreId(courseId, kind, unitId, student.hash));
      const previous = (await tx.get(ref)).data();
      if (!previous || kind === "lab" || previous.scorePct < result.scorePct) {
        tx.set(ref, {
          courseId, unitId, assessmentKind: kind, studentName: student.studentName,
          matricNumber: student.matricNumber, credHash: student.hash, scorePct: result.scorePct,
          attemptMode, sha256: digest, updatedAt: timestamp(),
        });
      }
      return { ...result, saved: true };
    });
  };
}

module.exports = { createLearningPortal, PortalError };
