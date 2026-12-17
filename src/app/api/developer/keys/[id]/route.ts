import type { NextRequest } from "next/server";
import { deleteApiKey } from "@/lib/developer";
import { requireUser } from "@/lib/site-api";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** Delete a key. Anything still using it stops working at once. */
export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    await deleteApiKey(user._id, (await context.params).id);
    return tryOnJson({ ok: true });
  } catch (error) {
    return tryOnError(error, request);
  }
}
