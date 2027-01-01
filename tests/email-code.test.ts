import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanEmailCode, hashEmailCode, newEmailCode, normalizeEmail, sameHash } from "../src/lib/users/email-code-rules";
import { signInCodeEmail } from "../src/lib/email/templates";

const brand = { name: "Tryonclick", url: "https://www.tryonclick.com", company: "DartSol LLC", address: "Austin, TX", supportEmail: "support@tryonclick.com" };

describe("sign in with an email code", () => {
  it("accepts normal addresses and lower-cases them", () => {
    assert.equal(normalizeEmail("  Sam.Shopper+try@Example.COM "), "sam.shopper+try@example.com");
    for (const bad of ["", "sam", "sam@", "@example.com", "sam@example", "sam @example.com", "<a>@b.com", "sam@example..com", null, 5, "a".repeat(250) + "@b.com"]) {
      assert.equal(normalizeEmail(bad), null, String(bad));
    }
  });

  it("makes 6-digit codes, keeping leading zeros", () => {
    for (let i = 0; i < 200; i += 1) assert.match(newEmailCode(), /^\d{6}$/);
  });

  it("reads a typed code with spaces or a dash, and nothing else", () => {
    assert.equal(cleanEmailCode(" 012 345 "), "012345");
    assert.equal(cleanEmailCode("012-345"), "012345");
    for (const bad of ["12345", "1234567", "12a456", "", null]) assert.equal(cleanEmailCode(bad), null, String(bad));
  });

  it("ties the stored hash to the email and the salt", () => {
    const hash = hashEmailCode("sam@example.com", "123456", "salt-1");
    assert.ok(sameHash(hash, hashEmailCode("sam@example.com", "123456", "salt-1")));
    assert.ok(!sameHash(hash, hashEmailCode("other@example.com", "123456", "salt-1")));
    assert.ok(!sameHash(hash, hashEmailCode("sam@example.com", "123457", "salt-1")));
    assert.ok(!sameHash(hash, hashEmailCode("sam@example.com", "123456", "salt-2")));
    assert.ok(!hash.includes("123456"));
  });

  it("puts the code in the subject, the page and the plain text", () => {
    const email = signInCodeEmail(brand, { code: "042917", minutes: 10 });
    assert.equal(email.subject, "042917 is your Tryonclick code");
    assert.ok(email.html.includes("042917") && email.text.includes("042917") && email.text.includes("10 minutes"));
  });
});
