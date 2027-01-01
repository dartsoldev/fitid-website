import { euNumbers, letterForWaist, ukNumbers, womenLetters, womenPlus, type Inches } from "./letter-number";

/**
 * Pants sizes from a waist, hips and height. Shared by the calculator, the page and the tests.
 *
 * Men's waist sizes: the Levi's men's bottoms chart as published by Target.
 * Men's inseam by height: the Levi's men's bottoms chart as published by Scheels.
 * Women's sizes and women's lengths: Nike's women's bottoms chart (the same numbers as
 * ./letter-number.ts). Men's letter sizes: Nike's men's bottoms chart.
 * All read on 1 Jan 2027. Other brands differ, which the page says clearly.
 */
export const PANTS_SOURCES = {
  readOn: "January 1, 2027",
  menWaist: {
    name: "Levi's men's bottoms chart, as published by Target",
    url: "https://digitalcontent.target.com/itemcontent/sizecharts/htmlfragments/men-bottoms/levis/jeans-shorts.html",
  },
  menLength: { name: "Levi's men's bottoms chart, as published by Scheels", url: "https://www.scheels.com/size-chart/levis-mens-bottoms-size-chart" },
  women: { name: "Nike's women's bottoms size chart", url: "https://www.nike.com/size-fit/womens-bottoms-alpha" },
  menLetters: { name: "Nike's men's bottoms size chart", url: "https://www.nike.com/size-fit/mens_bottoms_alpha" },
} as const;

export const CM_PER_INCH = 2.54;
export const inchesFromCm = (cm: number) => cm / CM_PER_INCH;
export const cmFromInches = (inches: number) => Math.round(inches * CM_PER_INCH);

/* ---------- Men: the waist number on the label ---------- */

export interface MenPantsRow {
  /** The number on the label: 32 in "32 x 30". */
  size: number;
  /** Body waist this size fits, in inches. */
  waist: Inches;
  hips: Inches;
}

const men = (size: number, waistFrom: number, waistTo: number, hipsFrom: number, hipsTo: number): MenPantsRow => ({
  size,
  waist: [waistFrom, waistTo],
  hips: [hipsFrom, hipsTo],
});

export const menPantsRows: MenPantsRow[] = [
  men(28, 28.5, 29, 34.5, 35),
  men(29, 29.5, 30, 35.5, 36),
  men(30, 30.5, 31, 36.5, 37),
  men(31, 31.5, 32, 37.5, 38),
  men(32, 32.5, 33, 38.5, 39),
  men(33, 33.5, 34, 39.5, 40),
  men(34, 34.5, 35, 40.5, 41),
  men(35, 35.5, 36, 41.5, 42),
  men(36, 36.5, 37.5, 42.5, 43.5),
  men(38, 38.5, 39.5, 44.5, 45.5),
  men(40, 40.5, 41.5, 46.5, 47.5),
  men(42, 42.5, 43.5, 48.5, 49.5),
];

/** A waist this far under the first size still gets that size; smaller is off the chart. */
const MEN_SLACK = 1;

export type MenPantsOutcome =
  | {
      ok: true;
      row: MenPantsRow;
      /** The next even size, for brands that skip odd sizes. Null when the size is already even. */
      even: number | null;
      /** Letter size for joggers and shorts, from Nike's men's bottoms chart. */
      letter: string | null;
    }
  | { ok: false; reason: "too_small" | "too_big" };

/**
 * The men's size for a body waist in inches. A waist between two sizes gets the larger one,
 * because pants that are too small cannot be worn.
 */
export function menPantsForWaist(inches: number): MenPantsOutcome | null {
  if (!Number.isFinite(inches) || inches <= 0) return null;
  const first = menPantsRows[0]!;
  if (inches < first.waist[0] - MEN_SLACK) return { ok: false, reason: "too_small" };
  const row = menPantsRows.find((r) => inches <= r.waist[1]);
  if (!row) return { ok: false, reason: "too_big" };
  return { ok: true, row, even: row.size % 2 === 0 ? null : row.size + 1, letter: letterForWaist(inches)?.letter ?? null };
}

/* ---------- Men: inseam from height ---------- */

export interface InseamRow {
  inseam: number;
  /** Height in inches, from the first number up to the second. */
  height: readonly [from: number, to: number];
}

/** The source lists 36 for 6'4" to 6'6" and 38 for 6'4" to 6'8"; we give 38 to men over 6'6". */
export const menInseamRows: InseamRow[] = [
  { inseam: 30, height: [66, 68] },
  { inseam: 32, height: [68, 72] },
  { inseam: 34, height: [72, 76] },
  { inseam: 36, height: [76, 78] },
  { inseam: 38, height: [78, 80] },
];

export type InseamOutcome =
  | {
      ok: true;
      inseam: number;
      /** The shorter length, set when the height sits exactly where two lengths meet. */
      also: number | null;
    }
  | { ok: false; reason: "too_short" | "too_tall" };

/** The men's inseam for a height in inches. A height shared by two lengths gets the longer one. */
export function menInseamForHeight(inches: number): InseamOutcome | null {
  if (!Number.isFinite(inches) || inches <= 0) return null;
  const first = menInseamRows[0]!;
  const last = menInseamRows[menInseamRows.length - 1]!;
  if (inches < first.height[0]) return { ok: false, reason: "too_short" };
  if (inches > last.height[1]) return { ok: false, reason: "too_tall" };
  const index = menInseamRows.findIndex((row, i) => inches < row.height[1] || i === menInseamRows.length - 1);
  const row = menInseamRows[index]!;
  const also = index > 0 && inches === row.height[0] ? menInseamRows[index - 1]!.inseam : null;
  return { ok: true, inseam: row.inseam, also };
}

/* ---------- Women: letter and number sizes ---------- */

export interface WomenPantsRow {
  letter: string;
  /** US sizes as printed: "8", "10" or "16W", "18W". */
  us: readonly string[];
  uk: readonly string[];
  eu: readonly string[];
  waist: Inches;
  hips: Inches;
  plus: boolean;
}

const text = (numbers: readonly number[]) => numbers.map(String);
/** UK and EU for plus sizes, as printed on Nike's chart. Nike prints 1X as EU "54 - 58"; the sizes around it show 56 is meant. */
const PLUS_UK_EU: Record<string, { uk: string[]; eu: string[] }> = {
  "0X": { uk: ["22", "24"], eu: ["50", "52"] },
  "1X": { uk: ["26", "28"], eu: ["54", "56"] },
  "2X": { uk: ["30", "32"], eu: ["58", "60"] },
  "3X": { uk: ["34", "36"], eu: ["62", "64"] },
  "4X": { uk: ["38", "40"], eu: ["66", "68"] },
};

export const womenPantsRows: WomenPantsRow[] = womenLetters.map((row) => ({
  letter: row.letter,
  us: text(row.us),
  // Nike prints XXS as UK 2 and EU 30; every other letter follows the usual rule.
  uk: row.letter === "XXS" ? ["2"] : text(ukNumbers(row.us)),
  eu: row.letter === "XXS" ? ["30"] : text(euNumbers(row.us)),
  waist: row.waist,
  hips: row.hips,
  plus: false,
}));

export const womenPlusPantsRows: WomenPantsRow[] = womenPlus.map((row) => ({
  letter: row.letter,
  us: row.us,
  uk: PLUS_UK_EU[row.letter]!.uk,
  eu: PLUS_UK_EU[row.letter]!.eu,
  waist: row.waist,
  hips: row.hips,
  plus: true,
}));

const inRange = (rows: WomenPantsRow[], key: "waist" | "hips", inches: number) => {
  const index = rows.findIndex((row) => inches < row[key][1]);
  return index === -1 || inches < rows[0]![key][0] ? -1 : index;
};

export type WomenPantsOutcome =
  | {
      ok: true;
      row: WomenPantsRow;
      /** Which of the row's US sizes to start with, when the letter covers two. Our own step. */
      start: string;
      /** True when the hips pointed to a bigger size than the waist, and we followed the hips. */
      byHips: boolean;
      /** The same body in plus sizes, when the waist is big enough to be on that chart too. */
      plus: WomenPantsRow | null;
    }
  | { ok: false; reason: "too_small" | "too_big" };

/**
 * The women's size for a waist, and hips when given, in inches. Nike's rule: when the waist and
 * hips point to different sizes, order the one the hips point to.
 */
export function womenPantsFor(waist: number, hips?: number): WomenPantsOutcome | null {
  if (!Number.isFinite(waist) || waist <= 0) return null;
  const regularTop = womenPantsRows[womenPantsRows.length - 1]!.waist[1];
  const rows = waist < regularTop ? womenPantsRows : womenPlusPantsRows;
  if (waist < rows[0]!.waist[0]) return { ok: false, reason: "too_small" };
  const byWaist = inRange(rows, "waist", waist);
  if (byWaist === -1) return { ok: false, reason: "too_big" };
  const byHip = hips !== undefined && Number.isFinite(hips) && hips > 0 ? inRange(rows, "hips", hips) : -1;
  const index = byHip === -1 ? byWaist : byHip;
  const row = rows[index]!;
  // Upper half of the range starts with the larger of the two numbers.
  const measure = index === byWaist ? waist : hips!;
  const range = index === byWaist ? row.waist : row.hips;
  const upper = measure >= (range[0] + range[1]) / 2;
  const start = row.us.length > 1 && upper ? row.us[row.us.length - 1]! : row.us[0]!;
  const plusIndex = rows === womenPantsRows ? inRange(womenPlusPantsRows, "waist", waist) : -1;
  return { ok: true, row, start, byHips: index !== byWaist, plus: plusIndex === -1 ? null : womenPlusPantsRows[plusIndex]! };
}

/* ---------- Women: length from height ---------- */

export type WomenLength = "Short" | "Regular" | "Tall";

/** Nike's women's bottoms chart: Short for 5'4" and under, Tall for 5'8" to 6'0". */
export const WOMEN_LENGTHS: { length: WomenLength; height: string; note: string }[] = [
  { length: "Short", height: "5 ft 4 in and under", note: "Inseam 2 in (5 cm) shorter than regular" },
  { length: "Regular", height: "Over 5 ft 4 in, under 5 ft 8 in", note: "The standard inseam for the style" },
  { length: "Tall", height: "5 ft 8 in to 6 ft", note: "Inseam 2 in (5 cm) longer than regular" },
];

export function womenLengthForHeight(inches: number): WomenLength | null {
  if (!Number.isFinite(inches) || inches < 48 || inches > 84) return null;
  if (inches <= 64) return "Short";
  return inches >= 68 ? "Tall" : "Regular";
}

/* ---------- Words ---------- */

/** 67 becomes "5 ft 7 in". */
export function heightText(inches: number): string {
  const feet = Math.floor(inches / 12);
  const rest = Math.round((inches - feet * 12) * 10) / 10;
  return rest === 0 ? `${feet} ft` : `${feet} ft ${rest} in`;
}

/** "32.5 to 33" */
export const rangeText = ([from, to]: Inches) => `${from} to ${to}`;
/** "83 to 84" */
export const rangeCmText = ([from, to]: Inches) => `${cmFromInches(from)} to ${cmFromInches(to)}`;
