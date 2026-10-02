import { assertSameOrigin, handle, json, readJson, type RouteContext } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { deleteRole, updateRole } from "@/lib/admin/services/roles";
import { roleSchema } from "@/lib/admin/validation";

type Ctx = RouteContext<{ id: string }>;

export const PATCH = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("team.edit");
  const { id } = await context.params;
  const input = await readJson(request, roleSchema.partial());
  await updateRole(id, input, actor);
  return json({ ok: true });
});

export const DELETE = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("team.edit");
  const { id } = await context.params;
  await deleteRole(id, actor);
  return json({ ok: true });
});
