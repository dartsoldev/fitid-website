/**
 * Shopper emails for stores: the parts with no database, shared by the server and the tests.
 *
 * After their first picture, a shopper inside a store may type their email to get the picture
 * ("Email me this look"). It is never required. A second, separate box, unticked by default, asks
 * whether the store may send them news and offers; its exact wording and time are saved as proof.
 * Every email has an unsubscribe link.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { normalizeDomain, originMatchesDomains } from "./rules";

export const LEADS_PAGE_SIZE = 50;

/** A plain, reasonable email address (lower-cased), or null. */
export function cleanEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 6 || email.length > 254) return null;
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,63}$/.test(email) ? email : null;
}

export { marketingWording } from "./look-wording";

/** The product's full address on the store's website, only if it really is on one of the store's addresses. */
export function productLink(storeOrigin: string, page: string | null, domains: string[]): string | null {
  if (!originMatchesDomains(storeOrigin, domains)) return null;
  try {
    const url = new URL(page && page.startsWith("/") ? page : "/", storeOrigin);
    if (!normalizeDomain(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function signature(leadId: string, secret: string): string {
  return createHmac("sha256", `unsubscribe:${secret}`).update(leadId).digest("base64url").slice(0, 32);
}

/** The unsubscribe link's proof that it belongs to this email, so nobody can unsubscribe others. */
export function unsubscribeSignature(leadId: string, secret: string): string {
  return signature(leadId, secret);
}

export function checkUnsubscribe(leadId: unknown, sig: unknown, secret: string): string | null {
  if (typeof leadId !== "string" || !/^[a-f0-9]{24}$/.test(leadId) || typeof sig !== "string" || !secret) return null;
  const expected = Buffer.from(signature(leadId, secret));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given) ? leadId : null;
}

export interface LeadRow {
  email: string;
  marketing: boolean;
  consentText: string | null;
  consentAt: Date | null;
  productUrl: string | null;
  createdAt: Date;
  unsubscribedAt: Date | null;
}

/** One CSV cell, safe for spreadsheets (no formulas). */
function cell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** The dashboard's CSV download. */
export function leadsCsv(rows: LeadRow[]): string {
  const head = ["email", "marketing_consent", "consent_wording", "consent_time_utc", "product", "first_seen_utc", "unsubscribed_utc"];
  const lines = rows.map((row) =>
    [
      row.email,
      row.marketing && !row.unsubscribedAt ? "yes" : "no",
      row.marketing ? (row.consentText ?? "") : "",
      row.marketing && row.consentAt ? row.consentAt.toISOString() : "",
      row.productUrl ?? "",
      row.createdAt.toISOString(),
      row.unsubscribedAt ? row.unsubscribedAt.toISOString() : "",
    ]
      .map(cell)
      .join(","),
  );
  return [head.join(","), ...lines].join("\r\n") + "\r\n";
}

/** The dashboard search: part of an email address, safe to use in a database pattern. */
export function searchPattern(value: unknown): RegExp | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const text = value.trim().toLowerCase().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(text);
}
