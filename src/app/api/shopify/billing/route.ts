import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { readSmallJson } from "@/lib/site-api";
import { changePlan, sessionFromRequest } from "@/lib/shopify";
import { tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/**
 * The Shopify app page's plan buttons: { plan } -> Shopify's approval page for a paid plan
 * ({ confirmationUrl }), or { confirmationUrl: null } when the change is already done.
 */
export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    const claims = sessionFromRequest(authorization);
    const limit = await rateLimiter.hit(`shopify:billing:${claims.shop}`, 20, 60 * 60 * 1000);
    if (!limit.ok) throw new HttpError(429, "Too many plan changes in a short time. Please try again later.");
    const body = await readSmallJson(request);
    return tryOnJson(await changePlan(authorization!.slice(7).trim(), claims, body.plan));
  } catch (error) {
    return tryOnError(error, request);
  }
}
