"use client";

import { useId, useMemo, useState, type ClipboardEvent, type ReactNode } from "react";
import { AlertTriangle, Check, CheckCircle2, Code2, Copy, Download, Image as ImageIcon, Plus, RotateCcw, Wand2, X } from "lucide-react";
import {
  chartCsv, chartHtml, chartLine, chartPresets, checkChart, convertTableUnits, fillFromBase, finishChart, isLength, MAKER_LIMITS, pasteCells, safeColor, textOn,
  type ChartKind, type ChartTable, type FinishedChart, type ShowUnits,
} from "@/lib/size/chart-maker";
import type { ChartUnit } from "@/lib/size/store-chart";
import { routes } from "@/constants/routes";
import { cn } from "@/lib/utils";

const field = "mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-[15px] font-normal text-ink outline-none focus:border-primary-500";
const label = "block text-sm font-semibold text-ink";
const cellInput = "h-10 w-full rounded-md border border-line bg-white px-2.5 text-[15px] text-ink outline-none focus:border-primary-500";
const smallButton = "inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-surface disabled:opacity-50";
const NOTES: Record<ChartKind, string> = {
  body: "These are body measurements. Measure yourself and compare. Between two sizes? Take the larger one for a looser fit.",
  garment: "These are measurements of the clothing laid flat. Compare them with a piece you already own.",
};

/** Type or paste sizes, see the finished chart, take it away as HTML, a picture or a CSV file. Nothing leaves the browser. */
export function SizeChartGenerator() {
  const id = useId();
  const [preset, setPreset] = useState(chartPresets[0]!);
  const [table, setTable] = useState<ChartTable>(preset.table);
  const [edited, setEdited] = useState(false);
  const [unit, setUnit] = useState<ChartUnit>("in");
  const [show, setShow] = useState<ShowUnits>("both");
  const [title, setTitle] = useState(preset.title);
  const [note, setNote] = useState(NOTES[preset.kind]);
  const [color, setColor] = useState("#111827");
  const [base, setBase] = useState(2);
  const [steps, setSteps] = useState<string[]>([]);

  const chart = useMemo(() => finishChart(table, unit, show, title, note), [table, unit, show, title, note]);
  const problems = useMemo(() => checkChart(table), [table]);
  const html = useMemo(() => chartHtml(chart, color), [chart, color]);
  const suggestion = useMemo(() => chartLine(table, unit, preset.kind, preset.type), [table, unit, preset]);
  const baseRow = Math.min(base, table.rows.length - 1);
  const fileName = (title.trim() || "size chart").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "size-chart";

  function change(next: ChartTable) {
    setTable(next);
    setEdited(true);
  }
  function load(next: typeof preset, nextUnit: ChartUnit) {
    setPreset(next);
    setTable(convertTableUnits(next.table, "in", nextUnit));
    setTitle(next.title);
    setNote(NOTES[next.kind]);
    setSteps([]);
    setBase(2);
    setEdited(false);
  }
  function choosePreset(value: string) {
    const next = chartPresets.find((option) => option.id === value)!;
    if (edited && !window.confirm("This replaces the numbers you typed. Continue?")) return;
    load(next, unit);
  }
  function chooseUnit(next: ChartUnit) {
    setUnit(next);
    // Example numbers follow the unit. Your own numbers are never changed.
    if (!edited) setTable(convertTableUnits(preset.table, "in", next));
  }
  const setCell = (r: number, c: number, value: string) =>
    change({ ...table, rows: table.rows.map((row, i) => (i !== r ? row : { ...row, cells: row.cells.map((cell, j) => (j === c ? value.slice(0, MAKER_LIMITS.cell) : cell)) })) });
  const setSize = (r: number, value: string) => change({ ...table, rows: table.rows.map((row, i) => (i === r ? { ...row, size: value.slice(0, MAKER_LIMITS.cell) } : row)) });
  const setColumn = (c: number, value: string) => change({ ...table, columns: table.columns.map((name, i) => (i === c ? value.slice(0, MAKER_LIMITS.cell) : name)) });

  function paste(event: ClipboardEvent, r: number, c: number) {
    const text = event.clipboardData.getData("text/plain").slice(0, 10_000);
    if (!/[\t\n]/.test(text.trim())) return; // one value: let the browser paste it normally
    event.preventDefault();
    change(pasteCells(table, r, c, text));
  }

  const addColumn = () => change({ columns: [...table.columns, "New"], rows: table.rows.map((row) => ({ ...row, cells: [...row.cells, ""] })) });
  const addRow = () => change({ ...table, rows: [...table.rows, { size: "", cells: table.columns.map(() => "") }] });
  const removeColumn = (c: number) => {
    setSteps((old) => old.filter((_, i) => i !== c));
    change({ columns: table.columns.filter((_, i) => i !== c), rows: table.rows.map((row) => ({ ...row, cells: row.cells.filter((_, i) => i !== c) })) });
  };
  const fill = () =>
    change(
      fillFromBase(
        table,
        baseRow,
        table.columns.map((name, c) => {
          const typed = (steps[c] ?? "").trim().replace(",", ".");
          const step = Number(typed);
          return typed && Number.isFinite(step) && isLength(name) ? step : null;
        }),
      ),
    );

  return (
    <div className="grid gap-6 [&>*]:min-w-0">
      <div className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-8">
        <h3 className="text-lg font-semibold text-ink">1 · Start with an example</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className={label}>
            What are you selling?
            <select value={preset.id} onChange={(event) => choosePreset(event.target.value)} className={field}>
              {chartPresets.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className={label}>
            You type your numbers in
            <select value={unit} onChange={(event) => chooseUnit(event.target.value as ChartUnit)} className={field}>
              <option value="in">Inches</option>
              <option value="cm">Centimeters</option>
            </select>
          </label>
        </div>

        <h3 className="mt-8 text-lg font-semibold text-ink">2 · Type your own numbers</h3>
        <p className="mt-1 text-[15px] text-muted">
          The numbers here are only examples, so change every one. You can also copy a chart from Excel or Google Sheets and paste it into the first size box.
        </p>
        <div tabIndex={0} role="region" aria-label="Edit your size chart" className="relative mt-4 overflow-x-auto pb-2">
          <table className="w-full border-separate border-spacing-1.5 text-left">
            <caption className="sr-only">Your sizes and measurements, editable</caption>
            <thead>
              <tr>
                <th scope="col" className="w-20 min-w-20 px-1 text-sm font-semibold text-ink">Size</th>
                {table.columns.map((name, c) => (
                  <th key={c} scope="col" className="min-w-32">
                    <span className="flex items-center gap-1">
                      <input value={name} onChange={(event) => setColumn(c, event.target.value)} aria-label={`Name of measurement ${c + 1}`} className={cn(cellInput, "bg-surface font-semibold")} />
                      <RemoveButton label={`Remove ${name || `measurement ${c + 1}`}`} disabled={table.columns.length < 2} onClick={() => removeColumn(c)} />
                    </span>
                  </th>
                ))}
                <th className="w-9"><span className="sr-only">Remove a size</span></th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, r) => (
                <tr key={r}>
                  <th scope="row">
                    <input value={row.size} onChange={(event) => setSize(r, event.target.value)} onPaste={(event) => paste(event, r, 0)} aria-label={`Name of size ${r + 1}`} className={cn(cellInput, "font-semibold")} />
                  </th>
                  {table.columns.map((name, c) => (
                    <td key={c}>
                      <input value={row.cells[c] ?? ""} onChange={(event) => setCell(r, c, event.target.value)} onPaste={(event) => paste(event, r, c + 1)} aria-label={`${name}, size ${row.size || r + 1}`} autoComplete="off" className={cellInput} />
                    </td>
                  ))}
                  <td>
                    <RemoveButton label={`Remove size ${row.size || r + 1}`} disabled={table.rows.length < 3} onClick={() => change({ ...table, rows: table.rows.filter((_, i) => i !== r) })} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" onClick={addRow} disabled={table.rows.length >= MAKER_LIMITS.rows} className={smallButton}>
            <Plus className="size-4" aria-hidden="true" /> Add a size
          </button>
          <button type="button" onClick={addColumn} disabled={table.columns.length >= MAKER_LIMITS.columns} className={smallButton}>
            <Plus className="size-4" aria-hidden="true" /> Add a measurement
          </button>
          {edited ? (
            <button type="button" onClick={() => window.confirm("Go back to the example numbers?") && load(preset, unit)} className={smallButton}>
              <RotateCcw className="size-4" aria-hidden="true" /> Start again
            </button>
          ) : null}
        </div>

        <fieldset className="mt-6 min-w-0 rounded-xl border border-primary-100 bg-primary-50/60 p-4 sm:p-5">
          <legend className="sr-only">Fill the other sizes for me</legend>
          <p className="flex items-center gap-2 font-semibold text-ink">
            <Wand2 className="size-5 text-primary-500" aria-hidden="true" /> Only measured one size? Fill the rest
          </p>
          <p className="mt-1 text-sm text-muted">Type how much each measurement grows from one size to the next. Your factory can give you these numbers. An empty box leaves that column as it is.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className={label}>
              Size I measured
              <select value={baseRow} onChange={(event) => setBase(Number(event.target.value))} className={field}>
                {table.rows.map((row, r) => (
                  <option key={r} value={r}>
                    {row.size || `Size ${r + 1}`}
                  </option>
                ))}
              </select>
            </label>
            {table.columns.map((name, c) =>
              isLength(name) ? (
                <label key={c} className={cn(label, "min-w-0")}>
                  <span className="block truncate">{name || `Measurement ${c + 1}`} grows by ({unit})</span>
                  <input
                    inputMode="decimal"
                    value={steps[c] ?? ""}
                    onChange={(event) => {
                      const next = table.columns.map((_, i) => steps[i] ?? "");
                      next[c] = event.target.value.slice(0, 6);
                      setSteps(next);
                    }}
                    placeholder="2"
                    className={field}
                  />
                </label>
              ) : null,
            )}
          </div>
          <button type="button" onClick={fill} disabled={!steps.some((step) => step?.trim())} className="mt-4 inline-flex h-11 items-center rounded-lg bg-primary-500 px-5 text-[15px] font-medium text-white hover:bg-primary-600 disabled:opacity-50">
            Fill the other sizes
          </button>
        </fieldset>

        <div aria-live="polite" className="mt-6">
          {problems.length ? (
            <div className="rounded-xl border border-line bg-surface p-4 text-[15px]">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <AlertTriangle className="size-5 shrink-0" aria-hidden="true" /> Check these before you publish
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-7 text-muted">
                {problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-[15px] text-muted">
              <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden="true" /> No gaps, overlaps or empty boxes in this chart.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-8">
        <h3 className="text-lg font-semibold text-ink">3 · Your finished size chart</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className={label}>
            Title
            <input value={title} onChange={(event) => setTitle(event.target.value.slice(0, MAKER_LIMITS.title))} className={field} />
          </label>
          <label className={label}>
            Show to shoppers
            <select value={show} onChange={(event) => setShow(event.target.value as ShowUnits)} className={field}>
              <option value="both">Inches and centimeters</option>
              <option value="in">Inches only</option>
              <option value="cm">Centimeters only</option>
            </select>
          </label>
          <label className={label}>
            Header color
            <input type="color" value={color} onChange={(event) => setColor(event.target.value)} className="mt-1.5 block h-11 w-full cursor-pointer rounded-lg border border-line bg-white p-1" />
          </label>
          <label className={cn(label, "sm:col-span-3")}>
            Note under the chart
            <textarea value={note} onChange={(event) => setNote(event.target.value.slice(0, MAKER_LIMITS.note))} rows={2} className="mt-1.5 w-full rounded-lg border border-line bg-white p-3 text-[15px] font-normal text-ink outline-none focus:border-primary-500" />
          </label>
        </div>

        <Preview chart={chart} color={color} htmlId={`${id}-preview`} />

        <div className="mt-6 flex flex-wrap gap-3">
          <CopyButton text={html} icon={<Code2 className="size-4" aria-hidden="true" />} primary>
            Copy HTML for my store
          </CopyButton>
          <button type="button" onClick={() => void savePicture(chart, color, fileName)} className={smallButton}>
            <ImageIcon className="size-4" aria-hidden="true" /> Download picture
          </button>
          <button type="button" onClick={() => saveFile(new Blob(["\uFEFF" + chartCsv(chart)], { type: "text/csv;charset=utf-8" }), `${fileName}.csv`)} className={smallButton}>
            <Download className="size-4" aria-hidden="true" /> Download for Excel
          </button>
        </div>
        <p className="mt-3 text-sm text-muted">Free, with no sign-up and no watermark. Your numbers stay in this browser and are not saved, so download the chart before you leave.</p>

        <div className="mt-8 rounded-xl bg-surface p-4 sm:p-5">
          <h4 className="font-semibold text-ink">Extra: let shoppers get a size from this chart</h4>
          <p className="mt-1 text-[15px] leading-relaxed text-muted">
            Do you use the free{" "}
            <a href={routes.install} className="text-primary-500 underline underline-offset-2">
              Tryonclick button
            </a>{" "}
            on your store? Paste this line above it. Shoppers answer four short questions and get one of your sizes.
          </p>
          <div className="mt-3">
            {suggestion.line ? (
              <CopyButton text={suggestion.line} icon={<Copy className="size-4" aria-hidden="true" />}>
                Copy size suggestion line
              </CopyButton>
            ) : (
              <p className="text-sm text-muted">Not possible with this chart: {suggestion.reason}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RemoveButton({ label: name, disabled, onClick }: { label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={name} title={name} className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-ink disabled:invisible">
      <X className="size-4" aria-hidden="true" />
    </button>
  );
}

function Preview({ chart, color, htmlId }: { chart: FinishedChart; color: string; htmlId: string }) {
  return (
    <div className="mt-6">
      <div tabIndex={0} role="region" aria-labelledby={htmlId} className="relative overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-left text-[15px] text-ink">
          <caption id={htmlId} className="px-4 py-3 text-left font-semibold">{chart.title || "Size chart"}</caption>
          <thead>
            <tr style={{ background: safeColor(color), color: textOn(color) }}>
              {chart.headers.map((name, i) => (
                <th key={i} scope="col" className="whitespace-nowrap px-4 py-2.5 font-semibold">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {chart.rows.map(([size, ...cells], r) => (
              <tr key={r}>
                <th scope="row" className="px-4 py-2.5 font-semibold">{size}</th>
                {cells.map((value, c) => (
                  <td key={c} className="whitespace-nowrap px-4 py-2.5">{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {chart.note ? <p className="mt-2 text-sm text-muted">{chart.note}</p> : null}
    </div>
  );
}

function CopyButton({ text, icon, primary, children }: { text: string; icon: ReactNode; primary?: boolean; children: ReactNode }) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  return (
    <span className="grid gap-2">
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setState("copied");
            setTimeout(() => setState("idle"), 2000);
          } catch {
            setState("blocked");
          }
        }}
        className={primary ? "inline-flex h-11 items-center gap-2 rounded-lg bg-primary-500 px-5 text-[15px] font-medium text-white hover:bg-primary-600" : smallButton}
      >
        {state === "copied" ? <Check className="size-4" aria-hidden="true" /> : icon}
        <span aria-live="polite">{state === "copied" ? "Copied" : children}</span>
      </button>
      {state === "blocked" ? (
        <label className="text-sm text-muted">
          Your browser blocked copying. Select this text and copy it:
          <textarea readOnly rows={4} value={text} onFocus={(event) => event.target.select()} className="mt-1 w-full rounded-lg border border-line p-2 font-mono text-xs text-ink" />
        </label>
      ) : null}
    </span>
  );
}

function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Draw the chart on a canvas at double size, so it stays sharp on phones, and save it as a PNG. */
async function savePicture(chart: FinishedChart, color: string, name: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const family = "Arial, Helvetica, sans-serif";
  const bold = `600 17px ${family}`;
  const normal = `17px ${family}`;
  const pad = 32;
  const rowHeight = 46;
  const width = (value: string, font: string) => ((ctx.font = font), ctx.measureText(value).width);
  const columns = chart.headers.map((header, c) => Math.max(width(header, bold), ...chart.rows.map((row) => width(row[c] ?? "", c ? normal : bold))) + 36);
  const titleFont = `600 24px ${family}`;
  const natural = columns.reduce((sum, w) => sum + w, 0);
  const tableWidth = Math.max(natural, 560, Math.min(width(chart.title, titleFont), 1200));
  const grow = tableWidth / natural;

  const noteFont = `15px ${family}`;
  const noteLines: string[] = [];
  for (const word of chart.note.split(/\s+/).filter(Boolean)) {
    const line = noteLines.at(-1);
    if (line !== undefined && width(`${line} ${word}`, noteFont) <= tableWidth) noteLines[noteLines.length - 1] = `${line} ${word}`;
    else noteLines.push(word);
  }
  const top = chart.title ? pad + 46 : pad;
  const tableHeight = rowHeight * (chart.rows.length + 1);
  const total = { w: tableWidth + pad * 2, h: top + tableHeight + (noteLines.length ? 18 + noteLines.length * 22 : 0) + pad };
  canvas.width = Math.ceil(total.w * 2);
  canvas.height = Math.ceil(total.h * 2);
  ctx.scale(2, 2);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, total.w, total.h);
  ctx.textBaseline = "middle";
  const write = (value: string, x: number, y: number, font: string, fill: string) => {
    ctx.font = font;
    ctx.fillStyle = fill;
    ctx.fillText(value, x, y);
  };
  if (chart.title) write(chart.title, pad, pad + 14, titleFont, "#111827");
  ctx.fillStyle = safeColor(color);
  ctx.fillRect(pad, top, tableWidth, rowHeight);
  ctx.strokeStyle = "#d9dce3";
  [chart.headers, ...chart.rows].forEach((row, r) => {
    let x = pad;
    const y = top + r * rowHeight;
    row.forEach((value, c) => {
      write(value, x + 16, y + rowHeight / 2, r === 0 || c === 0 ? bold : normal, r === 0 ? textOn(color) : "#111827");
      x += columns[c]! * grow;
    });
    ctx.strokeRect(pad, y, tableWidth, rowHeight);
  });
  noteLines.forEach((line, i) => write(line, pad, top + tableHeight + 29 + i * 22, noteFont, "#4b5563"));
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (blob) saveFile(blob, `${name}.png`);
}
