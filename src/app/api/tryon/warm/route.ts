import type { NextRequest } from "next/server";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { assertSameSite, clientIp, modelFetch, tryOnConfigured, tryOnError, tryOnJson, TRYON_LIMITS } from "@/lib/tryon/server";

export const runtime = "nodejs";

/**
 * Wake the AI server before the shopper presses Generate. After a quiet time it needs
 * 30 seconds or more to start, so starting it while they choose a photo hides most of that wait.
 *
 * Waking costs GPU time, so it is limited per visitor and per day. It is only a head start:
 * any failure here is ignored, and the try-on itself still works.
 */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    if (!tryOnConfigured()) return tryOnJson({ ok: false });
    const mine = await rateLimiter.hit(`tryon:warm:ip:${clientIp(request)}`, TRYON_LIMITS.warmPerIp.limit, TRYON_LIMITS.warmPerIp.windowMs);
    if (!mine.ok) return tryOnJson({ ok: false });
    const everyone = await rateLimiter.hit("tryon:warm:global", TRYON_LIMITS.warmGlobal.limit, TRYON_LIMITS.warmGlobal.windowMs);
    if (!everyone.ok) return tryOnJson({ ok: false });
    const response = await modelFetch("/warm", { method: "POST", timeoutMs: 10_000 }).catch(() => null);
    return tryOnJson({ ok: Boolean(response?.ok) });
  } catch (error) {
    return tryOnError(error, request);
  }
}
