import { NextResponse, type NextRequest } from "next/server";

/**
 * Edge guard for the admin area (Next.js 16 `proxy`).
 *
 * This only checks that a session cookie exists and redirects to the login
 * page early; it is NOT the authorization layer. Every admin layout, page,
 * route handler and server action validates the session against the store
 * and checks permissions server-side (see lib/admin/auth/current.ts).
 */
const SESSION_COOKIE = "fitid_admin_session";

const PUBLIC_ADMIN_PATHS = [/^\/admin\/login$/, /^\/admin\/invite\/[^/]+$/, /^\/admin\/forgot-password$/, /^\/admin\/reset\/[^/]+$/];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin/");

  if (!isAdminPage && !isAdminApi) return NextResponse.next();

  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const isPublic = PUBLIC_ADMIN_PATHS.some((re) => re.test(pathname));

  let response: NextResponse;
  if (isAdminPage && !isPublic && !hasSession) {
    const login = request.nextUrl.clone();
    login.pathname = "/admin/login";
    // pathname is server-derived and always a same-origin path; still refuse anything odd.
    const safe = /^\/admin(\/[A-Za-z0-9._~/-]*)?$/.test(pathname) && !pathname.includes("//") ? pathname : "/admin";
    login.search = safe !== "/admin" ? `?next=${encodeURIComponent(safe)}` : "";
    response = NextResponse.redirect(login);
  } else if (isAdminPage && pathname === "/admin/login" && hasSession) {
    const dashboard = request.nextUrl.clone();
    dashboard.pathname = "/admin";
    dashboard.search = "";
    response = NextResponse.redirect(dashboard);
  } else {
    response = NextResponse.next();
  }

  // Never index the admin or its API, regardless of robots.txt.
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
