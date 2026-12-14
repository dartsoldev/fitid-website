import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { readSmallJson, requireUser } from "@/lib/site-api";
import { createStore, listStores, toPublicStore } from "@/lib/stores";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** My stores. */
export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    return tryOnJson({ stores: (await listStores(user._id)).map(toPublicStore) });
  } catch (error) {
    return tryOnError(error, request);
  }
}

/** Add a store: { name, domains } -> the new store with its key. */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    const limit = await rateLimiter.hit(`stores:create:${user._id.toHexString()}`, 10, 60 * 60 * 1000);
    if (!limit.ok) throw new HttpError(429, "Too many new stores in a short time. Please try again later.");
    const body = await readSmallJson(request);
    const store = await createStore(user._id, { name: body.name, domains: body.domains });
    return tryOnJson({ store: toPublicStore(store) }, 201);
  } catch (error) {
    return tryOnError(error, request);
  }
}
