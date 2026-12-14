/**
 * Google sign-in helpers with no server-only imports, so they can be unit tested.
 *
 * Flow: OAuth 2.0 authorization code with PKCE. The browser is sent to Google,
 * Google sends it back with a one-time code, and our server swaps that code
 * for an ID token directly with Google over HTTPS.
 */
import { createHash, randomBytes } from "node:crypto";

export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);

export interface OAuthAttempt {
  state: string;
  verifier: string;
  nonce: string;
  /** Same-site path to return to after sign-in. */
  next: string;
}

export interface GoogleProfile {
  sub: string;
  email: string;
  name: string;
}

function randomUrlSafe(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function newOAuthAttempt(next: string): OAuthAttempt {
  return { state: randomUrlSafe(), verifier: randomUrlSafe(48), nonce: randomUrlSafe(), next: safeNextPath(next) };
}

/** Only allow returning to a plain path on this site, never to another website. */
export function safeNextPath(value: string | null | undefined, fallback = "/account"): string {
  if (!value || value.length > 200) return fallback;
  if (!/^\/[A-Za-z0-9._~/-]*$/.test(value) || value.includes("//") || value.startsWith("/api/") || value.startsWith("/admin")) {
    return fallback;
  }
  return value;
}

export function buildGoogleAuthUrl(input: { clientId: string; redirectUri: string; attempt: OAuthAttempt }): string {
  const challenge = createHash("sha256").update(input.attempt.verifier).digest("base64url");
  const url = new URL(GOOGLE_AUTH_URL);
  url.search = new URLSearchParams({
    client_id: input.clientId,
    redirect_uri: input.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: input.attempt.state,
    nonce: input.attempt.nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url.toString();
}

export function parseAttemptCookie(raw: string | undefined): OAuthAttempt | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<OAuthAttempt>;
    if (typeof value.state !== "string" || typeof value.verifier !== "string" || typeof value.nonce !== "string") return null;
    if (value.state.length < 20 || value.verifier.length < 43 || value.nonce.length < 20) return null;
    return { state: value.state, verifier: value.verifier, nonce: value.nonce, next: safeNextPath(value.next) };
  } catch {
    return null;
  }
}

/**
 * Read and check the ID token Google returned from its token endpoint.
 *
 * The token arrives straight from Google over TLS in exchange for our client
 * secret, so (per OpenID Connect Core 3.1.3.7) the TLS connection stands in
 * for checking the signature. Every claim is still validated.
 */
export function readGoogleIdToken(idToken: unknown, expected: { clientId: string; nonce: string; now?: number }): GoogleProfile {
  if (typeof idToken !== "string") throw new Error("missing id_token");
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("malformed id_token");
  let claims: Record<string, unknown>;
  try {
    claims = JSON.parse(Buffer.from(parts[1]!, "base64url").toString("utf8")) as Record<string, unknown>;
  } catch {
    throw new Error("unreadable id_token");
  }
  const now = Math.floor((expected.now ?? Date.now()) / 1000);
  if (typeof claims.iss !== "string" || !GOOGLE_ISSUERS.has(claims.iss)) throw new Error("wrong issuer");
  if (claims.aud !== expected.clientId) throw new Error("wrong audience");
  if (typeof claims.exp !== "number" || claims.exp <= now) throw new Error("expired");
  if (claims.nonce !== expected.nonce) throw new Error("wrong nonce");
  if (typeof claims.sub !== "string" || !claims.sub) throw new Error("missing subject");
  if (typeof claims.email !== "string" || !claims.email.includes("@")) throw new Error("missing email");
  if (claims.email_verified !== true && claims.email_verified !== "true") throw new Error("email not verified");
  const email = claims.email.trim().toLowerCase().slice(0, 254);
  const name = typeof claims.name === "string" && claims.name.trim() ? claims.name.trim().slice(0, 80) : email.split("@")[0]!;
  return { sub: claims.sub.slice(0, 64), email, name };
}
