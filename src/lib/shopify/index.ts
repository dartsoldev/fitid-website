import "server-only";
import { HttpError } from "@/lib/admin/auth/errors";
import { logger } from "@/lib/logger";
import { storePlans, toPublicStore, upsertShopifyStore, type PublicStore } from "@/lib/stores";
import { monthUsage, storeScope } from "@/lib/usage";
import { KEY_METAFIELD, SHOPIFY_API_VERSION, verifySessionToken, type SessionClaims } from "./rules";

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
  currentAppInstallation { id }
}`;

const SET_KEY = `mutation TryonclickKey($metafields: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: $metafields) { userErrors { field message } }
}`;

export interface ShopifyAppState {
  shop: string;
  store: PublicStore;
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
    currentAppInstallation: { id: string };
  }>(shop, token, SHOP_QUERY);
  const domains = [info.shop.primaryDomain?.host, info.shop.myshopifyDomain, shop].filter((item): item is string => Boolean(item));
  const store = await upsertShopifyStore(shop, { name: info.shop.name, domains });
  const saved = await adminGraphql<{ metafieldsSet: { userErrors: { field: string[]; message: string }[] } }>(shop, token, SET_KEY, {
    metafields: [{ ownerId: info.currentAppInstallation.id, namespace: KEY_METAFIELD.namespace, key: KEY_METAFIELD.key, type: "single_line_text_field", value: store.key }],
  });
  if (saved.metafieldsSet.userErrors.length) {
    logger.warn("shopify_key_not_saved", { shop, errors: saved.metafieldsSet.userErrors });
    throw new HttpError(502, "We could not give your theme its key. Please reload the page.");
  }
  const plan = storePlans()[store.plan] ?? storePlans().early_access;
  return {
    shop,
    store: toPublicStore(store),
    tryOnsThisMonth: await monthUsage(storeScope(store._id.toHexString())),
    monthlyTryOns: plan.monthlyTryOns,
    themeEditorUrl: `https://${shop}/admin/themes/current/editor?template=product&addAppBlockId=${encodeURIComponent(`${requireConfig().apiKey}/try-on-button`)}&target=mainSection`,
  };
}
