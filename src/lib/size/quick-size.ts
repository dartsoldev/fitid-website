/**
 * Quick size: a size suggestion from a few easy answers, no tape measure.
 *
 * Pure functions, shared by the browser quiz and the tests. The body formula
 * mirrors the mobile backend (backend/app/services/body_estimator.py). The
 * general charts below do not: the backend still has one chart for everyone.
 *
 * This is a transparent approximation, not a learned model:
 *
 *   girth = base(sex) + a(sex) * (BMI - 22) + b(sex) * (height - refHeight(sex))
 *
 * It is only meant to pick between neighbouring sizes on a generic chart, and
 * every result is labelled as an estimate.
 */

export type Sex = "female" | "male";
export type FitPreference = "snug" | "regular" | "relaxed";
export type Units = "metric" | "imperial";
export type QuickCategory = "tops" | "bottoms" | "dresses";

export interface SizeAnswers {
  sex: Sex;
  heightCm: number;
  weightKg: number;
  fit: FitPreference;
}

export interface EstimatedBody {
  chestCm: number;
  waistCm: number;
  hipsCm: number;
}

export interface SizeResult {
  category: QuickCategory;
  /** Short label for the category, e.g. "Tops". */
  categoryLabel: string;
  size: string;
  sizeLabel: string;
  /** Set when the shopper sits between two neighbouring sizes. */
  between: { snugger: string; looser: string } | null;
  reason: string;
}

export const HEIGHT_CM = { min: 140, max: 210 } as const;
export const WEIGHT_KG = { min: 35, max: 200 } as const;

type Triple = readonly [base: number, perBmi: number, perCm: number];

const COEFFICIENTS: Record<Sex, { refHeight: number; chest: Triple; waist: Triple; hips: Triple }> = {
  female: { refHeight: 162, chest: [88, 2.0, 0.15], waist: [72, 2.3, 0.12], hips: [97, 2.0, 0.18] },
  male: { refHeight: 175, chest: [96, 2.0, 0.18], waist: [83, 2.5, 0.12], hips: [97, 1.7, 0.15] },
};

const round1 = (value: number) => Math.round(value * 10) / 10;

export function estimateBody(answers: Pick<SizeAnswers, "sex" | "heightCm" | "weightKg">): EstimatedBody {
  const c = COEFFICIENTS[answers.sex];
  const bmi = answers.weightKg / (answers.heightCm / 100) ** 2;
  const dh = answers.heightCm - c.refHeight;
  const girth = ([base, perBmi, perCm]: Triple) => base + perBmi * (bmi - 22) + perCm * dh;
  return { chestCm: round1(girth(c.chest)), waistCm: round1(girth(c.waist)), hipsCm: round1(girth(c.hips)) };
}

interface ChartRow {
  size: string;
  min: number;
  max: number;
}

/**
 * General charts, one set for women and one for men, keyed on the measurement
 * that matters most for that kind of garment. Each number is the body size in
 * cm where a size starts; the last one is where the chart ends.
 *
 * The lines follow Nike's US alpha charts (nike.com/size-fit, read 2026-12-26),
 * rounded to 0.5 cm. They are the same charts our height and weight article uses.
 *
 * Do not raise the women's waist estimate to match the CDC average (98.4 cm).
 * CDC puts the tape at the top of the hip bone. Size charts mean the narrowest
 * part, which is several cm smaller, most of all in women.
 */
const SIZE_LETTERS = ["XS", "S", "M", "L", "XL", "XXL"] as const;

const chartRows = (...lines: [number, number, number, number, number, number, number]): ChartRow[] =>
  SIZE_LETTERS.map((size, index) => ({ size, min: lines[index]!, max: lines[index + 1]! }));

const CATEGORIES: Record<QuickCategory, { label: string; area: "chest" | "waist" }> = {
  tops: { label: "Tops", area: "chest" },
  bottoms: { label: "Bottoms", area: "waist" },
  dresses: { label: "Dresses", area: "chest" },
};

const WOMENS_CHEST = chartRows(75, 82.5, 90, 96.5, 104, 113, 123);

const CHARTS: Record<Sex, Partial<Record<QuickCategory, ChartRow[]>>> = {
  female: {
    tops: WOMENS_CHEST,
    bottoms: chartRows(59.5, 66, 73.5, 80, 87.5, 98, 108),
    dresses: WOMENS_CHEST,
  },
  male: {
    tops: chartRows(80, 89, 95.5, 104, 112, 123, 136),
    bottoms: chartRows(65, 73.5, 81.5, 89, 96.5, 109, 120.5),
  },
};

const SIZE_WORDS: Record<string, string> = {
  XS: "Extra small",
  S: "Small",
  M: "Medium",
  L: "Large",
  XL: "Extra large",
  XXL: "Double extra large",
};

const FIT_WORDS: Record<FitPreference, string> = {
  snug: "close to your body",
  regular: "comfortably",
  relaxed: "with room to move",
};

/** How close (cm) a value may sit to the edge of a size before we call it "between sizes". */
const EDGE_MARGIN_CM = 1.5;

export function sizeLabel(size: string): string {
  return SIZE_WORDS[size] ?? size;
}

export interface SizeRow {
  size: string;
  min: number;
  max: number;
}

/**
 * Pick a size from rows ordered small to large, for one body value in cm.
 * Used for our generic charts and for a store's own chart.
 */
export function pickSize(
  rows: readonly SizeRow[],
  value: number,
  fit: FitPreference,
  area: string,
): Pick<SizeResult, "size" | "sizeLabel" | "between" | "reason"> {
  // The size whose range holds the value; below or above the chart, the first or last size.
  let index = rows.findIndex((row) => value < row.max);
  if (index === -1) index = rows.length - 1;
  const row = rows[index]!;

  let between: SizeResult["between"] = null;
  if (value > row.max - EDGE_MARGIN_CM && index + 1 < rows.length) {
    between = { snugger: row.size, looser: rows[index + 1]!.size };
  } else if (value < row.min + EDGE_MARGIN_CM && index > 0) {
    between = { snugger: rows[index - 1]!.size, looser: row.size };
  }

  let size = row.size;
  if (between && fit === "snug") size = between.snugger;
  if (between && fit === "relaxed") size = between.looser;

  const label = sizeLabel(size);
  const reason = between
    ? `You are between ${sizeLabel(between.snugger)} and ${sizeLabel(between.looser)}. ${label} matches how you like your clothes to fit.`
    : `${label} should fit your ${area} ${FIT_WORDS[fit]}.`;
  return { size, sizeLabel: label, between, reason };
}

function recommendFor(category: QuickCategory, rows: ChartRow[], body: EstimatedBody, fit: FitPreference): SizeResult {
  const { label, area } = CATEGORIES[category];
  const value = area === "chest" ? body.chestCm : body.waistCm;
  const result: SizeResult = { category, categoryLabel: label, ...pickSize(rows, value, fit, area) };
  if (value >= rows[rows.length - 1]!.max) {
    // Past the end of the chart: say so instead of promising that the last size fits.
    result.reason = `${result.sizeLabel} is the biggest size on our general chart, and you may need a bigger one. Check the store's own chart.`;
  }
  return result;
}

/** One result per kind of garment. Dresses are only shown for women. */
export function recommendSizes(answers: SizeAnswers): SizeResult[] {
  const body = estimateBody(answers);
  const categories: QuickCategory[] = ["tops", "bottoms", "dresses"];
  return categories.flatMap((category) => {
    const rows = CHARTS[answers.sex][category];
    return rows ? [recommendFor(category, rows, body, answers.fit)] : [];
  });
}

/* ---------- units ---------- */

const CM_PER_INCH = 2.54;
const KG_PER_LB = 0.45359237;

export function feetInchesToCm(feet: number, inches: number): number {
  return round1((feet * 12 + inches) * CM_PER_INCH);
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const total = Math.round(cm / CM_PER_INCH);
  return { feet: Math.floor(total / 12), inches: total % 12 };
}

export function lbToKg(lb: number): number {
  return round1(lb * KG_PER_LB);
}

export function kgToLb(kg: number): number {
  return Math.round(kg / KG_PER_LB);
}

export function heightInRange(cm: number): boolean {
  return Number.isFinite(cm) && cm >= HEIGHT_CM.min && cm <= HEIGHT_CM.max;
}

export function weightInRange(kg: number): boolean {
  return Number.isFinite(kg) && kg >= WEIGHT_KG.min && kg <= WEIGHT_KG.max;
}
