import { assertSameOrigin, handle, json, readJson } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { createRole, listRoles } from "@/lib/admin/services/roles";
import { roleSchema } from "@/lib/admin/validation";

export const GET = handle(async () => {
  await requirePermission("team.view");
  return json({ roles: await listRoles() });
});

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const actor = await requirePermission("team.edit");
  const input = await readJson(request, roleSchema);
  return json({ role: await createRole(input, actor) }, { status: 201 });
});
