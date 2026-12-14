import type { NextRequest } from "next/server";
import { readSmallJson, requireUser } from "@/lib/site-api";
import { deleteStore, toPublicStore, updateStore } from "@/lib/stores";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

/** Change the name, website addresses, or pause/resume: { name?, domains?, status? }. */
export async function PATCH(request: NextRequest, context: Ctx) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    const body = await readSmallJson(request);
    const store = await updateStore(user._id, (await context.params).id, { name: body.name, domains: body.domains, status: body.status });
    return tryOnJson({ store: toPublicStore(store) });
  } catch (error) {
    return tryOnError(error, request);
  }
}

export async function DELETE(request: NextRequest, context: Ctx) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    await deleteStore(user._id, (await context.params).id);
    return tryOnJson({ ok: true });
  } catch (error) {
    return tryOnError(error, request);
  }
}
