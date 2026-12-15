import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { creditsCheckout } from "@/lib/billing";
import { readSmallJson, requireUser } from "@/lib/site-api";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** Start buying a pack of credits. Body: { pack }. Returns { url } of Stripe's checkout page. */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    const limit = await rateLimiter.hit(`billing:checkout:${user._id.toHexString()}`, 20, 60 * 60 * 1000);
    if (!limit.ok) throw new HttpError(429, "Too many attempts. Please try again later.");
    const { pack } = await readSmallJson(request);
    return tryOnJson({ url: await creditsCheckout(user, pack, request.nextUrl.origin) });
  } catch (error) {
    return tryOnError(error, request);
  }
}
