import { assertSameOrigin, getClientIp, handle, json, readJson } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { inviteAdmin, listAdmins } from "@/lib/admin/services/admins";
import { inviteAdminSchema } from "@/lib/admin/validation";

export const GET = handle(async () => {
  const actor = await requirePermission("team.view");
  return json({ admins: await listAdmins(actor) });
});

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const actor = await requirePermission("team.invite");
  const input = await readJson(request, inviteAdminSchema);
  const result = await inviteAdmin(input, actor, getClientIp(request));
  return json(result, { status: 201 });
});
