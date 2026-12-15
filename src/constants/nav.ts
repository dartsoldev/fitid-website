import type { FooterColumn, NavGroup, NavItem } from "@/types/nav";
import { routes } from "./routes";

/** "Product" dropdown items (desktop) / grouped list (mobile). */
export const productMenu: NavGroup = {
  label: "Product",
  items: [
    {
      label: "Virtual Try-On",
      href: routes.virtualTryOn,
      description: "See clothing on a visualization of you before you buy.",
    },
    {
      label: "Size Recommendation",
      href: routes.sizeRecommendation,
      description: "Personalized size guidance from your fit profile.",
    },
    {
      label: "Integrations",
      href: routes.integrations,
      description: "App, Shopify, WooCommerce and browser extension.",
    },
  ],
};

/** Top-level links shown after the Product menu. */
export const primaryNav: NavItem[] = [
  { label: "How It Works", href: routes.howItWorks },
  { label: "For Shoppers", href: routes.forShoppers },
  { label: "For Business", href: routes.business },
  { label: "Developers", href: routes.developers },
  { label: "Pricing", href: routes.pricing },
  { label: "Blog", href: routes.blog },
];

export const footerColumns: FooterColumn[] = [
  {
    heading: "Product",
    links: [
      { label: "How It Works", href: routes.howItWorks },
      { label: "Try It Live", href: routes.tryOn },
      { label: "Virtual Try-On", href: routes.virtualTryOn },
      { label: "Size Recommendation", href: routes.sizeRecommendation },
      { label: "Size Converter", href: routes.sizeConverter },
      { label: "For Shoppers", href: routes.forShoppers },
    ],
  },
  {
    heading: "Business",
    links: [
      { label: "For Business", href: routes.business },
      { label: "Add to Your Store", href: routes.install },
      { label: "Demo Store", href: routes.demoStore },
      { label: "Store Dashboard", href: routes.dashboard },
      { label: "Shopify", href: routes.shopify },
      { label: "WooCommerce", href: routes.woocommerce },
      { label: "Developers", href: routes.developers },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: routes.about },
      { label: "Contact", href: routes.contact },
      { label: "Security", href: routes.security },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Blog", href: routes.blog },
      { label: "FAQ", href: routes.faq },
      { label: "Integrations", href: routes.integrations },
      { label: "Chrome Extension", href: routes.chromeExtension },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy", href: routes.privacy },
      { label: "Terms", href: routes.terms },
      { label: "Refund policy", href: routes.refundPolicy },
      { label: "Delete account", href: routes.deleteAccount },
    ],
  },
];
