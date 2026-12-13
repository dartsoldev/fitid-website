import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { issueExtrasToken, readExtrasToken } from "../src/lib/tryon/server";

// The key is read when a token is made or checked, so setting it here is early enough.
process.env.TRYON_API_KEY = "test-key-for-extras-token";

describe("extras token (background 'other colours' try-ons)", () => {
  it("is accepted for the visitor it was issued to", () => {
    const token = issueExtrasToken("203.0.113.7");
    const id = readExtrasToken(token, "203.0.113.7");
    assert.ok(id && token.startsWith(`${id}.`));
  });

  it("is refused for another visitor, when changed, or when malformed", () => {
    const token = issueExtrasToken("203.0.113.7");
    assert.equal(readExtrasToken(token, "203.0.113.8"), null);
    const [id, expires, signature] = token.split(".");
    assert.equal(readExtrasToken(`${id}.${Number(expires) + 60_000}.${signature}`, "203.0.113.7"), null);
    assert.equal(readExtrasToken(`other.${expires}.${signature}`, "203.0.113.7"), null);
    for (const bad of ["", "a.b", "a.b.c.d", `${id}.soon.${signature}`, null, 42, "x".repeat(300)]) {
      assert.equal(readExtrasToken(bad, "203.0.113.7"), null);
    }
  });

  it("is refused after it expires", () => {
    const realNow = Date.now;
    const token = issueExtrasToken("203.0.113.7");
    try {
      Date.now = () => realNow() + 11 * 60 * 1000;
      assert.equal(readExtrasToken(token, "203.0.113.7"), null);
    } finally {
      Date.now = realNow;
    }
  });

  it("cannot be made without the server key", () => {
    const token = issueExtrasToken("203.0.113.7");
    const saved = process.env.TRYON_API_KEY;
    try {
      process.env.TRYON_API_KEY = "a-different-key";
      assert.equal(readExtrasToken(token, "203.0.113.7"), null);
    } finally {
      process.env.TRYON_API_KEY = saved;
    }
  });
});
