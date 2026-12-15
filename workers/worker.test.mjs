import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign, verify as verifySignature } from "node:crypto";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { firebaseTokenVerifier, serviceIdentity } from "./firebase-auth.mjs";
import { firestore, serverTimestamp } from "./firestore.mjs";
import { d1Visits } from "./visits.mjs";
import { createWorker } from "./http.mjs";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256" };
const project = "test-project";
const now = () => Math.floor(Date.now() / 1000);
const url = "https://worker.example/api/portal";

function firebaseToken(changes = {}) {
  const iat = now();
  const claims = {
    iss: "https://securetoken.google.com/" + project, aud: project, sub: "student-123",
    iat, auth_time: iat, exp: iat + 600, learner: "123", learnerDevice: "device123", ...changes,
  };
  const bytes = [JSON.stringify({ alg: "RS256", kid: jwk.kid }), JSON.stringify(claims)]
    .map((part) => Buffer.from(part).toString("base64url")).join(".");
  return bytes + "." + sign("RSA-SHA256", Buffer.from(bytes), privateKey).toString("base64url");
}

test("Firebase verifier checks signature, project, expiry and learner claims", async () => {
  let certRequests = 0;
  const verify = firebaseTokenVerifier(project, async () => {
    certRequests++;
    return Response.json({ keys: [jwk] }, { headers: { "cache-control": "public, max-age=300" } });
  });
  const token = firebaseToken();
  const identity = await verify(token);
  assert.equal(identity.uid, "student-123");
  assert.equal(identity.token.learnerDevice, "device123");
  await assert.rejects(verify(firebaseToken({ aud: "another-project" })), { code: "unauthenticated" });
  await assert.rejects(verify(firebaseToken({ exp: now() - 1 })), { code: "unauthenticated" });
  const [head, body, signature] = token.split(".");
  const replacement = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(body, "base64url")), sub: "admin" })).toString("base64url");
  await assert.rejects(verify(head + "." + replacement + "." + signature), { code: "unauthenticated" });
  assert.equal(certRequests, 1);
});

test("the Worker signs a Firebase custom token and reuses a finished Google access token", async () => {
  let tokenRequests = 0;
  const identity = serviceIdentity(JSON.stringify({
    project_id: project, client_email: "grading@" + project + ".iam.gserviceaccount.com",
    private_key: privateKey.export({ type: "pkcs8", format: "pem" }), private_key_id: jwk.kid,
  }), async (endpoint, request) => {
    assert.equal(endpoint, "https://oauth2.googleapis.com/token");
    assert.ok(request.body.get("assertion"));
    tokenRequests++;
    return Response.json({ access_token: "test-oauth", expires_in: 3600 });
  });
  const [head, body, signature] = (await identity.createCustomToken("student-123", { learnerDevice: "device123" })).split(".");
  assert.equal(JSON.parse(Buffer.from(body, "base64url")).uid, "student-123");
  assert.ok(verifySignature("RSA-SHA256", Buffer.from(head + "." + body), publicKey, Buffer.from(signature, "base64url")));
  assert.equal(await identity.accessToken(), "test-oauth");
  assert.equal(await identity.accessToken(), "test-oauth");
  assert.equal(tokenRequests, 1);
});

test("Worker rejects unauthorised Origins and requests without a session", async () => {
  const worker = createWorker(() => ({
    verify: async (token) => ({ uid: token, token: {} }),
    handle: async ({ auth }) => ({ uid: auth?.uid || null }),
  }));
  const env = { PORTAL_ORIGINS: "https://portal.example" };
  const post = (data, headers) => worker.fetch(new Request(url, {
    method: "POST", headers: { Origin: "https://portal.example", ...headers }, body: JSON.stringify(data),
  }), env);
  assert.equal((await post({ action: "material" })).status, 401);
  assert.equal((await post({ action: "material" }, { Origin: "https://other.example" })).status, 403);
  const response = await post({ action: "material" }, { Authorization: "Bearer user" });
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal((await response.json()).data.uid, "user");
  assert.equal((await (await post({ action: "visit" })).json()).data.uid, null);
  const preflight = await worker.fetch(new Request(url, { method: "OPTIONS", headers: { Origin: "https://portal.example" } }), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), "https://portal.example");
});

test("Firestore REST retries conflicting writes and preserves native timestamps", async () => {
  let begins = 0;
  let commits = 0;
  let rollbacks = 0;
  const db = firestore(project, async () => "test-oauth", async (url, request) => {
    assert.equal(request.headers.Authorization, "Bearer test-oauth");
    if (url.endsWith(":beginTransaction")) return Response.json({ transaction: "tx" + ++begins });
    if (url.endsWith(":rollback")) {
      rollbacks++;
      return Response.json({});
    }
    if (url.endsWith(":commit")) {
      const { transaction, writes } = JSON.parse(request.body);
      assert.equal(transaction, "tx" + begins);
      assert.deepEqual(writes[0].update.fields.scorePct, { integerValue: "80" });
      assert.deepEqual(writes[0].updateTransforms, [{ fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" }]);
      if (++commits === 1) return Response.json({ error: { status: "ABORTED" } }, { status: 409 });
      return Response.json({});
    }
    assert.match(url, /student_scores\/score-id\?transaction=tx[12]$/);
    return Response.json({}, { status: 404 });
  });
  const ref = db.collection("student_scores").doc("score-id");
  await db.runTransaction(async (tx) => {
    assert.equal((await tx.get(ref)).data(), undefined);
    tx.set(ref, { scorePct: 80, updatedAt: serverTimestamp() });
  });
  assert.equal(begins, 2);
  assert.equal(commits, 2);
  assert.equal(rollbacks, 1);
});

test("D1 batches repeated lesson views and reads date-scoped totals", async () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("./migrations/0001_visits.sql", import.meta.url), "utf8"));
  let writes = 0;
  const d1 = {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return { bind: (...args) => ({
        all: async () => ({ results: stmt.all(...args).map((score) => ({ ...score })) }),
        run: () => stmt.run(...args),
      }) };
    },
    async batch(statements) {
      writes += statements.length;
      return statements.map((stmt) => stmt.run());
    },
  };
  const visits = d1Visits(d1);
  await visits.record("2026-12-13", "cpp", ["course"]);
  await visits.record("2026-12-14", "cpp", ["course", "week-1", "week-1"]);
  await visits.record("2026-12-14", "cpp", ["week-1"]);
  assert.equal(writes, 4);
  assert.deepEqual(await visits.report("2026-12-14"), [
    { courseId: "cpp", page: "course", views: 1 }, { courseId: "cpp", page: "week-1", views: 3 },
  ]);
  db.close();
});
