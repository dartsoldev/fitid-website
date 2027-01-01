import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/site-api";
import { getOwnedStore } from "@/lib/stores";
import { deleteLead } from "@/lib/stores/leads";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** Delete one shopper email (for example when the shopper asks). */
export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string; leadId: string }> }) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    const { id, leadId } = await context.params;
    const store = await getOwnedStore(user._id, id);
    await deleteLead(store._id, leadId);
    return tryOnJson({ deleted: true });
  } catch (error) {
    return tryOnError(error, request);
  }
}
