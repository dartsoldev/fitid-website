import { assertSameOrigin, getClientIp, handle, json } from "@/lib/admin/api";
import { getCurrentAdmin } from "@/lib/admin/auth/current";
import { logout } from "@/lib/admin/services/auth";

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const actor = await getCurrentAdmin();
  await logout(actor, { ip: getClientIp(request), userAgent: request.headers.get("user-agent") });
  return json({ ok: true });
});
