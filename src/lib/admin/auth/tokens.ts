import "server-only";
import { createHash, randomBytes } from "node:crypto";

/** 256-bit URL-safe random token. Only its hash is ever stored. */
export function generateToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const SESSION_IDLE_MS = 4 * 60 * 60 * 1000; // 4 hours idle
export const SESSION_ABSOLUTE_MS = 24 * 60 * 60 * 1000; // 24 hours hard cap
export const INVITE_TTL_MS = 72 * 60 * 60 * 1000; // 3 days
export const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour
