import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkUnsubscribe, cleanEmail, leadsCsv, marketingWording, productLink, searchPattern, unsubscribeSignature } from "../src/lib/stores/leads-rules";

describe("shopper emails for stores", () => {
  it("accepts normal email addresses only", () => {
    assert.equal(cleanEmail("  Jane.Doe+shop@Example.COM "), "jane.doe+shop@example.com");
    assert.equal(cleanEmail("jane@example"), null);
    assert.equal(cleanEmail("not an email"), null);
    assert.equal(cleanEmail("a@b.c"), null);
    assert.equal(cleanEmail(`${"x".repeat(250)}@example.com`), null);
    assert.equal(cleanEmail(null), null);
  });

  it("saves the marketing wording word for word, with the store's name", () => {
    assert.equal(marketingWording("Cool Shirts"), "Yes, Cool Shirts may email me news and offers. I can unsubscribe at any time.");
  });

  it("links back only to a product on the store's own website", () => {
    assert.equal(productLink("https://www.coolshirts.com", "/products/blue-tee", ["coolshirts.com"]), "https://www.coolshirts.com/products/blue-tee");
    assert.equal(productLink("https://evil.com", "/products/blue-tee", ["coolshirts.com"]), null);
    assert.equal(productLink("https://coolshirts.com", null, ["coolshirts.com"]), "https://coolshirts.com/");
  });

  it("unsubscribe links work only for the email they were made for", () => {
    const id = "0123456789abcdef01234567";
    const sig = unsubscribeSignature(id, "secret");
    assert.equal(checkUnsubscribe(id, sig, "secret"), id);
    assert.equal(checkUnsubscribe("0123456789abcdef01234568", sig, "secret"), null);
    assert.equal(checkUnsubscribe(id, sig, "other-secret"), null);
    assert.equal(checkUnsubscribe(id, "x", "secret"), null);
    assert.equal(checkUnsubscribe("../../etc", sig, "secret"), null);
  });

  it("makes a spreadsheet-safe CSV, with consent only where it was given", () => {
    const at = new Date("2027-01-02T10:00:00Z");
    const csv = leadsCsv([
      { email: "a@example.com", marketing: true, consentText: 'Yes, "Shop" may email me', consentAt: at, productUrl: "https://shop.com/p", createdAt: at, unsubscribedAt: null },
      { email: "=cmd@example.com", marketing: false, consentText: null, consentAt: null, productUrl: null, createdAt: at, unsubscribedAt: null },
      { email: "c@example.com", marketing: true, consentText: "Yes", consentAt: at, productUrl: null, createdAt: at, unsubscribedAt: at },
    ]);
    const lines = csv.trim().split("\r\n");
    assert.equal(lines[0], "email,marketing_consent,consent_wording,consent_time_utc,product,first_seen_utc,unsubscribed_utc");
    assert.equal(lines[1], 'a@example.com,yes,"Yes, ""Shop"" may email me",2027-01-02T10:00:00.000Z,https://shop.com/p,2027-01-02T10:00:00.000Z,');
    assert.ok(lines[2].startsWith("'=cmd@example.com,no,,,"));
    assert.ok(lines[3].startsWith("c@example.com,no,"));
  });

  it("searches by part of an email, treating symbols as plain text", () => {
    assert.ok(searchPattern("jane")?.test("jane@example.com"));
    assert.ok(searchPattern("a.b")?.test("a.b@x.com"));
    assert.equal(searchPattern("a.b")?.test("axb@x.com"), false);
    assert.equal(searchPattern("  "), null);
  });
});
