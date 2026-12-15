import portal from "../functions/portal.cjs";
const { PortalError } = portal;
const serverTime = Symbol("Firestore server time");

export const serverTimestamp = () => serverTime;

function valueOf(value) {
  if ("nullValue" in value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("arrayValue" in value) return (value.arrayValue.values || []).map(valueOf);
  if ("mapValue" in value) return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([key, entry]) => [key, valueOf(entry)]));
  return undefined;
}

function encode(value) {
  if (value === null) return { nullValue: null };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "string") return { stringValue: value };
  if (Number.isSafeInteger(value)) return { integerValue: String(value) };
  if (Number.isFinite(value)) return { doubleValue: value };
  throw new TypeError("Unsupported gradebook field");
}

function write(ref, data, partial) {
  const fields = {};
  const updateTransforms = [];
  for (const [key, value] of Object.entries(data)) {
    if (value === serverTime) updateTransforms.push({ fieldPath: key, setToServerValue: "REQUEST_TIME" });
    else fields[key] = encode(value);
  }
  return {
    update: { name: ref.name, fields },
    ...(partial ? { updateMask: { fieldPaths: Object.keys(fields) }, currentDocument: { exists: true } } : {}),
    ...(updateTransforms.length ? { updateTransforms } : {}),
  };
}

export function firestore(projectId, accessToken, request = fetch) {
  if (!/^[a-z][a-z0-9-]+$/.test(projectId)) throw new Error("Invalid Firebase project ID");
  const root = "projects/" + projectId + "/databases/(default)/documents";
  const endpoint = "https://firestore.googleapis.com/v1/" + root;
  async function call(path, body, missingIsEmpty = false) {
    const headers = { Authorization: "Bearer " + await accessToken() };
    if (body) headers["Content-Type"] = "application/json";
    const response = await request(endpoint + path, body ? { method: "POST", headers, body: JSON.stringify(body) } : { headers });
    if (response.status === 404 && missingIsEmpty) return null;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (data.error?.status === "ABORTED") throw new PortalError("aborted", "Another change was saved. Try again.");
      if (response.status === 429) throw new PortalError("resource-exhausted", "The gradebook quota is temporarily full.");
      throw new PortalError("unavailable", "The gradebook database could not be reached.");
    }
    return data;
  }

  async function read(ref, transaction) {
    const query = transaction ? "?transaction=" + encodeURIComponent(transaction) : "";
    const document = await call(ref.path + query, undefined, true);
    return {
      data: () => document ? Object.fromEntries(Object.entries(document.fields || {}).map(([key, entry]) => [key, valueOf(entry)])) : undefined,
    };
  }

  return {
    collection(collectionId) {
      return {
        doc(id) {
          if (typeof id !== "string" || !id || id.includes("/")) throw new Error("Invalid Firestore document ID");
          const ref = { name: root + "/" + collectionId + "/" + id, path: "/" + collectionId + "/" + encodeURIComponent(id) };
          return { ...ref, get: () => read(ref) };
        },
      };
    },
    async runTransaction(callback) {
      for (let attempt = 1; ; attempt++) {
        const { transaction } = await call(":beginTransaction", {});
        const writes = [];
        try {
          const result = await callback({
            get: (ref) => read(ref, transaction),
            set: (ref, data) => writes.push(write(ref, data, false)),
            update: (ref, data) => writes.push(write(ref, data, true)),
          });
          await call(writes.length ? ":commit" : ":rollback", writes.length ? { transaction, writes } : { transaction });
          return result;
        } catch (error) {
          await call(":rollback", { transaction }).catch(() => {});
          if (attempt === 3 || error.code !== "aborted") throw error;
        }
      }
    },
  };
}
