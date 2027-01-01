import "server-only";
import { ObjectId } from "mongodb";
import { HttpError, ValidationError } from "@/lib/admin/auth/errors";
import { collections, getDb } from "@/lib/db/mongo";
import { monthUsage, storeScope } from "@/lib/usage";
import { deleteStoreLeads } from "./leads";
import { deleteStoreSales } from "./sales";
import {
  issueStoreToken,
  looksLikeStoreKey,
  newStoreKey,
  normalizeDomain,
  originMatchesDomains,
  readStoreToken,
  STORE_LIMITS,
  storePlans,
  type StorePlanId,
} from "./rules";

export * from "./rules";

export interface StoreDoc {
  _id: ObjectId;
  /** The Tryonclick account that owns it. Stores made by the Shopify app have none: the shop manages them. */
  ownerId?: ObjectId;
  /** Set for stores made by the Shopify app: "shop-name.myshopify.com". */
  shopifyShop?: string;
  /** The Shopify Billing subscription behind a paid plan (Shopify stores only). */
  shopifySubscriptionId?: string;
  name: string;
  domains: string[];
  key: string;
  plan: StorePlanId;
  status: "active" | "paused";
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  /** Stripe's subscription status, e.g. "active", "past_due", "canceled". */
  subscriptionStatus?: string;
  createdAt: Date;
  updatedAt: Date;
}

/** What the dashboard is allowed to see. */
export interface PublicStore {
  id: string;
  name: string;
  domains: string[];
  key: string;
  plan: StorePlanId;
  planName: string;
  status: "active" | "paused";
  subscriptionStatus: string | null;
  createdAt: string;
}

export function toPublicStore(store: StoreDoc): PublicStore {
  return {
    id: store._id.toHexString(),
    name: store.name,
    domains: store.domains,
    key: store.key,
    plan: store.plan,
    planName: storePlans()[store.plan].name,
    status: store.status,
    subscriptionStatus: store.subscriptionStatus ?? null,
    createdAt: store.createdAt.toISOString(),
  };
}

/** Secret for store tokens. Derived from the model server key, which only the server has. */
function tokenSecret(): string {
  return process.env.TRYON_API_KEY?.trim() ?? "";
}

function cleanName(value: unknown): string {
  const name = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (!name) throw new ValidationError("Give your store a name.");
  if (name.length > STORE_LIMITS.nameMax) throw new ValidationError(`Keep the store name under ${STORE_LIMITS.nameMax} characters.`);
  return name;
}

function cleanDomains(value: unknown): string[] {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[\s,]+/) : [];
  const domains: string[] = [];
  for (const item of list) {
    if (typeof item !== "string" || !item.trim()) continue;
    const domain = normalizeDomain(item);
    if (!domain) throw new ValidationError(`"${item.slice(0, 80)}" is not a website address. Use the form shop.com.`);
    if (!domains.includes(domain)) domains.push(domain);
  }
  if (!domains.length) throw new ValidationError("Add the website address where your store runs, for example shop.com.");
  if (domains.length > STORE_LIMITS.domainsPerStore) throw new ValidationError(`Add at most ${STORE_LIMITS.domainsPerStore} addresses.`);
  return domains;
}

function parseId(id: string): ObjectId {
  if (!/^[a-f0-9]{24}$/.test(id)) throw new HttpError(404, "Store not found.");
  return new ObjectId(id);
}

async function storesCollection() {
  return (await getDb()).collection<StoreDoc>(collections.stores);
}

export async function listStores(ownerId: ObjectId): Promise<StoreDoc[]> {
  return (await storesCollection()).find({ ownerId }).sort({ createdAt: 1 }).toArray();
}

/** A store that belongs to this owner, or a 404 (never reveal other owners' stores). */
export async function getOwnedStore(ownerId: ObjectId, id: string): Promise<StoreDoc> {
  const store = await (await storesCollection()).findOne({ _id: parseId(id), ownerId });
  if (!store) throw new HttpError(404, "Store not found.");
  return store;
}

export async function createStore(ownerId: ObjectId, input: { name: unknown; domains: unknown }): Promise<StoreDoc> {
  const col = await storesCollection();
  if ((await col.countDocuments({ ownerId })) >= STORE_LIMITS.storesPerOwner) {
    throw new ValidationError(`You can add up to ${STORE_LIMITS.storesPerOwner} stores.`);
  }
  const now = new Date();
  const doc: Omit<StoreDoc, "_id"> = {
    ownerId,
    name: cleanName(input.name),
    domains: cleanDomains(input.domains),
    key: newStoreKey(),
    plan: "early_access",
    status: "active",
    createdAt: now,
    updatedAt: now,
  };
  const result = await col.insertOne(doc as StoreDoc);
  return { ...doc, _id: result.insertedId };
}

export async function updateStore(ownerId: ObjectId, id: string, input: { name?: unknown; domains?: unknown; status?: unknown }): Promise<StoreDoc> {
  const store = await getOwnedStore(ownerId, id);
  const set: Partial<StoreDoc> = { updatedAt: new Date() };
  if (input.name !== undefined) set.name = cleanName(input.name);
  if (input.domains !== undefined) set.domains = cleanDomains(input.domains);
  if (input.status !== undefined) {
    if (input.status !== "active" && input.status !== "paused") throw new ValidationError("Unknown status.");
    set.status = input.status;
  }
  await (await storesCollection()).updateOne({ _id: store._id }, { $set: set });
  return { ...store, ...set };
}

/** A new key; the old one stops working at once. */
export async function rotateStoreKey(ownerId: ObjectId, id: string): Promise<StoreDoc> {
  const store = await getOwnedStore(ownerId, id);
  const key = newStoreKey();
  await (await storesCollection()).updateOne({ _id: store._id }, { $set: { key, updatedAt: new Date() } });
  return { ...store, key };
}

export async function deleteStore(ownerId: ObjectId, id: string): Promise<void> {
  const store = await getOwnedStore(ownerId, id);
  if (store.stripeSubscriptionId && store.subscriptionStatus && !["canceled", "incomplete_expired"].includes(store.subscriptionStatus)) {
    throw new ValidationError("Cancel this store's plan first (Manage plan), then delete the store.");
  }
  await (await storesCollection()).deleteOne({ _id: store._id });
  await deleteStoreSales(store._id);
  await deleteStoreLeads(store._id);
}

/**
 * The try-on window calls this with the key from the widget and the website it was opened on.
 * Returns a signed token for the try-on request, or why the key cannot be used there.
 */
export async function checkStoreForEmbed(
  key: unknown,
  pageOrigin: string | null,
): Promise<{ ok: true; token: string; storeName: string; collectsEmails: boolean } | { ok: false; reason: "unknown_key" | "wrong_site" | "paused" }> {
  if (!looksLikeStoreKey(key)) return { ok: false, reason: "unknown_key" };
  const store = await (await storesCollection()).findOne({ key });
  if (!store) return { ok: false, reason: "unknown_key" };
  if (store.status !== "active") return { ok: false, reason: "paused" };
  if (!pageOrigin || !originMatchesDomains(pageOrigin, store.domains)) return { ok: false, reason: "wrong_site" };
  // Only stores with a Tryonclick dashboard can see collected emails (Shopify stores get theirs later).
  return { ok: true, token: issueStoreToken(store._id.toHexString(), tokenSecret()), storeName: store.name, collectsEmails: Boolean(store.ownerId) };
}

/** For the try-on API: the store behind a token, if it may still make try-ons this month. */
export async function storeForTryOn(token: unknown): Promise<{ store: StoreDoc } | { blocked: string } | null> {
  const id = readStoreToken(token, tokenSecret());
  if (!id) return null;
  const store = await (await storesCollection()).findOne({ _id: new ObjectId(id) });
  if (!store || store.status !== "active") return null;
  const plan = storePlans()[store.plan] ?? storePlans().early_access;
  if (plan.monthlyTryOns !== null && (await monthUsage(storeScope(id))) >= plan.monthlyTryOns) {
    return { blocked: "This store's try-ons for this month are used up. Please try again next month." };
  }
  return { store };
}

/** The store behind a store token from the try-on window (for "Email me this look"). */
export async function storeFromToken(token: unknown): Promise<StoreDoc | null> {
  const id = readStoreToken(token, tokenSecret());
  if (!id) return null;
  const store = await (await storesCollection()).findOne({ _id: new ObjectId(id) });
  return store && store.status === "active" ? store : null;
}

export async function findStoreById(id: string): Promise<StoreDoc | null> {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  return (await storesCollection()).findOne({ _id: new ObjectId(id) });
}

/**
 * The Shopify app: the shop's store, made the first time the owner opens the app and kept up to
 * date (name, addresses) each time after. Opening the app again after a reinstall turns it back on.
 */
export async function upsertShopifyStore(shop: string, input: { name: string; domains: string[] }): Promise<StoreDoc> {
  const col = await storesCollection();
  const domains: string[] = [];
  for (const item of input.domains) {
    const domain = normalizeDomain(item);
    if (domain && !domains.includes(domain) && domains.length < STORE_LIMITS.domainsPerStore) domains.push(domain);
  }
  if (!domains.length) throw new ValidationError("This shop has no usable web address.");
  const name = input.name.trim().replace(/\s+/g, " ").slice(0, STORE_LIMITS.nameMax) || shop;
  const now = new Date();
  const existing = await col.findOne({ shopifyShop: shop });
  if (existing) {
    const set = { name, domains, status: "active" as const, updatedAt: now };
    await col.updateOne({ _id: existing._id }, { $set: set });
    return { ...existing, ...set };
  }
  const doc: Omit<StoreDoc, "_id"> = {
    shopifyShop: shop,
    name,
    domains,
    key: newStoreKey(),
    plan: "early_access",
    status: "active",
    createdAt: now,
    updatedAt: now,
  };
  const result = await col.insertOne(doc as StoreDoc);
  return { ...doc, _id: result.insertedId };
}

export async function findShopifyStore(shop: string): Promise<StoreDoc | null> {
  return (await storesCollection()).findOne({ shopifyShop: shop });
}

/**
 * Shopify Billing decides the plan of a Shopify store: a paid plan while its subscription is active,
 * otherwise the free plan. Called on each visit to the app and when Shopify reports a change.
 */
export async function setShopifyPlan(shop: string, input: { plan: StorePlanId; subscriptionId: string | null; status: string | null }): Promise<void> {
  const set: Partial<StoreDoc> = { plan: input.plan, updatedAt: new Date() };
  const unset: Record<string, ""> = {};
  if (input.subscriptionId) set.shopifySubscriptionId = input.subscriptionId;
  else unset.shopifySubscriptionId = "";
  if (input.status) set.subscriptionStatus = input.status;
  else unset.subscriptionStatus = "";
  await (await storesCollection()).updateOne({ shopifyShop: shop }, { $set: set, ...(Object.keys(unset).length ? { $unset: unset } : {}) });
}

/** The app was removed: the button stops at once. The store is kept until Shopify asks us to delete the shop's data. */
export async function pauseShopifyStore(shop: string): Promise<void> {
  await (await storesCollection()).updateOne({ shopifyShop: shop }, { $set: { status: "paused", updatedAt: new Date() } });
}

/** Shopify's "shop/redact" message, 48 hours after the app is removed: delete the store and its try-on counts. */
export async function deleteShopifyStore(shop: string): Promise<void> {
  const col = await storesCollection();
  const store = await col.findOne({ shopifyShop: shop });
  if (!store) return;
  await col.deleteOne({ _id: store._id });
  await (await getDb()).collection(collections.usageDaily).deleteMany({ scope: storeScope(store._id.toHexString()) });
  await deleteStoreSales(store._id);
  await deleteStoreLeads(store._id);
}

/** For the Stripe webhook. */
export async function setStoreBilling(storeId: ObjectId, set: Partial<Pick<StoreDoc, "plan" | "stripeCustomerId" | "stripeSubscriptionId" | "subscriptionStatus">>): Promise<void> {
  await (await storesCollection()).updateOne({ _id: storeId }, { $set: { ...set, updatedAt: new Date() } });
}

export async function findStoreBySubscription(subscriptionId: string): Promise<StoreDoc | null> {
  return (await storesCollection()).findOne({ stripeSubscriptionId: subscriptionId });
}
