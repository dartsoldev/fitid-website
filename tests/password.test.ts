import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, validatePasswordStrength, verifyPassword } from "../src/lib/admin/auth/password";

describe("password hashing", () => {
  it("hashes with scrypt and verifies round-trip", async () => {
    const hash = await hashPassword("test-only-passphrase-7731");
    assert.match(hash, /^scrypt\$16384\$8\$1\$/);
    assert.equal(await verifyPassword("test-only-passphrase-7731", hash), true);
    assert.equal(await verifyPassword("test-only-passphrase-7732", hash), false);
  });

  it("uses a fresh salt each time", async () => {
    const a = await hashPassword("same-password-here-1");
    const b = await hashPassword("same-password-here-1");
    assert.notEqual(a, b);
  });

  it("returns false (not throw) for missing or malformed hashes", async () => {
    assert.equal(await verifyPassword("x", null), false);
    assert.equal(await verifyPassword("x", "garbage"), false);
  });

  it("rejects weak passwords", () => {
    assert.ok(validatePasswordStrength("short"));
    assert.ok(validatePasswordStrength("password-password"));
    assert.ok(validatePasswordStrength("fitid-fitid-fitid"));
    assert.ok(validatePasswordStrength("aaaaaaaaaaaaaaaa"));
    assert.equal(validatePasswordStrength("test-only-passphrase-7731"), null);
  });
});
