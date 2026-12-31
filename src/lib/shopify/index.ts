import "server-only";
import { HttpError } from "@/lib/admin/auth/errors";
import { logger } from "@/lib/logger";
import { findShopifyStore, isPaidPlan, PAID_PLAN_IDS, setShopifyPlan, storePlans, toPublicStore, upsertShopifyStore, type PaidPlanId, type PublicStore, type StorePlanId } from "@/lib/stores";
import { monthUsage, storeScope } from "@/lib/usage";
import { billingReturnUrl, KEY_METAFIELD, planFromSubscriptions, SHOPIFY_API_VERSION, shopifyPlanName, verifySessionToken, type SessionClaims, type ShopifySubscription } from "./rules";

export * from "./rules";

/** The app's Client ID and secret, from the Shopify Partner dashboard (Vercel settings, never in code). */
export function shopifyConfig(): { apiKey: string; secret: string } | null {
  const apiKey = process.env.SHOPIFY_API_KEY?.trim() ?? "";
  const secret = process.env.SHOPIFY_API_SECRET?.trim() ?? "";
  return apiKey && secret ? { apiKey, secret } : null;
}

function requireConfig(): { apiKey: string; secret: string } {
  const config = shopifyConfig();
  if (!config) throw new HttpError(503, "The Shopify app is not set up on this server yet.");
  return config;
}

/**
 * Where a shop's Admin API lives. Local tests point this at a fake Shopify on this computer;
 * the override is ignored on the live site.
 */
function adminOrigin(shop: string): string {
  const fake = process.env.NODE_ENV !== "production" ? process.env.SHOPIFY_TEST_ADMIN_ORIGIN?.trim() : "";
  return fake ? `${fake.replace(/\/$/, "")}/${shop}` : `https://${shop}`;
}

/** Check App Bridge's session token from the Authorization header. */
export function sessionFromRequest(authorization: string | null): SessionClaims {
  const config = requireConfig();
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  const claims = verifySessionToken(token, config.apiKey, config.secret);
  if (!claims) throw new HttpError(401, "Please open Tryonclick from your Shopify admin.");
  return claims;
}

/**
 * Swap the session token for an access token ("token exchange"). The access token is used for this
 * one request only and is never saved, so there is no Shopify secret in our database to leak.
 */
async function accessToken(shop: string, sessionToken: string): Promise<string> {
  const config = requireConfig();
  const response = await fetch(`${adminOrigin(shop)}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: config.apiKey,
      client_secret: config.secret,
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: sessionToken,
      subject_token_type: "urn:ietf:params:oauth:token-type:id_token",
      requested_token_type: "urn:shopify:params:oauth:token-type:offline-access-token",
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await response.json().catch(() => null)) as { access_token?: unknown } | null;
  if (!response.ok || typeof data?.access_token !== "string") {
    logger.warn("shopify_token_exchange_failed", { shop, status: response.status });
    throw new HttpError(502, "Shopify did not let us in. Please reload the page.");
  }
  return data.access_token;
}

async function adminGraphql<T>(shop: string, token: string, query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const response = await fetch(`${adminOrigin(shop)}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await response.json().catch(() => null)) as { data?: T; errors?: unknown } | null;
  if (!response.ok || !data?.data) {
    logger.warn("shopify_graphql_failed", { shop, status: response.status, errors: data?.errors });
    throw new HttpError(502, "Shopify did not answer. Please reload the page.");
  }
  return data.data;
}

const SHOP_QUERY = `query TryonclickShop {
  shop { name myshopifyDomain primaryDomain { host } }
  currentAppInstallation { id activeSubscriptions { id name status } }
}`;

const SET_KEY = `mutation TryonclickKey($metafields: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: $metafields) { userErrors { field message } }
}`;

export interface ShopifyPlanOption {
  id: StorePlanId;
  name: string;
  priceCents: number;
  monthlyTryOns: number | null;
  current: boolean;
}

export interface ShopifyAppState {
  shop: string;
  store: PublicStore;
  plans: ShopifyPlanOption[];
  tryOnsThisMonth: number;
  monthlyTryOns: number | null;
  /** Opens the theme editor on a product page with our block ready to add. */
  themeEditorUrl: string;
}

/**
 * The admin page opened: make or refresh the shop's Tryonclick store and give the theme block its key.
 * Runs on every visit, so a new shop name or web address is picked up by itself.
 */
export async function linkShop(sessionToken: string, claims: SessionClaims): Promise<ShopifyAppState> {
  const { shop } = claims;
  const token = await accessToken(shop, sessionToken);
  const info = await adminGraphql<{
    shop: { name: string; myshopifyDomain: string; primaryDomain: { host: string } | null };
    currentAppInstallation: { id: string; activeSubscriptions: ShopifySubscription[] };
  }>(shop, token, SHOP_QUERY);
  const domains = [info.shop.primaryDomain?.host, info.shop.myshopifyDomain, shop].filter((item): item is string => Boolean(item));
  let store = await upsertShopifyStore(shop, { name: info.shop.name, domains });
  // Shopify's bill is the truth: a paid plan only while its subscription is active.
  const paid = planFromSubscriptions(info.currentAppInstallation.activeSubscriptions ?? []);
  const plan: StorePlanId = paid ? paid.plan : "early_access";
  if (store.plan !== plan || store.shopifySubscriptionId !== paid?.subscription.id) {
    await setShopifyPlan(shop, { plan, subscriptionId: paid?.subscription.id ?? null, status: paid ? "active" : null });
    store = { ...store, plan, shopifySubscriptionId: paid?.subscription.id };
  }
  const saved = await adminGraphql<{ metafieldsSet: { userErrors: { field: string[]; message: string }[] } }>(shop, token, SET_KEY, {
    metafields: [{ ownerId: info.currentAppInstallation.id, namespace: KEY_METAFIELD.namespace, key: KEY_METAFIELD.key, type: "single_line_text_field", value: store.key }],
  });
  if (saved.metafieldsSet.userErrors.length) {
    logger.warn("shopify_key_not_saved", { shop, errors: saved.metafieldsSet.userErrors });
    throw new HttpError(502, "We could not give your theme its key. Please reload the page.");
  }
  const plans = storePlans();
  const current = plans[store.plan] ?? plans.early_access;
  return {
    shop,
    store: toPublicStore(store),
    plans: (["early_access", ...PAID_PLAN_IDS] as StorePlanId[]).map((id) => ({
      id,
      name: plans[id].name,
      priceCents: plans[id].priceCents,
      monthlyTryOns: plans[id].monthlyTryOns,
      current: id === store.plan,
    })),
    tryOnsThisMonth: await monthUsage(storeScope(store._id.toHexString())),
    monthlyTryOns: current.monthlyTryOns,
    themeEditorUrl: `https://${shop}/admin/themes/current/editor?template=product&addAppBlockId=${encodeURIComponent(`${requireConfig().apiKey}/try-on-button`)}&target=mainSection`,
  };
}

/**
 * Test charges cost nothing and are needed on development stores and during Shopify's review.
 * Set SHOPIFY_BILLING_TEST=false in Vercel only when the app is approved and real shops pay.
 */
function testCharges(): boolean {
  return process.env.SHOPIFY_BILLING_TEST?.trim().toLowerCase() !== "false";
}

const CREATE_SUBSCRIPTION = `mutation TryonclickPlan($name: String!, $returnUrl: URL!, $test: Boolean, $lineItems: [AppSubscriptionLineItemInput!]!) {
  appSubscriptionCreate(name: $name, returnUrl: $returnUrl, test: $test, lineItems: $lineItems) {
    confirmationUrl
    userErrors { field message }
  }
}`;

const CANCEL_SUBSCRIPTION = `mutation TryonclickCancel($id: ID!) {
  appSubscriptionCancel(id: $id) { userErrors { field message } }
}`;

const ACTIVE_SUBSCRIPTIONS = `query TryonclickSubscriptions { currentAppInstallation { activeSubscriptions { id name status } } }`;

/**
 * Change plan. A paid plan returns Shopify's approval page: the owner approves the charge there, and
 * Shopify sends them back to the app, which then reads the new subscription. Choosing the free plan
 * cancels the paid subscription at once (Shopify credits the unused days to the shop).
 */
export async function changePlan(sessionToken: string, claims: SessionClaims, plan: unknown): Promise<{ confirmationUrl: string | null }> {
  const { shop } = claims;
  if (plan !== "early_access" && !isPaidPlan(plan)) throw new HttpError(400, "Unknown plan.");
  const token = await accessToken(shop, sessionToken);
  const active = await adminGraphql<{ currentAppInstallation: { activeSubscriptions: ShopifySubscription[] } }>(shop, token, ACTIVE_SUBSCRIPTIONS);
  const paid = planFromSubscriptions(active.currentAppInstallation.activeSubscriptions ?? []);

  if (plan === "early_access") {
    if (paid) {
      const result = await adminGraphql<{ appSubscriptionCancel: { userErrors: { message: string }[] } }>(shop, token, CANCEL_SUBSCRIPTION, { id: paid.subscription.id });
      if (result.appSubscriptionCancel.userErrors.length) {
        logger.warn("shopify_cancel_failed", { shop, errors: result.appSubscriptionCancel.userErrors });
        throw new HttpError(502, "Shopify did not cancel the plan. Please try again.");
      }
    }
    await setShopifyPlan(shop, { plan: "early_access", subscriptionId: null, status: null });
    return { confirmationUrl: null };
  }

  const chosen: PaidPlanId = plan;
  if (paid?.plan === chosen) return { confirmationUrl: null };
  const price = storePlans()[chosen].priceCents / 100;
  // A new subscription replaces the old one once the owner approves it.
  const result = await adminGraphql<{ appSubscriptionCreate: { confirmationUrl: string | null; userErrors: { message: string }[] } }>(shop, token, CREATE_SUBSCRIPTION, {
    name: shopifyPlanName(chosen),
    returnUrl: billingReturnUrl(shop, requireConfig().apiKey),
    test: testCharges(),
    lineItems: [{ plan: { appRecurringPricingDetails: { price: { amount: price.toFixed(2), currencyCode: "USD" }, interval: "EVERY_30_DAYS" } } }],
  });
  const created = result.appSubscriptionCreate;
  if (created.userErrors.length || !created.confirmationUrl) {
    logger.warn("shopify_subscription_failed", { shop, errors: created.userErrors });
    throw new HttpError(502, "Shopify did not start the plan. Please try again.");
  }
  return { confirmationUrl: created.confirmationUrl };
}

/** The "app_subscriptions/update" message: keep the store's plan in step even if the owner never reopens the app. */
export async function applySubscriptionUpdate(shop: string, payload: unknown): Promise<void> {
  const sub = (payload as { app_subscription?: { admin_graphql_api_id?: unknown; name?: unknown; status?: unknown } } | null)?.app_subscription;
  if (!sub || typeof sub.admin_graphql_api_id !== "string" || typeof sub.name !== "string" || typeof sub.status !== "string") return;
  const update = { id: sub.admin_graphql_api_id, name: sub.name, status: sub.status.toUpperCase() };
  const paid = planFromSubscriptions([update]);
  if (paid) {
    await setShopifyPlan(shop, { plan: paid.plan, subscriptionId: update.id, status: "active" });
    return;
  }
  // Only a change to the subscription we hold can end the paid plan (an old, replaced one cannot).
  const store = await findShopifyStore(shop);
  if (store?.shopifySubscriptionId === update.id) await setShopifyPlan(shop, { plan: "early_access", subscriptionId: null, status: null });
}
