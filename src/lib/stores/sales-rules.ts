/**
 * "Sales after a try-on": the parts with no database, shared by the server and the tests.
 *
 * How it works:
 * - The store button gives each shopper a random id, kept in their browser on the store's own
 *   website. It is not a name, email or card: only a random string, so the same shopper can be
 *   recognised on the thank-you page.
 * - The button reports one "visit" per shopper per day. A finished try-on is recorded by our server.
 * - The thank-you page line reports the order: its number, total, currency and (optional) products.
 * - An order counts as "after a try-on" when the same shopper made a try-on at that store in the
 *   7 days before it, and as "bought what they tried" when one of its products is a page they tried.
 */

/** How long a try-on gets the credit for an order. */
export const ATTRIBUTION_DAYS = 7;
/** The window the dashboard shows. */
export const SALES_WINDOW_DAYS = 30;
/** The most product pages remembered per shopper, and accepted per order. */
export const MAX_PAGES = 20;

/** The widget's random shopper id. */
export function cleanVisitor(value: unknown): string | null {
  return typeof value === "string" && /^[A-Za-z0-9_-]{16,40}$/.test(value) ? value : null;
}

/** A product page, kept as its path only ("/products/blue-dress"), so it matches on any of the store's addresses. */
export function cleanPage(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim() || value.length > 500) return null;
  let path: string;
  try {
    path = new URL(value.trim(), "https://store.invalid").pathname;
  } catch {
    return null;
  }
  path = decodeURIComponentSafe(path).toLowerCase().replace(/\/+$/, "");
  return path && path !== "/" && path.length <= 300 ? path : null;
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** "/products/a, https://shop.com/products/b" -> ["/products/a", "/products/b"] */
export function cleanPages(value: unknown): string[] {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const pages: string[] = [];
  for (const item of list) {
    const page = cleanPage(item);
    if (page && !pages.includes(page) && pages.length < MAX_PAGES) pages.push(page);
  }
  return pages;
}

/** The store's own order number: letters, digits and a few signs, up to 64 characters. */
export function cleanOrderId(value: unknown): string | null {
  const text = typeof value === "number" && Number.isSafeInteger(value) ? String(value) : typeof value === "string" ? value.trim() : "";
  return /^[A-Za-z0-9#._:\-/]{1,64}$/.test(text) ? text : null;
}

/**
 * The order total in cents: "59.90", "1,299.00", 59.9 -> 5990, 129900, 5990.
 * Refuses negative, empty and absurd totals (over $1,000,000).
 */
export function parseTotalCents(value: unknown): number | null {
  let text = typeof value === "number" ? String(value) : typeof value === "string" ? value.trim() : "";
  text = text.replace(/[\s$€£,]/g, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(text)) return null;
  const cents = Math.round(Number(text) * 100);
  return cents >= 0 && cents <= 100_000_000 ? cents : null;
}

export function cleanCurrency(value: unknown): string {
  return typeof value === "string" && /^[A-Za-z]{3}$/.test(value.trim()) ? value.trim().toUpperCase() : "USD";
}

export interface TryOnMemory {
  /** The shopper's last try-on at this store. */
  triedAt?: Date | null;
  /** Product pages the shopper tried on at this store, newest last. */
  triedPages?: string[];
}

/** Did this order come after a try-on, and was a tried product in it? */
export function attributeOrder(memory: TryOnMemory | null, orderAt: Date, products: string[]): { afterTryOn: boolean; triedProduct: boolean } {
  const triedAt = memory?.triedAt;
  const afterTryOn = Boolean(triedAt && triedAt.getTime() <= orderAt.getTime() && orderAt.getTime() - triedAt.getTime() <= ATTRIBUTION_DAYS * 86_400_000);
  const tried = memory?.triedPages ?? [];
  return { afterTryOn, triedProduct: afterTryOn && products.some((page) => tried.includes(page)) };
}

export interface SalesNumbers {
  /** Shoppers who saw the store's button in the window. */
  visitors: number;
  /** Of them, shoppers who made a try-on. */
  triedVisitors: number;
  orders: number;
  ordersAfterTryOn: number;
  ordersWithTriedProduct: number;
  /** Shoppers who ordered, split by whether the order came after a try-on. */
  buyersAfterTryOn: number;
  buyersWithoutTryOn: number;
  /** Order totals after a try-on, per currency, in cents. */
  revenueAfterTryOn: { currency: string; cents: number }[];
}

/** Buying rate as a percentage with one decimal, or null when there are too few shoppers to say. */
export function buyingRate(buyers: number, shoppers: number): number | null {
  if (shoppers < 1) return null;
  return Math.round((Math.min(buyers, shoppers) / shoppers) * 1000) / 10;
}

/** The two rates the dashboard compares. */
export function compareRates(numbers: SalesNumbers): { withTryOn: number | null; withoutTryOn: number | null } {
  return {
    withTryOn: buyingRate(numbers.buyersAfterTryOn, numbers.triedVisitors),
    withoutTryOn: buyingRate(numbers.buyersWithoutTryOn, Math.max(0, numbers.visitors - numbers.triedVisitors)),
  };
}

/** The line for the store's thank-you (order confirmation) page. */
export function thankYouLine(scriptUrl: string, key: string): string {
  return `<script src="${scriptUrl}" data-key="${key}" data-order="ORDER_NUMBER" data-total="ORDER_TOTAL" data-currency="USD" data-products="PRODUCT_PAGE_LINKS" async></script>`;
}
