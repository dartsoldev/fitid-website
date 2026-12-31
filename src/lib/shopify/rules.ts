/**
 * The Shopify app: the parts with no database or network, shared by the server and the tests.
 *
 * How the app works, in short:
 * - The owner installs "Tryonclick" from Shopify. Shopify opens our page /shopify inside its admin.
 * - That page asks Shopify's App Bridge for a session token (a short signed note saying which shop
 *   and which person this is) and sends it to /api/shopify/session.
 * - The server checks the note, swaps it for a short-lived access token (it is never saved), makes
 *   or finds the shop's Tryonclick store, and saves the store key where the theme block can read it.
 * - Shopify tells /api/shopify/webhooks when the app is removed and when shop data must be deleted.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { PAID_PLAN_IDS, storePlans, type PaidPlanId } from "@/lib/stores/rules";

/** The Admin API version this app talks to. Keep it the same as in shopify.app.toml. */
export const SHOPIFY_API_VERSION = "2026-10";

/** Where the theme block reads the store key: app.metafields.tryonclick.store_key */
export const KEY_METAFIELD = { namespace: "tryonclick", key: "store_key" } as const;

/** "Shop-Name.myshopify.com" -> "shop-name.myshopify.com"; anything else -> null. */
export function cleanShopDomain(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const shop = value.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]{0,60}\.myshopify\.com$/.test(shop) ? shop : null;
}

function sameText(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Shopify signs every webhook: base64 HMAC-SHA256 of the raw body with the app secret. */
export function verifyWebhook(rawBody: string | Buffer, signature: string | null, secret: string): boolean {
  if (!signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("base64");
  return sameText(expected, signature.trim());
}

export interface SessionClaims {
  shop: string;
  /** The Shopify staff member's id. */
  userId: string | null;
}

function fromBase64Url(part: string): Buffer {
  return Buffer.from(part.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

/**
 * App Bridge's session token is a JWT signed with the app secret (HS256).
 * Returns the shop it is for, or null when it is not a valid, current token for this app.
 */
export function verifySessionToken(token: unknown, apiKey: string, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): SessionClaims | null {
  if (typeof token !== "string" || !apiKey || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expected = createHmac("sha256", secret).update(`${header}.${body}`).digest("base64url");
  if (!sameText(expected, signature)) return null;
  let head: { alg?: unknown };
  let claims: { iss?: unknown; dest?: unknown; aud?: unknown; exp?: unknown; nbf?: unknown; sub?: unknown };
  try {
    head = JSON.parse(fromBase64Url(header).toString("utf8"));
    claims = JSON.parse(fromBase64Url(body).toString("utf8"));
  } catch {
    return null;
  }
  if (head.alg !== "HS256") return null;
  const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audience.includes(apiKey)) return null;
  // A few seconds of leeway for clocks that are slightly apart.
  if (typeof claims.exp !== "number" || claims.exp < nowSeconds - 5) return null;
  if (typeof claims.nbf === "number" && claims.nbf > nowSeconds + 5) return null;
  let shop: string | null = null;
  let issuerShop: string | null = null;
  try {
    shop = cleanShopDomain(new URL(String(claims.dest)).hostname);
    issuerShop = cleanShopDomain(new URL(String(claims.iss)).hostname);
  } catch {
    return null;
  }
  if (!shop || shop !== issuerShop) return null;
  return { shop, userId: typeof claims.sub === "string" ? claims.sub : null };
}

/** The page /shopify may only be shown inside this shop's Shopify admin. */
export function adminFrameAncestors(shop: string | null): string {
  return shop ? `https://${shop} https://admin.shopify.com` : "https://admin.shopify.com";
}

/**
 * Shopify Billing. Paid plans in the Shopify App Store must be charged through Shopify, which adds
 * them to the shop's own Shopify bill. Same three plans and prices as on tryonclick.com/pricing.
 * The subscription's name is how we know which plan it is, so do not rename these once live.
 */
export function shopifyPlanName(plan: PaidPlanId): string {
  return `Tryonclick ${storePlans()[plan].name}`;
}

export interface ShopifySubscription {
  id: string;
  name: string;
  status: string;
}

/** The paid plan behind the shop's active subscription, or null when it has none (the free plan). */
export function planFromSubscriptions(subscriptions: ShopifySubscription[]): { plan: PaidPlanId; subscription: ShopifySubscription } | null {
  for (const subscription of subscriptions) {
    if (subscription.status !== "ACTIVE") continue;
    const plan = PAID_PLAN_IDS.find((id) => shopifyPlanName(id) === subscription.name);
    if (plan) return { plan, subscription };
  }
  return null;
}

/** Where Shopify sends the owner after they approve (or decline) a plan: back into the app. */
export function billingReturnUrl(shop: string, apiKey: string): string {
  return `https://${shop}/admin/apps/${apiKey}`;
}
