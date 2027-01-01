/**
 * The free clothing markup calculator (/tools/clothing-markup-calculator): pure functions.
 * Markup is profit as a percent of COST. Margin is profit as a percent of PRICE.
 */
export interface MarkupResult {
  /** Product cost plus the extra costs for one item. */
  cost: number;
  price: number;
  profit: number;
  /** Percent, one decimal. */
  markupPercent: number;
  marginPercent: number;
}

export type MarkupError = "cost" | "extra" | "markup" | "price";

const MAX = 10_000_000;
const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;
const amount = (n: number) => Number.isFinite(n) && n >= 0 && n <= MAX;

/** Keystone pricing: the selling price is twice the cost. */
export const KEYSTONE_MARKUP = 100;

export const markupToMargin = (markup: number) => round1((markup / (100 + markup)) * 100);
/** Margin must be under 100: at 100% the cost would be nothing. */
export const marginToMarkup = (margin: number) => round1((margin / (100 - margin)) * 100);

function build(cost: number, price: number): MarkupResult {
  const profit = round2(price - cost);
  return { cost: round2(cost), price: round2(price), profit, markupPercent: round1((profit / cost) * 100), marginPercent: price > 0 ? round1((profit / price) * 100) : 0 };
}

/** Cost and a markup in, a selling price out. */
export function priceFromMarkup(input: { cost: number; extra?: number; markup: number }): MarkupResult | MarkupError {
  const extra = input.extra ?? 0;
  if (!amount(input.cost) || input.cost <= 0) return "cost";
  if (!amount(extra)) return "extra";
  if (!amount(input.markup) || input.markup > 10_000) return "markup";
  const cost = input.cost + extra;
  return build(cost, cost * (1 + input.markup / 100));
}

/** Cost and a selling price in, the markup and margin out. A price under cost gives a negative markup. */
export function markupFromPrice(input: { cost: number; extra?: number; price: number }): MarkupResult | MarkupError {
  const extra = input.extra ?? 0;
  if (!amount(input.cost) || input.cost <= 0) return "cost";
  if (!amount(extra)) return "extra";
  if (!amount(input.price) || input.price <= 0) return "price";
  return build(input.cost + extra, input.price);
}

/** Rows for the markup and margin chart: the page and the tests read the same list. */
export const CHART_MARKUPS = [20, 25, 30, 40, 50, 60, 75, 100, 120, 150, 200, 300] as const;
