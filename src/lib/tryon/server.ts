import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { HttpError, RateLimitError, ValidationError } from "@/lib/admin/auth/errors";
import { logger } from "@/lib/logger";
import { TRYON_MAX_SIDE, TRYON_MAX_UPLOAD_BYTES, TRYON_STORE_PER_DAY } from "./config";

/**
 * Server side of the public try-on demo.
 *
 * The browser only ever talks to this site (/api/tryon/*). These helpers
 * forward the work to the Tryonclick model server with a secret key that never
 * reaches the browser.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const isProd = process.env.NODE_ENV === "production";

function intFromEnv(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

/** Spending guards: the model runs on a paid GPU, so the demo is capped per visitor and overall. */
export const TRYON_LIMITS = {
  storeShopper: { limit: isProd ? TRYON_STORE_PER_DAY : 30, windowMs: DAY_MS },
  // The free try without an account is counted by a cookie on the device. Many phones share one
  // internet address, so the address only stops people who keep deleting the cookie.
  // Free tries without an account from one internet address a day: room for a few devices at home.
  guestPerIp: { limit: isProd ? 8 : 30, windowMs: DAY_MS },
  global: { limit: intFromEnv("TRYON_DEMO_GLOBAL_PER_DAY", 200), windowMs: DAY_MS },
  pollPerIp: { limit: 900, windowMs: 10 * 60 * 1000 },
  // Waking the GPU early (see warmUp in /api/tryon).
  warmPerIp: { limit: 4, windowMs: 10 * 60 * 1000 },
  warmGlobal: { limit: intFromEnv("TRYON_WARM_GLOBAL_PER_DAY", 100), windowMs: DAY_MS },
} as const;

/**
 * "Other colours": after a real (counted) try-on, the store widget may make a few
 * more pictures of the same shopper in the background, so switching colour is instant.
 * Those extra pictures do not use the visitor's free tries, so each real try-on comes
 * with a short-lived signed token that allows only a small number of them.
 */
export const TRYON_EXTRAS = { perTryOn: 3, windowMs: 10 * 60 * 1000 } as const;

/** Set when a device has used its free try-on. Its value is the job, so a failed picture can give the try back. */
export const FREE_TRY_COOKIE = "tryonclick_free_try";

/** The button also runs inside other shops' pages (an iframe), where only a "partitioned" cookie is kept. */
export const FREE_TRY_COOKIE_OPTIONS = {
  httpOnly: true,
  path: "/",
  maxAge: 365 * 24 * 60 * 60,
  ...(isProd ? { secure: true, sameSite: "none" as const, partitioned: true } : { sameSite: "lax" as const }),
};

function signExtra(payload: string): string {
  return createHmac("sha256", `tryon-extras:${process.env.TRYON_API_KEY ?? ""}`).update(payload).digest("base64url");
}

/** A token for the visitor at `ip`, valid for TRYON_EXTRAS.windowMs. */
export function issueExtrasToken(ip: string): string {
  const id = randomBytes(12).toString("base64url");
  const expires = Date.now() + TRYON_EXTRAS.windowMs;
  return `${id}.${expires}.${signExtra(`${id}.${expires}.${ip}`)}`;
}

/** Returns the token's id when it is genuine, unexpired and was issued to this visitor; otherwise null. */
export function readExtrasToken(token: unknown, ip: string): string | null {
  if (typeof token !== "string" || token.length > 200 || !process.env.TRYON_API_KEY) return null;
  const [id, expires, signature, ...rest] = token.split(".");
  if (!id || !expires || !signature || rest.length > 0 || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return null;
  const expected = Buffer.from(signExtra(`${id}.${expires}.${ip}`));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given) ? id : null;
}

export function tryOnConfigured(): boolean {
  return Boolean(process.env.TRYON_BASE_URL?.trim() && process.env.TRYON_API_KEY?.trim());
}

function modelServer(): { baseUrl: string; apiKey: string } {
  const baseUrl = process.env.TRYON_BASE_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.TRYON_API_KEY?.trim();
  if (!baseUrl || !apiKey) throw new HttpError(503, "The live demo is not available right now.");
  return { baseUrl, apiKey };
}

/** Call the model server. Network failures become a friendly 502. */
export async function modelFetch(path: string, init?: RequestInit & { timeoutMs?: number }): Promise<Response> {
  const { baseUrl, apiKey } = modelServer();
  const { timeoutMs = 60_000, ...rest } = init ?? {};
  try {
    return await fetch(`${baseUrl}${path}`, {
      ...rest,
      headers: { ...(rest.headers ?? {}), Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (error) {
    logger.error("tryon_model_unreachable", { path: path.split("/")[1], error });
    throw new HttpError(502, "The model server did not respond. Please try again in a moment.");
  }
}

/** Job ids come from the model server; anything else is rejected before it is used in a URL. */
const JOB_ID = /^[A-Za-z0-9_-]{8,80}$/;

export function assertJobId(id: string): string {
  if (!JOB_ID.test(id)) throw new HttpError(404, "Try-on not found.");
  return id;
}

/**
 * Validate an uploaded image and normalise it to an upright JPEG no larger
 * than TRYON_MAX_SIDE, returned as a data URL for the model server.
 */
export async function toModelImage(value: FormDataEntryValue | null, label: string): Promise<string> {
  if (!(value instanceof File) || value.size === 0) throw new ValidationError(`Add ${label}.`);
  if (value.size > TRYON_MAX_UPLOAD_BYTES) throw new ValidationError(`${capitalize(label)} is too large.`);
  try {
    const input = Buffer.from(await value.arrayBuffer());
    const jpeg = await sharp(input, { failOn: "error", limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: TRYON_MAX_SIDE, height: TRYON_MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 90 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    throw new ValidationError(`We could not read ${label}. Use a JPG, PNG or WebP image.`);
  }
}

/**
 * A garment given as a link (the store widget sends the product image URL).
 * The model server downloads it, so only plain public https addresses are let through:
 * no IP addresses, no local or internal names, no credentials, no odd ports.
 */
export function toGarmentUrl(value: FormDataEntryValue | null): string {
  const invalid = new ValidationError("We could not use this product image. Try another product.");
  if (typeof value !== "string" || value.length < 12 || value.length > 2000) throw invalid;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw invalid;
  }
  const host = url.hostname.toLowerCase();
  const publicName = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) && /[a-z]/.test(host.split(".").pop() ?? "");
  const internal = /(^|\.)(localhost|local|internal|lan|home|corp|intranet|test|invalid|example)$/.test(host);
  if (url.protocol !== "https:" || url.username || url.password || url.port || !publicName || internal) throw invalid;
  url.hash = "";
  return url.toString();
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim().slice(0, 64);
  return request.headers.get("x-real-ip")?.slice(0, 64) ?? "unknown";
}

/** The demo is only for this site's own pages: reject POSTs from other origins. */
export function assertSameSite(request: NextRequest): void {
  const origin = request.headers.get("origin") ?? request.headers.get("referer");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  let originHost = "";
  try {
    originHost = origin ? new URL(origin).host : "";
  } catch {
    originHost = "";
  }
  if (!originHost || originHost !== host) throw new HttpError(403, "Cross-origin request rejected.");
}

const NO_STORE = { "Cache-Control": "private, no-store" };

export function tryOnError(error: unknown, request: NextRequest): NextResponse {
  if (error instanceof RateLimitError) {
    return NextResponse.json({ error: error.message }, { status: 429, headers: { ...NO_STORE, "Retry-After": String(error.retryAfterSeconds) } });
  }
  if (error instanceof HttpError) {
    // A short machine-readable code lets the page offer the right button (for example "Sign in").
    const code = typeof (error.details as { code?: unknown } | undefined)?.code === "string" ? (error.details as { code: string }).code : undefined;
    return NextResponse.json({ error: error.message, ...(code ? { code } : {}) }, { status: error.status, headers: NO_STORE });
  }
  logger.error("tryon_unhandled", { path: request.nextUrl.pathname, error });
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500, headers: NO_STORE });
}

export function tryOnJson<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: NO_STORE });
}
