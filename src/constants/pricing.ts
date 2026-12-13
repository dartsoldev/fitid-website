import type { PricingTier } from "@/types/product";
import { routes } from "./routes";

/**
 * Pricing architecture. Prices are intentionally not set — labels are honest
 * placeholders until plans are finalized. Replace `priceLabel` per tier later.
 */
export const pricingTiers: PricingTier[] = [
  {
    id: "free",
    name: "Developer",
    audience: "Evaluation & prototyping",
    priceLabel: "Coming soon",
    priceNote: "Free tier planned",
    description:
      "For developers exploring the Tryonist API and integrations in a sandbox environment.",
    features: [
      "Sandbox API access",
      "Limited try-on generations",
      "Size guidance endpoint",
      "Community support",
    ],
    cta: { label: "Join developer waitlist", href: `${routes.developers}#waitlist` },
  },
  {
    id: "starter",
    name: "Starter",
    audience: "Small stores",
    priceLabel: "Coming soon",
    description:
      "For independent stores adding virtual try-on and size guidance to a single storefront.",
    features: [
      "One storefront",
      "Shopify or WooCommerce integration",
      "Monthly try-on allowance",
      "Size chart import",
      "Email support",
    ],
    cta: { label: "Join merchant waitlist", href: `${routes.business}#waitlist` },
  },
  {
    id: "growth",
    name: "Growth",
    audience: "Growing brands",
    priceLabel: "Coming soon",
    description:
      "For brands with larger catalogs, higher traffic and a need for analytics and customization.",
    features: [
      "Multiple storefronts",
      "Higher try-on allowance",
      "Merchant dashboard & analytics",
      "Custom size guidance rules",
      "Priority support",
    ],
    cta: { label: "Join merchant waitlist", href: `${routes.business}#waitlist` },
    highlighted: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    audience: "Retailers & platforms",
    priceLabel: "Contact us",
    description:
      "For retailers and platforms with custom volume, security review, SLAs and contract requirements.",
    features: [
      "Custom volume & SLAs",
      "Dedicated integration support",
      "Security & procurement review",
      "Custom data agreements",
      "Roadmap partnership",
    ],
    cta: { label: "Talk to us", href: routes.contact },
  },
];
