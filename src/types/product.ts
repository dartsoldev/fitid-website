/**
 * Honest availability states used across integration, pricing and product
 * surfaces. Never label something "live" unless it actually is.
 */
export type ProductStatus =
  | "live"
  | "beta"
  | "in-development"
  | "coming-soon"
  | "planned";

export interface Integration {
  slug: string;
  name: string;
  href: string;
  status: ProductStatus;
  audience: "shoppers" | "merchants" | "developers";
  summary: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PricingTier {
  id: "free" | "starter" | "growth" | "enterprise";
  name: string;
  audience: string;
  /** Display string, e.g. "Coming soon" or "Contact us". Never a fake price. */
  priceLabel: string;
  priceNote?: string;
  description: string;
  features: string[];
  cta: { label: string; href: string };
  highlighted?: boolean;
}
