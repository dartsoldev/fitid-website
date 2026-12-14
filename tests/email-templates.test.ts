import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cleanSubject,
  contactReceivedEmail,
  escapeHtml,
  subscriberWelcomeEmail,
  teamAlertEmail,
  teamReplyEmail,
  textToHtml,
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
