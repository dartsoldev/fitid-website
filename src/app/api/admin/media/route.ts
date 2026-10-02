import { assertSameOrigin, getClientIp, handle, json } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { ValidationError } from "@/lib/admin/auth/errors";
import { enforceRateLimit, RATE_LIMITS } from "@/lib/admin/auth/rate-limit";
import { listMedia, MEDIA_MAX_BYTES, uploadMedia } from "@/lib/admin/services/media";

export const GET = handle(async (request) => {
  await requirePermission("media.manage");
  const params = request.nextUrl.searchParams;
  return json(
    await listMedia({
      q: params.get("q") ?? undefined,
      page: Number(params.get("page") ?? 1) || 1,
      pageSize: Number(params.get("pageSize") ?? 24) || 24,
    }),
  );
});

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const actor = await requirePermission("media.manage");
  await enforceRateLimit(`upload:${getClientIp(request) ?? "unknown"}`, RATE_LIMITS.uploadPerIp);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MEDIA_MAX_BYTES * 1.2) throw new ValidationError("Upload is too large.");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new ValidationError("Expected multipart form data.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) throw new ValidationError("Choose an image file.", { file: "Required." });
  const title = typeof form.get("title") === "string" ? String(form.get("title")) : undefined;
  const alt = typeof form.get("alt") === "string" ? String(form.get("alt")) : undefined;

  const media = await uploadMedia(file, { title, alt }, actor, getClientIp(request));
  return json({ media }, { status: 201 });
});
