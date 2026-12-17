import type { Integration, ProductStatus } from "@/types/product";
import { routes } from "./routes";

export const statusLabels: Record<ProductStatus, string> = {
  live: "Available",
  beta: "Beta",
  "in-development": "In development",
  "coming-soon": "Coming soon",
  planned: "Planned",
};

/**
 * Single source of truth for what exists today. Update a status here and
 * every badge, page and comparison across the site reflects it.
 */
export const integrations: Integration[] = [
  {
    slug: "store-button",
    name: "Store Button (any website)",
    href: routes.install,
    status: "live",
    audience: "merchants",
    summary:
      "Add a 'See it on me' button to any product page with one line of code. Works on Shopify, WooCommerce and custom sites today.",
  },
  {
    slug: "mobile-app",
    name: "Tryonclick Mobile App",
    href: routes.forShoppers,
    status: "in-development",
    audience: "shoppers",
    summary:
      "Create your Tryonclick profile, add fit information, generate virtual try-ons and manage your profile.",
  },
  {
    slug: "chrome-extension",
    name: "Chrome Extension",
    href: routes.chromeExtension,
    status: "planned",
    audience: "shoppers",
    summary:
      "Bring your Tryonclick profile to supported online stores while you browse, without leaving the product page.",
  },
  {
    slug: "shopify",
    name: "Shopify",
    href: routes.shopify,
    status: "planned",
    audience: "merchants",
    summary:
      "A one-click app you install from your Shopify admin. Until it is ready, the store button already works on Shopify.",
  },
  {
    slug: "woocommerce",
    name: "WooCommerce",
    href: routes.woocommerce,
    status: "planned",
    audience: "merchants",
    summary:
      "A WordPress plugin that connects WooCommerce catalogs and size charts. Until it is ready, the store button already works on WooCommerce.",
  },
  {
    slug: "merchant-api",
    name: "Developer API",
    href: routes.developers,
    status: "beta",
    audience: "developers",
    summary:
      "Make try-on pictures and size suggestions from your own code. Free test keys; live pictures use credits.",
  },
];

export function getIntegration(slug: string): Integration | undefined {
  return integrations.find((i) => i.slug === slug);
}
