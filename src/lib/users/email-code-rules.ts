import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

/**
 * "Sign up with email": the shopper types their email and we send a 6-digit code.
 * No passwords are kept. These rules have no server-only imports, so they can be unit tested.
 */

/** How long a code works. */
export const EMAIL_CODE_TTL_MS = 10 * 60 * 1000;
/** Wrong guesses allowed for one code before it stops working. */
export const EMAIL_CODE_MAX_ATTEMPTS = 5;
/** How soon the same email can ask for a new code. */
export const EMAIL_CODE_RESEND_MS = 30 * 1000;

/** Lower-case and trimmed, or null when it does not look like an email address. */
export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 6 || email.length > 254) return null;
  // One @, something before it, a dot in the part after it, and no spaces or angle brackets.
  if (!/^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/.test(email)) return null;
  if (email.split("@")[1]!.split(".").some((part) => part.length === 0)) return null;
  return email;
}

/** A random 6-digit code, with leading zeros kept ("004521"). */
export function newEmailCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/** Only digits; spaces and dashes a person may type are ignored. Null unless exactly 6 digits. */
export function cleanEmailCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const digits = value.replace(/[\s-]/g, "");
  return /^\d{6}$/.test(digits) ? digits : null;
}

/** What is stored instead of the code itself, tied to the email so one code cannot unlock another address. */
export function hashEmailCode(email: string, code: string, salt: string): string {
  return createHmac("sha256", salt).update(`${email}\n${code}`).digest("hex");
}

export function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
