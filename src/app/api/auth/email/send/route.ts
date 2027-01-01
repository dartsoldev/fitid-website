import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { assertSameSite, clientIp, tryOnError, tryOnJson } from "@/lib/tryon/server";
import { sendSignInCode } from "@/lib/users/email-code";
import { normalizeEmail } from "@/lib/users/email-code-rules";

export const runtime = "nodejs";

/** "Sign up with email", step 1: email a 6-digit code to the address. */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
    const email = normalizeEmail(body?.email);
    if (!email) throw new HttpError(400, "Please type a full email address, like name@example.com.");
    await sendSignInCode(email, clientIp(request));
    return tryOnJson({ sent: true });
  } catch (error) {
    return tryOnError(error, request);
  }
}
