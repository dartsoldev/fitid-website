import { assertSameOrigin, handle, json, readJson, type RouteContext } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { deleteMedia, updateMedia } from "@/lib/admin/services/media";
import { mediaUpdateSchema } from "@/lib/admin/validation";

type Ctx = RouteContext<{ id: string }>;

export const PATCH = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("media.manage");
  const { id } = await context.params;
  const input = await readJson(request, mediaUpdateSchema);
  return json({ media: await updateMedia(id, input, actor) });
});

export const DELETE = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("media.manage");
  const { id } = await context.params;
  await deleteMedia(id, actor);
  return json({ ok: true });
});
