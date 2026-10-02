import { assertSameOrigin, getClientIp, handle, json, readJson } from "@/lib/admin/api";
import { ensureBootstrapAdmin } from "@/lib/admin/auth/bootstrap";
import { login } from "@/lib/admin/services/auth";
import { loginSchema } from "@/lib/admin/validation";

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  await ensureBootstrapAdmin();
  const input = await readJson(request, loginSchema);
  await login(input, { ip: getClientIp(request), userAgent: request.headers.get("user-agent") });
  return json({ ok: true });
});
