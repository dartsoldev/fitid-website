import type { NextRequest } from "next/server";
import { HttpError, RateLimitError, ValidationError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { logger } from "@/lib/logger";
import { TRYON_AUTO, TRYON_CATEGORIES, TRYON_PHOTO_TYPES } from "@/lib/tryon/config";
import { assertSameSite, clientIp, modelFetch, toGarmentUrl, toModelImage, tryOnError, tryOnJson, TRYON_LIMITS } from "@/lib/tryon/server";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Quality passes the model makes per image (server allows 10 to 50, its own default is 30).
 * 20 measured about 22 s instead of 30 s with no visible quality loss on our test photos.
 */
const TRYON_STEPS = 20;

const categories = new Set<string>([TRYON_AUTO, ...TRYON_CATEGORIES.map((c) => c.value)]);
const photoTypes = new Set<string>([TRYON_AUTO, ...TRYON_PHOTO_TYPES.map((c) => c.value)]);

/**
 * Start a try-on. Body: multipart form with `person`, then either `garment` (an image file)
 * or `garmentUrl` (a public https link, used by the store widget), and optional
 * `category`, `photoType` (default "auto").
 */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new ValidationError("Send the two images as a form upload.");
    }

    const category = String(form.get("category") ?? TRYON_AUTO);
    const photoType = String(form.get("photoType") ?? TRYON_AUTO);
    if (!categories.has(category) || !photoTypes.has(photoType)) throw new ValidationError("Choose a garment type.");

    const [person, garment] = await Promise.all([
      toModelImage(form.get("person"), "your photo"),
      form.has("garmentUrl") ? toGarmentUrl(form.get("garmentUrl")) : toModelImage(form.get("garment"), "the garment photo"),
    ]);

    // Count the attempt only once the input is valid, so a bad upload does not use up a free try.
    const ip = clientIp(request);
    const mine = await rateLimiter.hit(`tryon:ip:${ip}`, TRYON_LIMITS.perIp.limit, TRYON_LIMITS.perIp.windowMs);
    if (!mine.ok) {
      logger.security("tryon_ip_limit", { ip });
      throw new HttpError(429, "You have used today's free try-ons. Come back tomorrow, or get the Tryonist app for more.");
    }
    const everyone = await rateLimiter.hit("tryon:global", TRYON_LIMITS.global.limit, TRYON_LIMITS.global.windowMs);
    if (!everyone.ok) {
      logger.security("tryon_global_limit", {});
      throw new RateLimitError(everyone.retryAfterSeconds);
    }

    const response = await modelFetch("/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ person_image: person, garment_image: garment, category, garment_photo_type: photoType, num_timesteps: TRYON_STEPS }),
    });
    if (!response.ok) {
      logger.error("tryon_submit_failed", { status: response.status });
      throw new HttpError(502, "The model server could not start this try-on. Please try again.");
    }
    const data = (await response.json()) as { id?: unknown };
    if (typeof data.id !== "string") throw new HttpError(502, "The model server sent an unexpected reply.");

    return tryOnJson({ id: data.id, remaining: mine.remaining }, 202);
  } catch (error) {
    return tryOnError(error, request);
  }
}
