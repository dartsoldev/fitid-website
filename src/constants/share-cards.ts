import { routes } from "@/constants/routes";

/**
 * The picture people see when a page's link is sent on WhatsApp, Facebook, X, LinkedIn...
 * One card for each public page: a short headline and one or two pictures from /public.
 * Blog posts do not need an entry: their card is made from the title and the article's drawing.
 */
export interface ShareCard {
  headline: string;
  label: string;
  /** Two photos stand side by side ("before" and "after"); one picture fills the panel. */
  art: readonly [string] | readonly [string, string];
}

const BEFORE = "/hero/shopper.webp";
const looks = [BEFORE, "/hero/look-emerald.webp"] as const;
const floral = [BEFORE, "/hero/look-floral.webp"] as const;
const dress = ["/garments/women-floral-dress.jpg", "/hero/look-floral.webp"] as const;
const garment = ["/garments/women-emerald-wrap-dress.jpg", "/hero/look-emerald.webp"] as const;
const drawing = (name: string) => [`/images/blog/${name}.svg`] as const;

export const shareCards: Record<string, ShareCard> = {
  [routes.home]: { headline: "See clothes on yourself before you buy", label: "AI virtual try-on", art: looks },
  [routes.howItWorks]: { headline: "One photo in. The outfit on you.", label: "How it works", art: garment },
  [routes.virtualTryOn]: { headline: "Virtual try-on for clothes, on your own photo", label: "Virtual try-on", art: garment },
  [routes.tryOn]: { headline: "Try clothes on your photo, free", label: "2 free, no account", art: floral },
  [routes.dressTryOn]: { headline: "See the dress on you first", label: "Dress try-on", art: dress },
  [routes.dressingRoom]: { headline: "A virtual dressing room for your store", label: "For online stores", art: dress },
  [routes.tryClothesOnline]: { headline: "Try on clothes online before you buy", label: "Free try-on", art: floral },
  [routes.sizeCalculator]: { headline: "What size am I? Size calculator by height and weight", label: "Free tool", art: drawing("height-weight-size") },
  [routes.letterToNumber]: { headline: "Is a size 8 a medium? Letter and number sizes", label: "Free tool", art: drawing("sizes-vary") },
  [routes.glassesTryOn]: { headline: "Try glasses on your own photo, free", label: "Free tool", art: drawing("body-shapes") },
  [routes.faceShapeDetector]: { headline: "What is my face shape? Find out from one photo", label: "Free tool", art: drawing("body-shapes") },
  [routes.outfitCreator]: { headline: "Mix tops and bottoms, then see the outfit on you", label: "Outfit creator", art: looks },
  [routes.clothesChanger]: { headline: "Change your outfit in a photo", label: "AI clothes changer", art: looks },
  [routes.weddingTryOn]: { headline: "See the wedding dress on you first", label: "Bridal try-on", art: drawing("bridal-try-on") },
  [routes.formalTryOn]: { headline: "See the formal dress on you first", label: "Formal and prom", art: drawing("formal-dress-try-on") },
  [routes.tryOnSoftware]: { headline: "Virtual try-on software for clothing stores", label: "For online stores", art: garment },
  [routes.compareGenlook]: { headline: "GenLook vs Tryonclick: prices and features", label: "Compare", art: drawing("try-on-cost") },
  [routes.colorOfTheYear2027]: { headline: "Color of the Year 2027: see Aqua Splash on you", label: "Aqua Splash", art: drawing("color-of-the-year-2027") },
  [routes.retailCalendar2027]: { headline: "2027 retail calendar for clothing stores", label: "Free calendar", art: drawing("retail-calendar-2027") },
  [routes.wordpressPlugin]: { headline: "8 WordPress try-on plugins compared", label: "WordPress", art: drawing("wordpress-try-on-plugin") },
  [routes.compareAntla]: { headline: "Antla vs Tryonclick: prices and features", label: "Compare", art: drawing("best-shopify-try-on-apps") },
  [routes.compareFittingRoomMirror]: { headline: "Virtual fitting room vs AR mirror", label: "Compare", art: drawing("virtual-try-on-guide") },
  [routes.compareFashn]: { headline: "FASHN AI pricing in plain words", label: "Compare", art: drawing("try-on-cost") },
  [routes.sizeRecommendation]: { headline: "Find the right size before you order", label: "Size help", art: drawing("read-size-chart") },
  [routes.shirtSizeCalculator]: { headline: "Men's shirt size calculator: chest, neck, sleeve", label: "Free tool", art: drawing("mens-shirt-size-height-weight") },
  [routes.kidsSizeCalculator]: { headline: "Kids' size chart by age and height", label: "Free tool", art: drawing("read-size-chart") },
  [routes.pantsSizeCalculator]: { headline: "Pants size chart and calculator: waist and inseam", label: "Free tool", art: drawing("read-size-chart") },
  [routes.dressSizeCalculator]: { headline: "Dress size calculator: US, UK and EU", label: "Free tool", art: drawing("find-your-size") },
  [routes.cmToInches]: { headline: "cm to inches for clothing sizes", label: "Free tool", art: drawing("measure-yourself") },
  [routes.jeansSizes]: { headline: "Jeans size converter: what size is a 28?", label: "Free tool", art: drawing("sizes-vary") },
  [routes.mensSizes]: { headline: "Men's size converter: US, UK and EU", label: "Free tool", art: drawing("sizes-vary") },
  [routes.euToUsSizes]: { headline: "EU to US size converter, with full charts", label: "Free tool", art: drawing("sizes-vary") },
  [routes.ukToEuSizes]: { headline: "UK to EU size converter, with full charts", label: "Free tool", art: drawing("sizes-vary") },
  [routes.usToUkSizes]: { headline: "US to UK size converter, with full charts", label: "Free tool", art: drawing("sizes-vary") },
  [routes.ukToUsSizes]: { headline: "UK to US size converter, with full charts", label: "Free tool", art: drawing("sizes-vary") },
  [routes.sizeConverter]: { headline: "US, UK and EU clothing size converter", label: "Free tool", art: drawing("sizes-vary") },
  [routes.sizeChartGenerator]: { headline: "Make a clothing size chart in minutes", label: "Free tool", art: drawing("make-size-chart") },
  [routes.bodyShapeCalculator]: { headline: "What is your body shape?", label: "Free calculator", art: drawing("body-shapes") },
  [routes.clothingMarkupCalculator]: { headline: "Clothing markup calculator: price, markup and margin", label: "Free calculator", art: drawing("return-rate") },
  [routes.tryOnRoiCalculator]: { headline: "Does virtual try-on pay for itself in your store?", label: "Free calculator", art: drawing("try-on-cost") },
  [routes.returnRateCalculator]: { headline: "What is your store's return rate?", label: "Free calculator", art: drawing("return-rate") },
  [routes.forShoppers]: { headline: "Try it on before you buy it", label: "For shoppers", art: looks },
  [routes.business]: { headline: "Let shoppers see your clothes on themselves", label: "For online stores", art: garment },
  [routes.developers]: { headline: "Add virtual try-on with one line of code", label: "For developers", art: garment },
  [routes.integrations]: { headline: "Virtual try-on for Shopify, WooCommerce and any site", label: "Integrations", art: garment },
  [routes.install]: { headline: "Add a try-on button to your store", label: "Free in early access", art: garment },
  [routes.demoStore]: { headline: "Test the try-on button in our demo store", label: "Live demo", art: ["/demo-store/dress-terracotta.jpg", "/demo-store/tee-navy.jpg"] },
  [routes.shopify]: { headline: "Virtual try-on for your Shopify store", label: "Shopify", art: dress },
  [routes.woocommerce]: { headline: "Virtual try-on for your WooCommerce store", label: "WooCommerce", art: dress },
  [routes.chromeExtension]: { headline: "Try on clothes from any shop in Chrome", label: "Chrome extension", art: floral },
  [routes.pricing]: { headline: "Simple pricing for virtual try-on", label: "Pricing", art: garment },
  [routes.faq]: { headline: "Your virtual try-on questions, answered", label: "Help", art: looks },
  [routes.about]: { headline: "Why we built Tryonclick", label: "About us", art: looks },
  [routes.contact]: { headline: "Talk to the Tryonclick team", label: "Contact", art: looks },
  [routes.security]: { headline: "How we keep your photo safe", label: "Security", art: looks },
  [routes.privacy]: { headline: "Privacy policy", label: "Legal", art: looks },
  [routes.deleteAccount]: { headline: "Delete your account", label: "Help", art: looks },
  [routes.terms]: { headline: "Terms of service", label: "Legal", art: looks },
  [routes.refundPolicy]: { headline: "Refund policy", label: "Legal", art: looks },
  [routes.blog]: { headline: "Virtual try-on and clothing size guides", label: "Blog", art: floral },
  [routes.lpShoppers]: { headline: "Try clothes on your photo, free", label: "2 free, no account", art: floral },
  [routes.lpStores]: { headline: "Add a try-on button to your store", label: "Free in early access", art: garment },
};

const BLOG = `${routes.blog}/`;

/** Address of a page's share picture. Pages without their own card use the home page's. */
export function shareImagePath(path: string): string {
  const own = path !== routes.home && (path in shareCards || path.startsWith(BLOG));
  return own ? `/og${path}.jpg` : "/og/home.jpg";
}
