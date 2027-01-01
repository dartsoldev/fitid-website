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
  /** Big packs for heavy use, shown in their own row under the main three. */
  big?: boolean;
}

export const CREDIT_PACKS: readonly CreditPack[] = [
  { id: "mini", name: "Mini", credits: 15, priceCents: 199, note: "For a quick look at a few pieces" },
  { id: "standard", name: "Standard", credits: 60, priceCents: 699, note: "For one shopping trip", popular: true },
  { id: "plus", name: "Plus", credits: 100, priceCents: 999, note: "For a new season's wardrobe" },
  { id: "family", name: "Family", credits: 300, priceCents: 2400, note: "For families and regular shoppers", big: true },
  { id: "creator", name: "Creator", credits: 1000, priceCents: 6900, note: "For stylists and creators", big: true },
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
