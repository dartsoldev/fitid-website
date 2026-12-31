"use client";

import { useId, useState } from "react";
import { dressShirtFor, inchesFromCm, letterForChest } from "@/lib/size/shirt";
import { cn } from "@/lib/utils";

const FIELDS = [
  { key: "chest", name: "Chest", hint: "Around the fullest part, under your arms", inch: "40", cm: "102" },
  { key: "neck", name: "Neck", hint: "Where the collar sits, one finger under the tape", inch: "15.5", cm: "39" },
  { key: "sleeve", name: "Sleeve", hint: "Middle of the back of your neck, over the shoulder, to the wrist", inch: "34", cm: "87" },
] as const;
type Key = (typeof FIELDS)[number]["key"];

const read = (text: string): number | undefined => {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() && Number.isFinite(value) && value > 0 ? value : undefined;
};

/** Chest for T-shirts and casual shirts; neck and sleeve for dress shirts. Nothing leaves the browser. */
export function ShirtSizeCalculator() {
  const id = useId();
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [typed, setTyped] = useState<Record<Key, string>>({ chest: "", neck: "", sleeve: "" });

  const inches = (key: Key) => {
    const value = read(typed[key]);
    return value === undefined ? undefined : unit === "cm" ? inchesFromCm(value) : value;
  };
  const chest = inches("chest");
  const neck = inches("neck");
  const sleeve = inches("sleeve");
  const letter = chest === undefined ? null : letterForChest(chest);
  const dress = neck === undefined ? null : dressShirtFor(neck, sleeve);

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">Your measurements</p>
        <div role="group" aria-label="Unit" className="flex gap-1 rounded-full border border-line bg-surface p-1">
          {(["in", "cm"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={unit === option}
              onClick={() => setUnit(option)}
              className={cn("h-8 rounded-full px-3.5 text-sm font-medium", unit === option ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink")}
            >
              {option === "in" ? "Inches" : "cm"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-3">
        {FIELDS.map((field) => (
          <label key={field.key} htmlFor={`${id}-${field.key}`} className="block text-sm font-semibold text-ink">
            {field.name} ({unit})
            <input
              id={`${id}-${field.key}`}
              type="text"
              inputMode="decimal"
              value={typed[field.key]}
              onChange={(event) => setTyped((current) => ({ ...current, [field.key]: event.target.value.slice(0, 6) }))}
              placeholder={unit === "in" ? field.inch : field.cm}
              className="mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3 text-lg font-medium text-ink placeholder:font-normal placeholder:text-muted/60 focus:border-primary-500"
            />
            <span className="mt-1 block text-xs font-normal text-muted">{field.hint}</span>
          </label>
        ))}
      </div>

      <div aria-live="polite" className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-surface p-4 sm:p-5">
          <p className="text-sm font-medium text-muted">T-shirts, polos and casual shirts</p>
          {letter === null ? (
            <p className="mt-2 text-[15px] text-muted">Type your chest to see your letter size.</p>
          ) : letter.ok ? (
            <>
              <p className="mt-1 text-3xl font-semibold text-ink">{letter.row.size}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                {letter.row.size} fits a chest of {letter.row.min} to {letter.row.max} inches.
                {letter.next ? ` You are near the top of it, so choose ${letter.next.size} if you like a looser fit.` : ""}
              </p>
            </>
          ) : (
            <p className="mt-2 text-[15px] text-muted">
              {letter.reason === "too_small"
                ? "That chest is smaller than this chart (31.5 inches). Look at the brand's XXS or boys' sizes."
                : "That chest is past the end of this chart (58 inches). Look at the brand's big and tall chart."}
            </p>
          )}
        </div>

        <div className="rounded-xl bg-surface p-4 sm:p-5">
          <p className="text-sm font-medium text-muted">Dress shirts</p>
          {neck === undefined ? (
            <p className="mt-2 text-[15px] text-muted">Type your neck, and your sleeve if you know it, to see your dress shirt size.</p>
          ) : dress ? (
            <>
              <p className="mt-1 text-3xl font-semibold text-ink">
                {dress.collar}
                {dress.sleeve ? ` / ${dress.sleeve}` : ""}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                A {dress.collar} inch collar is usually a size {dress.letter}, and a {dress.collarCm} on European shirts.
                {dress.sleeve
                  ? ` The second number, ${dress.sleeve}, is your sleeve length in inches.`
                  : sleeve === undefined
                    ? " Add your sleeve to get the second number."
                    : " That sleeve is outside this chart (32 to 39 inches), so check the brand's own lengths."}
              </p>
            </>
          ) : (
            <p className="mt-2 text-[15px] text-muted">That neck is outside this chart (13.5 to 19.5 inches). Check that you measured in the unit shown above.</p>
          )}
        </div>
      </div>
    </div>
  );
}
