import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/site-api";
import { rotateStoreKey, toPublicStore } from "@/lib/stores";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** Make a new key. The old key stops working at once, so the line on the store must be updated. */
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    const store = await rotateStoreKey(user._id, (await context.params).id);
    return tryOnJson({ store: toPublicStore(store) });
  } catch (error) {
    return tryOnError(error, request);
  }
}
