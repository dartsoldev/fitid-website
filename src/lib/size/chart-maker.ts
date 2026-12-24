/**
 * The free size chart generator (/tools/size-chart-generator): plain data and pure
 * functions, shared by the page and the tests. Nothing here leaves the browser.
 * Cells are text on purpose, so "34 to 37", "34-37", "32" and "-" all work.
 */
import { chartSnippet, parseChartCsv, type ChartUnit } from "./store-chart";
import type { QuickCategory } from "./quick-size";

export type ChartKind = "body" | "garment";
export type ShowUnits = "in" | "cm" | "both";

export interface ChartTable {
  columns: string[];
  rows: { size: string; cells: string[] }[];
}

export interface ChartPreset {
  id: string;
  label: string;
  title: string;
  kind: ChartKind;
  type: QuickCategory;
  /** Example numbers, in inches. */
  table: ChartTable;
}

export const MAKER_LIMITS = { rows: 20, columns: 8, cell: 24, title: 80, note: 240 } as const;

const LETTERS = ["XS", "S", "M", "L", "XL"];
/** Rows that grow by an even step: [first low, first high or null for a single number, step]. */
const even = (sizes: string[], columns: [name: string, low: number, high: number | null, step: number][]): ChartTable => ({
  columns: columns.map(([name]) => name),
  rows: sizes.map((size, i) => ({
    size,
    cells: columns.map(([, low, high, step]) => (high === null ? text(low + i * step) : `${text(low + i * step)} to ${text(high + i * step)}`)),
  })),
});

export const chartPresets: ChartPreset[] = [
  {
    id: "tops",
    label: "Tops and jackets",
    title: "Tops size chart",
    kind: "body",
    type: "tops",
    table: even(LETTERS, [["Chest", 31, 34, 3], ["Waist", 25, 28, 3]]),
  },
  {
    id: "dresses",
    label: "Dresses",
    title: "Dress size chart",
    kind: "body",
    type: "dresses",
    table: even(LETTERS, [["Bust", 31, 33, 2], ["Waist", 24, 26, 2], ["Hips", 34, 36, 2]]),
  },
  {
    id: "pants",
    label: "Pants and jeans",
    title: "Pants size chart",
    kind: "body",
    type: "bottoms",
    table: even(["28", "30", "32", "34", "36"], [["Waist", 28, 30, 2], ["Hips", 35, 37, 2], ["Inseam", 32, null, 0]]),
  },
  {
    id: "tee-flat",
    label: "T-shirt or hoodie, laid flat",
    title: "Garment measurements",
    kind: "garment",
    type: "tops",
    table: even(["S", "M", "L", "XL", "2XL"], [["Chest width", 18, null, 2], ["Length", 28, null, 1], ["Sleeve", 8, null, 0.5]]),
  },
];

const NUMBER = /\d+(?:[.,]\d+)?/g;

function text(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** The numbers in a cell: "34 to 37" gives [34, 37]. */
export function cellNumbers(cell: string): number[] {
  return (cell.match(NUMBER) ?? []).map((part) => Number(part.replace(",", ".")));
}

/** Columns such as "US size" or "Age" hold labels, not lengths, so they are never converted. */
export function isLength(column: string): boolean {
  return !/\b(size|us|uk|eu|it|fr|au|age|weight)\b/i.test(column);
}

/** Inches to the nearest quarter, centimetres to the nearest half: as exact as a tape measure. */
export function convertCell(cell: string, from: ChartUnit, to: ChartUnit): string {
  if (from === to) return cell;
  return cell.replace(NUMBER, (part) => {
    const value = Number(part.replace(",", "."));
    return text(to === "cm" ? Math.round(value * 2.54 * 2) / 2 : Math.round((value / 2.54) * 4) / 4);
  });
}

export function convertTableUnits(table: ChartTable, from: ChartUnit, to: ChartUnit): ChartTable {
  return {
    columns: table.columns,
    rows: table.rows.map((row) => ({ size: row.size, cells: row.cells.map((cell, c) => (isLength(table.columns[c] ?? "") ? convertCell(cell, from, to) : cell)) })),
  };
}

/**
 * Fill every size from one: the base row stays, each size above or below moves by the
 * column's step. An empty step leaves its column alone.
 */
export function fillFromBase(table: ChartTable, base: number, steps: (number | null)[]): ChartTable {
  const from = table.rows[base];
  if (!from) return table;
  return {
    columns: table.columns,
    rows: table.rows.map((row, r) => ({
      size: row.size,
      cells: row.cells.map((cell, c) => {
        const step = steps[c];
        const source = from.cells[c] ?? "";
        const numbers = cellNumbers(source);
        if (r === base || step === null || step === undefined || numbers.length === 0) return cell;
        const move = (r - base) * step;
        if (numbers.some((value) => value + move <= 0)) return "";
        return source.replace(NUMBER, (part) => text(Number(part.replace(",", ".")) + move));
      }),
    })),
  };
}

/**
 * Put cells copied from Excel or Google Sheets into the table. Column 0 is the size name.
 * When the copied block starts with a "Size" heading, its first row names the columns.
 * A block pasted into the first size box is a whole chart: it replaces the old one, so no
 * example numbers stay behind.
 */
export function pasteCells(old: ChartTable, startRow: number, startColumn: number, clipboard: string): ChartTable {
  const lines = clipboard.replace(/\r/g, "").replace(/\n+$/, "").split("\n").map((line) => line.split("\t"));
  const names = startRow === 0 && startColumn === 0 && lines.length > 1 && /^sizes?$/i.test(lines[0]![0]!.trim()) ? lines.shift()!.slice(1) : [];
  const width = Math.max(names.length + 1, ...lines.map((line) => line.length));
  const whole = startRow === 0 && startColumn === 0 && width > 1;
  const table: ChartTable = whole ? { columns: old.columns.slice(0, width - 1), rows: [] } : old;
  const columnCount = Math.min(MAKER_LIMITS.columns, Math.max(table.columns.length, startColumn + width - 1));
  const columns = Array.from({ length: columnCount }, (_, i) => names[i]?.trim().slice(0, MAKER_LIMITS.cell) || table.columns[i] || `Column ${i + 1}`);
  const rowCount = Math.min(MAKER_LIMITS.rows, Math.max(table.rows.length, startRow + lines.length));
  const rows = Array.from({ length: rowCount }, (_, r) => {
    const row = table.rows[r];
    const grid = [row?.size ?? "", ...columns.map((_, c) => row?.cells[c] ?? "")];
    lines[r - startRow]?.forEach((value, i) => {
      if (startColumn + i < grid.length) grid[startColumn + i] = value.trim().slice(0, MAKER_LIMITS.cell);
    });
    return { size: grid[0]!, cells: grid.slice(1) };
  });
  return { columns, rows };
}

/** Plain-language problems a shopper would trip over. */
export function checkChart(table: ChartTable): string[] {
  const found: string[] = [];
  const names = table.rows.map((row) => row.size.trim().toUpperCase());
  if (names.some((name) => !name)) found.push("A size has no name.");
  const twice = names.find((name, i) => name && names.indexOf(name) !== i);
  if (twice) found.push(`Size ${twice} is in the chart twice.`);

  table.columns.forEach((column, c) => {
    if (!isLength(column)) return;
    const name = column.trim() || `Column ${c + 1}`;
    const empty = table.rows.filter((row) => !row.cells[c]?.trim()).map((row) => row.size || "no name");
    if (empty.length) found.push(`${name}: no number for ${empty.join(", ")}.`);
    for (let r = 0; r < table.rows.length; r++) {
      const now = cellNumbers(table.rows[r]!.cells[c] ?? "");
      if (now.length === 2 && now[0]! > now[1]!) found.push(`${name}, ${table.rows[r]!.size}: the first number is bigger than the second.`);
      if (r === 0) continue;
      const before = cellNumbers(table.rows[r - 1]!.cells[c] ?? "");
      if (!now.length || !before.length) continue;
      const pair = `${table.rows[r - 1]!.size} and ${table.rows[r]!.size}`;
      if (now.at(-1)! < before.at(-1)!) found.push(`${name}: the numbers go down between ${pair}.`);
      else if (now.length === 2 && before.length === 2 && now[0]! < before[1]!) found.push(`${name}: ${pair} overlap, so some shoppers match both sizes.`);
      else if (now.length === 2 && before.length === 2 && now[0]! > before[1]!) found.push(`${name}: there is a gap between ${pair}, so a shopper at ${text((now[0]! + before[1]!) / 2)} has no size.`);
    }
  });
  return found.slice(0, 6);
}

export interface FinishedChart {
  title: string;
  note: string;
  headers: string[];
  rows: string[][];
}

/** The chart as shoppers see it, with the units in the column names. */
export function finishChart(table: ChartTable, unit: ChartUnit, show: ShowUnits, title: string, note: string): FinishedChart {
  const units: ChartUnit[] = show === "both" ? ["in", "cm"] : [show];
  const columns = table.columns.flatMap((column, c) => (isLength(column) ? units.map((to) => ({ c, name: `${column.trim()} (${to})`, to })) : [{ c, name: column.trim(), to: unit }]));
  return {
    title: title.trim(),
    note: note.trim(),
    headers: ["Size", ...columns.map((column) => column.name)],
    rows: table.rows.map((row) => [row.size.trim(), ...columns.map(({ c, to }) => convertCell(row.cells[c]?.trim() ?? "", unit, to) || "-")]),
  };
}

export const safeColor = (color: string) => (/^#[0-9a-f]{6}$/i.test(color) ? color : "#111827");

/** White or dark text, whichever reads better on the header color. */
export function textOn(color: string): string {
  const hex = safeColor(color).slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#111827" : "#ffffff";
}

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A real HTML table with its styles inside, so it works in any store's description box. */
export function chartHtml(chart: FinishedChart, color: string): string {
  const cell = "padding:10px 12px;border:1px solid #d9dce3;text-align:left;";
  const head = `${cell}background:${safeColor(color)};color:${textOn(color)};font-weight:600;`;
  const lines = ['<div style="overflow-x:auto;">', '  <table style="width:100%;border-collapse:collapse;font-size:15px;">'];
  if (chart.title) lines.push(`    <caption style="text-align:left;font-weight:600;padding:0 0 10px;">${escapeHtml(chart.title)}</caption>`);
  lines.push("    <thead>", `      <tr>${chart.headers.map((name) => `<th scope="col" style="${head}">${escapeHtml(name)}</th>`).join("")}</tr>`, "    </thead>", "    <tbody>");
  for (const [size, ...cells] of chart.rows) {
    lines.push(`      <tr><th scope="row" style="${cell}font-weight:600;">${escapeHtml(size ?? "")}</th>${cells.map((value) => `<td style="${cell}">${escapeHtml(value)}</td>`).join("")}</tr>`);
  }
  lines.push("    </tbody>", "  </table>", "</div>");
  if (chart.note) lines.push(`<p style="font-size:14px;">${escapeHtml(chart.note)}</p>`);
  return lines.join("\n");
}

export function chartCsv(chart: FinishedChart): string {
  // A leading = + or @ would run as a formula when the file is opened in Excel.
  const safe = (value: string) => `"${value.replace(/^([=+@])/, "'$1").replace(/"/g, '""')}"`;
  return [chart.headers, ...chart.rows].map((row) => row.map(safe).join(",")).join("\r\n");
}

/** The line that lets the Tryonclick button suggest a size from this chart, or why it cannot. */
export function chartLine(table: ChartTable, unit: ChartUnit, kind: ChartKind, type: QuickCategory): { line: string | null; reason: string } {
  if (kind === "garment") return { line: null, reason: "Size suggestions need body measurements. This chart measures the clothing." };
  const keep = table.columns.map((column, c) => ({ c, name: column.trim().toLowerCase() })).filter(({ name }) => /^(chest|bust|waist|hips?)$/.test(name));
  if (!keep.length) return { line: null, reason: "Add a column named Chest, Bust, Waist or Hips." };
  const csv = [["size", ...keep.map(({ name }) => name)], ...table.rows.map((row) => [row.size, ...keep.map(({ c }) => cellNumbers(row.cells[c] ?? "").join("-"))])]
    .map((row) => row.join("\t"))
    .join("\n");
  const { chart, errors } = parseChartCsv(csv, type, unit);
  return chart ? { line: chartSnippet(chart), reason: "" } : { line: null, reason: errors[0] ?? "This chart cannot be used for size suggestions yet." };
}
