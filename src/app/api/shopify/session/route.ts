import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { linkShop, sessionFromRequest } from "@/lib/shopify";
import { tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/**
 * The Shopify admin page calls this with App Bridge's session token. It makes or refreshes the
 * shop's Tryonclick store, gives the theme block its key, and returns what the page shows.
 */
export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    const claims = sessionFromRequest(authorization);
    const limit = await rateLimiter.hit(`shopify:session:${claims.shop}`, 60, 60 * 60 * 1000);
    if (!limit.ok) throw new HttpError(429, "Too many visits in a short time. Please try again later.");
    return tryOnJson(await linkShop(authorization!.slice(7).trim(), claims));
  } catch (error) {
    return tryOnError(error, request);
  }
}
