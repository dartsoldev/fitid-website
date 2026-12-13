/**
 * Quick size: a size suggestion from a few easy answers, no tape measure.
 *
 * Pure functions, shared by the browser quiz and the tests. The numbers mirror
 * the mobile backend (backend/app/services/body_estimator.py and the generic
 * charts in backend/app/models/size_chart.py) so the app and the site agree.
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

/** Generic charts, keyed on the measurement that matters most for that kind of garment. */
const CHARTS: Record<QuickCategory, { label: string; area: "chest" | "waist"; rows: ChartRow[] }> = {
  tops: {
    label: "Tops",
    area: "chest",
    rows: [
      { size: "XS", min: 78, max: 86 },
      { size: "S", min: 86, max: 94 },
      { size: "M", min: 94, max: 102 },
      { size: "L", min: 102, max: 110 },
      { size: "XL", min: 110, max: 118 },
    ],
  },
  bottoms: {
    label: "Bottoms",
    area: "waist",
    rows: [
      { size: "XS", min: 62, max: 70 },
      { size: "S", min: 70, max: 78 },
      { size: "M", min: 78, max: 86 },
      { size: "L", min: 86, max: 94 },
      { size: "XL", min: 94, max: 102 },
    ],
  },
  dresses: {
    label: "Dresses",
    area: "chest",
    rows: [
      { size: "XS", min: 78, max: 84 },
      { size: "S", min: 84, max: 90 },
      { size: "M", min: 90, max: 96 },
      { size: "L", min: 96, max: 104 },
      { size: "XL", min: 104, max: 112 },
    ],
  },
};

const SIZE_WORDS: Record<string, string> = {
  XS: "Extra small",
  S: "Small",
  M: "Medium",
  L: "Large",
  XL: "Extra large",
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

function recommendFor(category: QuickCategory, body: EstimatedBody, fit: FitPreference): SizeResult {
  const chart = CHARTS[category];
  const value = chart.area === "chest" ? body.chestCm : body.waistCm;
  return { category, categoryLabel: chart.label, ...pickSize(chart.rows, value, fit, chart.area) };
}

/** One result per kind of garment. Dresses are only shown for women. */
export function recommendSizes(answers: SizeAnswers): SizeResult[] {
  const body = estimateBody(answers);
  const categories: QuickCategory[] = answers.sex === "female" ? ["tops", "bottoms", "dresses"] : ["tops", "bottoms"];
  return categories.map((category) => recommendFor(category, body, answers.fit));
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
