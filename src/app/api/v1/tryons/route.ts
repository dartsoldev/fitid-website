import type { NextRequest } from "next/server";
import { ValidationError } from "@/lib/admin/auth/errors";
import { apiError, apiJson, readApiImage, readIdempotencyKey, requireApiKey, startApiTryOn } from "@/lib/developer";
import { readSmallJson } from "@/lib/site-api";
import { TRYON_AUTO, TRYON_CATEGORIES, TRYON_PHOTO_TYPES } from "@/lib/tryon/config";

export const runtime = "nodejs";
export const maxDuration = 60;

const categories = new Set<unknown>([TRYON_AUTO, ...TRYON_CATEGORIES.map((c) => c.value)]);
const photoTypes = new Set<unknown>([TRYON_AUTO, ...TRYON_PHOTO_TYPES.map((c) => c.value)]);

/** The hosting limit for one request is 4.5 MB. */
const MAX_JSON = 4_400_000;

async function readFields(request: NextRequest): Promise<Record<string, unknown>> {
  if (request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data")) {
    try {
      return Object.fromEntries((await request.formData()).entries());
    } catch {
      throw new ValidationError("The form upload could not be read.");
    }
  }
  return readSmallJson(request, MAX_JSON);
}

/** POST /api/v1/tryons: start a picture. JSON or a form upload. Replies 202 with the picture's id. */
export async function POST(request: NextRequest) {
  try {
    const caller = await requireApiKey(request);
    const idempotencyKey = readIdempotencyKey(request.headers.get("idempotency-key"));
    if (idempotencyKey === false) throw new ValidationError("Idempotency-Key must be 1 to 100 plain characters without spaces.");
    const fields = await readFields(request);
    const { category = TRYON_AUTO, garment_photo_type: photoType = TRYON_AUTO, test_result: testResult = "completed" } = fields;
    if (!categories.has(category)) throw new ValidationError(`"category" must be one of: ${[...categories].join(", ")}.`);
    if (!photoTypes.has(photoType)) throw new ValidationError(`"garment_photo_type" must be one of: ${[...photoTypes].join(", ")}.`);
    if (testResult !== "completed" && testResult !== "failed") throw new ValidationError('"test_result" must be "completed" or "failed".');

    const [person, garment] = await Promise.all([
      readApiImage(fields.person_image, "person_image"),
      readApiImage(fields.garment_image, "garment_image"),
    ]);
    const { job, repeated } = await startApiTryOn(
      caller,
      { person, garment, category: String(category), photoType: String(photoType), idempotencyKey, testResult },
      request.nextUrl.origin,
    );
    return apiJson(job, repeated ? 200 : 202, { Location: `/api/v1/tryons/${job.id}` });
  } catch (error) {
    return apiError(error, request);
  }
}
