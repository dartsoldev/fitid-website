import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CREDIT_PACKS, findPack, formatMoney, perTryOn } from "../src/lib/billing/packs";
import {
  accountDeletedEmail,
  cleanSubject,
  contactReceivedEmail,
  escapeHtml,
  lowCreditsEmail,
  newSignupEmail,
  outOfCreditsEmail,
  purchaseReceiptEmail,
  storePlanEmail,
  subscriberWelcomeEmail,
  teamAlertEmail,
  teamReplyEmail,
  textToHtml,
  welcomeEmail,
  type EmailBrand,
} from "../src/lib/email/templates";

const brand: EmailBrand = {
  name: "Tryonclick",
  url: "https://www.tryonclick.com",
  company: "DartSol LLC",
  address: "5900 Balcones Dr, Ste 39512, Austin, TX 78731, United States",
  supportEmail: "support@tryonclick.com",
};

const ATTACK = `<script>alert("x")</script> & <img src=x onerror=1>`;

describe("email templates", () => {
  it("new sign-up alert shows who joined and whether they got the welcome credits", () => {
    const given = newSignupEmail(brand, { name: ATTACK, email: "pat@example.com", bonus: 10, total: 3, adminUrl: "https://www.tryonclick.com/admin/customers" });
    assert.ok(!given.html.includes("<script>"));
    assert.match(given.text, /Welcome credits: 10 given/);
    assert.match(given.text, /Accounts so far: 3/);
    assert.match(given.html, /admin\/customers/);
    const none = newSignupEmail(brand, { name: "", email: "pat@example.com", bonus: 0, total: 1, adminUrl: "https://www.tryonclick.com/admin/customers" });
    assert.equal(none.subject, "New sign-up: pat@example.com");
    assert.match(none.text, /had them before/);
  });

  it("escapes HTML and keeps line breaks", () => {
    assert.equal(escapeHtml(`<a href="x">'&`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
    const html = textToHtml("one\ntwo\n\nthree");
    assert.equal(html.match(/<p /g)?.length, 2);
    assert.ok(html.includes("one<br>two"));
  });

  it("keeps subjects on one line", () => {
    assert.equal(cleanSubject("Hello\r\nBcc: evil@example.com"), "Hello Bcc: evil@example.com");
    assert.ok(cleanSubject("x".repeat(400)).length <= 150);
  });

  it("never puts customer text into an email as live HTML", () => {
    const emails = [
      contactReceivedEmail(brand, { name: ATTACK, message: ATTACK }),
      teamAlertEmail(brand, { kind: "contact", email: "a@example.com", name: ATTACK, topic: "general", message: ATTACK, adminUrl: "https://www.tryonclick.com/admin/inbox/1" }),
      teamAlertEmail(brand, { kind: "waitlist", email: "a@example.com", audience: "shopper", source: ATTACK, context: ATTACK, adminUrl: "https://www.tryonclick.com/admin/subscribers" }),
      teamReplyEmail(brand, { name: ATTACK, reply: ATTACK, originalMessage: ATTACK, subject: ATTACK }),
    ];
    for (const email of emails) {
      assert.ok(!email.html.includes("<script>"), email.subject);
      assert.ok(!email.html.includes("<img"), email.subject);
      assert.ok(!/[\r\n]/.test(email.subject), email.subject);
    }
  });

  it("every email has a subject, a text version, the brand and the company address", () => {
    const emails = [
      contactReceivedEmail(brand, { name: "Sam Shopper", message: "Do you support WooCommerce?" }),
      subscriberWelcomeEmail(brand),
      teamAlertEmail(brand, { kind: "contact", email: "sam@example.com", name: "Sam", topic: "business", message: "Hi", adminUrl: "https://www.tryonclick.com/admin/inbox/1" }),
      teamReplyEmail(brand, { name: "Sam Shopper", reply: "Yes, we do.", originalMessage: "Do you support WooCommerce?" }),
    ];
    for (const email of emails) {
      assert.ok(email.subject.length > 3);
      assert.ok(email.html.startsWith("<!doctype html>"));
      assert.ok(email.html.includes("DartSol LLC") && email.text.includes("DartSol LLC"));
      assert.ok(email.html.includes("Austin, TX") && email.text.includes("Austin, TX"));
      assert.ok(!/<[a-z]/i.test(email.text), "text version must be plain text");
    }
    assert.ok(emails[0]!.html.includes("Thanks, Sam."));
    assert.ok(emails[3]!.html.includes("Yes, we do.") && emails[3]!.html.includes("Do you support WooCommerce?"));
    assert.ok(emails[1]!.text.includes("reply to this email"));
  });
});

describe("account and payment emails", () => {
  const receipt = { name: "Sam Shopper", credits: 150, amount: "$9", balance: 152, date: "December 15, 2026", reference: "ABC123" };
  const plan = { name: "Sam", storeName: "Sam's Shop", planName: "Starter", storeUrl: `${brand.url}/dashboard/stores/1` };

  it("only promises welcome credits that were really given", () => {
    const first = welcomeEmail(brand, { name: "Sam", bonus: 10 });
    assert.ok(first.subject.includes("10 free credits") && first.text.includes("10 free try-on credits"));
    const again = welcomeEmail(brand, { name: "Sam", bonus: 0 });
    assert.ok(!/free (try-on )?credits/.test(again.subject + again.text + again.html));
  });

  it("offers packs in the out-of-credits email only when buying is open", () => {
    assert.ok(outOfCreditsEmail(brand, { name: "Sam", canBuy: true }).html.includes("/credits"));
    const closed = outOfCreditsEmail(brand, { name: "Sam", canBuy: false });
    assert.ok(!closed.html.includes(`${brand.url}/credits`) && !closed.text.includes(`${brand.url}/credits`));
  });

  it("running-low email shows the balance and the cheapest pack", () => {
    const email = lowCreditsEmail(brand, { name: ATTACK, credits: 3, cheapest: { name: "Starter", credits: 60, price: "$6.99" } });
    assert.equal(email.subject, "You have 3 try-on credits left");
    for (const part of ["Starter", "60 credits", "$6.99", "/credits"]) assert.ok(email.html.includes(part) && email.text.includes(part), part);
    assert.ok(!email.html.includes("<script>"));
    assert.equal(lowCreditsEmail(brand, { name: "Sam", credits: 1, cheapest: { name: "Starter", credits: 60, price: "$6.99" } }).subject, "You have 1 try-on credit left");
  });

  it("puts the purchase details in the receipt", () => {
    const email = purchaseReceiptEmail(brand, receipt);
    for (const part of ["150", "$9", "152", "ABC123", "December 15, 2026"]) assert.ok(email.html.includes(part) && email.text.includes(part), part);
  });

  it("never puts names into an email as live HTML, and keeps subjects on one line", () => {
    const emails = [
      welcomeEmail(brand, { name: ATTACK, bonus: 10 }),
      outOfCreditsEmail(brand, { name: ATTACK, canBuy: true }),
      purchaseReceiptEmail(brand, { ...receipt, name: ATTACK }),
      ...(["started", "payment_failed", "ended"] as const).map((news) => storePlanEmail(brand, { ...plan, name: ATTACK, storeName: `${ATTACK}\r\nBcc: x@example.com`, news })),
      accountDeletedEmail(brand, { name: ATTACK }),
    ];
    for (const email of emails) {
      assert.ok(!/<script|<img/i.test(email.html), email.subject);
      assert.ok(!/[\r\n]/.test(email.subject), email.subject);
      assert.ok(email.text.includes("DartSol LLC"));
    }
  });
});

describe("credit packs", () => {
  it("are valid for Stripe, have one highlighted pack, and bigger packs cost less per picture", () => {
    assert.equal(new Set(CREDIT_PACKS.map((p) => p.id)).size, CREDIT_PACKS.length);
    assert.equal(CREDIT_PACKS.filter((p) => p.popular).length, 1);
    for (const p of CREDIT_PACKS) assert.ok(Number.isInteger(p.credits) && p.credits > 0 && Number.isInteger(p.priceCents) && p.priceCents >= 50);
    const each = CREDIT_PACKS.map((p) => p.priceCents / p.credits);
    assert.deepEqual(each, [...each].sort((a, b) => b - a));
  });
  it("only finds packs on the list, and shows prices for people", () => {
    assert.equal(findPack("plus")?.credits, 175);
    for (const bad of ["free", "", null, undefined, { id: "plus" }, "popular"]) assert.equal(findPack(bad), null);
    assert.equal(formatMoney(900), "$9");
    assert.equal(formatMoney(950), "$9.50");
    assert.equal(perTryOn({ credits: 60, priceCents: 500 }), "8.4¢");
    assert.equal(perTryOn({ credits: 150, priceCents: 900 }), "6¢");
  });
});
