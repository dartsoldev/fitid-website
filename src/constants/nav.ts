import type { FooterColumn, NavGroup, NavItem } from "@/types/nav";
import { routes } from "./routes";

/**
 * Header menus: a small map of the site. Every link has one short line that says
 * what the page does today; keep them in step with constants/integrations.ts.
 * Keep each group at 8 links so the two-column panel stays even.
 */
export const headerMenus: NavGroup[] = [
  {
    label: "Product",
    items: [
      { label: "Virtual try-on", href: routes.virtualTryOn, description: "See clothes on your own photo", icon: "shirt" },
      { label: "How it works", href: routes.howItWorks, description: "Two pictures in, one picture out", icon: "play" },
      { label: "Try on dresses", href: routes.dressTryOn, description: "Everyday, formal and wedding dresses", icon: "sparkles" },
      { label: "AI clothes changer", href: routes.clothesChanger, description: "Swap the outfit in a photo", icon: "wand" },
      { label: "Glasses try-on", href: routes.glassesTryOn, description: "Frames on a photo of your face", icon: "glasses" },
      { label: "Outfit creator", href: routes.outfitCreator, description: "Pair a top with a bottom", icon: "layers" },
      { label: "Size recommendation", href: routes.sizeRecommendation, description: "Your size from a few easy questions", icon: "ruler" },
      { label: "For shoppers", href: routes.forShoppers, description: "Check the look before you buy", icon: "bag" },
    ],
    note: "Free to try. No card needed.",
    footer: { label: "Try it free", href: routes.tryOn },
  },
  {
    label: "Free tools",
    items: [
      { label: "Size converter", href: routes.sizeConverter, description: "US, UK and EU sizes side by side", icon: "swap" },
      { label: "What size am I?", href: routes.sizeCalculator, description: "A size from your height and weight", icon: "ruler" },
      { label: "Dress size calculator", href: routes.dressSizeCalculator, description: "From bust, waist and hips", icon: "calculator" },
      { label: "Pants size calculator", href: routes.pantsSizeCalculator, description: "Waist size and leg length", icon: "calculator" },
      { label: "Shirt size calculator", href: routes.shirtSizeCalculator, description: "Men's size from chest, neck and sleeve", icon: "calculator" },
      { label: "Kids' size chart", href: routes.kidsSizeCalculator, description: "By height or age, baby to big kids", icon: "baby" },
      { label: "Body shape calculator", href: routes.bodyShapeCalculator, description: "From chest, waist and hips", icon: "shapes" },
      { label: "Face shape detector", href: routes.faceShapeDetector, description: "From one selfie, in your browser", icon: "scan" },
    ],
    note: "Every tool is free. No sign-up.",
  },
  {
    label: "For stores",
    items: [
      { label: "For business", href: routes.business, description: "What try-on does for a clothing store", icon: "store" },
      { label: "Add to your store", href: routes.install, description: "One line of code, works today", icon: "code" },
      { label: "Shopify", href: routes.shopify, description: "Works with the store button. App planned", icon: "plug" },
      { label: "WooCommerce", href: routes.woocommerce, description: "Works with the store button. Plugin planned", icon: "plug" },
      { label: "Try-on API (beta)", href: routes.developers, description: "Build try-on into your own product", icon: "terminal" },
      { label: "Live demo store", href: routes.demoStore, description: "Press the button on a sample shop", icon: "monitor" },
      { label: "Return rate calculator", href: routes.returnRateCalculator, description: "What returns cost your store", icon: "chart" },
      { label: "Compare try-on software", href: routes.tryOnSoftware, description: "Types, prices and what to check", icon: "scale" },
    ],
    note: "What is live and what is planned:",
    footer: { label: "All integrations", href: routes.integrations },
  },
  {
    label: "Resources",
    items: [
      { label: "Blog", href: routes.blog, description: "Guides on try-on, sizing and returns", icon: "book" },
      { label: "FAQ", href: routes.faq, description: "Short answers to common questions", icon: "help" },
      { label: "Size chart generator", href: routes.sizeChartGenerator, description: "Make a size chart for your store", icon: "table" },
      { label: "2027 retail calendar", href: routes.retailCalendar2027, description: "Sale dates for clothing stores", icon: "calendar" },
      { label: "Color of the Year 2027", href: routes.colorOfTheYear2027, description: "The color and how to wear it", icon: "palette" },
      { label: "Security", href: routes.security, description: "How your photos are kept safe", icon: "shield" },
      { label: "About", href: routes.about, description: "Who builds Tryonclick", icon: "users" },
      { label: "Contact", href: routes.contact, description: "Ask us anything", icon: "mail" },
    ],
  },
];

/** Plain link between For stores and Resources. */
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
