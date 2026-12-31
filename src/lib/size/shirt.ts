import { convertSize } from "./convert";

/**
 * Men's shirt sizes from body measurements. Shared by the calculator, the page and the tests.
 *
 * Letter sizes by chest: Nike's men's tops chart, https://www.nike.com/size-fit/mens_tops_alpha
 * Dress shirts by neck and sleeve: "The Dapper Tie" men's dress shirt chart at Target,
 * https://digitalcontent.target.com/itemcontent/sizecharts/htmlfragments/men-clothing/the-dapper-tie/mens-dress-shirt.html
 * Both read on 1 Jan 2027. Other brands differ, which the page says clearly.
 */
export const SHIRT_SOURCES = {
  readOn: "January 1, 2027",
  letters: { name: "Nike's men's tops size chart", url: "https://www.nike.com/size-fit/mens_tops_alpha" },
  dress: {
    name: "The Dapper Tie dress shirt chart at Target",
    url: "https://digitalcontent.target.com/itemcontent/sizecharts/htmlfragments/men-clothing/the-dapper-tie/mens-dress-shirt.html",
  },
};

export interface LetterRow {
  size: string;
  /** Chest in inches: from `min` up to, but not including, `max`. */
  min: number;
  max: number;
}

export const letterRows: LetterRow[] = [
  { size: "XS", min: 31.5, max: 35 },
  { size: "S", min: 35, max: 37.5 },
  { size: "M", min: 37.5, max: 41 },
  { size: "L", min: 41, max: 44 },
  { size: "XL", min: 44, max: 48.5 },
  { size: "XXL", min: 48.5, max: 53.5 },
  { size: "3XL", min: 53.5, max: 58 },
];

/** How close (inches) a chest may sit to the top of a size before we also name the next one. */
const NEAR_EDGE = 0.75;

export type LetterOutcome = { ok: true; row: LetterRow; next: LetterRow | null } | { ok: false; reason: "too_small" | "too_big" };

/** The letter size for a chest in inches. `next` is set when the chest is close to the next size up. */
export function letterForChest(inches: number): LetterOutcome | null {
  if (!Number.isFinite(inches) || inches <= 0) return null;
  if (inches < letterRows[0]!.min) return { ok: false, reason: "too_small" };
  const index = letterRows.findIndex((row) => inches < row.max);
  if (index === -1) return { ok: false, reason: "too_big" };
  const row = letterRows[index]!;
  const next = inches >= row.max - NEAR_EDGE ? (letterRows[index + 1] ?? null) : null;
  return { ok: true, row, next };
}

/** Dress shirt collars and the letter each one usually carries. */
export const collarRows: { letter: string; collars: number[] }[] = [
  { letter: "S", collars: [14, 14.5] },
  { letter: "M", collars: [15, 15.5] },
  { letter: "L", collars: [16, 16.5] },
  { letter: "XL", collars: [17, 17.5] },
  { letter: "XXL", collars: [18, 18.5] },
  { letter: "3XL", collars: [19, 19.5] },
];

export const SLEEVES = ["32-33", "34-35", "36-37", "38-39"] as const;

export interface DressShirt {
  /** Collar in inches, in half sizes: 15.5 */
  collar: number;
  /** Collar in centimetres, as European shirts are labelled. */
  collarCm: number;
  letter: string;
  /** Sleeve group such as "34-35", or null when no sleeve was given or it is outside the chart. */
  sleeve: string | null;
}

/**
 * The collar size for a neck measured with one finger under the tape: the next half inch up.
 * Null when the neck is outside the chart (under 13.5 or over 19.5 inches).
 */
export function collarForNeck(inches: number): number | null {
  if (!Number.isFinite(inches) || inches < 13.5 || inches > 19.5) return null;
  return Math.max(14, Math.ceil(inches * 2) / 2);
}

/** The sleeve group that holds this sleeve length in inches, or null outside 32 to 40. */
export function sleeveFor(inches: number): string | null {
  if (!Number.isFinite(inches) || inches < 31.5 || inches >= 40) return null;
  const index = Math.max(0, Math.floor((inches - 32) / 2));
  return SLEEVES[index] ?? null;
}

export function dressShirtFor(neckInches: number, sleeveInches?: number): DressShirt | null {
  const collar = collarForNeck(neckInches);
  if (collar === null) return null;
  const known = convertSize("collars", "us", String(collar))?.eu;
  return {
    collar,
    collarCm: known ? Number(known) : Math.round(collar * 2.54),
    letter: collarRows.find((row) => row.collars.includes(collar))!.letter,
    sleeve: sleeveInches === undefined ? null : sleeveFor(sleeveInches),
  };
}

export const inchesFromCm = (cm: number) => cm / 2.54;
