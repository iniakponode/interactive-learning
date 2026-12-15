import portal from "../functions/portal.cjs";
const { PortalError } = portal;

const statusCodes = {
  "invalid-argument": 400,
  unauthenticated: 401,
  "permission-denied": 403,
  "not-found": 404,
  "failed-precondition": 412,
  aborted: 409,
  "resource-exhausted": 429,
  unavailable: 503,
};

async function readRequest(request) {
  if (!request.body || Number(request.headers.get("Content-Length")) > 16_384) {
    throw new PortalError("invalid-argument", "The assessment request is missing or too large.");
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > 16_384) {
      await reader.cancel();
      throw new PortalError("invalid-argument", "The assessment request is too large.");
    }
    body += decoder.decode(value, { stream: true });
  }
  try {
    const data = JSON.parse(body + decoder.decode());
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid request");
    return data;
  } catch {
    throw new PortalError("invalid-argument", "Send a valid assessment request.");
  }
}

export function createWorker(loadRuntime) {
  const isAnonymous = (action) => action === "visit" || action === "signInStudent";

  return {
    async fetch(request, env) {
      const origin = request.headers.get("Origin");
      const headers = new Headers({ "Cache-Control": "no-store", Vary: "Origin", "X-Content-Type-Options": "nosniff" });
      const allowed = (env.PORTAL_ORIGINS || "").split(",").map((value) => value.trim());
      if (origin && !allowed.includes(origin)) {
        return Response.json({ error: { code: "permission-denied", message: "This site is not authorised." } }, { status: 403, headers });
      }
      if (origin) headers.set("Access-Control-Allow-Origin", origin);
      const errorResponse = (code, message, status = statusCodes[code] || 500) =>
        Response.json({ error: { code, message } }, { status, headers });

      if (new URL(request.url).pathname !== "/api/portal") return errorResponse("not-found", "This endpoint is unavailable.");
      if (request.method === "OPTIONS") {
        headers.set("Access-Control-Allow-Methods", "POST");
        headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
        headers.set("Access-Control-Max-Age", "86400");
        return new Response(null, { status: 204, headers });
      }
      if (request.method !== "POST") return errorResponse("invalid-argument", "Use POST for this endpoint.", 405);

      try {
        const data = await readRequest(request);
        const { verify, handle } = loadRuntime(env);
        let auth = null;
        const authorization = request.headers.get("Authorization");
        if (!isAnonymous(data.action) && (authorization || data.action !== "access")) {
          if (!authorization?.startsWith("Bearer ")) throw new PortalError("unauthenticated", "Sign in to continue.");
          auth = await verify(authorization.slice(7));
        }
        const result = await handle({ data, auth });
        return Response.json({ data: result }, { headers });
      } catch (error) {
        if (error instanceof PortalError) return errorResponse(error.code, error.message);
        console.error("Unexpected portal backend failure");
        return errorResponse("unavailable", "The grading service is temporarily unavailable.");
      }
    },
  };
}
