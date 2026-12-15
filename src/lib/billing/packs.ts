/**
 * Credit packs shoppers can buy. Change a price or size here and the whole site,
 * Stripe's checkout page and the receipts follow. No server-only imports.
 */
export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  /** US dollars, in cents. */
  priceCents: number;
  note: string;
  popular?: boolean;
}

export const CREDIT_PACKS: readonly CreditPack[] = [
  { id: "small", name: "Small", credits: 60, priceCents: 500, note: "Good for one shopping trip" },
  { id: "popular", name: "Popular", credits: 150, priceCents: 900, note: "Good for a new season's wardrobe", popular: true },
  { id: "large", name: "Large", credits: 400, priceCents: 1900, note: "Good for regular shoppers and families" },
];

export function findPack(id: unknown): CreditPack | null {
  return CREDIT_PACKS.find((pack) => pack.id === id) ?? null;
}

export function formatMoney(cents: number, currency = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/** "6¢": what one picture costs in this pack, rounded up so it is never understated. */
export function perTryOn(pack: Pick<CreditPack, "credits" | "priceCents">): string {
  return `${Math.ceil((pack.priceCents / pack.credits) * 10) / 10}¢`;
}
