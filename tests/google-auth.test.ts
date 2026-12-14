import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildGoogleAuthUrl, newOAuthAttempt, parseAttemptCookie, readGoogleIdToken, safeNextPath } from "../src/lib/users/google";

const CLIENT = "client-123.apps.googleusercontent.com";

function token(claims: Record<string, unknown>): string {
  const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${part({ alg: "RS256" })}.${part(claims)}.signature`;
}

function goodClaims(extra: Record<string, unknown> = {}) {
  return {
    iss: "https://accounts.google.com",
    aud: CLIENT,
    exp: Math.floor(Date.now() / 1000) + 600,
    nonce: "nonce-abcdefghijklmnopqrstuvwxyz",
    sub: "1234567890",
    email: "Shopper@Example.com",
    email_verified: true,
    name: "Sam Shopper",
    ...extra,
  };
}

describe("google sign-in helpers", () => {
  it("only returns to plain paths on this site", () => {
    assert.equal(safeNextPath("/try-on"), "/try-on");
    assert.equal(safeNextPath("/account"), "/account");
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil", "/admin", "/admin/posts", "/api/auth/me", "/a?b=c", "", null, undefined]) {
      assert.equal(safeNextPath(bad), "/account", String(bad));
    }
  });

  it("builds a Google URL with PKCE, state and nonce, and never the verifier", () => {
    const attempt = newOAuthAttempt("/try-on");
    const url = new URL(buildGoogleAuthUrl({ clientId: CLIENT, redirectUri: "https://www.tryonclick.com/api/auth/google/callback", attempt }));
    assert.equal(url.origin + url.pathname, "https://accounts.google.com/o/oauth2/v2/auth");
    assert.equal(url.searchParams.get("client_id"), CLIENT);
    assert.equal(url.searchParams.get("state"), attempt.state);
    assert.equal(url.searchParams.get("nonce"), attempt.nonce);
    assert.equal(url.searchParams.get("code_challenge_method"), "S256");
    assert.equal(url.searchParams.get("scope"), "openid email profile");
    assert.ok(!url.toString().includes(attempt.verifier));
    assert.notEqual(newOAuthAttempt("/").state, attempt.state);
  });

  it("round-trips the attempt cookie and rejects junk", () => {
    const attempt = newOAuthAttempt("/try-on");
    assert.deepEqual(parseAttemptCookie(JSON.stringify(attempt)), attempt);
    assert.equal(parseAttemptCookie(undefined), null);
    assert.equal(parseAttemptCookie("not json"), null);
    assert.equal(parseAttemptCookie(JSON.stringify({ state: "short", verifier: "x", nonce: "y" })), null);
    assert.equal(parseAttemptCookie(JSON.stringify({ ...attempt, next: "https://evil.example" }))?.next, "/account");
  });

  it("accepts a valid ID token and lower-cases the email", () => {
    const claims = goodClaims();
    const profile = readGoogleIdToken(token(claims), { clientId: CLIENT, nonce: claims.nonce });
    assert.deepEqual(profile, { sub: "1234567890", email: "shopper@example.com", name: "Sam Shopper" });
  });

  it("rejects tokens for another app, another nonce, expired, unverified or from another issuer", () => {
    const nonce = goodClaims().nonce;
    const cases: Record<string, unknown>[] = [
      { aud: "someone-else" },
      { nonce: "different" },
      { exp: Math.floor(Date.now() / 1000) - 5 },
      { email_verified: false },
      { iss: "https://evil.example" },
      { sub: "" },
      { email: "not-an-email" },
    ];
    for (const change of cases) {
      assert.throws(() => readGoogleIdToken(token(goodClaims(change)), { clientId: CLIENT, nonce }), JSON.stringify(change));
    }
    assert.throws(() => readGoogleIdToken("abc", { clientId: CLIENT, nonce }));
    assert.throws(() => readGoogleIdToken(undefined, { clientId: CLIENT, nonce }));
  });
});
