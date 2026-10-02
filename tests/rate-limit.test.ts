import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { enforceRateLimit, rateLimiter } from "../src/lib/admin/auth/rate-limit";
import { RateLimitError } from "../src/lib/admin/auth/errors";

describe("rate limiter (memory, dev)", () => {
  it("allows up to the limit then blocks with a retry hint", async () => {
    const key = `test:${Date.now()}`;
    for (let i = 0; i < 3; i++) {
      const r = await rateLimiter.hit(key, 3, 60_000);
      assert.equal(r.ok, true);
    }
    const blocked = await rateLimiter.hit(key, 3, 60_000);
    assert.equal(blocked.ok, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
  });

  it("enforceRateLimit throws RateLimitError when exceeded and resets on demand", async () => {
    const key = `test2:${Date.now()}`;
    await enforceRateLimit(key, { limit: 1, windowMs: 60_000 });
    await assert.rejects(() => enforceRateLimit(key, { limit: 1, windowMs: 60_000 }), RateLimitError);
    await rateLimiter.reset(key);
    await enforceRateLimit(key, { limit: 1, windowMs: 60_000 });
  });
});
