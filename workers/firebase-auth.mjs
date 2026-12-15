import portal from "../functions/portal.cjs";
const { PortalError } = portal;
const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CERTS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const CUSTOM_AUDIENCE = "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit";
const seconds = () => Math.floor(Date.now() / 1000);

function base64Url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function decode(value) {
  return Uint8Array.from(atob(value.replaceAll("-", "+").replaceAll("_", "/")), (char) => char.charCodeAt(0));
}

export function serviceIdentity(secret, request = fetch) {
  const service = JSON.parse(secret);
  if (!service.client_email || !service.private_key) throw new Error("Incomplete Firebase service account");
  const pem = service.private_key.replace(/-----[^-]+-----|\s/g, "");
  let key;
  let accessToken;
  async function sign(payload) {
    key ||= await crypto.subtle.importKey("pkcs8", decode(pem), algorithm, false, ["sign"]);
    const header = { alg: "RS256", typ: "JWT", ...(service.private_key_id ? { kid: service.private_key_id } : {}) };
    const body = [header, payload].map((part) => base64Url(encoder.encode(JSON.stringify(part)))).join(".");
    return body + "." + base64Url(await crypto.subtle.sign(algorithm, key, encoder.encode(body)));
  }
  return {
    projectId: service.project_id,
    async createCustomToken(uid, claims) {
      const iat = seconds();
      return sign({ iss: service.client_email, sub: service.client_email, aud: CUSTOM_AUDIENCE, uid, claims, iat, exp: iat + 300 });
    },
    async accessToken() {
      if (accessToken?.expiresAt > seconds() + 60) return accessToken.value;
      const iat = seconds();
      const assertion = await sign({
        iss: service.client_email, aud: TOKEN_URL, scope: "https://www.googleapis.com/auth/datastore",
        iat, exp: iat + 3600,
      });
      const response = await request(TOKEN_URL, {
        method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
      });
      if (!response.ok) throw new PortalError("unavailable", "The gradebook database could not be reached.");
      const data = await response.json();
      if (!data.access_token || !Number.isFinite(data.expires_in)) throw new Error("Invalid Google token response");
      accessToken = { value: data.access_token, expiresAt: seconds() + data.expires_in };
      return accessToken.value;
    },
  };
}

export function firebaseTokenVerifier(projectId, request = fetch) {
  let expiresAt = 0;
  let keys = new Map();
  async function getKeys() {
    if (expiresAt > seconds()) return keys;
    const response = await request(CERTS_URL);
    if (!response.ok) throw new PortalError("unavailable", "Sign-in verification is temporarily unavailable.");
    const { keys: publicKeys } = await response.json();
    keys = new Map(await Promise.all(publicKeys.filter((key) => key.kty === "RSA" && key.kid).map(async (key) =>
      [key.kid, await crypto.subtle.importKey("jwk", key, algorithm, false, ["verify"])])));
    const maxAge = Number(response.headers.get("cache-control")?.match(/max-age=(\d+)/i)?.[1]);
    expiresAt = seconds() + (Number.isFinite(maxAge) ? Math.max(1, maxAge) : 300);
    return keys;
  }

  return async function verify(token) {
    let payload, header, signature, parts;
    const invalid = () => new PortalError("unauthenticated", "Sign in again to continue.");
    try {
      parts = token.split(".");
      if (parts.length !== 3 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) throw invalid();
      header = JSON.parse(decoder.decode(decode(parts[0])));
      payload = JSON.parse(decoder.decode(decode(parts[1])));
      signature = decode(parts[2]);
    } catch {
      throw invalid();
    }
    const now = seconds();
    if (header?.alg !== "RS256" || typeof header.kid !== "string" || !payload ||
        payload.iss !== "https://securetoken.google.com/" + projectId || payload.aud !== projectId ||
        typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128 || payload.sub.includes("/") ||
        !Number.isSafeInteger(payload.exp) || payload.exp <= now ||
        !Number.isSafeInteger(payload.iat) || payload.iat > now ||
        !Number.isSafeInteger(payload.auth_time) || payload.auth_time > now) {
      throw invalid();
    }
    const key = (await getKeys()).get(header.kid);
    if (!key || !await crypto.subtle.verify(algorithm, key, signature, encoder.encode(parts[0] + "." + parts[1]))) throw invalid();
    return { uid: payload.sub, token: payload };
  };
}
