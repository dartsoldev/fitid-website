import type { PricingTier } from "@/types/product";
import { routes } from "./routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";

/**
 * Pricing architecture. Prices are intentionally not set — labels are honest
 * placeholders until plans are finalized. Replace `priceLabel` per tier later.
 */
export const pricingTiers: PricingTier[] = [
  {
    id: "free",
    name: "Developer",
    audience: "Evaluation & prototyping",
    priceLabel: "Free to test",
    priceNote: "Live pictures use credits",
    description:
      "For developers adding try-on and size guidance to their own site or app. Now in beta.",
    features: [
      "Free test keys with a sample picture",
      `${SIGNUP_BONUS_CREDITS} free live pictures with a new account`,
      "Free size API",
      "Email support",
    ],
    cta: { label: "Read the API guide", href: routes.developers },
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

export interface PricingTodayItem {
  id: string;
  who: string;
  price: string;
  status: "now" | "later";
  points: string[];
  cta: { label: string; href: string };
}

/**
 * What Tryonclick actually costs today, in early access. Shown on the home page
 * and at the top of the Pricing page. Keep it true: change it the day it changes.
 */
export const pricingToday: PricingTodayItem[] = [
  {
    id: "shoppers",
    who: "Shoppers",
    price: "Free",
    status: "now",
    points: [
      "First 2 try-ons free, no account or card",
      `${SIGNUP_BONUS_CREDITS} more free credits when you sign in`,
      "Size suggestion included",
    ],
    cta: { label: "Try it now", href: `${routes.home}#try-now` },
  },
  {
    id: "stores",
    who: "Stores",
    price: "Free in early access",
    status: "now",
    points: [
      "One line of code on your product pages",
      "Works on Shopify, WooCommerce and any website",
      `With a store key, each shopper gets ${TRYON_STORE_PER_DAY} free try-ons a day`,
      "Free dashboard with your try-on numbers",
    ],
    cta: { label: "Add it to my store", href: routes.install },
  },
  {
    id: "paid",
    who: "Paid plans",
    price: "Not available yet",
    status: "later",
    points: [
      "Higher limits and a store dashboard",
      "Prices published here before anything is charged",
      "Larger retailers can ask us for a custom plan",
    ],
    cta: { label: "See planned plans", href: routes.pricing },
  },
];
