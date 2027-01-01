import type { FooterColumn, NavGroup, NavItem } from "@/types/nav";
import { routes } from "./routes";

/**
 * Header dropdowns (desktop) / grouped lists (mobile). Descriptions say what works
 * today; keep them in step with constants/integrations.ts.
 */
export const headerMenus: NavGroup[] = [
  {
    label: "Products",
    items: [
      { label: "Virtual try-on", href: routes.virtualTryOn, description: "See clothes on your own photo" },
      { label: "Size recommendation", href: routes.sizeRecommendation, description: "Your size from a few easy questions" },
      { label: "Try-on API (beta)", href: routes.developers, description: "Build try-on into your own product" },
      { label: "Size converter", href: routes.sizeConverter, description: "Free tool for US, UK and EU sizes" },
      { label: "Size chart generator", href: routes.sizeChartGenerator, description: "Free tool to make a chart for your store" },
      { label: "Body shape calculator", href: routes.bodyShapeCalculator, description: "Free tool: chest, waist and hips" },
    ],
  },
  {
    label: "Platforms",
    items: [
      { label: "Any website", href: routes.install, description: "One line of code, works today" },
      { label: "Shopify", href: routes.shopify, description: "Works with the store button. App planned" },
      { label: "WooCommerce", href: routes.woocommerce, description: "Works with the store button. Plugin planned" },
      { label: "All integrations", href: routes.integrations, description: "What is live and what is planned" },
      { label: "Compare try-on software", href: routes.tryOnSoftware, description: "Types, prices and what to check" },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "How it works", href: routes.howItWorks },
      { label: "For shoppers", href: routes.forShoppers },
      { label: "For stores", href: routes.business },
      { label: "Return rate calculator", href: routes.returnRateCalculator },
      { label: "Live demo store", href: routes.demoStore },
      { label: "Blog", href: routes.blog },
      { label: "FAQ", href: routes.faq },
    ],
  },
];

/** Plain link between Platforms and Resources. */
export const pricingLink: NavItem = { label: "Pricing", href: routes.pricing };

export const footerColumns: FooterColumn[] = [
  {
    heading: "Try on",
    links: [
      { label: "How It Works", href: routes.howItWorks },
      { label: "Try It Live", href: routes.tryOn },
      { label: "Virtual Try-On", href: routes.virtualTryOn },
      { label: "Try On Dresses", href: routes.dressTryOn },
      { label: "For Shoppers", href: routes.forShoppers },
    ],
    more: [
      { label: "Try On Clothes Online", href: routes.tryClothesOnline },
      { label: "Try On Wedding Dresses", href: routes.weddingTryOn },
      { label: "Try On Formal Dresses", href: routes.formalTryOn },
      { label: "Color of the Year 2027", href: routes.colorOfTheYear2027 },
      { label: "AI Clothes Changer", href: routes.clothesChanger },
      { label: "Chrome Extension", href: routes.chromeExtension },
    ],
  },
  {
    heading: "Free tools",
    links: [
      { label: "Size Converter", href: routes.sizeConverter },
      { label: "Size Recommendation", href: routes.sizeRecommendation },
      { label: "Outfit Creator", href: routes.outfitCreator },
      { label: "Body Shape Calculator", href: routes.bodyShapeCalculator },
      { label: "Size Chart Generator", href: routes.sizeChartGenerator },
    ],
    more: [
      { label: "Face Shape Detector", href: routes.faceShapeDetector },
      { label: "Glasses Try-On", href: routes.glassesTryOn },
      { label: "Letter to Number Sizes", href: routes.letterToNumber },
      { label: "Height and Weight Size Calculator", href: routes.sizeCalculator },
      { label: "UK to US Sizes", href: routes.ukToUsSizes },
      { label: "US to UK Sizes", href: routes.usToUkSizes },
      { label: "UK to EU Sizes", href: routes.ukToEuSizes },
      { label: "EU to US Sizes", href: routes.euToUsSizes },
      { label: "Men's Size Converter", href: routes.mensSizes },
      { label: "Jeans Size Converter", href: routes.jeansSizes },
      { label: "cm to Inches", href: routes.cmToInches },
      { label: "Dress Size Calculator", href: routes.dressSizeCalculator },
      { label: "Shirt Size Calculator", href: routes.shirtSizeCalculator },
      { label: "Pants Size Calculator", href: routes.pantsSizeCalculator },
      { label: "Kids' Size Chart", href: routes.kidsSizeCalculator },
      { label: "Return Rate Calculator", href: routes.returnRateCalculator },
      { label: "Try-On ROI Calculator", href: routes.tryOnRoiCalculator },
      { label: "Clothing Markup Calculator", href: routes.clothingMarkupCalculator },
    ],
  },
  {
    heading: "For stores",
    links: [
      { label: "For Business", href: routes.business },
      { label: "Add to Your Store", href: routes.install },
      { label: "Shopify", href: routes.shopify },
      { label: "WooCommerce", href: routes.woocommerce },
      { label: "Pricing", href: routes.pricing },
    ],
    more: [
      { label: "Virtual Try-On Software", href: routes.tryOnSoftware },
      { label: "Virtual Dressing Room", href: routes.dressingRoom },
      { label: "Demo Store", href: routes.demoStore },
      { label: "Store Dashboard", href: routes.dashboard },
      { label: "2027 Retail Calendar", href: routes.retailCalendar2027 },
      { label: "WordPress Try-On Plugins", href: routes.wordpressPlugin },
      { label: "Integrations", href: routes.integrations },
      { label: "Developers", href: routes.developers },
      { label: "GenLook Alternative", href: routes.compareGenlook },
      { label: "Antla Alternative", href: routes.compareAntla },
      { label: "FASHN AI Pricing", href: routes.compareFashn },
      { label: "Fitting Room vs AR Mirror", href: routes.compareFittingRoomMirror },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: routes.about },
      { label: "Blog", href: routes.blog },
      { label: "FAQ", href: routes.faq },
      { label: "Contact", href: routes.contact },
      { label: "Security", href: routes.security },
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
