/**
 * The free return rate calculator (/tools/return-rate-calculator): pure functions.
 * All money is in one currency of the store owner's choice, for one month.
 */
export interface ReturnInput {
  /** Orders (or items) sold in the month. */
  sold: number;
  /** How many of those came back. */
  returned: number;
  /** What the store pays for each return: the label, packing, checking, lost card fees. */
  costPerReturn: number;
  /** What the store paid for the product. Not the selling price. */
  productCost: number;
  /** Share of returned items that cannot be sold again, 0 to 100. */
  lostPercent: number;
}

export interface ReturnResult {
  /** Percent, one decimal. */
  rate: number;
  handling: number;
  lostStock: number;
  monthly: number;
  yearly: number;
  /** Average cost of one return. */
  perReturn: number;
  /** Saved each month if one return in ten did not happen. */
  tenthSaved: number;
}

export type ReturnError = "sold" | "returned" | "costPerReturn" | "productCost" | "lostPercent";

const MAX = 10_000_000;
const fine = (n: number) => Number.isFinite(n) && n >= 0 && n <= MAX;

/** The first field that needs fixing, or null. */
export function checkReturnInput(input: ReturnInput): ReturnError | null {
  if (!fine(input.sold) || input.sold < 1) return "sold";
  if (!fine(input.returned) || input.returned > input.sold) return "returned";
  if (!fine(input.costPerReturn)) return "costPerReturn";
  if (!fine(input.productCost)) return "productCost";
  if (!fine(input.lostPercent) || input.lostPercent > 100) return "lostPercent";
  return null;
}

export function calculateReturns(input: ReturnInput): ReturnResult {
  const { sold, returned, costPerReturn, productCost, lostPercent } = input;
  const handling = returned * costPerReturn;
  const lostStock = returned * (lostPercent / 100) * productCost;
  const monthly = handling + lostStock;
  return {
    rate: Math.round((returned / sold) * 1000) / 10,
    handling,
    lostStock,
    monthly,
    yearly: monthly * 12,
    perReturn: returned ? monthly / returned : 0,
    tenthSaved: monthly / 10,
  };
}
