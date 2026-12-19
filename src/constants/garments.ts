/**
 * The garments on the home page try-on. The pictures are product photos made
 * with an AI image model (FLUX.1-schnell) for Tryonclick, kept in
 * /public/garments. They are samples to try on, not products for sale.
 */
export type GarmentFor = "men" | "women";
export type GarmentKind = "tops" | "bottoms" | "one-pieces";

export interface Garment {
  slug: string;
  name: string;
  for: GarmentFor;
  kind: GarmentKind;
  /** Site-relative picture. */
  image: string;
}

const g = (slug: string, name: string, kind: GarmentKind): Garment => ({
  slug,
  name,
  for: slug.startsWith("women-") ? "women" : "men",
  kind,
  image: `/garments/${slug}.jpg`,
});

export const garments: Garment[] = [
  g("men-blue-linen-shirt", "Blue Linen Shirt", "tops"),
  g("women-emerald-wrap-dress", "Emerald Wrap Dress", "one-pieces"),
  g("men-denim-jacket", "Denim Jacket", "tops"),
  g("women-white-blouse", "White Blouse", "tops"),
  g("men-charcoal-blazer", "Charcoal Blazer", "tops"),
  g("women-floral-dress", "Floral Summer Dress", "one-pieces"),
  g("men-olive-overshirt", "Olive Overshirt", "tops"),
  g("women-cream-knit", "Cream Cable Knit", "tops"),
  g("men-grey-sweater", "Grey Sweater", "tops"),
  g("women-striped-tee", "Breton Striped Top", "tops"),
  g("men-grey-tee", "Grey Crew Tee", "tops"),
  g("women-camel-coat", "Camel Coat", "tops"),
  g("women-blush-blouse", "Blush Satin Blouse", "tops"),
  g("women-grey-turtleneck", "Grey Turtleneck", "tops"),
  g("women-grey-dress", "Grey A-Line Dress", "one-pieces"),
  g("women-navy-jumpsuit", "Blue Jumpsuit", "one-pieces"),
  g("women-terracotta-linen-dress", "Terracotta Linen Dress", "one-pieces"),
  g("men-indigo-jeans", "Indigo Jeans", "bottoms"),
  g("women-blue-jeans", "Wide Leg Jeans", "bottoms"),
  g("men-beige-chinos", "Beige Chinos", "bottoms"),
  g("women-grey-skirt", "Pleated Skirt", "bottoms"),
  g("men-navy-trousers", "Navy Trousers", "bottoms"),
  g("women-beige-trousers", "Beige Wide Trousers", "bottoms"),
  g("men-grey-joggers", "Grey Joggers", "bottoms"),
];

/** The dresses only, for the dress try-on page. */
export const dresses: Garment[] = garments.filter((garment) => garment.slug.endsWith("-dress"));

export function getGarment(slug: string): Garment | undefined {
  return garments.find((garment) => garment.slug === slug);
}

/**
 * What one of our own garment pictures shows, from its link, so the AI server does not have to
 * work it out (about a second). Null for every other picture. All of ours show the garment alone.
 */
export function knownGarment(url: string | undefined): { category: GarmentKind; photoType: "flat-lay" } | null {
  const slug = url ? /\/garments\/([a-z-]+)\.jpg$/.exec(url)?.[1] : undefined;
  const garment = slug ? getGarment(slug) : undefined;
  return garment ? { category: garment.kind, photoType: "flat-lay" } : null;
}

/** Pieces that go with a garment: bottoms for a top, tops for a bottom, for the same wearer. */
export function goesWith(garment: Garment, limit = 3): Garment[] {
  if (garment.kind === "one-pieces") return [];
  const want: GarmentKind = garment.kind === "tops" ? "bottoms" : "tops";
  return garments.filter((other) => other.for === garment.for && other.kind === want).slice(0, limit);
}
