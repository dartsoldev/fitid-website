import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { grantCredits, SIGNUP_BONUS_CREDITS } from "@/lib/credits";
import { emailNewSignup, emailWelcome } from "@/lib/email/customer";
import { logger } from "@/lib/logger";
import { clientIp } from "@/lib/tryon/server";
import { GOOGLE_TOKEN_URL, parseAttemptCookie, readGoogleIdToken } from "@/lib/users/google";
import { createUserSession, googleCredentials, OAUTH_ATTEMPT_COOKIE, upsertGoogleUser } from "@/lib/users/session";

export const runtime = "nodejs";

function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function finish(request: NextRequest, path: string, error?: string): NextResponse {
  const url = new URL(path, request.nextUrl.origin);
  if (error) url.searchParams.set("error", error);
  const response = NextResponse.redirect(url, { headers: { "Cache-Control": "private, no-store" } });
  response.cookies.set(OAUTH_ATTEMPT_COOKIE, "", { path: "/api/auth/google", maxAge: 0 });
  return response;
}

/** Step 2 of "Continue with Google": Google sends the browser back here with a one-time code. */
export async function GET(request: NextRequest) {
  const credentials = googleCredentials();
  if (!credentials) return finish(request, "/sign-in", "not_configured");

  const limit = await rateLimiter.hit(`auth:google:callback:${clientIp(request)}`, 20, 10 * 60 * 1000);
  if (!limit.ok) return finish(request, "/sign-in", "too_many");

  const params = request.nextUrl.searchParams;
  if (params.get("error")) return finish(request, "/sign-in", "cancelled");

  const attempt = parseAttemptCookie(request.cookies.get(OAUTH_ATTEMPT_COOKIE)?.value);
  const code = params.get("code");
  const state = params.get("state");
  if (!attempt || !code || !state || code.length > 2000 || !sameText(state, attempt.state)) {
    return finish(request, "/sign-in", "expired");
  }

  try {
    const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
        redirect_uri: `${request.nextUrl.origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
        code_verifier: attempt.verifier,
      }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    if (!tokenResponse.ok) {
      logger.error("google_token_exchange_failed", { status: tokenResponse.status });
      return finish(request, "/sign-in", "failed");
    }
    const tokens = (await tokenResponse.json()) as { id_token?: unknown };
    const profile = readGoogleIdToken(tokens.id_token, { clientId: credentials.clientId, nonce: attempt.nonce });

    const { user, isNew } = await upsertGoogleUser(profile);
    if (user.status !== "active") return finish(request, "/sign-in", "blocked");
    // Welcome bonus, once per account (the unique ref makes a repeat a no-op).
    // The ref is a one-way code of the Google account, so deleting and re-joining does not repeat it.
    if (isNew) {
      const once = createHash("sha256").update(`tryonclick-signup:${user.googleSub}`).digest("hex");
      const granted = await grantCredits(user._id, SIGNUP_BONUS_CREDITS, "signup_bonus", `signup:${once}`);
      emailWelcome(user, granted ? SIGNUP_BONUS_CREDITS : 0);
      emailNewSignup(user, granted ? SIGNUP_BONUS_CREDITS : 0);
    }
    await createUserSession(user);
    logger.info("user_signed_in", { userId: String(user._id), isNew });
    return finish(request, attempt.next);
  } catch (error) {
    logger.error("google_sign_in_failed", { error });
    return finish(request, "/sign-in", "failed");
  }
}
