/**
 * Women's jeans sizes: the number on the label ("28") next to dress sizes and the waist it fits.
 * Shared by the converter, the page and the tests.
 *
 * Jeans size, US size and waist come from the Levi's women's jeans chart as published by
 * Target, read on 1 Jan 2027:
 * https://digitalcontent.target.com/itemcontent/sizecharts/htmlfragments/women-jeans/levis/regular.html
 * UK and EU follow the usual rule in ./convert.ts (UK = US + 4, EU = US + 32). Other brands
 * can differ by a size, which the page says clearly.
 */
export interface JeansRow {
  /** The number on the label, also called the waist size. */
  jeans: string;
  us: string;
  uk: string;
  eu: string;
  /** Body waist this size fits, in inches. */
  waist: readonly [number, number];
}

export const JEANS_SOURCE = {
  name: "Levi's women's jeans chart, as published by Target",
  url: "https://digitalcontent.target.com/itemcontent/sizecharts/htmlfragments/women-jeans/levis/regular.html",
  readOn: "January 1, 2027",
};

const row = (jeans: number, us: string, low: number, high: number): JeansRow => {
  const n = us === "00" ? -2 : Number(us);
  return { jeans: String(jeans), us, uk: String(n + 4), eu: String(n + 32), waist: [low, high] };
};

export const jeansRows: JeansRow[] = [
  row(24, "00", 22.5, 23.5),
  row(25, "0", 23.5, 24.5),
  row(26, "2", 24.5, 25.5),
  row(27, "4", 25.5, 26.5),
  row(28, "6", 26.5, 27.5),
  row(29, "8", 27.5, 28.5),
  row(30, "10", 29, 30),
  row(31, "12", 30.5, 32),
  row(32, "14", 32, 33.5),
  row(33, "16", 33.5, 35),
];

export type JeansKey = "jeans" | "us" | "uk" | "eu";

export function jeansBy(key: JeansKey, value: string): JeansRow | null {
  return jeansRows.find((r) => r[key] === value.trim()) ?? null;
}

export const inchesToCm = (inches: number) => Math.round(inches * 2.54);
export const cmToInches = (cm: number) => cm / 2.54;

/**
 * The size for a waist measured in inches. A waist between two sizes gets the larger one,
 * because jeans that are too small cannot be worn. Null when it is outside the chart.
 */
export function jeansForWaist(inches: number): JeansRow | null {
  if (!Number.isFinite(inches)) return null;
  const first = jeansRows[0]!;
  const last = jeansRows[jeansRows.length - 1]!;
  if (inches < first.waist[0] - 0.5 || inches > last.waist[1]) return null;
  return jeansRows.find((r) => inches <= r.waist[1]) ?? null;
}

/** "26.5 to 27.5 in (67 to 70 cm)" */
export function waistText(r: JeansRow): string {
  return `${r.waist[0]} to ${r.waist[1]} in (${inchesToCm(r.waist[0])} to ${inchesToCm(r.waist[1])} cm)`;
}
