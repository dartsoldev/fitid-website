import { NextResponse, type NextRequest } from "next/server";
import { handleStripeEvent, readBillingConfig, verifyStripeSignature, type StripeEvent } from "@/lib/billing";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

/**
 * Stripe calls this after a payment or a plan change. Not same-site (it comes from Stripe),
 * so the Stripe-Signature header is the only proof, and it is always checked first.
 */
export async function POST(request: NextRequest) {
  const { webhookSecret } = readBillingConfig();
  if (!webhookSecret) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const payload = await request.text();
  if (payload.length > 512_000) return NextResponse.json({ error: "too large" }, { status: 413 });
  if (!verifyStripeSignature(payload, request.headers.get("stripe-signature"), webhookSecret)) {
    logger.security("stripe_webhook_bad_signature", {});
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }
  let event: StripeEvent;
  try {
    event = JSON.parse(payload) as StripeEvent;
    if (typeof event.id !== "string" || typeof event.type !== "string" || !event.data?.object) throw new Error();
  } catch {
    return NextResponse.json({ error: "bad event" }, { status: 400 });
  }
  try {
    const outcome = await handleStripeEvent(event);
    logger.info("stripe_webhook", { type: event.type, outcome });
    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error("stripe_webhook_failed", { type: event.type, error });
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
