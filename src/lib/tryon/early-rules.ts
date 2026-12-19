/**
 * "Early pictures": on our own pages the picture starts while the shopper is still looking, so
 * most of the wait is over when they press Generate. These are the rules that keep it cheap and
 * fair. No server-only imports, so the tests and the try-on screen can use them.
 */

/** The shopper rests on a photo + garment this long before we start. Quick browsing costs nothing. */
export const EARLY_REST_MS = 1500;

/** An early picture can be used for this long. */
export const EARLY_USABLE_MS = 60 * 60 * 1000;

/** A visitor with an unused early picture gets no other one for this long. */
export const EARLY_SLOT_MS = 24 * 60 * 60 * 1000;

/** There is one GPU and it works first come, first served: no early picture this soon after any other start. */
export const EARLY_QUIET_MS = 12_000;

/** Early pictures stop for the month once the estimated AI bill reaches this. Normal try-ons go on. */
export const EARLY_MONTH_BUDGET_USD = 20;

/** The most one picture costs: the AI server wakes for it alone and stays awake 2 minutes after. */
export const PICTURE_COST_USD = 0.035;

/** Estimated AI bill so far this month, from our own counts: every try-on, plus early pictures nobody asked for. */
export function estimatedMonthUsd(counts: { tryOns: number; earlyStarted: number; earlyUsed: number }): number {
  return (counts.tryOns + Math.max(0, counts.earlyStarted - counts.earlyUsed)) * PICTURE_COST_USD;
}

export function earlyBudgetLeft(counts: { tryOns: number; earlyStarted: number; earlyUsed: number }): boolean {
  return estimatedMonthUsd(counts) + PICTURE_COST_USD <= EARLY_MONTH_BUDGET_USD;
}

/** How long to wait before asking "is it ready?" again: calm at first, quick once the picture is nearly due. */
export function pollDelay(waitedMs: number): number {
  if (waitedMs < 6_000) return 1000;
  if (waitedMs < 25_000) return 400;
  return 1000;
}
