/**
 * Store accounts: the parts with no database, shared by the server and the tests.
 *
 * A store has a public key (like a map or analytics key: it is visible in the page
 * source, so it identifies the store but is not a secret) and a list of website
 * addresses it may be used on. Usage made through the key is counted for the store.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const STORE_LIMITS = { storesPerOwner: 5, domainsPerStore: 5, nameMax: 60 } as const;

export type PaidPlanId = "starter" | "growth" | "pro";
export type StorePlanId = "early_access" | PaidPlanId;

export interface StorePlan {
  id: StorePlanId;
  name: string;
  /** Try-ons a calendar month through this store's key. null = no store cap (shopper limits still apply). */
  monthlyTryOns: number | null;
  /** Paid through Stripe. */
  paid: boolean;
  /** US cents a month. */
  priceCents: number;
  /**
   * US cents for each try-on over the allowance. Shown on the Pricing page as planned.
   * NOT charged yet: at the allowance the store's button pauses until next month.
   */
  extraCents: number;
  popular?: boolean;
}

/**
 * The store plans. Change a price or allowance here and the Pricing page, the store
 * dashboard and Stripe's checkout all follow. Early access is free with no store cap.
 */
export function storePlans(): Record<StorePlanId, StorePlan> {
  return {
    early_access: { id: "early_access", name: "Early access (free)", monthlyTryOns: null, paid: false, priceCents: 0, extraCents: 0 },
    starter: { id: "starter", name: "Starter", monthlyTryOns: 100, paid: true, priceCents: 999, extraCents: 10 },
    growth: { id: "growth", name: "Growth", monthlyTryOns: 300, paid: true, priceCents: 1799, extraCents: 7, popular: true },
    pro: { id: "pro", name: "Pro", monthlyTryOns: 1000, paid: true, priceCents: 4799, extraCents: 5 },
  };
}

export const PAID_PLAN_IDS: readonly PaidPlanId[] = ["starter", "growth", "pro"];

export function isPaidPlan(value: unknown): value is PaidPlanId {
  return PAID_PLAN_IDS.includes(value as PaidPlanId);
}

/** A new public store key. */
export function newStoreKey(): string {
  return `tk_${randomBytes(18).toString("base64url")}`;
}

export function looksLikeStoreKey(value: unknown): value is string {
  return typeof value === "string" && /^tk_[A-Za-z0-9_-]{20,40}$/.test(value);
}

/**
 * Turn what a store owner types ("https://www.Shop.com/products", "shop.com") into a plain
 * host name ("shop.com"). Returns null when it is not a usable address.
 */
export function normalizeDomain(input: string): string | null {
  const text = input.trim().toLowerCase();
  if (!text || text.length > 253) return null;
  let host: string;
  try {
    host = new URL(/^[a-z]+:\/\//.test(text) ? text : `https://${text}`).hostname;
  } catch {
    return null;
  }
  host = host.replace(/^www\./, "").replace(/\.$/, "");
  if (host === "localhost") return host;
  // At least one dot, letters/digits/hyphens only, no IP addresses.
  if (!/^(?=.{3,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) return null;
  return host;
}

/** Is a page at `origin` one of the store's addresses (the address itself or any subdomain of it)? */
export function originMatchesDomains(origin: string, domains: readonly string[]): boolean {
  let host: string;
  try {
    host = new URL(origin).hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return false;
  }
  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

/** The calendar month a usage count belongs to, e.g. "2026-12". UTC, like the daily counts. */
export function monthOf(date: Date): string {
  return date.toISOString().slice(0, 7);
}

export function dayOf(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/* Store tokens: the try-on window gets one after its key and website were checked. */

const TOKEN_MS = 2 * 60 * 60 * 1000;

function sign(payload: string, secret: string): string {
  return createHmac("sha256", `store-token:${secret}`).update(payload).digest("base64url");
}

export function issueStoreToken(storeId: string, secret: string, now = Date.now()): string {
  const expires = now + TOKEN_MS;
  return `${storeId}.${expires}.${sign(`${storeId}.${expires}`, secret)}`;
}

/** The store id inside a genuine, unexpired token; otherwise null. */
export function readStoreToken(token: unknown, secret: string, now = Date.now()): string | null {
  if (typeof token !== "string" || token.length > 200 || !secret) return null;
  const [storeId, expires, signature, ...rest] = token.split(".");
  if (!storeId || !/^[a-f0-9]{24}$/.test(storeId) || !expires || !/^\d+$/.test(expires) || !signature || rest.length) return null;
  if (Number(expires) < now) return null;
  const expected = Buffer.from(sign(`${storeId}.${expires}`, secret));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given) ? storeId : null;
}
