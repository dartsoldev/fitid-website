import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { createApiKey } from "@/lib/developer";
import { readSmallJson, requireUser } from "@/lib/site-api";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** Make an API key: { name, mode } -> the key, shown this one time. */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    const user = await requireUser();
    const limit = await rateLimiter.hit(`apikeys:create:${user._id.toHexString()}`, 20, 60 * 60 * 1000);
    if (!limit.ok) throw new HttpError(429, "Too many new keys in a short time. Please try again later.");
    const body = await readSmallJson(request);
    return tryOnJson(await createApiKey(user._id, { name: body.name, mode: body.mode }), 201);
  } catch (error) {
    return tryOnError(error, request);
  }
}
