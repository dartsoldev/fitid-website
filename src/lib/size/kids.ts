/**
 * Kids' clothing sizes by age and height. Shared by the calculator, the page and the tests.
 *
 * Every number is from Nike's own kids' size charts, read on 1 Jan 2027:
 *   https://www.nike.com/size-fit/infant-toddler-clothing
 *   https://www.nike.com/size-fit/little-kids-clothing
 *   https://www.nike.com/size-fit/kids-clothing
 * Other brands differ, which the page says clearly. Height is the better guide; age is rough.
 */
export type KidsGroup = "baby" | "toddler" | "little" | "big";

export interface KidsRow {
  group: KidsGroup;
  size: string;
  /** Big kids: the numbers the letter stands for, such as "8 - 9". */
  numeric?: string;
  /** Age in months: from `ageMin` up to, but not including, `ageMax`. */
  ageMin: number;
  ageMax: number;
  /** Height in inches: from `heightMin` up to, but not including, `heightMax`. */
  heightMin: number;
  heightMax: number;
  /** Chest in inches, as the chart gives it. */
  chest: readonly [number, number];
  /** Weight in pounds. Nike lists it for babies and toddlers only. */
  weight?: readonly [number, number];
}

export const KIDS_SOURCE = {
  readOn: "January 1, 2027",
  name: "Nike's kids' size charts",
  urls: {
    baby: "https://www.nike.com/size-fit/infant-toddler-clothing",
    little: "https://www.nike.com/size-fit/little-kids-clothing",
    big: "https://www.nike.com/size-fit/kids-clothing",
  },
};

const y = (years: number) => years * 12;

export const kidsRows: KidsRow[] = [
  { group: "baby", size: "0-3M", ageMin: 0, ageMax: 3, heightMin: 20, heightMax: 22, chest: [14.5, 16.5], weight: [6, 9.5] },
  { group: "baby", size: "3M", ageMin: 3, ageMax: 6, heightMin: 22, heightMax: 24.5, chest: [16.5, 17.5], weight: [10, 14.5] },
  { group: "baby", size: "6M", ageMin: 6, ageMax: 9, heightMin: 24.5, heightMax: 26.5, chest: [17.5, 18], weight: [15, 18] },
  { group: "baby", size: "9M", ageMin: 9, ageMax: 12, heightMin: 26.5, heightMax: 29, chest: [18, 18.5], weight: [18.5, 22] },
  { group: "baby", size: "12M", ageMin: 12, ageMax: 18, heightMin: 29, heightMax: 31.5, chest: [18.5, 19.5], weight: [22.5, 25] },
  { group: "baby", size: "18M", ageMin: 18, ageMax: 24, heightMin: 31.5, heightMax: 34, chest: [19.5, 20.5], weight: [25.5, 28] },
  { group: "baby", size: "24M", ageMin: 24, ageMax: 36, heightMin: 34, heightMax: 36, chest: [20.5, 21], weight: [28.5, 30] },
  { group: "toddler", size: "2T", ageMin: 24, ageMax: 36, heightMin: 33.5, heightMax: 36, chest: [19.5, 20.5], weight: [28.5, 30] },
  { group: "toddler", size: "3T", ageMin: 36, ageMax: 48, heightMin: 36, heightMax: 38.5, chest: [20.5, 21], weight: [30.5, 33] },
  { group: "toddler", size: "4T", ageMin: 48, ageMax: 60, heightMin: 38.5, heightMax: 41, chest: [21, 22], weight: [34, 38] },
  { group: "little", size: "4", ageMin: y(3), ageMax: y(4), heightMin: 38.5, heightMax: 41, chest: [22, 23] },
  { group: "little", size: "5", ageMin: y(4), ageMax: y(5), heightMin: 41, heightMax: 43, chest: [23, 24] },
  { group: "little", size: "6", ageMin: y(5), ageMax: y(6), heightMin: 43, heightMax: 46, chest: [24, 24.75] },
  { group: "little", size: "6X/7", ageMin: y(6), ageMax: y(7), heightMin: 46, heightMax: 48, chest: [24.75, 26] },
  { group: "big", size: "XS", numeric: "6 - 7", ageMin: y(7), ageMax: y(8), heightMin: 48, heightMax: 50, chest: [24, 25.5] },
  { group: "big", size: "S", numeric: "8 - 9", ageMin: y(8), ageMax: y(10), heightMin: 50, heightMax: 54, chest: [25.5, 27.5] },
  { group: "big", size: "M", numeric: "10 - 12", ageMin: y(10), ageMax: y(12), heightMin: 54, heightMax: 58, chest: [27.5, 30] },
  { group: "big", size: "L", numeric: "14 - 16", ageMin: y(12), ageMax: y(13), heightMin: 58, heightMax: 62, chest: [30, 33] },
  { group: "big", size: "XL", numeric: "18 - 20", ageMin: y(13), ageMax: y(15), heightMin: 62, heightMax: 67, chest: [33, 36] },
];

export const GROUP_LABELS: Record<KidsGroup, string> = { baby: "Baby", toddler: "Toddler", little: "Little kids", big: "Big kids" };

export const HEIGHT_RANGE = { min: kidsRows[0]!.heightMin, max: kidsRows[kidsRows.length - 1]!.heightMax };
export const AGE_RANGE_MONTHS = { min: 0, max: kidsRows[kidsRows.length - 1]!.ageMax };

export const inchesFromCm = (cm: number) => cm / 2.54;
export const cmFromInches = (inches: number) => Math.round(inches * 2.54);

/** Every size whose height range holds this height. Two when a baby and a toddler size overlap. */
export function sizesForHeight(inches: number): KidsRow[] {
  if (!Number.isFinite(inches)) return [];
  return kidsRows.filter((row) => inches >= row.heightMin && inches < row.heightMax);
}

/** Every size whose age range holds this age in months. */
export function sizesForAge(months: number): KidsRow[] {
  if (!Number.isFinite(months) || months < 0) return [];
  return kidsRows.filter((row) => months >= row.ageMin && months < row.ageMax);
}

/** "3T", or "4T or 4" when two sizes fit. Big kids also get their numbers: "S (8 - 9)". */
export function sizeName(row: KidsRow): string {
  return row.numeric ? `${row.size} (${row.numeric})` : row.size;
}
export function sizeNames(rows: KidsRow[]): string {
  return rows.map(sizeName).join(" or ");
}

export type KidsOutcome =
  | { ok: true; by: "height" | "age"; sizes: KidsRow[]; ageSizes: KidsRow[]; tallForAge: boolean; shortForAge: boolean }
  | { ok: false; reason: "empty" | "too_small" | "too_tall" | "too_old" };

/**
 * Height decides when it is given, because children of one age differ a lot in height.
 * With a height and an age that point to different sizes, the result says which way.
 */
export function kidsSize(input: { heightInches?: number; ageMonths?: number }): KidsOutcome {
  const { heightInches, ageMonths } = input;
  const ageSizes = ageMonths === undefined ? [] : sizesForAge(ageMonths);

  if (heightInches !== undefined) {
    if (heightInches < HEIGHT_RANGE.min) return { ok: false, reason: "too_small" };
    if (heightInches >= HEIGHT_RANGE.max) return { ok: false, reason: "too_tall" };
    const sizes = sizesForHeight(heightInches);
    const top = (rows: KidsRow[]) => Math.max(...rows.map((row) => row.heightMax));
    const bottom = (rows: KidsRow[]) => Math.min(...rows.map((row) => row.heightMin));
    return {
      ok: true,
      by: "height",
      sizes,
      ageSizes,
      tallForAge: ageSizes.length > 0 && heightInches >= top(ageSizes),
      shortForAge: ageSizes.length > 0 && heightInches < bottom(ageSizes),
    };
  }

  if (ageMonths === undefined) return { ok: false, reason: "empty" };
  if (ageMonths >= AGE_RANGE_MONTHS.max) return { ok: false, reason: "too_old" };
  return { ok: true, by: "age", sizes: ageSizes, ageSizes, tallForAge: false, shortForAge: false };
}
