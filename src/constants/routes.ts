/** Canonical public routes. Use these instead of string literals in links. */
export const routes = {
  home: "/",
  howItWorks: "/how-it-works",
  virtualTryOn: "/virtual-try-on",
  tryOn: "/try-on",
  sizeRecommendation: "/size-recommendation",
  sizeConverter: "/size-converter",
  forShoppers: "/for-shoppers",
  business: "/business",
  developers: "/developers",
  integrations: "/integrations",
  install: "/install",
  demoStore: "/demo-store",
  shopify: "/integrations/shopify",
  woocommerce: "/integrations/woocommerce",
  chromeExtension: "/integrations/chrome-extension",
  pricing: "/pricing",
  about: "/about",
  contact: "/contact",
  privacy: "/privacy",
  deleteAccount: "/delete-account",
  terms: "/terms",
  security: "/security",
  faq: "/faq",
  blog: "/blog",
  signIn: "/sign-in",
  account: "/account",
  credits: "/credits",
  dashboard: "/dashboard",
  dashboardDevelopers: "/dashboard/developers",
  dashboardStore: (id: string) => `/dashboard/stores/${id}`,
  refundPolicy: "/refund-policy",
  /** Ad landing pages (noindex, not in the sitemap). */
  lpShoppers: "/try-free",
  lpStores: "/add-to-store",
  blogPost: (slug: string) => `/blog/${slug}`,
} as const;

/**
 * Static routes included in the sitemap, with relative crawl priority.
 * Blog posts are appended dynamically in app/sitemap.ts.
 */
export const sitemapRoutes: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: routes.home, priority: 1, changeFrequency: "weekly" },
  { path: routes.howItWorks, priority: 0.9, changeFrequency: "monthly" },
  { path: routes.virtualTryOn, priority: 0.9, changeFrequency: "monthly" },
  { path: routes.tryOn, priority: 0.9, changeFrequency: "monthly" },
  { path: routes.sizeRecommendation, priority: 0.9, changeFrequency: "monthly" },
  { path: routes.sizeConverter, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.forShoppers, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.business, priority: 0.9, changeFrequency: "monthly" },
  { path: routes.developers, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.integrations, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.install, priority: 0.9, changeFrequency: "monthly" },
  { path: routes.demoStore, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.shopify, priority: 0.7, changeFrequency: "monthly" },
  { path: routes.woocommerce, priority: 0.7, changeFrequency: "monthly" },
  { path: routes.chromeExtension, priority: 0.7, changeFrequency: "monthly" },
  { path: routes.pricing, priority: 0.8, changeFrequency: "monthly" },
  { path: routes.faq, priority: 0.7, changeFrequency: "monthly" },
  { path: routes.about, priority: 0.5, changeFrequency: "yearly" },
  { path: routes.contact, priority: 0.5, changeFrequency: "yearly" },
  { path: routes.security, priority: 0.5, changeFrequency: "yearly" },
  { path: routes.privacy, priority: 0.3, changeFrequency: "yearly" },
  { path: routes.deleteAccount, priority: 0.3, changeFrequency: "yearly" },
  { path: routes.terms, priority: 0.3, changeFrequency: "yearly" },
  { path: routes.refundPolicy, priority: 0.3, changeFrequency: "yearly" },
  { path: routes.blog, priority: 0.7, changeFrequency: "weekly" },
];

/** Paths that must never be crawled or listed. Not a security control. */
export const disallowedPaths = ["/admin", "/api", "/login", "/sign-in", "/account", "/dashboard"];
