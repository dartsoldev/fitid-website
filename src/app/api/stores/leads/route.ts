import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { emailConfigured } from "@/lib/email/mailer";
import { readSmallJson } from "@/lib/site-api";
import { storeFromToken } from "@/lib/stores";
import { cleanEmail, productLink, saveLeadAndSendLook } from "@/lib/stores/leads";
import { cleanPage } from "@/lib/stores/sales-rules";
import { assertJobId, assertSameSite, clientIp, modelFetch, tryOnError, tryOnJson } from "@/lib/tryon/server";

export const runtime = "nodejs";

/**
 * "Email me this look", from the try-on window inside a store:
 *   { storeToken, jobId, email, marketing, storeOrigin, page } -> { sent }
 * Sends the shopper their picture and saves the address for the store, with the marketing
 * answer they gave (unticked unless they ticked it).
 */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    if (!emailConfigured()) throw new HttpError(503, "Email is not available right now.");
    const limit = await rateLimiter.hit(`store-leads:${clientIp(request)}`, 10, 60 * 60 * 1000);
    if (!limit.ok) throw new HttpError(429, "Too many emails in a short time. Please try again later.");
    const body = await readSmallJson(request);
    const email = cleanEmail(body.email);
    if (!email) throw new HttpError(400, "Please check the email address.");
    const store = await storeFromToken(body.storeToken);
    if (!store || !store.ownerId) throw new HttpError(403, "This store does not collect emails.");
    const jobId = assertJobId(String(body.jobId ?? ""));
    // Only a picture that really exists can be sent.
    const status = await modelFetch(`/status/${jobId}`, { timeoutMs: 15_000 }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if ((status as { status?: string } | null)?.status !== "completed") throw new HttpError(404, "This picture is no longer available.");
    const origin = typeof body.storeOrigin === "string" ? body.storeOrigin : "";
    const result = await saveLeadAndSendLook({
      storeId: store._id,
      storeName: store.name,
      email,
      marketing: body.marketing === true,
      productUrl: productLink(origin, cleanPage(body.page), store.domains),
      jobId,
    });
    if (!result.sent) throw new HttpError(502, "We could not send the email. Please try again later.");
    return tryOnJson({ sent: true });
  } catch (error) {
    return tryOnError(error, request);
  }
}
