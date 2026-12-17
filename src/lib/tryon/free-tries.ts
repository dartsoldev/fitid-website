import { TRYON_FREE_GUEST } from "./config";

/**
 * The free try-ons a device has used without an account, kept in one cookie as the
 * try-on ids joined with dots (ids are letters, digits, "-" and "_", so a dot is safe).
 * An older cookie holding a single id counts as one used try. No server-only imports.
 */
const ID = /^[A-Za-z0-9_-]{8,80}$/;

export function readFreeTries(value: string | undefined): string[] {
  if (!value) return [];
  return [...new Set(value.split(".").filter((id) => ID.test(id)))].slice(0, TRYON_FREE_GUEST);
}

export function freeTriesLeft(used: readonly string[]): number {
  return Math.max(0, TRYON_FREE_GUEST - used.length);
}

/** The cookie value after this try-on is counted. */
export function addFreeTry(used: readonly string[], id: string): string {
  return [...used.filter((other) => other !== id), id].slice(-TRYON_FREE_GUEST).join(".");
}

/** The cookie value after a failed free try-on is given back ("" means: remove the cookie). */
export function removeFreeTry(used: readonly string[], id: string): string {
  return used.filter((other) => other !== id).join(".");
}
