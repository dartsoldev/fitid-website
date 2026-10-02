import { assertSameOrigin, getClientIp, handle, json, readJson, type RouteContext } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { NotFoundError } from "@/lib/admin/auth/errors";
import { createResetLink, reinviteAdmin, setAdminStatus } from "@/lib/admin/services/admins";
import { adminStatusSchema } from "@/lib/admin/validation";

/**
 * POST /api/admin/users/:id/status      { status: "active" | "disabled" }   team.remove
 * POST /api/admin/users/:id/reinvite                                        team.invite
 * POST /api/admin/users/:id/reset-link                                      team.edit
 */
export const POST = handle<{ id: string; action: string }>(async (request, context: RouteContext<{ id: string; action: string }>) => {
  assertSameOrigin(request);
  const { id, action } = await context.params;
  const ip = getClientIp(request);

  switch (action) {
    case "status": {
      const actor = await requirePermission("team.remove");
      const { status } = await readJson(request, adminStatusSchema);
      await setAdminStatus(id, status, actor, ip);
      return json({ ok: true });
    }
    case "reinvite": {
      const actor = await requirePermission("team.invite");
      return json(await reinviteAdmin(id, actor, ip));
    }
    case "reset-link": {
      const actor = await requirePermission("team.edit");
      return json(await createResetLink(id, actor, ip));
    }
    default:
      throw new NotFoundError();
  }
});
