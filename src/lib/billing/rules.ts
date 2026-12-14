/**
 * Stripe billing: the parts with no database or network, shared by the server and the tests.
 *
 * Payments are off until these are set (in .env.local, and in Vercel for the live site):
 *   STRIPE_SECRET_KEY        sk_test_... while testing, sk_live_... for real payments
 *   STRIPE_WEBHOOK_SECRET    whsec_... from the webhook endpoint for /api/billing/webhook
 *   STRIPE_PRICE_CREDITS     a one-time price for a pack of credits
 *   STRIPE_CREDITS_PER_PACK  how many credits that pack gives (default 50)
 *   STRIPE_PRICE_STARTER     monthly price for the Starter store plan
 *   STRIPE_PRICE_GROWTH      monthly price for the Growth store plan
 * Prices and amounts are set in the Stripe dashboard; the site reads them from Stripe.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export interface BillingConfig {
  secretKey: string;
  webhookSecret: string;
  creditsPrice: string;
  creditsPerPack: number;
  starterPrice: string;
  growthPrice: string;
}

export function readBillingConfig(env: Record<string, string | undefined> = process.env): BillingConfig {
  const pack = Number(env.STRIPE_CREDITS_PER_PACK);
  return {
    secretKey: env.STRIPE_SECRET_KEY?.trim() ?? "",
    webhookSecret: env.STRIPE_WEBHOOK_SECRET?.trim() ?? "",
    creditsPrice: env.STRIPE_PRICE_CREDITS?.trim() ?? "",
    creditsPerPack: Number.isInteger(pack) && pack > 0 && pack <= 10_000 ? pack : 50,
    starterPrice: env.STRIPE_PRICE_STARTER?.trim() ?? "",
    growthPrice: env.STRIPE_PRICE_GROWTH?.trim() ?? "",
  };
}

export const canSellCredits = (c: BillingConfig) => Boolean(c.secretKey && c.webhookSecret && c.creditsPrice);
export const canSellPlans = (c: BillingConfig) => Boolean(c.secretKey && c.webhookSecret && (c.starterPrice || c.growthPrice));

/** Stripe wants nested form fields: { metadata: { a: 1 } } -> "metadata[a]=1". */
export function toStripeForm(params: Record<string, unknown>, prefix = ""): URLSearchParams {
  const form = new URLSearchParams();
  const add = (key: string, value: unknown) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) value.forEach((item, index) => add(`${key}[${index}]`, item));
    else if (typeof value === "object") for (const [k, v] of Object.entries(value)) add(`${key}[${k}]`, v);
    else form.append(key, String(value));
  };
  for (const [key, value] of Object.entries(params)) add(prefix ? `${prefix}[${key}]` : key, value);
  return form;
}

/**
 * Check the Stripe-Signature header the way Stripe documents it: HMAC-SHA256 of
 * "<timestamp>.<raw body>" with the endpoint secret, compared with every v1 value,
 * and the timestamp no older than `toleranceSeconds`.
 */
export function verifyStripeSignature(payload: string, header: string | null, secret: string, nowSeconds = Math.floor(Date.now() / 1000), toleranceSeconds = 300): boolean {
  if (!header || !secret) return false;
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const [key, value] = part.split("=", 2).map((s) => s.trim());
    if (key === "t") timestamp = value ?? "";
    if (key === "v1" && value) signatures.push(value);
  }
  if (!/^\d+$/.test(timestamp) || !signatures.length) return false;
  if (Math.abs(nowSeconds - Number(timestamp)) > toleranceSeconds) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex"));
  return signatures.some((signature) => {
    const given = Buffer.from(signature);
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

/** "$9.99", "€12", with "/month" for plans. */
export function formatPrice(price: { unit_amount: number | null; currency: string; recurring?: { interval: string } | null }): string {
  if (price.unit_amount === null) return "";
  const amount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.currency.toUpperCase(),
    minimumFractionDigits: price.unit_amount % 100 === 0 ? 0 : 2,
  }).format(price.unit_amount / 100);
  return price.recurring ? `${amount}/${price.recurring.interval}` : amount;
}

/** Subscription statuses that keep a paid plan on. */
export function subscriptionKeepsPlan(status: string): boolean {
  return status === "active" || status === "trialing" || status === "past_due";
}
