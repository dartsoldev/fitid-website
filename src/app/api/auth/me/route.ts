import type { NextRequest } from "next/server";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";
import { emailSignInConfigured } from "@/lib/users/email-code";
import { currentUser, deleteUserAccount, googleSignInConfigured, toPublicUser } from "@/lib/users/session";
import { HttpError } from "@/lib/admin/auth/errors";
import { emailAccountDeleted } from "@/lib/email/customer";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

/** Who is signed in (used by the header button). Never cached. */
export async function GET(request: NextRequest) {
  try {
    const user = await currentUser();
    const google = googleSignInConfigured();
    const email = emailSignInConfigured();
    return tryOnJson({ user: user ? toPublicUser(user) : null, signInAvailable: google || email, google, email });
  } catch (error) {
    return tryOnError(error, request);
  }
}

/** Delete my account. */
export async function DELETE(request: NextRequest) {
  try {
    assertSameSite(request);
    const user = await currentUser();
    if (!user) throw new HttpError(401, "You are not signed in.");
    await deleteUserAccount(user);
    emailAccountDeleted(user);
    logger.info("user_deleted_account", { userId: String(user._id) });
    return tryOnJson({ ok: true });
  } catch (error) {
    return tryOnError(error, request);
  }
}
