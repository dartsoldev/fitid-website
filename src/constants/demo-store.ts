import type { StoreChart } from "@/lib/size/store-chart";
import { routes } from "./routes";

/**
 * The demo store: a small sample shop that shows the store widget working on
 * product pages. Nothing here is for sale. The product pictures are drawings
 * kept in /public/demo-store; replace a file there to change a picture.
 */
export const DEMO_STORE_NAME = "Sample Shop";

/**
 * What the store widget is told about a product page. These are the same
 * settings a real store puts on its script tag.
 */
export const DEMO_WIDGET_SETTINGS = {
  image: "#demo-product-image",
  target: "#demo-try-on-slot",
  variants: "[data-demo-colour]",
  outfit: "[data-demo-pair]",
} as const;

export interface DemoColour {
  name: string;
  /** Swatch colour. */
  hex: string;
  /** Site-relative picture of the product in this colour. */
  image: string;
}

export interface DemoProduct {
  slug: string;
  name: string;
  /** Shown as a US dollar price. Sample numbers only. */
  price: number;
  kind: string;
  description: string;
  details: string[];
  colours: DemoColour[];
  chart: StoreChart;
  /** Slugs of products that go with this one ("wear it with"). */
  pairsWith: string[];
}

const image = (name: string) => `/demo-store/${name}.jpg`;

const topSizes: StoreChart = {
  type: "tops",
  sizes: [
    { size: "S", chest: [86, 94] },
    { size: "M", chest: [94, 102] },
    { size: "L", chest: [102, 110] },
    { size: "XL", chest: [110, 118] },
  ],
};

const bottomSizes: StoreChart = {
  type: "bottoms",
  sizes: [
    { size: "30", waist: [74, 79] },
    { size: "32", waist: [79, 84] },
    { size: "34", waist: [84, 89] },
    { size: "36", waist: [89, 94] },
  ],
};

const dressSizes: StoreChart = {
  type: "dresses",
  sizes: [
    { size: "XS", chest: [78, 84] },
    { size: "S", chest: [84, 90] },
    { size: "M", chest: [90, 96] },
    { size: "L", chest: [96, 104] },
  ],
};

export const demoProducts: DemoProduct[] = [
  {
    slug: "everyday-crew-tee",
    name: "Everyday Crew Tee",
    price: 24,
    kind: "T-shirt",
    description: "A soft cotton T-shirt with a regular fit and a round neck. The one you reach for most days.",
    details: ["100% cotton", "Regular fit", "Machine wash cold"],
    colours: [
      { name: "Navy", hex: "#24304f", image: image("tee-navy") },
      { name: "Sage", hex: "#8fa58b", image: image("tee-sage") },
      { name: "White", hex: "#f4f3ef", image: image("tee-white") },
    ],
    chart: topSizes,
    pairsWith: ["straight-chino", "relaxed-jeans"],
  },
  {
    slug: "oxford-shirt",
    name: "Oxford Shirt",
    price: 58,
    kind: "Shirt",
    description: "A button-up shirt in a sturdy Oxford weave, with a chest pocket. Smart enough for work, easy enough for the weekend.",
    details: ["100% cotton Oxford", "Regular fit", "Button cuffs"],
    colours: [
      { name: "Sky", hex: "#a9c4e6", image: image("shirt-sky") },
      { name: "White", hex: "#f5f5f2", image: image("shirt-white") },
    ],
    chart: topSizes,
    pairsWith: ["straight-chino", "relaxed-jeans"],
  },
  {
    slug: "fleece-hoodie",
    name: "Fleece Hoodie",
    price: 64,
    kind: "Hoodie",
    description: "A warm pullover hoodie with a front pocket and ribbed cuffs. Brushed on the inside.",
    details: ["Cotton blend fleece", "Relaxed fit", "Front pocket"],
    colours: [
      { name: "Grey", hex: "#a4a7ad", image: image("hoodie-grey") },
      { name: "Black", hex: "#2b2d31", image: image("hoodie-black") },
    ],
    chart: topSizes,
    pairsWith: ["relaxed-jeans", "straight-chino"],
  },
  {
    slug: "straight-chino",
    name: "Straight Chino",
    price: 52,
    kind: "Trousers",
    description: "Straight-leg cotton trousers with a little stretch. They sit at the waist and work with almost anything.",
    details: ["98% cotton, 2% elastane", "Straight leg", "Sits at the waist"],
    colours: [
      { name: "Khaki", hex: "#c2a878", image: image("chino-khaki") },
      { name: "Navy", hex: "#27324d", image: image("chino-navy") },
    ],
    chart: bottomSizes,
    pairsWith: ["everyday-crew-tee", "oxford-shirt"],
  },
  {
    slug: "relaxed-jeans",
    name: "Relaxed Jeans",
    price: 68,
    kind: "Jeans",
    description: "Mid-blue denim with a relaxed leg and classic five-pocket styling.",
    details: ["Cotton denim", "Relaxed leg", "Five pockets"],
    colours: [{ name: "Indigo", hex: "#3a5580", image: image("jeans-indigo") }],
    chart: bottomSizes,
    pairsWith: ["everyday-crew-tee", "fleece-hoodie"],
  },
  {
    slug: "day-dress",
    name: "Day Dress",
    price: 72,
    kind: "Dress",
    description: "A sleeveless dress with a fitted waist and a skirt that flares to the knee.",
    details: ["Viscose blend", "Fitted waist", "Knee length"],
    colours: [{ name: "Terracotta", hex: "#c0603f", image: image("dress-terracotta") }],
    chart: dressSizes,
    pairsWith: [],
  },
];

export function getDemoProduct(slug: string): DemoProduct | undefined {
  return demoProducts.find((product) => product.slug === slug);
}

export function demoProductPath(slug: string): string {
  return `${routes.demoStore}/${slug}`;
}

export function formatDemoPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

/** The measurement a chart shows, for the size table on the product page. */
export function chartRows(chart: StoreChart): { area: "Chest" | "Waist"; rows: { size: string; cm: string; inches: string }[] } {
  const area = chart.type === "bottoms" ? "waist" : "chest";
  const toInches = (cm: number) => (cm / 2.54).toFixed(1).replace(/\.0$/, "");
  return {
    area: area === "waist" ? "Waist" : "Chest",
    rows: chart.sizes.map((size) => {
      const [min, max] = size[area] ?? [0, 0];
      return { size: size.size, cm: `${min} to ${max}`, inches: `${toInches(min)} to ${toInches(max)}` };
    }),
  };
}
