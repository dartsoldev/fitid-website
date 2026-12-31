import { convertTable } from "./convert";
import { jeansForWaist } from "./jeans";

/**
 * Centimetres and inches for body measurements. Plain maths (1 inch = 2.54 cm exactly),
 * shared by the converter, the page and the tests.
 */
export const CM_PER_INCH = 2.54;

const round = (value: number, places: number) => Math.round(value * 10 ** places) / 10 ** places;

/** 90 -> 35.4 */
export function cmToInches(cm: number): number {
  return round(cm / CM_PER_INCH, 1);
}

/** 32 -> 81.3 */
export function inchesToCm(inches: number): number {
  return round(inches * CM_PER_INCH, 1);
}

/** Inches as a tape measure shows them, to the nearest quarter: 35.43 -> "35 1/2". */
export function tapeInches(inches: number): string {
  const quarters = Math.round(inches * 4);
  const whole = Math.floor(quarters / 4);
  const part = ["", " 1/4", " 1/2", " 3/4"][quarters % 4]!;
  return `${whole}${part}`;
}

/** Height in feet and inches: 170 cm -> "5 ft 7 in". */
export function feetAndInches(cm: number): string {
  const total = Math.round(cm / CM_PER_INCH);
  return `${Math.floor(total / 12)} ft ${total % 12} in`;
}

/** Reads what a person typed: "35,5", " 90 ", "35.25". Null when it is not a positive number. */
export function readNumber(text: string): number | null {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() && Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * The usual men's trouser size for a waist in inches: US and UK use the waist itself (even
 * numbers only, so an odd waist goes up), and EU is that number plus 16. Null outside the chart.
 */
export function mensTrousersForWaist(inches: number): { us: string; eu: string } | null {
  const rows = convertTable("trousers").rows;
  const row = rows.find((r) => Number(r.us) >= Math.round(inches * 2) / 2);
  if (!row || inches < Number(rows[0]!.us) - 1) return null;
  return { us: row.us!, eu: row.eu! };
}

/** The usual women's jeans size for a waist in inches, or null outside the chart. */
export function womensJeansForWaist(inches: number): { jeans: string; us: string } | null {
  const row = jeansForWaist(inches);
  return row ? { jeans: row.jeans, us: row.us } : null;
}

/** Waists from 60 to 120 cm in steps of 5, for the chart on the page. */
export const waistChart: { cm: number; inches: number }[] = Array.from({ length: 13 }, (_, i) => 60 + i * 5).map((cm) => ({ cm, inches: cmToInches(cm) }));

/** Heights from 150 to 195 cm in steps of 5. */
export const heightChart: { cm: number; text: string }[] = Array.from({ length: 10 }, (_, i) => 150 + i * 5).map((cm) => ({ cm, text: feetAndInches(cm) }));
