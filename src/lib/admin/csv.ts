/**
 * CSV files for the admin downloads. No server-only imports, so the tests can use it.
 *
 * Every cell is quoted. A cell that starts like a spreadsheet formula (= + - @, tab or
 * return) gets a leading apostrophe, so a customer's name can never run as a formula
 * when the file is opened in Excel or Google Sheets.
 */
export type CsvCell = string | number | boolean | null | undefined;

export function csvCell(value: CsvCell): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

/** Header row plus data rows, with Windows line endings (what Excel expects). A BOM keeps accents right in Excel. */
export function toCsv(header: string[], rows: CsvCell[][]): string {
  return "﻿" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/** "customers-2026-12-17.csv" */
export function csvFileName(kind: string, now = new Date()): string {
  return `${kind}-${now.toISOString().slice(0, 10)}.csv`;
}
