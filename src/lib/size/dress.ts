import { estimateBody } from "./quick-size";

/**
 * Women's dress sizes from body measurements. Shared by the calculator, the page and the tests.
 *
 * Sizes, bust, waist and hips (inches) and the UK and EU numbers come from Nike's women's
 * numeric size chart, read on 1 Jan 2027: https://www.nike.com/size-fit/womens-numeric
 * Other brands differ: the page shows one example next to it and says so clearly.
 */
export interface DressRow {
  us: string;
  uk: string;
  eu: string;
  /** Where this size starts, in inches of body measurement. It runs up to the next size's number. */
  bust: number;
  waist: number;
  hips: number;
}

export const DRESS_SOURCE = { name: "Nike's women's numeric size chart", url: "https://www.nike.com/size-fit/womens-numeric", readOn: "January 1, 2027" };

/** The same size on another chart, to show how much brands differ (Target's Wild Fable, read the same day). */
export const OTHER_BRAND = {
  name: "Wild Fable at Target",
  url: "https://digitalcontent.target.com/itemcontent/sizecharts/htmlfragments/women-clothing/wild-fable/regular.html",
  rows: [
    { us: "4", bust: 34.5, waist: 27.5, hips: 37 },
    { us: "8", bust: 36.5, waist: 29.5, hips: 39 },
    { us: "12", bust: 39, waist: 32, hips: 41.5 },
  ],
};

const row = (us: number, bust: number, waist: number, hips: number): DressRow => ({ us: String(us), uk: String(us + 4), eu: String(us + 32), bust, waist, hips });

export const dressRows: DressRow[] = [
  row(0, 29.5, 23, 32.5),
  row(2, 31, 24.5, 34),
  row(4, 32.5, 26, 35.5),
  row(6, 34, 27.5, 37),
  row(8, 35.5, 29, 38.5),
  row(10, 37, 30.5, 40),
  row(12, 38.5, 32, 41.5),
  row(14, 41, 34, 43.5),
  row(16, 43.5, 36, 45.5),
  row(18, 46, 38, 47.5),
  row(20, 48.5, 40, 49.5),
  row(22, 51, 42, 51.5),
];

export type Area = "bust" | "waist" | "hips";
export const AREAS: Area[] = ["bust", "waist", "hips"];

/** How the dress is cut decides which measurements matter. */
export type DressStyle = "fitted" | "aline" | "loose";
export const STYLE_AREAS: Record<DressStyle, Area[]> = {
  fitted: ["bust", "waist", "hips"],
  aline: ["bust", "waist"],
  loose: ["bust"],
};

export const inchesFromCm = (cm: number) => cm / 2.54;
export const cmFromInches = (inches: number) => Math.round(inches * 2.54);

/** How far the last size runs past its own number (the same step as the sizes before it). */
const LAST_STEP: Record<Area, number> = { bust: 2.5, waist: 2, hips: 2 };

/** Where a size ends for one measurement: the next size's number. */
export function sizeEnd(area: Area, index: number): number {
  return index + 1 < dressRows.length ? dressRows[index + 1]![area] : dressRows[index]![area] + LAST_STEP[area];
}

/** "35.5 to 37" */
export function rangeText(area: Area, index: number): string {
  return `${dressRows[index]![area]} to ${sizeEnd(area, index)}`;
}

/**
 * The size whose range holds this measurement. Each number on the chart is where a size starts
 * (this matches the brand's own letter chart, where M runs from the start of 8 to the end of 10).
 * Smaller than the chart gives the first size. Null when it is past the end of the chart.
 */
export function sizeIndexFor(area: Area, inches: number): number | null {
  if (!Number.isFinite(inches) || inches <= 0) return null;
  const last = dressRows.length - 1;
  if (inches >= sizeEnd(area, last)) return null;
  let index = 0;
  for (let i = 0; i <= last; i++) if (inches >= dressRows[i]![area]) index = i;
  return index;
}

/** Letter sizes for the same numbers. Read on the Wild Fable chart at Target, 1 Jan 2027 (S = 4 and 6, M = 8 and 10...). */
export const LETTER_SIZES: { letter: string; us: [string, string] }[] = [
  { letter: "XS", us: ["0", "2"] },
  { letter: "S", us: ["4", "6"] },
  { letter: "M", us: ["8", "10"] },
  { letter: "L", us: ["12", "14"] },
  { letter: "XL", us: ["16", "18"] },
  { letter: "XXL", us: ["20", "22"] },
];

export function letterFor(us: string): string {
  return LETTER_SIZES.find((entry) => entry.us.includes(us))?.letter ?? "";
}

export interface DressResult {
  /** The size to try first. */
  size: DressRow;
  /** The size each measurement points to, for the ones that were given and are on the chart. */
  byArea: Partial<Record<Area, DressRow>>;
  /** The measurement that decided the size. */
  decidedBy: Area;
  /** True when the measurements used point to sizes two or more apart. */
  mixed: boolean;
}

export type DressOutcome = { ok: true; result: DressResult } | { ok: false; reason: "empty" | "too_big" };

/** Pick a dress size from whichever measurements were given. The largest one that matters for the style wins. */
export function dressSize(measurements: Partial<Record<Area, number>>, style: DressStyle): DressOutcome {
  const given = AREAS.filter((area) => Number.isFinite(measurements[area]) && (measurements[area] as number) > 0);
  if (given.length === 0) return { ok: false, reason: "empty" };

  const indexes = new Map<Area, number>();
  for (const area of given) {
    const index = sizeIndexFor(area, measurements[area] as number);
    if (index === null) return { ok: false, reason: "too_big" };
    indexes.set(area, index);
  }

  // Use the measurements that matter for this cut; if none of those were given, use what we have.
  const wanted = STYLE_AREAS[style].filter((area) => indexes.has(area));
  const used = wanted.length ? wanted : given;
  const decidedBy = used.reduce((best, area) => (indexes.get(area)! > indexes.get(best)! ? area : best));
  const picked = used.map((area) => indexes.get(area)!);

  const byArea: Partial<Record<Area, DressRow>> = {};
  for (const [area, index] of indexes) byArea[area] = dressRows[index]!;
  return { ok: true, result: { size: dressRows[indexes.get(decidedBy)!]!, byArea, decidedBy, mixed: Math.max(...picked) - Math.min(...picked) >= 2 } };
}

/**
 * A dress size from height and weight only. It first estimates chest, waist and hips with the
 * same formula as the size quiz, so it is a rougher answer than real measurements.
 */
export function dressSizeFromHeightWeight(heightCm: number, weightKg: number, style: DressStyle): DressOutcome {
  if (!(heightCm > 0) || !(weightKg > 0)) return { ok: false, reason: "empty" };
  const body = estimateBody({ sex: "female", heightCm, weightKg });
  return dressSize({ bust: inchesFromCm(body.chestCm), waist: inchesFromCm(body.waistCm), hips: inchesFromCm(body.hipsCm) }, style);
}
