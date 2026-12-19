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

