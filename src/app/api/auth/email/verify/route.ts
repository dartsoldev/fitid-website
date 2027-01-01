import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { grantCredits, SIGNUP_BONUS_CREDITS } from "@/lib/credits";
import { emailNewSignup, emailWelcome } from "@/lib/email/customer";
import { logger } from "@/lib/logger";
import { assertSameSite, clientIp, tryOnError, tryOnJson } from "@/lib/tryon/server";
import { checkSignInCode } from "@/lib/users/email-code";
import { cleanEmailCode, normalizeEmail } from "@/lib/users/email-code-rules";
import { safeNextPath } from "@/lib/users/google";
import { createUserSession, findOrCreateEmailUser } from "@/lib/users/session";

export const runtime = "nodejs";

/** "Sign up with email", step 2: check the code, then sign in (making the account the first time). */
export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    const body = (await request.json().catch(() => null)) as { email?: unknown; code?: unknown; next?: unknown } | null;
    const email = normalizeEmail(body?.email);
    const code = cleanEmailCode(body?.code);
    if (!email) throw new HttpError(400, "Please type a full email address, like name@example.com.");
    if (!code) throw new HttpError(400, "The code is 6 numbers. Please check it and try again.");
    if (!(await checkSignInCode(email, code, clientIp(request)))) throw new HttpError(400, "That code is not right. Please check it and try again.");

    const { user, isNew } = await findOrCreateEmailUser(email);
    if (user.status !== "active") throw new HttpError(403, "This account has been disabled. Contact support if you think that is a mistake.");
    if (isNew) {
      // Once per email address, even after the account is deleted and made again.
      const once = createHash("sha256").update(`tryonclick-signup-email:${email}`).digest("hex");
      const granted = await grantCredits(user._id, SIGNUP_BONUS_CREDITS, "signup_bonus", `signup:${once}`);
      emailWelcome(user, granted ? SIGNUP_BONUS_CREDITS : 0);
      emailNewSignup(user, granted ? SIGNUP_BONUS_CREDITS : 0);
    }
    await createUserSession(user);
    logger.info("user_signed_in", { userId: String(user._id), isNew, method: "email" });
    return tryOnJson({ next: safeNextPath(typeof body?.next === "string" ? body.next : undefined) });
  } catch (error) {
    return tryOnError(error, request);
  }
}
