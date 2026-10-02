import { assertSameOrigin, getClientIp, handle, json, readJson } from "@/lib/admin/api";
import { resetPassword } from "@/lib/admin/services/auth";
import { resetPasswordSchema } from "@/lib/admin/validation";

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const input = await readJson(request, resetPasswordSchema);
  await resetPassword(input, { ip: getClientIp(request), userAgent: request.headers.get("user-agent") });
  return json({ ok: true });
});
