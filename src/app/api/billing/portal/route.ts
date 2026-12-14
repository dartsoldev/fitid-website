import type { NextRequest } from "next/server";
import { billingPortal } from "@/lib/billing";
import { readSmallJson, requireUser } from "@/lib/site-api";
import { getOwnedStore } from "@/lib/stores";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** Open Stripe's page to change card, switch or cancel a store's plan: { storeId } -> { url }. */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    const body = await readSmallJson(request);
    const store = await getOwnedStore(user._id, String(body.storeId ?? ""));
    return tryOnJson({ url: await billingPortal(store, request.nextUrl.origin) });
  } catch (error) {
    return tryOnError(error, request);
  }
}
