import "server-only";
import { ObjectId } from "mongodb";
import { HttpError } from "@/lib/admin/auth/errors";
import { grantCredits } from "@/lib/credits";
import { collections, getDb } from "@/lib/db/mongo";
import { emailReceipt, emailStorePlan } from "@/lib/email/customer";
import { logger } from "@/lib/logger";
import { findStoreById, findStoreBySubscription, isPaidPlan, setStoreBilling, type StoreDoc } from "@/lib/stores";
import type { UserDoc } from "@/lib/users/session";
import { findPack } from "./packs";
import { canSellCredits, canSellPlans, formatPrice, readBillingConfig, subscriptionKeepsPlan, toStripeForm } from "./rules";

export * from "./rules";

const STRIPE_API = "https://api.stripe.com/v1";

async function stripe<T>(method: "GET" | "POST", path: string, params?: Record<string, unknown>): Promise<T> {
  const { secretKey } = readBillingConfig();
  if (!secretKey) throw new HttpError(503, "Payments are not switched on yet.");
  const body = params ? toStripeForm(params) : undefined;
  const response = await fetch(`${STRIPE_API}${path}${method === "GET" && body ? `?${body}` : ""}`, {
    method,
    headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/x-www-form-urlencoded", "Stripe-Version": "2024-06-20" },
    body: method === "POST" ? body : undefined,
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: { message?: string; type?: string } };
  if (!response.ok) {
    logger.error("stripe_request_failed", { path, status: response.status, type: data.error?.type });
    throw new HttpError(502, "The payment service did not answer as expected. Please try again.");
  }
  return data;
}

interface StripePrice {
  id: string;
  unit_amount: number | null;
  currency: string;
  recurring?: { interval: string } | null;
}

const priceCache = new Map<string, { label: string; at: number }>();

/** The price as shoppers see it ("$9.99"), read from Stripe and kept for an hour. "" when unknown. */
export async function priceLabel(priceId: string): Promise<string> {
  if (!priceId) return "";
  const cached = priceCache.get(priceId);
  if (cached && Date.now() - cached.at < 60 * 60 * 1000) return cached.label;
  try {
    const label = formatPrice(await stripe<StripePrice>("GET", `/prices/${encodeURIComponent(priceId)}`));
    priceCache.set(priceId, { label, at: Date.now() });
    return label;
  } catch {
    return "";
  }
}

export function billingStatus() {
  const config = readBillingConfig();
  return { credits: canSellCredits(config), plans: canSellPlans(config) };
}

/** A Stripe Checkout page for one pack of credits. Returns the URL to send the shopper to. */
export async function creditsCheckout(user: UserDoc, packId: unknown, siteOrigin: string): Promise<string> {
  const config = readBillingConfig();
  if (!canSellCredits(config)) throw new HttpError(503, "Buying credits is not open yet.");
  // The browser only names the pack; its size and price always come from our own list.
  const pack = findPack(packId);
  if (!pack) throw new HttpError(400, "Choose a credit pack.");
  const session = await stripe<{ url: string }>("POST", "/checkout/sessions", {
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: pack.priceCents,
          product_data: { name: `${pack.credits} Tryonclick credits`, description: "One credit makes one try-on picture." },
        },
      },
    ],
    customer_email: user.email,
    client_reference_id: user._id.toHexString(),
    metadata: { kind: "credits", userId: user._id.toHexString(), pack: pack.id, credits: pack.credits },
    success_url: `${siteOrigin}/account?bought=1#credits`,
    cancel_url: `${siteOrigin}/credits`,
  });
  return session.url;
}

/** A Stripe Checkout page for a store's monthly plan. */
export async function storePlanCheckout(owner: UserDoc, store: StoreDoc, plan: unknown, siteOrigin: string): Promise<string> {
  const config = readBillingConfig();
  if (!isPaidPlan(plan)) throw new HttpError(400, "Choose a plan.");
  const price = plan === "starter" ? config.starterPrice : config.growthPrice;
  if (!canSellPlans(config) || !price) throw new HttpError(503, "Store plans are not open yet.");
  if (store.stripeSubscriptionId && store.subscriptionStatus && subscriptionKeepsPlan(store.subscriptionStatus)) {
    throw new HttpError(409, "This store already has a plan. Use Manage plan to change it.");
  }
  const storeId = store._id.toHexString();
  const session = await stripe<{ url: string }>("POST", "/checkout/sessions", {
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    ...(store.stripeCustomerId ? { customer: store.stripeCustomerId } : { customer_email: owner.email }),
    client_reference_id: storeId,
    metadata: { kind: "store_plan", storeId, plan, ownerId: owner._id.toHexString() },
    subscription_data: { metadata: { storeId, plan } },
    success_url: `${siteOrigin}/dashboard/stores/${storeId}?upgraded=1`,
    cancel_url: `${siteOrigin}/dashboard/stores/${storeId}`,
  });
  return session.url;
}

/** Stripe's own page where a store owner changes card, switches plan or cancels. */
export async function billingPortal(store: StoreDoc, siteOrigin: string): Promise<string> {
  if (!store.stripeCustomerId) throw new HttpError(400, "This store has no paid plan yet.");
  const session = await stripe<{ url: string }>("POST", "/billing_portal/sessions", {
    customer: store.stripeCustomerId,
    return_url: `${siteOrigin}/dashboard/stores/${store._id.toHexString()}`,
  });
  return session.url;
}

/* ---------------------------------------------------------------- */
/* Webhook                                                          */
/* ---------------------------------------------------------------- */

export interface StripeEvent {
  id: string;
  type: string;
  data: { object: Record<string, unknown> };
}

const text = (value: unknown) => (typeof value === "string" ? value : "");
const meta = (object: Record<string, unknown>) => (object.metadata && typeof object.metadata === "object" ? (object.metadata as Record<string, unknown>) : {});

/** Record the event id first, so a repeated delivery does nothing. Returns false for repeats. */
async function firstDelivery(event: StripeEvent): Promise<boolean> {
  try {
    await (await getDb()).collection(collections.billingEvents).insertOne({ eventId: event.id, type: event.type, receivedAt: new Date() });
    return true;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false;
    throw error;
  }
}

async function forgetDelivery(event: StripeEvent): Promise<void> {
  await (await getDb()).collection(collections.billingEvents).deleteOne({ eventId: event.id });
}

/** Apply one verified Stripe event. Throws on failure so Stripe retries it. */
export async function handleStripeEvent(event: StripeEvent): Promise<"applied" | "repeat" | "ignored"> {
  if (!(await firstDelivery(event))) return "repeat";
  try {
    const object = event.data.object;
    const info = meta(object);
    // Bank-style payments finish later: "completed" arrives unpaid, then "async_payment_succeeded".
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      if (info.kind === "credits" && object.payment_status === "paid") {
        const userId = text(info.userId);
        const credits = Number(info.credits);
        if (!/^[a-f0-9]{24}$/.test(userId) || !Number.isInteger(credits) || credits <= 0) throw new Error("bad credits metadata");
        const buyer = new ObjectId(userId);
        const sessionId = text(object.id);
        if (await grantCredits(buyer, credits, "purchase", `stripe:${sessionId}`)) {
          emailReceipt({ userId: buyer, credits, amountCents: Number(object.amount_total) || 0, currency: text(object.currency) || "usd", sessionId });
        }
        return "applied";
      }
      if (info.kind === "store_plan") {
        const store = await findStoreById(text(info.storeId));
        if (!store || !isPaidPlan(info.plan)) throw new Error("bad store plan metadata");
        await setStoreBilling(store._id, {
          plan: info.plan,
          stripeCustomerId: text(object.customer) || store.stripeCustomerId,
          stripeSubscriptionId: text(object.subscription),
          subscriptionStatus: "active",
        });
        emailStorePlan(store, info.plan, "started");
        return "applied";
      }
      return "ignored";
    }
    if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const store = await findStoreBySubscription(text(object.id));
      if (!store) return "ignored";
      const status = event.type === "customer.subscription.deleted" ? "canceled" : text(object.status);
      const plan = isPaidPlan(info.plan) ? info.plan : store.plan;
      await setStoreBilling(store._id, { subscriptionStatus: status, plan: subscriptionKeepsPlan(status) ? plan : "early_access" });
      if (status === "past_due" && store.subscriptionStatus !== "past_due") emailStorePlan(store, plan, "payment_failed");
      if (status === "canceled" && store.subscriptionStatus !== "canceled") emailStorePlan(store, plan, "ended");
      return "applied";
    }
    return "ignored";
  } catch (error) {
    // Let Stripe deliver it again later.
    await forgetDelivery(event);
    throw error;
  }
}
