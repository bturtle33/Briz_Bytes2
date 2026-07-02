// Edge-compatible helpers for signing/verifying the session cookie.
// Uses Web Crypto (available in both the Edge middleware runtime and
// Node API routes) instead of Node's `crypto` module, so the same code
// works everywhere without extra config.

export const SESSION_COOKIE = "corkboard_session";

async function getKey(secret: string) {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function bufferToHex(buf: ArrayBuffer) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Produces the expected session token for a given secret. */
export async function createSessionToken(secret: string): Promise<string> {
  const key = await getKey(secret);
  const enc = new TextEncoder();
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode("corkboard-authenticated"));
  return bufferToHex(signature);
}

/** Verifies a session cookie value against the current secret. */
export async function verifySessionToken(token: string | undefined, secret: string): Promise<boolean> {
  if (!token) return false;
  const expected = await createSessionToken(secret);
  // constant-time-ish comparison
  if (token.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < token.length; i++) {
    mismatch |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0;
}
