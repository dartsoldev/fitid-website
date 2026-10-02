import { assertSameOrigin, getClientIp, handle, json, readJson, type RouteContext } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { revokeAdmin, updateAdmin } from "@/lib/admin/services/admins";
import { updateAdminSchema } from "@/lib/admin/validation";

type Ctx = RouteContext<{ id: string }>;

export const PATCH = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("team.edit");
  const { id } = await context.params;
  const input = await readJson(request, updateAdminSchema);
  await updateAdmin(id, input, actor, getClientIp(request));
  return json({ ok: true });
});

export const DELETE = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("team.remove");
  const { id } = await context.params;
  await revokeAdmin(id, actor, getClientIp(request));
  return json({ ok: true });
});
