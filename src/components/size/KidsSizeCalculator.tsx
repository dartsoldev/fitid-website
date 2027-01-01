"use client";

import { useId, useState } from "react";
import { AGE_RANGE_MONTHS, cmFromInches, GROUP_LABELS, HEIGHT_RANGE, inchesFromCm, kidsSize, sizeNames, type KidsRow } from "@/lib/size/kids";
import { cn } from "@/lib/utils";

const field = "mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3 text-base text-ink focus:border-primary-500";

const read = (text: string): number | undefined => {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() && Number.isFinite(value) && value > 0 ? value : undefined;
};

const heightText = (row: KidsRow) => `${row.heightMin} to ${row.heightMax} in (${cmFromInches(row.heightMin)} to ${cmFromInches(row.heightMax)} cm)`;

/** A child's height, age, or both in; a clothing size out. Nothing leaves the browser. */
export function KidsSizeCalculator() {
  const id = useId();
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [height, setHeight] = useState("");
  const [years, setYears] = useState("");
  const [months, setMonths] = useState("0");

  const typed = read(height);
  const heightInches = typed === undefined ? undefined : unit === "cm" ? inchesFromCm(typed) : typed;
  const ageMonths = years === "" ? undefined : Number(years) * 12 + Number(months);
  const outcome = kidsSize({ heightInches, ageMonths });
  const showMonths = years !== "" && Number(years) < 2;

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={`${id}-height`} className="text-sm font-semibold text-ink">
              Child&apos;s height
            </label>
            <div role="group" aria-label="Unit" className="flex gap-1 rounded-full border border-line bg-surface p-1">
              {(["in", "cm"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={unit === option}
                  onClick={() => setUnit(option)}
                  className={cn("h-7 rounded-full px-3 text-sm font-medium", unit === option ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink")}
                >
                  {option === "in" ? "Inches" : "cm"}
                </button>
              ))}
            </div>
          </div>
          <input
            id={`${id}-height`}
            type="text"
            inputMode="decimal"
            value={height}
            onChange={(event) => setHeight(event.target.value.slice(0, 6))}
            placeholder={unit === "in" ? "45" : "114"}
            className={cn(field, "text-lg font-medium placeholder:font-normal placeholder:text-muted/60")}
          />
          <p className="mt-1 text-xs text-muted">Standing straight, without shoes. This is the best guide.</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink">Child&apos;s age</p>
          <div className={cn("grid gap-2", showMonths ? "grid-cols-2" : "grid-cols-1")}>
            <label htmlFor={`${id}-years`} className="block">
              <span className="sr-only">Years</span>
              <select id={`${id}-years`} value={years} onChange={(event) => setYears(event.target.value)} className={field}>
                <option value="">Choose an age</option>
                <option value="0">Under 1 year</option>
                {Array.from({ length: AGE_RANGE_MONTHS.max / 12 - 1 }, (_, i) => i + 1).map((year) => (
                  <option key={year} value={year}>
                    {year} {year === 1 ? "year" : "years"}
                  </option>
                ))}
              </select>
            </label>
            {showMonths ? (
              <label htmlFor={`${id}-months`} className="block">
                <span className="sr-only">Months</span>
                <select id={`${id}-months`} value={months} onChange={(event) => setMonths(event.target.value)} className={field}>
                  {Array.from({ length: 12 }, (_, i) => i).map((month) => (
                    <option key={month} value={month}>
                      {month} {month === 1 ? "month" : "months"}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-muted">Optional. Use it when you cannot measure, for example for a gift.</p>
        </div>
      </div>

      <div aria-live="polite" className="mt-6 rounded-xl bg-surface p-4 sm:p-5">
        {outcome.ok && outcome.sizes.length > 0 ? (
          <>
            <p className="text-sm font-medium text-muted">{outcome.by === "height" ? "Size for this height" : "Usual size for this age (an estimate)"}</p>
            <p className="mt-1 text-3xl font-semibold text-ink">{sizeNames(outcome.sizes)}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              {outcome.sizes.length > 1
                ? `Both fit here. ${outcome.sizes.map((row) => `${row.size} is a ${GROUP_LABELS[row.group].toLowerCase()} size`).join(", and ")}. `
                : `${GROUP_LABELS[outcome.sizes[0]!.group]} size. `}
              {outcome.sizes[0]!.size} fits a height of {heightText(outcome.sizes[0]!)}.
            </p>
            {outcome.by === "height" && outcome.tallForAge ? (
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Your child is tall for this age. Children of this age usually wear {sizeNames(outcome.ageSizes)}, so go by the height.
              </p>
            ) : null}
            {outcome.by === "height" && outcome.shortForAge ? (
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Children of this age usually wear {sizeNames(outcome.ageSizes)}, but this height points to a smaller size. Go by the height.
              </p>
            ) : null}
            {outcome.by === "age" ? (
              <p className="mt-2 text-[15px] leading-relaxed text-muted">Children of one age differ a lot in height. Add the height for a surer answer.</p>
            ) : null}
          </>
        ) : (
          <p className="text-[15px] text-muted">
            {!outcome.ok && outcome.reason === "too_small"
              ? `That is shorter than this chart (${HEIGHT_RANGE.min} inches, ${cmFromInches(HEIGHT_RANGE.min)} cm). Check that you chose the right unit, or look for premature baby sizes.`
              : !outcome.ok && outcome.reason === "too_tall"
                ? `That is past the end of this kids' chart (${HEIGHT_RANGE.max} inches, ${cmFromInches(HEIGHT_RANGE.max)} cm). Look at adult sizes.`
                : !outcome.ok && outcome.reason === "too_old"
                  ? "This chart ends at 15 years. Look at adult sizes."
                  : "Type your child's height, or choose an age, to see the size."}
          </p>
        )}
      </div>
    </div>
  );
}
