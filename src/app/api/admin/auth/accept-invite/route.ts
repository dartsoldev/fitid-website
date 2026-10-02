import { assertSameOrigin, getClientIp, handle, json, readJson } from "@/lib/admin/api";
import { acceptInvitation } from "@/lib/admin/services/auth";
import { acceptInviteSchema } from "@/lib/admin/validation";

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const input = await readJson(request, acceptInviteSchema);
  await acceptInvitation(input, { ip: getClientIp(request), userAgent: request.headers.get("user-agent") });
  return json({ ok: true });
});
