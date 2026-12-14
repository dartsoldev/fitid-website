import { NextResponse, type NextRequest } from "next/server";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { clientIp } from "@/lib/tryon/server";
import { buildGoogleAuthUrl, newOAuthAttempt } from "@/lib/users/google";
import { googleCredentials, OAUTH_ATTEMPT_COOKIE } from "@/lib/users/session";

export const runtime = "nodejs";

function backToSignIn(request: NextRequest, error: string): NextResponse {
  const url = new URL("/sign-in", request.nextUrl.origin);
  url.searchParams.set("error", error);
  return NextResponse.redirect(url, { headers: { "Cache-Control": "private, no-store" } });
}

/** Step 1 of "Continue with Google": remember a one-time secret, then send the browser to Google. */
export async function GET(request: NextRequest) {
  const credentials = googleCredentials();
  if (!credentials) return backToSignIn(request, "not_configured");

  const limit = await rateLimiter.hit(`auth:google:start:${clientIp(request)}`, 20, 10 * 60 * 1000);
  if (!limit.ok) return backToSignIn(request, "too_many");

  const attempt = newOAuthAttempt(request.nextUrl.searchParams.get("next") ?? "");
  const redirectUri = `${request.nextUrl.origin}/api/auth/google/callback`;
  const response = NextResponse.redirect(buildGoogleAuthUrl({ clientId: credentials.clientId, redirectUri, attempt }), {
    headers: { "Cache-Control": "private, no-store" },
  });
  response.cookies.set(OAUTH_ATTEMPT_COOKIE, JSON.stringify(attempt), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 10 * 60,
  });
  return response;
}
