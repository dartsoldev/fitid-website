import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { adminFrameAncestors, billingReturnUrl, cleanShopDomain, planFromSubscriptions, shopifyPlanName, verifySessionToken, verifyWebhook } from "../src/lib/shopify/rules";

const KEY = "test-client-id";
const SECRET = "test-client-secret";
const NOW = 1_800_000_000;

function sign(claims: Record<string, unknown>, secret = SECRET, header: Record<string, unknown> = { alg: "HS256", typ: "JWT" }): string {
  const head = Buffer.from(JSON.stringify(header)).toString("base64url");
  const body = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const signature = createHmac("sha256", secret).update(`${head}.${body}`).digest("base64url");
  return `${head}.${body}.${signature}`;
}

const good = {
  iss: "https://cool-shirts.myshopify.com/admin",
  dest: "https://cool-shirts.myshopify.com",
  aud: KEY,
  sub: "42",
  exp: NOW + 60,
  nbf: NOW - 60,
};

describe("Shopify shop addresses", () => {
  it("accepts only myshopify.com shop addresses", () => {
    assert.equal(cleanShopDomain(" Cool-Shirts.myshopify.com "), "cool-shirts.myshopify.com");
    assert.equal(cleanShopDomain("cool-shirts.com"), null);
    assert.equal(cleanShopDomain("evil.com/x.myshopify.com"), null);
    assert.equal(cleanShopDomain("a.b.myshopify.com"), null);
    assert.equal(cleanShopDomain(42), null);
  });

  it("lets only this shop's admin show the app page", () => {
    assert.equal(adminFrameAncestors("cool-shirts.myshopify.com"), "https://cool-shirts.myshopify.com https://admin.shopify.com");
    assert.equal(adminFrameAncestors(null), "https://admin.shopify.com");
  });
});

describe("Shopify session token", () => {
  it("accepts a current token for this app and says which shop it is", () => {
    assert.deepEqual(verifySessionToken(sign(good), KEY, SECRET, NOW), { shop: "cool-shirts.myshopify.com", userId: "42" });
  });

  it("refuses a token signed with another secret, for another app, or changed", () => {
    assert.equal(verifySessionToken(sign(good, "other-secret"), KEY, SECRET, NOW), null);
    assert.equal(verifySessionToken(sign({ ...good, aud: "other-app" }), KEY, SECRET, NOW), null);
    const [head, , signature] = sign(good).split(".");
    const changed = Buffer.from(JSON.stringify({ ...good, dest: "https://other-shop.myshopify.com" })).toString("base64url");
    assert.equal(verifySessionToken(`${head}.${changed}.${signature}`, KEY, SECRET, NOW), null);
  });

  it("refuses an expired or not-yet-valid token", () => {
    assert.equal(verifySessionToken(sign({ ...good, exp: NOW - 60 }), KEY, SECRET, NOW), null);
    assert.equal(verifySessionToken(sign({ ...good, nbf: NOW + 60 }), KEY, SECRET, NOW), null);
  });

  it("refuses a token whose shop and issuer differ, a non-shop address, or another algorithm", () => {
    assert.equal(verifySessionToken(sign({ ...good, iss: "https://other-shop.myshopify.com/admin" }), KEY, SECRET, NOW), null);
    assert.equal(verifySessionToken(sign({ ...good, iss: "https://evil.com/admin", dest: "https://evil.com" }), KEY, SECRET, NOW), null);
    assert.equal(verifySessionToken(sign(good, SECRET, { alg: "none" }), KEY, SECRET, NOW), null);
    assert.equal(verifySessionToken("not-a-token", KEY, SECRET, NOW), null);
    assert.equal(verifySessionToken(sign(good), KEY, "", NOW), null);
  });
});

describe("Shopify webhook signature", () => {
  const body = JSON.stringify({ shop_domain: "cool-shirts.myshopify.com" });
  const signature = createHmac("sha256", SECRET).update(body).digest("base64");

  it("accepts Shopify's signature and refuses anything else", () => {
    assert.equal(verifyWebhook(body, signature, SECRET), true);
    assert.equal(verifyWebhook(`${body} `, signature, SECRET), false);
    assert.equal(verifyWebhook(body, signature, "other-secret"), false);
    assert.equal(verifyWebhook(body, null, SECRET), false);
    assert.equal(verifyWebhook(body, signature, ""), false);
  });
});

describe("Shopify Billing plans", () => {
  it("names each paid plan after the website's plans", () => {
    assert.equal(shopifyPlanName("starter"), "Tryonclick Starter");
    assert.equal(shopifyPlanName("growth"), "Tryonclick Growth");
    assert.equal(shopifyPlanName("pro"), "Tryonclick Pro");
  });

  it("finds the plan of the active subscription only", () => {
    const found = planFromSubscriptions([
      { id: "gid://shopify/AppSubscription/1", name: "Tryonclick Starter", status: "CANCELLED" },
      { id: "gid://shopify/AppSubscription/2", name: "Tryonclick Growth", status: "ACTIVE" },
    ]);
    assert.equal(found?.plan, "growth");
    assert.equal(found?.subscription.id, "gid://shopify/AppSubscription/2");
  });

  it("means the free plan when nothing is active or the name is not ours", () => {
    assert.equal(planFromSubscriptions([]), null);
    assert.equal(planFromSubscriptions([{ id: "1", name: "Tryonclick Pro", status: "PENDING" }]), null);
    assert.equal(planFromSubscriptions([{ id: "1", name: "Other App Gold", status: "ACTIVE" }]), null);
  });

  it("sends the owner back into the app after approving", () => {
    assert.equal(billingReturnUrl("cool-shirts.myshopify.com", "abc123"), "https://cool-shirts.myshopify.com/admin/apps/abc123");
  });
});
