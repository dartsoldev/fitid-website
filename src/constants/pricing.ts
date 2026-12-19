import type { PaidPlanId } from "@/lib/stores/rules";
import { routes } from "./routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";

/** A line on a plan card. `planned` lines are not built yet and are marked so on the page. */
export interface PlanFeature {
  text: string;
  planned?: boolean;
}

/**
 * What each store plan includes, next to its price and allowance in lib/stores/rules.ts.
 * Move a line from planned to real only on the day it works.
 */
export const storePlanFeatures: Record<"early_access" | PaidPlanId, { intro?: string; features: PlanFeature[] }> = {
  early_access: {
    features: [
      { text: "Try-on button on your product pages" },
      { text: "Sizes from your own size chart" },
      { text: "Dashboard with your try-on numbers" },
      { text: "Works on Shopify, WooCommerce and any website" },
    ],
  },
  starter: {
    intro: "Everything in Early access, plus",
    features: [{ text: "Email support" }, { text: "Shopper email collection", planned: true }],
  },
  growth: {
    intro: "Everything in Starter, plus",
    features: [
      { text: "Sales made after a try-on", planned: true },
      { text: "Follow-up emails after a try-on", planned: true },
      { text: "Button in your store's style and language", planned: true },
    ],
  },
  pro: {
    intro: "Everything in Growth, plus",
    features: [{ text: "Set-up call with our team" }, { text: "Priority support" }, { text: "Klaviyo connection", planned: true }],
  },
};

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
    who: "Paid store plans",
    price: "From $9.99 a month",
    status: "later",
    points: [
      "100, 300 or 1,000 try-ons a month",
      "Not on sale yet, and nothing is charged today",
      "Larger retailers can ask us for a custom plan",
    ],
    cta: { label: "See the plans", href: `${routes.pricing}#store-plans` },
  },
];
