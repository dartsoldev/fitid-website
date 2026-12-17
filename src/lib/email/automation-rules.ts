/**
 * Rules for the automatic "running low on credits" email. No server-only imports.
 * The admin turns it on or off and picks the number in Admin → Settings.
 */
export const LOW_CREDITS_DEFAULT = 5;
export const LOW_CREDITS_MAX = 50;
/** At most one "running low" email in this long, however often the balance dips. */
export const LOW_CREDITS_GAP_MS = 7 * 24 * 60 * 60 * 1000;

export interface EmailAutomation {
  /** Send "you are running low" when a shopper's credits fall to `lowCreditsAt` or fewer (but not zero). */
  lowCreditsOn: boolean;
  lowCreditsAt: number;
}

export const DEFAULT_EMAIL_AUTOMATION: EmailAutomation = { lowCreditsOn: true, lowCreditsAt: LOW_CREDITS_DEFAULT };

/** The number typed in the settings form, or null when it is not a whole number from 1 to LOW_CREDITS_MAX. */
export function parseLowCreditsAt(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d{1,2}$/.test(value.trim())) return null;
  const at = Number(value.trim());
  return at >= 1 && at <= LOW_CREDITS_MAX ? at : null;
}

/** Whether a balance is "running low": above zero (zero has its own email) and at or under the line. */
export function isLowBalance(credits: number, settings: EmailAutomation): boolean {
  return settings.lowCreditsOn && credits > 0 && credits <= settings.lowCreditsAt;
}
