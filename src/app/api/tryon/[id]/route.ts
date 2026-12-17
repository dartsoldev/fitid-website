import type { NextRequest } from "next/server";
import { HttpError, RateLimitError } from "@/lib/admin/auth/errors";
import { localRateLimiter } from "@/lib/admin/auth/rate-limit";
import { refundCreditForJob } from "@/lib/credits";
import { TRYON_CATEGORIES, TRYON_PHOTO_TYPES, type TryOnStatusResponse } from "@/lib/tryon/config";
import { readFreeTries, removeFreeTry } from "@/lib/tryon/free-tries";
import { assertJobId, clientIp, FREE_TRY_COOKIE, FREE_TRY_COOKIE_OPTIONS, modelFetch, tryOnError, tryOnJson, TRYON_LIMITS } from "@/lib/tryon/server";

export const runtime = "nodejs";

const FAILURES: Record<string, string> = {
  invalid_image: "The model could not use one of the photos. Try a clear, front-facing photo and a clean garment image.",
  expired: "This try-on has expired. Please generate it again.",
};

/** Poll a try-on started with POST /api/tryon. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const id = assertJobId((await context.params).id);
    const polls = await localRateLimiter.hit(`tryon:poll:${clientIp(request)}`, TRYON_LIMITS.pollPerIp.limit, TRYON_LIMITS.pollPerIp.windowMs);
    if (!polls.ok) throw new RateLimitError(polls.retryAfterSeconds);

    const response = await modelFetch(`/status/${id}`, { timeoutMs: 30_000 });
    if (response.status === 404) throw new HttpError(404, "Try-on not found.");
    if (!response.ok) throw new HttpError(502, "The model server did not answer. Still trying…");

    const data = (await response.json()) as {
      status?: string;
      seconds?: number;
      error_code?: string;
      category?: string;
      garment_photo_type?: string;
    };
    let body: TryOnStatusResponse;
    if (data.status === "completed") {
      body = {
        status: "completed",
        imageUrl: `/api/tryon/${id}/image`,
        seconds: typeof data.seconds === "number" ? data.seconds : undefined,
        category: TRYON_CATEGORIES.find((c) => c.value === data.category)?.value,
        photoType: TRYON_PHOTO_TYPES.find((c) => c.value === data.garment_photo_type)?.value,
      };
    } else if (data.status === "failed") {
      // If a credit paid for this picture, give it back (only once per job). "expired" is not a
      // failure: the picture was made, and the AI server has forgotten it since.
      if (data.error_code !== "expired") await refundCreditForJob(id);
      body = { status: "failed", error: FAILURES[data.error_code ?? ""] ?? "The try-on could not be generated. Please try again with different photos." };
    } else {
      body = { status: "processing" };
    }
    const reply = tryOnJson(body);
    // One of the device's free try-ons failed: give it back.
    const freeUsed = readFreeTries(request.cookies.get(FREE_TRY_COOKIE)?.value);
    if (body.status === "failed" && data.error_code !== "expired" && freeUsed.includes(id)) {
      const rest = removeFreeTry(freeUsed, id);
      if (rest) reply.cookies.set(FREE_TRY_COOKIE, rest, FREE_TRY_COOKIE_OPTIONS);
      else reply.cookies.set(FREE_TRY_COOKIE, "", { ...FREE_TRY_COOKIE_OPTIONS, maxAge: 0 });
    }
    return reply;
  } catch (error) {
    return tryOnError(error, request);
  }
}
