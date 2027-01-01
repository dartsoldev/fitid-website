import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { readSmallJson } from "@/lib/site-api";
import { unsubscribeLead } from "@/lib/stores/leads";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** The unsubscribe page's button: { l, s } from the email's link. */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    const body = await readSmallJson(request);
    const result = await unsubscribeLead(body.l, body.s);
    if (!result) throw new HttpError(404, "This unsubscribe link is not valid.");
    return tryOnJson({ unsubscribed: true, storeName: result.storeName });
  } catch (error) {
    return tryOnError(error, request);
  }
}
