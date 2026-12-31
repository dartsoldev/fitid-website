/**
 * Letter sizes (S, M, L) next to number sizes, with the body measurements each one fits.
 * Shared by the converter, the page and the tests.
 *
 * Women's letters, US numbers and measurements, and men's letters and measurements, come
 * from Nike's size charts, read on 1 Jan 2027 (links in LETTER_SOURCES). They are the same
 * charts ./quick-size.ts follows. UK and EU numbers use the usual rule in ./convert.ts
 * (UK = US + 4, EU = US + 32).
 *
 * Nike gives men's sizes by letter only. Men's jackets and trousers are sold by the chest
 * and the waist in inches, so the men's "numbers" here are the even inch sizes that fall
 * inside each letter's chest and waist range. That step is ours, and the page says so.
 */

export type Inches = readonly [from: number, to: number];

export interface WomenLetter {
  letter: string;
  /** US number sizes, smallest first. */
  us: readonly number[];
  bust: Inches;
  waist: Inches;
  hips: Inches;
}

export interface WomenPlus {
  letter: string;
  /** US plus sizes, written with a W. */
  us: readonly [string, string];
  bust: Inches;
  waist: Inches;
  hips: Inches;
}

export interface MenLetter {
  letter: string;
  chest: Inches;
  waist: Inches;
  hips: Inches;
}

export const LETTER_SOURCES = {
  readOn: "January 1, 2027",
  women: { name: "Nike women's tops size chart", url: "https://www.nike.com/size-fit/womens-tops-alpha" },
  menTops: { name: "Nike men's tops size chart", url: "https://www.nike.com/size-fit/mens_tops_alpha" },
  menBottoms: { name: "Nike men's bottoms size chart", url: "https://www.nike.com/size-fit/mens_bottoms_alpha" },
} as const;

export const womenLetters: WomenLetter[] = [
  { letter: "XXS", us: [0], bust: [27.5, 29.5], waist: [21.25, 23.5], hips: [30.5, 33] },
  { letter: "XS", us: [0, 2], bust: [29.5, 32.5], waist: [23.5, 26], hips: [33, 35.5] },
  { letter: "S", us: [4, 6], bust: [32.5, 35.5], waist: [26, 29], hips: [35.5, 38.5] },
  { letter: "M", us: [8, 10], bust: [35.5, 38], waist: [29, 31.5], hips: [38.5, 41] },
  { letter: "L", us: [12, 14], bust: [38, 41], waist: [31.5, 34.5], hips: [41, 44] },
  { letter: "XL", us: [16, 18], bust: [41, 44.5], waist: [34.5, 38.5], hips: [44, 47] },
  { letter: "XXL", us: [20, 22], bust: [44.5, 48.5], waist: [38.5, 42.5], hips: [47, 50] },
];

export const womenPlus: WomenPlus[] = [
  { letter: "0X", us: ["16W", "18W"], bust: [43, 46], waist: [38, 41], hips: [47, 50] },
  { letter: "1X", us: ["20W", "22W"], bust: [46, 49], waist: [41, 44], hips: [50, 53] },
  { letter: "2X", us: ["24W", "26W"], bust: [49, 52], waist: [44, 47], hips: [53, 56] },
  { letter: "3X", us: ["28W", "30W"], bust: [52, 55.5], waist: [47, 50], hips: [56, 59.5] },
  { letter: "4X", us: ["32W", "34W"], bust: [55.5, 59.5], waist: [50, 54.5], hips: [59.5, 63] },
];

export const menLetters: MenLetter[] = [
  { letter: "XS", chest: [31.5, 35], waist: [25.5, 29], hips: [31.5, 35] },
  { letter: "S", chest: [35, 37.5], waist: [29, 32], hips: [35, 37.5] },
  { letter: "M", chest: [37.5, 41], waist: [32, 35], hips: [37.5, 41] },
  { letter: "L", chest: [41, 44], waist: [35, 38], hips: [41, 44] },
  { letter: "XL", chest: [44, 48.5], waist: [38, 43], hips: [44, 47] },
  { letter: "XXL", chest: [48.5, 53.5], waist: [43, 47.5], hips: [47, 50.5] },
  { letter: "3XL", chest: [53.5, 58], waist: [47.5, 52.5], hips: [50.5, 53.5] },
];

/** US women's number sizes the chart covers. */
export const WOMEN_NUMBERS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22] as const;

/** The letter for a US women's number. Size 0 is both XXS and XS on the chart; we answer XS. */
export function letterForNumber(us: number): WomenLetter | null {
  const matches = womenLetters.filter((row) => row.us.includes(us));
  return matches[matches.length - 1] ?? null;
}

export function womenLetter(letter: string): WomenLetter | null {
  return womenLetters.find((row) => row.letter === letter.toUpperCase()) ?? null;
}

export function menLetter(letter: string): MenLetter | null {
  return menLetters.find((row) => row.letter === letter.toUpperCase()) ?? null;
}

/** Even inch sizes inside a range, counting the start and not the end: 37.5 to 41 gives 38 and 40. */
export function evenSizes([from, to]: Inches): number[] {
  const sizes: number[] = [];
  for (let size = Math.ceil(from / 2) * 2; size < to; size += 2) sizes.push(size);
  return sizes;
}

/** The men's letter whose chest range holds a jacket size (the chest in inches). */
export function letterForChest(inches: number): MenLetter | null {
  return menLetters.find((row) => inches >= row.chest[0] && inches < row.chest[1]) ?? null;
}

/** The men's letter whose waist range holds a trouser waist size in inches. */
export function letterForWaist(inches: number): MenLetter | null {
  return menLetters.find((row) => inches >= row.waist[0] && inches < row.waist[1]) ?? null;
}

/** Jacket sizes (chest in inches) the men's chart covers. */
export const MEN_CHESTS = menLetters.flatMap((row) => evenSizes(row.chest));
/** Trouser waist sizes in inches the men's chart covers. */
export const MEN_WAISTS = menLetters.flatMap((row) => evenSizes(row.waist));

const CM_PER_INCH = 2.54;
const cm = (inches: number) => Math.round(inches * CM_PER_INCH);
const trim = (value: number) => String(value);

/** "29 to 31.5 in" */
export const inchesText = ([from, to]: Inches) => `${trim(from)} to ${trim(to)} in`;
/** "74 to 80 cm" */
export const cmText = ([from, to]: Inches) => `${cm(from)} to ${cm(to)} cm`;

/** "8 to 10", or "0" when the letter has one number. */
export const numbersText = (numbers: readonly (number | string)[]) => (numbers.length > 1 ? `${numbers[0]} to ${numbers[numbers.length - 1]}` : String(numbers[0] ?? ""));
/** "8 or 10", "38, 40 or 42". */
export function listText(items: readonly (number | string)[]): string {
  if (items.length <= 1) return String(items[0] ?? "");
  return `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;
}

/** UK and EU numbers for US women's numbers, by the usual rule. */
export const ukNumbers = (us: readonly number[]) => us.map((size) => size + 4);
export const euNumbers = (us: readonly number[]) => us.map((size) => size + 32);
