// Types only: the plan prices are passed in by the page, because stores/rules is server code (node:crypto).
import type { StorePlan } from "@/lib/stores/rules";

/**
 * The free try-on ROI calculator (/tools/virtual-try-on-roi-calculator): pure functions.
 * All money is US dollars for one month. Nothing here promises a result: the calculator
 * shows what a try-on tool must bring to pay for itself, and what the store owner's OWN
 * guess would be worth.
 */
export interface RoiInput {
  /** Visitors to product pages in the month. */
  visitors: number;
  /** Orders in the month. */
  orders: number;
  /** Average order value, in dollars. */
  orderValue: number;
  /** Profit on an order after the product, shipping and fees, 0 to 100 percent. */
  marginPercent: number;
  /** Share of product page visitors who use try-on, 0 to 100 percent. */
  usePercent: number;
  /** Set to use the store's own tool price instead of a Tryonclick plan. */
  ownCost?: number;
  /** The owner's guess: extra orders as a percent of current orders. */
  extraOrdersPercent?: number;
  /** Orders returned today, 0 to 100 percent. Needed only for the returns part. */
  returnPercent?: number;
  /** What one return costs the store, in dollars. */
  costPerReturn?: number;
  /** The owner's guess: share of today's returns that would not happen, 0 to 100 percent. */
  fewerReturnsPercent?: number;
}

export type RoiError = "visitors" | "orders" | "orderValue" | "marginPercent" | "usePercent" | "ownCost" | "extraOrdersPercent" | "returnPercent" | "costPerReturn" | "fewerReturnsPercent";

/** Shoppers who try one item often try another: the same assumption as our pricing guide. */
export const PICTURES_PER_SHOPPER = 2;
export const DEFAULT_USE_PERCENT = 3;

const MAX = 100_000_000;
const amount = (n: number | undefined) => n === undefined || (Number.isFinite(n) && n >= 0 && n <= MAX);
const percent = (n: number | undefined, max = 100) => n === undefined || (Number.isFinite(n) && n >= 0 && n <= max);

/** The first field that needs fixing, or null. */
export function checkRoiInput(input: RoiInput): RoiError | null {
  if (!amount(input.visitors) || input.visitors < 1) return "visitors";
  if (!amount(input.orders) || input.orders < 1) return "orders";
  if (!amount(input.orderValue) || input.orderValue <= 0) return "orderValue";
  if (!percent(input.marginPercent) || input.marginPercent <= 0) return "marginPercent";
  if (!percent(input.usePercent) || input.usePercent <= 0) return "usePercent";
  if (!amount(input.ownCost)) return "ownCost";
  if (!percent(input.extraOrdersPercent, 1000)) return "extraOrdersPercent";
  if (!percent(input.returnPercent)) return "returnPercent";
  if (!amount(input.costPerReturn)) return "costPerReturn";
  if (!percent(input.fewerReturnsPercent)) return "fewerReturnsPercent";
  return null;
}

export function estimateTryOns(visitors: number, usePercent: number): number {
  return Math.round(visitors * (usePercent / 100) * PICTURES_PER_SHOPPER);
}

/** What a plan costs in dollars for this many try-ons, with the price of extras. */
export function planCost(plan: StorePlan, tryOns: number): number {
  const extras = Math.max(0, tryOns - (plan.monthlyTryOns ?? 0));
  return (plan.priceCents + extras * plan.extraCents) / 100;
}

/** The cheapest paid Tryonclick plan for this many try-ons a month. */
export function cheapestPlan(tryOns: number, plans: readonly StorePlan[]): { plan: StorePlan; cost: number } {
  return plans.map((plan) => ({ plan, cost: planCost(plan, tryOns) })).reduce((best, next) => (next.cost < best.cost ? next : best));
}

export interface RoiResult {
  tryOns: number;
  /** Null when the store typed its own tool price. */
  plan: StorePlan | null;
  /** Dollars a month for the tool. */
  cost: number;
  profitPerOrder: number;
  /** Whole extra orders a month needed to cover the cost. */
  breakEvenOrders: number;
  /** The same, as a percent of current orders (one decimal). */
  breakEvenPercent: number;
  /** Present only when the owner gave at least one guess. */
  guess: {
    extraOrders: number;
    extraProfit: number;
    returnsAvoided: number;
    returnsSaved: number;
    gain: number;
    /** Gain minus the cost of the tool. Negative means a loss. */
    net: number;
    /** Net as a percent of the cost. Null when the tool is free. */
    roiPercent: number | null;
  } | null;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function calculateRoi(input: RoiInput, plans: readonly StorePlan[]): RoiResult {
  const tryOns = estimateTryOns(input.visitors, input.usePercent);
  const picked = input.ownCost === undefined ? cheapestPlan(tryOns, plans) : null;
  const cost = picked ? picked.cost : (input.ownCost as number);
  const profitPerOrder = input.orderValue * (input.marginPercent / 100);
  const breakEvenOrders = cost === 0 ? 0 : Math.ceil(cost / profitPerOrder - 1e-9);

  const hasOrders = input.extraOrdersPercent !== undefined && input.extraOrdersPercent > 0;
  const hasReturns = input.fewerReturnsPercent !== undefined && input.fewerReturnsPercent > 0 && input.returnPercent !== undefined && input.costPerReturn !== undefined;
  let guess: RoiResult["guess"] = null;
  if (hasOrders || hasReturns) {
    const extraOrders = hasOrders ? input.orders * (input.extraOrdersPercent! / 100) : 0;
    const extraProfit = extraOrders * profitPerOrder;
    const returnsAvoided = hasReturns ? input.orders * (input.returnPercent! / 100) * (input.fewerReturnsPercent! / 100) : 0;
    const returnsSaved = returnsAvoided * (hasReturns ? input.costPerReturn! : 0);
    const gain = extraProfit + returnsSaved;
    const net = gain - cost;
    guess = { extraOrders: round1(extraOrders), extraProfit, returnsAvoided: round1(returnsAvoided), returnsSaved, gain, net, roiPercent: cost > 0 ? Math.round((net / cost) * 100) : null };
  }

  return { tryOns, plan: picked?.plan ?? null, cost, profitPerOrder, breakEvenOrders, breakEvenPercent: round1((breakEvenOrders / input.orders) * 100), guess };
}
