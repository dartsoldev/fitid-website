import { NextResponse, type NextRequest } from "next/server";
import { logger } from "@/lib/logger";
import { applySubscriptionUpdate, cleanShopDomain, shopifyConfig, verifyWebhook } from "@/lib/shopify";
import { deleteShopifyStore, pauseShopifyStore } from "@/lib/stores";

export const runtime = "nodejs";

/**
 * Messages from Shopify (listed in shopify.app.toml):
 * - app/uninstalled: the owner removed the app. The button stops at once.
 * - app_subscriptions/update: a paid plan was approved, cancelled, frozen or ended. The store's plan follows.
 * - shop/redact: 48 hours later, Shopify asks us to delete the shop's data. We delete its store.
 * - customers/data_request and customers/redact: we keep no Shopify customer data (shoppers'
 *   try-on photos are not linked to Shopify customers), so there is nothing to send or delete.
 */
export async function POST(request: NextRequest) {
  const config = shopifyConfig();
  const raw = await request.text();
  if (!config || !verifyWebhook(raw, request.headers.get("x-shopify-hmac-sha256"), config.secret)) {
    return NextResponse.json({ error: "Bad signature." }, { status: 401 });
  }
  const topic = request.headers.get("x-shopify-topic") ?? "";
  const shop = cleanShopDomain(request.headers.get("x-shopify-shop-domain"));
  if (!shop) return NextResponse.json({ ok: true });
  try {
    if (topic === "app/uninstalled") await pauseShopifyStore(shop);
    else if (topic === "app_subscriptions/update") await applySubscriptionUpdate(shop, JSON.parse(raw));
    else if (topic === "shop/redact") await deleteShopifyStore(shop);
    logger.info("shopify_webhook", { topic, shop });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("shopify_webhook_failed", { topic, shop, error });
    // Shopify sends it again later when we answer with an error.
    return NextResponse.json({ error: "Try again later." }, { status: 500 });
  }
}
