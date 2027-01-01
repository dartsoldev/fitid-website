"use client";

import { useId, useState } from "react";
import { heightText, inchesFromCm, menInseamForHeight, menPantsForWaist, rangeText, womenLengthForHeight, womenPantsFor } from "@/lib/size/pants";
import { cn } from "@/lib/utils";

type Who = "women" | "men";
type Unit = "in" | "cm";

const field =
  "mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3 text-lg font-medium text-ink placeholder:font-normal placeholder:text-muted/60 focus:border-primary-500";

const read = (text: string): number | undefined => {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() && Number.isFinite(value) && value > 0 ? value : undefined;
};
/** "8 and 10", or "0" for one size. */
const both = (sizes: readonly string[]) => sizes.join(" and ");
const clean = (text: string, length: number) => text.replace(/[^\d.,]/g, "").slice(0, length);

function Toggle<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full border border-line bg-surface p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn("h-9 flex-1 rounded-full px-4 text-sm font-medium transition-colors", value === option.value ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink")}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Waist, hips and height in; pants size and length out. Nothing leaves the browser. */
export function PantsSizeCalculator() {
  const id = useId();
  const [who, setWho] = useState<Who>("women");
  const [unit, setUnit] = useState<Unit>("in");
  const [waistText, setWaistText] = useState("");
  const [hipsText, setHipsText] = useState("");
  const [feet, setFeet] = useState("");
  const [inches, setInches] = useState("");
  const [heightCm, setHeightCm] = useState("");

  const toInches = (text: string) => {
    const value = read(text);
    return value === undefined ? undefined : unit === "cm" ? inchesFromCm(value) : value;
  };
  const waist = toInches(waistText);
  const hips = toInches(hipsText);
  const height = unit === "cm" ? toInches(heightCm) : read(feet) === undefined ? undefined : read(feet)! * 12 + (read(inches) ?? 0);

  const women = who === "women" && waist !== undefined ? womenPantsFor(waist, hips) : null;
  const men = who === "men" && waist !== undefined ? menPantsForWaist(waist) : null;
  const womenLength = who === "women" && height !== undefined ? womenLengthForHeight(height) : null;
  const menLength = who === "men" && height !== undefined ? menInseamForHeight(height) : null;

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Sizes for" value={who} onChange={setWho} options={[{ value: "women", label: "Women" }, { value: "men", label: "Men" }]} />
        <Toggle label="Unit" value={unit} onChange={setUnit} options={[{ value: "in", label: "Inches" }, { value: "cm", label: "cm" }]} />
      </div>

      <div className={cn("mt-5 grid gap-4", who === "women" ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        <label htmlFor={`${id}-waist`} className="block text-sm font-semibold text-ink">
          Waist ({unit})
          <input
            id={`${id}-waist`}
            type="text"
            inputMode="decimal"
            value={waistText}
            onChange={(event) => setWaistText(clean(event.target.value, 6))}
            placeholder={unit === "in" ? (who === "women" ? "30" : "34") : who === "women" ? "76" : "86"}
            className={field}
          />
          <span className="mt-1 block text-xs font-normal text-muted">Around the narrowest part of your middle</span>
        </label>

        {who === "women" ? (
          <label htmlFor={`${id}-hips`} className="block text-sm font-semibold text-ink">
            Hips ({unit}) <span className="font-normal text-muted">optional</span>
            <input
              id={`${id}-hips`}
              type="text"
              inputMode="decimal"
              value={hipsText}
              onChange={(event) => setHipsText(clean(event.target.value, 6))}
              placeholder={unit === "in" ? "40" : "102"}
              className={field}
            />
            <span className="mt-1 block text-xs font-normal text-muted">Around the fullest part</span>
          </label>
        ) : null}

        {unit === "in" ? (
          <fieldset className="min-w-0">
            <legend className="text-sm font-semibold text-ink">
              Height <span className="font-normal text-muted">for the length</span>
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <label htmlFor={`${id}-ft`} className="sr-only">
                Feet
              </label>
              <div className="relative">
                <input id={`${id}-ft`} type="text" inputMode="numeric" value={feet} onChange={(event) => setFeet(event.target.value.replace(/[^\d]/g, "").slice(0, 1))} placeholder="5" className={cn(field, "pr-9")} />
                <span className="pointer-events-none absolute right-3 top-[1.2rem] text-sm text-muted">ft</span>
              </div>
              <label htmlFor={`${id}-in`} className="sr-only">
                Inches
              </label>
              <div className="relative">
                <input id={`${id}-in`} type="text" inputMode="decimal" value={inches} onChange={(event) => setInches(clean(event.target.value, 4))} placeholder="7" className={cn(field, "pr-9")} />
                <span className="pointer-events-none absolute right-3 top-[1.2rem] text-sm text-muted">in</span>
              </div>
            </div>
          </fieldset>
        ) : (
          <label htmlFor={`${id}-height`} className="block text-sm font-semibold text-ink">
            Height (cm) <span className="font-normal text-muted">for the length</span>
            <input id={`${id}-height`} type="text" inputMode="decimal" value={heightCm} onChange={(event) => setHeightCm(clean(event.target.value, 6))} placeholder="170" className={field} />
          </label>
        )}
      </div>

      <div aria-live="polite" className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-surface p-4 sm:p-5">
          <p className="text-sm font-medium text-muted">{who === "women" ? "Your women's pants size" : "Your men's pants size"}</p>
          {waist === undefined ? (
            <p className="mt-2 text-[15px] text-muted">Type your waist to see your size.</p>
          ) : who === "women" ? (
            women && women.ok ? (
              <>
                <p className="mt-1 text-3xl font-semibold text-ink">
                  {women.row.letter} <span className="text-xl font-medium text-muted">US {women.start}</span>
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">
                  {women.row.letter} covers US {both(women.row.us)}, UK {both(women.row.uk)} and EU {both(women.row.eu)}. It fits a waist of {rangeText(women.row.waist)} inches and hips of {rangeText(women.row.hips)} inches.
                  {women.row.us.length > 1 ? ` Start with the ${women.start}.` : ""}
                  {women.byHips ? " Your hips point to a bigger size than your waist, so we followed your hips." : ""}
                  {women.plus ? ` In plus sizes this waist is a ${women.plus.letter} (${women.plus.us.join(" to ")}).` : ""}
                </p>
              </>
            ) : (
              <p className="mt-2 text-[15px] text-muted">
                {women && !women.ok && women.reason === "too_small"
                  ? "That waist is smaller than this chart (21.25 inches). Check that you measured in the unit shown above."
                  : "That waist is past the end of this chart (54.5 inches). Check that you measured in the unit shown above."}
              </p>
            )
          ) : men && men.ok ? (
            <>
              <p className="mt-1 text-3xl font-semibold text-ink">
                {men.row.size}
                {menLength && menLength.ok ? ` x ${menLength.inseam}` : ""}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                A size {men.row.size} fits a waist of {rangeText(men.row.waist)} inches and hips of {rangeText(men.row.hips)} inches.
                {men.even ? ` Many brands skip odd sizes. If yours does, take the ${men.even}.` : ""}
                {men.letter ? ` In joggers and shorts sold by letter, you are a size ${men.letter}.` : ""}
              </p>
            </>
          ) : (
            <p className="mt-2 text-[15px] text-muted">
              {men && !men.ok && men.reason === "too_small"
                ? "That waist is smaller than this chart (27.5 inches). Look at the brand's boys' or slim sizes."
                : "That waist is past the end of this chart (43.5 inches). Look at the brand's big and tall chart."}
            </p>
          )}
        </div>

        <div className="rounded-xl bg-surface p-4 sm:p-5">
          <p className="text-sm font-medium text-muted">{who === "women" ? "Your length" : "Your inseam"}</p>
          {height === undefined ? (
            <p className="mt-2 text-[15px] text-muted">Add your height to see {who === "women" ? "if you need short, regular or tall" : "your inseam, the second number in a size like 34 x 32"}.</p>
          ) : who === "women" ? (
            womenLength ? (
              <>
                <p className="mt-1 text-3xl font-semibold text-ink">{womenLength}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">
                  At {heightText(height)} you are in the {womenLength.toLowerCase()} length.
                  {womenLength === "Short" ? " Short pants have an inseam 2 inches shorter than regular." : ""}
                  {womenLength === "Tall" ? " Tall pants have an inseam 2 inches longer than regular." : ""} The inseam in inches changes with each style, so check it on the product
                  page.
                </p>
              </>
            ) : (
              <p className="mt-2 text-[15px] text-muted">Enter a height between 4 ft and 7 ft.</p>
            )
          ) : menLength && menLength.ok ? (
            <>
              <p className="mt-1 text-3xl font-semibold text-ink">{menLength.inseam} in</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                At {heightText(height)} the chart gives a {menLength.inseam} inch inseam.
                {menLength.also ? ` You are right where two lengths meet, so a ${menLength.also} can also fit.` : ""} Long legs or a short body can move you one length up or
                down.
              </p>
            </>
          ) : (
            <p className="mt-2 text-[15px] text-muted">
              {menLength && !menLength.ok && menLength.reason === "too_short"
                ? "This chart starts at 5 ft 6 in. Measure the inside leg of a pair that fits, and look for that inseam or a short length."
                : "This chart ends at 6 ft 8 in. Measure the inside leg of a pair that fits, and look for a big and tall range."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
