"use client";

import { useId, useState } from "react";
import { cmToInches, jeansBy, jeansForWaist, jeansRows, waistText, type JeansKey } from "@/lib/size/jeans";
import { cn } from "@/lib/utils";

const field = "mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3 text-base text-ink focus:border-primary-500";

type Know = JeansKey | "waist";

const KNOW: { value: Know; label: string }[] = [
  { value: "jeans", label: "Jeans size (24 to 33)" },
  { value: "us", label: "US size (00 to 16)" },
  { value: "uk", label: "UK size" },
  { value: "eu", label: "EU size" },
  { value: "waist", label: "My waist measurement" },
];

/** Women's jeans: start from a label, a dress size or a waist measurement. Nothing leaves the browser. */
export function JeansConverter({ startSize = "28" }: { startSize?: string }) {
  const id = useId();
  const [know, setKnow] = useState<Know>("jeans");
  const [size, setSize] = useState(startSize);
  const [waist, setWaist] = useState("28");
  const [unit, setUnit] = useState<"in" | "cm">("in");

  const typed = Number(waist.replace(",", "."));
  const inches = unit === "cm" ? cmToInches(typed) : typed;
  const row = know === "waist" ? (waist.trim() && typed > 0 ? jeansForWaist(inches) : null) : (jeansBy(know, size) ?? jeansRows[0]!);

  // Keep the same real size when the starting point changes.
  function changeKnow(next: Know) {
    if (next !== "waist") setSize((row ?? jeansBy("jeans", "28")!)[next]);
    setKnow(next);
  }

  const cells: { label: string; value: string; active: boolean }[] = row
    ? [
        { label: "Jeans size", value: row.jeans, active: know === "jeans" },
        { label: "US", value: row.us, active: know === "us" },
        { label: "UK", value: row.uk, active: know === "uk" },
        { label: "EU", value: row.eu, active: know === "eu" },
      ]
    : [];

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor={`${id}-know`} className="block text-sm font-semibold text-ink">
          What do you know?
          <select id={`${id}-know`} value={know} onChange={(event) => changeKnow(event.target.value as Know)} className={field}>
            {KNOW.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {know === "waist" ? (
          <div>
            <label htmlFor={`${id}-waist`} className="block text-sm font-semibold text-ink">
              Your waist
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id={`${id}-waist`}
                type="text"
                inputMode="decimal"
                value={waist}
                onChange={(event) => setWaist(event.target.value.slice(0, 6))}
                className="h-12 w-full rounded-lg border border-line bg-white px-3 text-base text-ink focus:border-primary-500"
              />
              <div role="group" aria-label="Unit" className="flex shrink-0 gap-1 rounded-lg border border-line bg-surface p-1">
                {(["in", "cm"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={unit === option}
                    onClick={() => setUnit(option)}
                    className={cn("h-10 rounded-md px-3 text-sm font-medium", unit === option ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink")}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <label htmlFor={`${id}-size`} className="block text-sm font-semibold text-ink">
            Your size
            <select id={`${id}-size`} value={row?.[know] ?? size} onChange={(event) => setSize(event.target.value)} className={field}>
              {jeansRows.map((option) => (
                <option key={option.jeans} value={option[know]}>
                  {option[know]}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div aria-live="polite" className="mt-5">
        {row ? (
          <>
            <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {cells.map((cell) => (
                <div key={cell.label} className={cn("rounded-xl px-4 py-3 text-center", cell.active ? "bg-primary-500 text-white" : "bg-surface text-ink")}>
                  <dt className={cn("text-xs font-medium", cell.active ? "text-white/80" : "text-muted")}>{cell.label}</dt>
                  <dd className="mt-0.5 text-2xl font-semibold">{cell.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[15px] text-muted">
              A women&apos;s jeans size <strong className="text-ink">{row.jeans}</strong> usually fits a waist of{" "}
              <strong className="text-ink">{waistText(row)}</strong>.
            </p>
          </>
        ) : (
          <p className="rounded-xl bg-surface px-4 py-3 text-[15px] text-muted">
            {waist.trim() && typed > 0
              ? "That waist is outside this chart (22.5 to 35 inches). Check the brand's own chart, or its plus or petite range."
              : "Type your waist measurement to see your size."}
          </p>
        )}
      </div>
    </div>
  );
}
