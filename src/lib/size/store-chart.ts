/**
 * A store's own size chart for one product.
 *
 * The store prepares it once on the install page (from a CSV file) and pastes
 * the result into its product page next to the widget script. The widget hands
 * it to the try-on panel, which then recommends the store's real sizes instead
 * of a generic S/M/L. Everything here is plain data and pure functions; the
 * chart comes from another website, so `sanitizeStoreChart` trusts nothing.
 */
import { estimateBody, pickSize, type QuickCategory, type SizeAnswers, type SizeResult, type SizeRow } from "./quick-size";

export type ChartUnit = "cm" | "in";
type Area = "chest" | "waist" | "hips";
type Range = readonly [min: number, max: number];

export interface StoreChartSize {
  size: string;
  chest?: Range;
  waist?: Range;
  hips?: Range;
}

/** Measurements are always stored in centimetres. */
export interface StoreChart {
  type: QuickCategory;
  sizes: StoreChartSize[];
}

export const STORE_CHART_LIMITS = { maxSizes: 20, maxLabel: 12, minCm: 30, maxCm: 220 } as const;

const AREAS: readonly Area[] = ["chest", "waist", "hips"];
const TYPES: readonly QuickCategory[] = ["tops", "bottoms", "dresses"];
/** Which measurement decides the size, in order of preference, for each kind of garment. */
const AREA_ORDER: Record<QuickCategory, readonly Area[]> = {
  tops: ["chest", "waist"],
  dresses: ["chest", "waist", "hips"],
  bottoms: ["waist", "hips"],
};
const CM_PER_INCH = 2.54;
const round1 = (value: number) => Math.round(value * 10) / 10;

function validRange(value: unknown): Range | undefined {
  if (!Array.isArray(value) || value.length !== 2) return undefined;
  const [min, max] = value as unknown[];
  if (typeof min !== "number" || typeof max !== "number" || !Number.isFinite(min) || !Number.isFinite(max)) return undefined;
  if (min < STORE_CHART_LIMITS.minCm || max > STORE_CHART_LIMITS.maxCm || min >= max) return undefined;
  return [round1(min), round1(max)];
}

/** Returns a clean chart, or null when the data is not a usable chart. Never throws. */
export function sanitizeStoreChart(input: unknown): StoreChart | null {
  if (!input || typeof input !== "object") return null;
  const { type, sizes } = input as { type?: unknown; sizes?: unknown };
  if (typeof type !== "string" || !TYPES.includes(type as QuickCategory) || !Array.isArray(sizes)) return null;

  const clean: StoreChartSize[] = [];
  const seen = new Set<string>();
  for (const entry of sizes.slice(0, STORE_CHART_LIMITS.maxSizes)) {
    if (!entry || typeof entry !== "object") return null;
    const raw = entry as Record<string, unknown>;
    const size = typeof raw.size === "string" ? raw.size.trim() : "";
    // Labels are shown to shoppers, so only simple size text is accepted.
    if (!/^[A-Za-z0-9][A-Za-z0-9 ./-]*$/.test(size) || size.length > STORE_CHART_LIMITS.maxLabel || seen.has(size.toUpperCase())) return null;
    seen.add(size.toUpperCase());
    const row: StoreChartSize = { size };
    for (const area of AREAS) {
      const range = validRange(raw[area]);
      if (raw[area] !== undefined && !range) return null;
      if (range) row[area] = range;
    }
    if (!row.chest && !row.waist && !row.hips) return null;
    clean.push(row);
  }
  if (clean.length < 2) return null;

  const chart: StoreChart = { type: type as QuickCategory, sizes: clean };
  return decidingRows(chart) ? chart : null;
}

/** The measurement this chart is decided on, with one row per size (small to large). */
function decidingRows(chart: StoreChart): { area: Area; rows: SizeRow[] } | null {
  for (const area of AREA_ORDER[chart.type]) {
    if (!chart.sizes.every((size) => size[area])) continue;
    const rows = chart.sizes.map((size) => ({ size: size.size, min: size[area]![0], max: size[area]![1] }));
    // Sizes must go from small to large, or "the next size up" has no meaning.
    if (rows.every((row, index) => index === 0 || row.max > rows[index - 1]!.max)) return { area, rows };
  }
  return null;
}

/** The store's size for a shopper's quiz answers, or null when the chart cannot be used. */
export function recommendFromStoreChart(chart: StoreChart, answers: SizeAnswers): SizeResult | null {
  const deciding = decidingRows(chart);
  if (!deciding) return null;
  const body = estimateBody(answers);
  const value = deciding.area === "chest" ? body.chestCm : deciding.area === "waist" ? body.waistCm : body.hipsCm;
  return { category: chart.type, categoryLabel: "This product", ...pickSize(deciding.rows, value, answers.fit, deciding.area) };
}

/* ---------- CSV ---------- */

export interface ParsedChart {
  chart: StoreChart | null;
  /** Plain-language problems, shown to the store owner. */
  errors: string[];
}

const HEADER_ALIASES: Record<string, string> = { bust: "chest", hip: "hips", label: "size", name: "size" };

function splitLine(line: string, delimiter: string): string[] {
  return line.split(delimiter).map((cell) => cell.trim().replace(/^"(.*)"$/, "$1").trim());
}

/**
 * Read a size chart from CSV text. Expected columns (any order, extra columns ignored):
 *   size, chest_min, chest_max, waist_min, waist_max, hips_min, hips_max
 * A single column with a range also works: chest = "86-94". Only `size` and one
 * measurement are required. `unit` says what the numbers are in.
 */
export function parseChartCsv(text: string, type: QuickCategory, unit: ChartUnit): ParsedChart {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 3) return { chart: null, errors: ["Add a header row and at least two sizes."] };

  const delimiter = [",", ";", "\t"].sort((a, b) => lines[0]!.split(b).length - lines[0]!.split(a).length)[0]!;
  const header = splitLine(lines[0]!, delimiter).map((cell) => {
    const key = cell.toLowerCase().replace(/\s*\((cm|in|inch|inches)\)\s*/g, "").replace(/[\s-]+/g, "_");
    const [name, part] = key.split("_");
    const base = HEADER_ALIASES[name ?? ""] ?? name ?? "";
    return part ? `${base}_${part}` : base;
  });
  const column = (name: string) => header.indexOf(name);
  if (column("size") === -1) return { chart: null, errors: ['The first row must name the columns, and one of them must be "size".'] };

  const toCm = (value: number) => round1(unit === "in" ? value * CM_PER_INCH : value);
  const number = (cell: string | undefined) => {
    const value = Number((cell ?? "").replace(",", "."));
    return cell && Number.isFinite(value) ? value : undefined;
  };

  const errors: string[] = [];
  const sizes: StoreChartSize[] = [];
  lines.slice(1).forEach((line, index) => {
    const cells = splitLine(line, delimiter);
    const size = cells[column("size")] ?? "";
    const row: StoreChartSize = { size };
    const before = errors.length;
    for (const area of AREAS) {
      let min = number(cells[column(`${area}_min`)]);
      let max = number(cells[column(`${area}_max`)]);
      const single = cells[column(area)];
      if (min === undefined && max === undefined && single) {
        const parts = single.split(/\s*(?:-|–|to)\s*/);
        min = number(parts[0]);
        max = number(parts[1]);
      }
      if (min === undefined && max === undefined) continue;
      if (min === undefined || max === undefined || min >= max) {
        errors.push(`Row ${index + 2} (${size || "no size"}): ${area} needs a smaller and a larger number.`);
        continue;
      }
      row[area] = [toCm(min), toCm(max)];
    }
    if (!size) errors.push(`Row ${index + 2}: the size is missing.`);
    else if (errors.length > before) return; // already explained what is wrong with this row
    else if (!row.chest && !row.waist && !row.hips) errors.push(`Row ${index + 2} (${size}): add chest, waist or hips numbers.`);
    else sizes.push(row);
  });
  if (errors.length > 0) return { chart: null, errors: errors.slice(0, 6) };

  const chart = sanitizeStoreChart({ type, sizes });
  if (chart) return { chart, errors: [] };

  const needed = AREA_ORDER[type].join(" or ");
  return {
    chart: null,
    errors: [
      `We could not use this chart. Check that every size has ${needed} numbers, that sizes go from small to large, ` +
        `that size names are short (letters and numbers), and that the unit (${unit}) is right.`,
    ],
  };
}

/** The line a store pastes into its product page. `<` is escaped so the JSON cannot end the script tag. */
export function chartSnippet(chart: StoreChart): string {
  return `<script type="application/json" data-tryonclick-sizes>${JSON.stringify(chart).replace(/</g, "\\u003c")}</script>`;
}
