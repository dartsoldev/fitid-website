import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { storePlanCheckout } from "@/lib/billing";
import { readSmallJson, requireUser } from "@/lib/site-api";
import { getOwnedStore } from "@/lib/stores";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** Start a monthly plan for one of my stores: { storeId, plan: "starter" | "growth" | "pro" } -> { url }. */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    const limit = await rateLimiter.hit(`billing:checkout:${user._id.toHexString()}`, 20, 60 * 60 * 1000);
    if (!limit.ok) throw new HttpError(429, "Too many attempts. Please try again later.");
    const body = await readSmallJson(request);
    const store = await getOwnedStore(user._id, String(body.storeId ?? ""));
    return tryOnJson({ url: await storePlanCheckout(user, store, body.plan, request.nextUrl.origin) });
  } catch (error) {
    return tryOnError(error, request);
  }
}
