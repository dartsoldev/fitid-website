import { assertSameOrigin, getClientIp, handle, json, readJson } from "@/lib/admin/api";
import { requestPasswordReset } from "@/lib/admin/services/auth";
import { forgotPasswordSchema } from "@/lib/admin/validation";
import { isEmailDeliveryConfigured } from "@/lib/email";

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const { email } = await readJson(request, forgotPasswordSchema);
  await requestPasswordReset(email, { ip: getClientIp(request), userAgent: request.headers.get("user-agent") });
  // Identical response whether or not the account exists.
  return json({ ok: true, delivery: isEmailDeliveryConfigured() ? "email" : "none" });
});
