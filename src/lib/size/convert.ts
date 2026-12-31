/**
 * US / UK / EU clothing size conversion. Plain tables, shared by the converter,
 * the page and the tests.
 *
 * Checked on 15 Dec 2026 against published brand charts (Hugo Boss, Primark,
 * Rodd & Gunn) and general conversion guides. These are the common equivalents:
 * a brand can still differ by a size, which the page says clearly.
 */
export type Region = "us" | "uk" | "eu" | "it";
export type ConvertKind = "women" | "jackets" | "trousers" | "collars";

export const regionLabels: Record<Region, string> = { us: "US", uk: "UK", eu: "EU", it: "Italy" };

export interface ConvertTable {
  kind: ConvertKind;
  label: string;
  /** Short name for sentences: "women's clothing". */
  about: string;
  rule: string;
  regions: Region[];
  rows: Partial<Record<Region, string>>[];
}

const range = (from: number, to: number, step = 2) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

const COLLARS: [inches: string, cm: string][] = [
  ["14", "36"],
  ["14.5", "37"],
  ["15", "38"],
  ["15.5", "39"],
  ["16", "41"],
  ["16.5", "42"],
  ["17", "43"],
  ["17.5", "44"],
];

export const convertTables: ConvertTable[] = [
  {
    kind: "women",
    label: "Women's dresses, tops and trousers",
    about: "women's clothing",
    rule: "UK is the US size plus 4. EU is the US size plus 32. Italy is the US size plus 36.",
    regions: ["us", "uk", "eu", "it"],
    rows: range(0, 18).map((us) => ({ us: String(us), uk: String(us + 4), eu: String(us + 32), it: String(us + 36) })),
  },
  {
    kind: "jackets",
    label: "Men's jackets, coats and suits",
    about: "men's jackets and suits",
    rule: "US and UK use the same number (your chest in inches). EU is that number plus 10.",
    regions: ["us", "uk", "eu"],
    rows: range(34, 48).map((us) => ({ us: String(us), uk: String(us), eu: String(us + 10) })),
  },
  {
    kind: "trousers",
    label: "Men's trousers",
    about: "men's trousers",
    rule: "US and UK use your waist in inches. EU is that number plus 16.",
    regions: ["us", "uk", "eu"],
    rows: range(28, 42).map((us) => ({ us: String(us), uk: String(us), eu: String(us + 16) })),
  },
  {
    kind: "collars",
    label: "Men's shirts (collar size)",
    about: "men's shirts",
    rule: "US and UK give the collar in inches. EU gives it in centimetres.",
    regions: ["us", "uk", "eu"],
    rows: COLLARS.map(([inches, cm]) => ({ us: inches, uk: inches, eu: cm })),
  },
];

export function convertTable(kind: ConvertKind): ConvertTable {
  return convertTables.find((table) => table.kind === kind)!;
}

/** The whole row for one size, or null when that size is not in the table. */
export function convertSize(kind: ConvertKind, region: Region, size: string): Partial<Record<Region, string>> | null {
  return convertTable(kind).rows.find((row) => row[region] === size) ?? null;
}

/**
 * Double sizes for women's clothing, such as "UK 12-14": two neighbouring sizes sold as one.
 * Each entry gives the same pair in both regions, for example { from: "12-14", to: "8-10" }.
 */
export function doubleSizes(from: Region, to: Region): { from: string; to: string }[] {
  const rows = convertTable("women").rows;
  const pairs: { from: string; to: string }[] = [];
  for (let i = 0; i + 1 < rows.length; i += 2) {
    pairs.push({ from: `${rows[i]![from]}-${rows[i + 1]![from]}`, to: `${rows[i]![to]}-${rows[i + 1]![to]}` });
  }
  return pairs;
}
