import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodType } from "zod";
import { logger } from "@/lib/logger";
import { ForbiddenError, HttpError, RateLimitError, UnauthorizedError, ValidationError } from "./auth/errors";
import { enforceRateLimit, RATE_LIMITS } from "./auth/rate-limit";

/**
 * Shared helpers for /api/admin route handlers: consistent JSON errors,
 * body validation, CSRF origin checks, per-IP mutation rate limits, no-store
 * caching and client IP extraction.
 */

export type RouteContext<P extends Record<string, string> = Record<string, string>> = { params: Promise<P> };

type Handler<P extends Record<string, string>> = (request: NextRequest, context: RouteContext<P>) => Promise<Response>;

const NO_STORE = "private, no-store";

export function handle<P extends Record<string, string> = Record<string, string>>(fn: Handler<P>): Handler<P> {
  return async (request, context) => {
    try {
      if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
        await enforceRateLimit(`admin:mutation:${getClientIp(request) ?? "unknown"}`, RATE_LIMITS.adminMutationPerIp);
      }
      const response = await fn(request, context);
      response.headers.set("Cache-Control", NO_STORE);
      return response;
    } catch (error) {
      return errorResponse(error, request);
    }
  };
}

export function errorResponse(error: unknown, request?: NextRequest): NextResponse {
  const path = request?.nextUrl.pathname;
  const ip = request ? getClientIp(request) : null;

  if (error instanceof RateLimitError) {
    logger.security("rate_limited", { path, ip, retryAfter: error.retryAfterSeconds });
    return NextResponse.json({ error: error.message }, { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds), "Cache-Control": NO_STORE } });
  }
  if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
    logger.security(error instanceof UnauthorizedError ? "unauthorized" : "forbidden", { path, ip, message: error.message });
  }
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message, details: error.details ?? undefined }, { status: error.status, headers: { "Cache-Control": NO_STORE } });
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: "Invalid input.", details: flattenZod(error) }, { status: 400, headers: { "Cache-Control": NO_STORE } });
  }
  logger.error("api_unhandled", { path, ip, error });
  return NextResponse.json({ error: "Something went wrong." }, { status: 500, headers: { "Cache-Control": NO_STORE } });
}

export function flattenZod(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const MAX_JSON_BYTES = 1_000_000;

export async function readJson<T>(request: NextRequest, schema: ZodType<T>): Promise<T> {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_JSON_BYTES) throw new ValidationError("Request body is too large.");
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new ValidationError("Request body must be JSON.");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ValidationError("Invalid input.", flattenZod(parsed.error));
  return parsed.data;
}

/**
 * CSRF guard for cookie-authenticated state changes: the request must carry
 * an Origin (or Referer) whose host matches this host. Browsers always send
 * Origin on cross-site POSTs, so a mismatch or absence is rejected.
 */
export function assertSameOrigin(request: NextRequest): void {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return;
  const origin = request.headers.get("origin") ?? request.headers.get("referer");
  if (!origin) throw new HttpError(403, "Missing Origin header.");
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new HttpError(403, "Invalid Origin header.");
  }
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  if (originHost !== host) {
    logger.security("csrf_rejected", { path: request.nextUrl.pathname, originHost, host });
    throw new HttpError(403, "Cross-origin request rejected.");
  }
}

export function getClientIp(request: NextRequest): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim().slice(0, 64);
  return request.headers.get("x-real-ip")?.slice(0, 64) ?? null;
}

export function json<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}
