import { after, NextResponse, type NextRequest } from "next/server";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { logger } from "@/lib/logger";
import { cleanCurrency, cleanOrderId, cleanPages, cleanVisitor, parseTotalCents, recordOrder, recordVisit, storeForEvent } from "@/lib/stores/sales";
import { clientIp } from "@/lib/tryon/server";

export const runtime = "nodejs";

const MAX_BODY = 4096;

/** Always the same empty answer: the store's page does not wait for it or read it. */
function done(): NextResponse {
  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

/**
 * Reports from the store button on a store's own website (sent with navigator.sendBeacon):
 *   { key, type: "visit", visitor }                                  once per shopper per day
 *   { key, type: "order", visitor, order, total, currency, products } from the thank-you page
 * Only accepted from one of the store's own web addresses. Never holds names, emails or cards.
 */
export async function POST(request: NextRequest) {
  const raw = await request.text().catch(() => "");
  if (!raw || raw.length > MAX_BODY) return done();
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return done();
  }
  const limit = await rateLimiter.hit(`store-events:${clientIp(request)}`, 60, 60 * 60 * 1000);
  if (!limit.ok) return done();
  const storeId = await storeForEvent(body.key, request.headers.get("origin"));
  if (!storeId) return done();
  const visitor = cleanVisitor(body.visitor);

  if (body.type === "visit" && visitor) {
    after(() => recordVisit(storeId, visitor).catch((error) => logger.error("store_visit_failed", { error })));
  } else if (body.type === "order") {
    const orderId = cleanOrderId(body.order);
    const totalCents = parseTotalCents(body.total);
    // A line pasted without filling in the order number and total is ignored.
    if (orderId && orderId !== "ORDER_NUMBER" && totalCents !== null) {
      const input = { orderId, visitor, totalCents, currency: cleanCurrency(body.currency), products: cleanPages(body.products) };
      after(() => recordOrder(storeId, input).catch((error) => logger.error("store_order_failed", { error })));
    }
  }
  return done();
}
