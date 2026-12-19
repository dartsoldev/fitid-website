import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { blockedMessage, choosePayment, SIGNUP_BONUS_CREDITS } from "../src/lib/credits/rules";
import {
  dayOf,
  issueStoreToken,
  looksLikeStoreKey,
  monthOf,
  newStoreKey,
  normalizeDomain,
  originMatchesDomains,
  readStoreToken,
  isPaidPlan,
  PAID_PLAN_IDS,
  storePlans,
} from "../src/lib/stores/rules";
import { formatPrice, readBillingConfig, subscriptionKeepsPlan, toStripeForm, verifyStripeSignature, canSellCredits, canSellPlans } from "../src/lib/billing/rules";

describe("credits: who pays for a try-on", () => {
  it("uses the free try-on first, even with credits", () => {
    assert.deepEqual(choosePayment({ freeLeft: true, signedIn: true, credits: 5 }), { kind: "free" });
  });
  it("asks visitors to sign in when the free ones are gone", () => {
    assert.deepEqual(choosePayment({ freeLeft: false, signedIn: false, credits: 0 }), { kind: "blocked", reason: "sign_in" });
  });
  it("uses a credit when signed in with a balance", () => {
    assert.deepEqual(choosePayment({ freeLeft: false, signedIn: true, credits: 1 }), { kind: "credit" });
  });
  it("blocks a signed-in shopper with no credits", () => {
    assert.deepEqual(choosePayment({ freeLeft: false, signedIn: true, credits: 0 }), { kind: "blocked", reason: "no_credits" });
  });
  it("tells visitors how many credits signing in gives", () => {
    assert.match(blockedMessage("sign_in"), new RegExp(`${SIGNUP_BONUS_CREDITS} more`));
  });
});

describe("stores: website addresses", () => {
  it("cleans what store owners type", () => {
    assert.equal(normalizeDomain("https://www.Shop.com/products/tee?x=1"), "shop.com");
    assert.equal(normalizeDomain("  myshop.co.uk "), "myshop.co.uk");
    assert.equal(normalizeDomain("localhost"), "localhost");
  });
  it("rejects things that are not addresses", () => {
    for (const bad of ["", "shop", "http://", "127.0.0.1", "javascript:alert(1)", "a b.com", "x".repeat(300)]) {
      assert.equal(normalizeDomain(bad), null, bad);
    }
  });
  it("matches the store's site and its subdomains only", () => {
    const domains = ["shop.com"];
    assert.ok(originMatchesDomains("https://shop.com", domains));
    assert.ok(originMatchesDomains("https://www.shop.com", domains));
    assert.ok(originMatchesDomains("https://eu.shop.com", domains));
    assert.ok(!originMatchesDomains("https://notshop.com", domains));
    assert.ok(!originMatchesDomains("https://shop.com.evil.com", domains));
    assert.ok(!originMatchesDomains("not a url", domains));
  });
});

describe("stores: keys and tokens", () => {
  it("makes keys that pass the format check", () => {
    const key = newStoreKey();
    assert.ok(looksLikeStoreKey(key));
    assert.notEqual(key, newStoreKey());
    assert.ok(!looksLikeStoreKey("tk_short"));
    // A Stripe-style key must never pass as a store key. Built from parts so it is not mistaken for a real key.
    assert.ok(!looksLikeStoreKey(["sk", "live", "notarealkeyjustatestvalue"].join("_")));
  });
  it("reads back a genuine token", () => {
    const id = "0123456789abcdef01234567";
    assert.equal(readStoreToken(issueStoreToken(id, "secret"), "secret"), id);
  });
  it("rejects a wrong secret, a changed store id, and an old token", () => {
    const id = "0123456789abcdef01234567";
    const token = issueStoreToken(id, "secret", 1_000_000);
    assert.equal(readStoreToken(token, "other", 1_000_000), null);
    assert.equal(readStoreToken(token.replace(id, "fffffffffffffffffffffff0"), "secret", 1_000_000), null);
    assert.equal(readStoreToken(token, "secret", 1_000_000 + 3 * 60 * 60 * 1000), null);
    assert.equal(readStoreToken(token, "", 1_000_000), null);
  });
  it("has a free early-access plan with no store cap", () => {
    assert.equal(storePlans().early_access.monthlyTryOns, null);
    assert.equal(storePlans().early_access.paid, false);
  });
  it("has the three paid plans at the agreed prices, cheaper per try-on as they grow", () => {
    const plans = storePlans();
    const facts = PAID_PLAN_IDS.map((id) => [plans[id].priceCents, plans[id].monthlyTryOns, plans[id].extraCents]);
    assert.deepEqual(facts, [[999, 100, 10], [1799, 300, 7], [4799, 1000, 5]]);
    const each = PAID_PLAN_IDS.map((id) => plans[id].priceCents / plans[id].monthlyTryOns!);
    assert.ok(each[0]! > each[1]! && each[1]! > each[2]!);
    assert.deepEqual(PAID_PLAN_IDS.filter((id) => plans[id].popular), ["growth"]);
    assert.ok(isPaidPlan("pro") && !isPaidPlan("early_access") && !isPaidPlan("free"));
  });
  it("sells store plans only when the keys and the separate switch are on", () => {
    const keys = { STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_x" };
    assert.equal(canSellPlans(readBillingConfig(keys)), false);
    assert.equal(canSellPlans(readBillingConfig({ STORE_PLANS_OPEN: "1" })), false);
    assert.equal(canSellPlans(readBillingConfig({ ...keys, STORE_PLANS_OPEN: "1" })), true);
  });
  it("names days and months in UTC", () => {
    const date = new Date("2026-12-31T23:30:00Z");
    assert.equal(dayOf(date), "2026-12-31");
    assert.equal(monthOf(date), "2026-12");
  });
});

describe("billing: Stripe webhook signature", () => {
  const secret = "whsec_test_local_only";
  const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
  const sign = (t: number, body = payload, key = secret) => createHmac("sha256", key).update(`${t}.${body}`).digest("hex");

  it("accepts a correct signature", () => {
    const t = 1_700_000_000;
    assert.ok(verifyStripeSignature(payload, `t=${t},v1=${sign(t)}`, secret, t + 10));
  });
  it("accepts when any of several v1 values matches", () => {
    const t = 1_700_000_000;
    assert.ok(verifyStripeSignature(payload, `t=${t},v1=deadbeef,v1=${sign(t)}`, secret, t));
  });
  it("rejects a changed body, a wrong secret, an old timestamp, and a missing header", () => {
    const t = 1_700_000_000;
    assert.ok(!verifyStripeSignature(payload.replace("evt_1", "evt_2"), `t=${t},v1=${sign(t)}`, secret, t));
    assert.ok(!verifyStripeSignature(payload, `t=${t},v1=${sign(t, payload, "whsec_other")}`, secret, t));
    assert.ok(!verifyStripeSignature(payload, `t=${t},v1=${sign(t)}`, secret, t + 301));
    assert.ok(!verifyStripeSignature(payload, null, secret, t));
    assert.ok(!verifyStripeSignature(payload, `t=${t},v1=${sign(t)}`, "", t));
  });
});

describe("billing: helpers", () => {
  it("builds Stripe's nested form fields", () => {
    const form = toStripeForm({ mode: "payment", line_items: [{ price: "price_1", quantity: 1 }], metadata: { kind: "credits", credits: 50 } });
    assert.equal(form.get("line_items[0][price]"), "price_1");
    assert.equal(form.get("line_items[0][quantity]"), "1");
    assert.equal(form.get("metadata[credits]"), "50");
  });
  it("formats prices for people", () => {
    assert.equal(formatPrice({ unit_amount: 999, currency: "usd" }), "$9.99");
    assert.equal(formatPrice({ unit_amount: 2900, currency: "usd", recurring: { interval: "month" } }), "$29/month");
  });
  it("stays off until keys are set, then needs only the two keys for credit packs", () => {
    const off = readBillingConfig({});
    assert.equal(canSellCredits(off), false);
    assert.equal(canSellCredits(readBillingConfig({ STRIPE_SECRET_KEY: "sk_test_x" })), false);
    assert.equal(canSellCredits(readBillingConfig({ STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_x" })), true);
  });
  it("keeps a paid plan only while the subscription is in good standing", () => {
    assert.ok(subscriptionKeepsPlan("active"));
    assert.ok(subscriptionKeepsPlan("past_due"));
    assert.ok(!subscriptionKeepsPlan("canceled"));
    assert.ok(!subscriptionKeepsPlan("unpaid"));
  });
});
