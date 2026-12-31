"use client";

import { useId, useState } from "react";
import { AREAS, dressRows, dressSize, dressSizeFromHeightWeight, inchesFromCm, rangeText, type Area, type DressStyle } from "@/lib/size/dress";
import { feetInchesToCm, HEIGHT_CM, heightInRange, lbToKg, WEIGHT_KG, weightInRange } from "@/lib/size/quick-size";
import { cn } from "@/lib/utils";

const LABELS: Record<Area, { name: string; hint: string }> = {
  bust: { name: "Chest", hint: "Around the fullest part" },
  waist: { name: "Waist", hint: "Around the narrowest part" },
  hips: { name: "Hips", hint: "Around the widest part" },
};

const STYLES: { value: DressStyle; label: string; hint: string }[] = [
  { value: "fitted", label: "Fitted", hint: "Bodycon, sheath or pencil. All three measurements matter." },
  { value: "aline", label: "A-line or wrap", hint: "Fitted on top, loose over the hips. Chest and waist matter." },
  { value: "loose", label: "Loose", hint: "Shift, tent or oversized. Only the chest matters." },
];

type Mode = "tape" | "body";
const MODES: { value: Mode; label: string }[] = [
  { value: "tape", label: "I have my measurements" },
  { value: "body", label: "Height and weight only" },
];

const read = (text: string): number | undefined => {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() && Number.isFinite(value) && value > 0 ? value : undefined;
};

const input = "mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3 text-lg font-medium text-ink placeholder:font-normal placeholder:text-muted/60 focus:border-primary-500";
const chip = (active: boolean) =>
  cn("h-10 rounded-full border px-4 text-sm font-medium transition-colors", active ? "border-primary-500 bg-primary-500 text-white" : "border-line bg-white text-ink hover:border-primary-300");

/** Measurements (or height and weight) in, one dress size out. Nothing leaves the browser. */
export function DressSizeCalculator() {
  const id = useId();
  const [mode, setMode] = useState<Mode>("tape");
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [typed, setTyped] = useState<Record<Area, string>>({ bust: "", waist: "", hips: "" });
  const [body, setBody] = useState({ feet: "", inches: "", cm: "", weight: "" });
  const [style, setStyle] = useState<DressStyle>("fitted");

  const toInches = (text: string) => {
    const value = read(text);
    return value === undefined ? undefined : unit === "cm" ? inchesFromCm(value) : value;
  };

  // Height and weight: metric with "cm", feet, inches and pounds with "in".
  const heightCm = unit === "cm" ? read(body.cm) : read(body.feet) === undefined ? undefined : feetInchesToCm(read(body.feet)!, read(body.inches) ?? 0);
  const weightKg = read(body.weight) === undefined ? undefined : unit === "cm" ? read(body.weight)! : lbToKg(read(body.weight)!);
  const bodyReady = heightCm !== undefined && weightKg !== undefined;
  const bodyInRange = bodyReady && heightInRange(heightCm) && weightInRange(weightKg);

  const outcome =
    mode === "tape"
      ? dressSize({ bust: toInches(typed.bust), waist: toInches(typed.waist), hips: toInches(typed.hips) }, style)
      : bodyInRange
        ? dressSizeFromHeightWeight(heightCm, weightKg, style)
        : ({ ok: false, reason: "empty" } as const);
  const activeStyle = STYLES.find((option) => option.value === style)!;
  const sizeIndex = outcome.ok ? dressRows.indexOf(outcome.result.size) : -1;

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="What do you know?" className="flex flex-wrap gap-2">
          {MODES.map((option) => (
            <button key={option.value} type="button" aria-pressed={mode === option.value} onClick={() => setMode(option.value)} className={chip(mode === option.value)}>
              {option.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Unit" className="flex gap-1 rounded-full border border-line bg-surface p-1">
          {(["in", "cm"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={unit === option}
              onClick={() => setUnit(option)}
              className={cn("h-8 rounded-full px-3.5 text-sm font-medium", unit === option ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink")}
            >
              {option === "in" ? (mode === "tape" ? "Inches" : "ft, lb") : mode === "tape" ? "cm" : "cm, kg"}
            </button>
          ))}
        </div>
      </div>

      {mode === "tape" ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {AREAS.map((area) => (
            <label key={area} htmlFor={`${id}-${area}`} className="block text-sm font-semibold text-ink">
              {LABELS[area].name} ({unit})
              <input
                id={`${id}-${area}`}
                type="text"
                inputMode="decimal"
                value={typed[area]}
                onChange={(event) => setTyped((current) => ({ ...current, [area]: event.target.value.slice(0, 6) }))}
                placeholder={unit === "in" ? { bust: "36", waist: "29", hips: "39" }[area] : { bust: "91", waist: "74", hips: "99" }[area]}
                className={input}
              />
              <span className="mt-1 block text-xs font-normal text-muted">{LABELS[area].hint}</span>
            </label>
          ))}
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {unit === "cm" ? (
            <label htmlFor={`${id}-cm`} className="block text-sm font-semibold text-ink">
              Height (cm)
              <input id={`${id}-cm`} type="text" inputMode="decimal" value={body.cm} onChange={(event) => setBody((b) => ({ ...b, cm: event.target.value.slice(0, 5) }))} placeholder="165" className={input} />
            </label>
          ) : (
            <div>
              <p className="text-sm font-semibold text-ink">Height</p>
              <div className="grid grid-cols-2 gap-2">
                <label htmlFor={`${id}-ft`} className="block">
                  <span className="sr-only">Feet</span>
                  <input id={`${id}-ft`} type="text" inputMode="numeric" value={body.feet} onChange={(event) => setBody((b) => ({ ...b, feet: event.target.value.slice(0, 1) }))} placeholder="5 ft" className={input} />
                </label>
                <label htmlFor={`${id}-inch`} className="block">
                  <span className="sr-only">Inches</span>
                  <input id={`${id}-inch`} type="text" inputMode="decimal" value={body.inches} onChange={(event) => setBody((b) => ({ ...b, inches: event.target.value.slice(0, 4) }))} placeholder="5 in" className={input} />
                </label>
              </div>
            </div>
          )}
          <label htmlFor={`${id}-weight`} className="block text-sm font-semibold text-ink">
            Weight ({unit === "cm" ? "kg" : "lb"})
            <input id={`${id}-weight`} type="text" inputMode="decimal" value={body.weight} onChange={(event) => setBody((b) => ({ ...b, weight: event.target.value.slice(0, 5) }))} placeholder={unit === "cm" ? "63" : "140"} className={input} />
          </label>
        </div>
      )}

      <fieldset className="mt-6 min-w-0">
        <legend className="text-sm font-semibold text-ink">How is the dress cut?</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {STYLES.map((option) => (
            <button key={option.value} type="button" aria-pressed={style === option.value} onClick={() => setStyle(option.value)} className={chip(style === option.value)}>
              {option.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">{activeStyle.hint}</p>
      </fieldset>

      <div aria-live="polite" className="mt-6 rounded-xl bg-surface p-4 sm:p-5">
        {outcome.ok ? (
          <>
            <p className="text-sm font-medium text-muted">{mode === "tape" ? "Your dress size, as a starting point" : "Your likely dress size (an estimate)"}</p>
            <dl className="mt-2 grid grid-cols-3 gap-2.5">
              {[
                { label: "US", value: outcome.result.size.us, main: true },
                { label: "UK and AU", value: outcome.result.size.uk, main: false },
                { label: "EU", value: outcome.result.size.eu, main: false },
              ].map((cell) => (
                <div key={cell.label} className={cn("rounded-xl px-3 py-3 text-center", cell.main ? "bg-primary-500 text-white" : "bg-white text-ink")}>
                  <dt className={cn("text-xs font-medium", cell.main ? "text-white/80" : "text-muted")}>{cell.label}</dt>
                  <dd className="mt-0.5 text-2xl font-semibold">{cell.value}</dd>
                </div>
              ))}
            </dl>
            {mode === "tape" ? (
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                {AREAS.filter((area) => outcome.result.byArea[area])
                  .map((area) => `Your ${LABELS[area].name.toLowerCase()} ${area === "hips" ? "point" : "points"} to a US ${outcome.result.byArea[area]!.us}`)
                  .join(". ")}
                . For this cut, your <strong className="text-ink">{LABELS[outcome.result.decidedBy].name.toLowerCase()}</strong>{" "}
                {outcome.result.decidedBy === "hips" ? "decide" : "decides"} the size.
              </p>
            ) : (
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                This comes from average body shapes for your height and weight, so it can be a size out. Measure your chest, waist and hips for a
                surer answer.
              </p>
            )}
            {mode === "tape" && outcome.result.mixed ? (
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Your measurements point to quite different sizes. Choose the larger one and have it taken in, or look for a stretch fabric or a looser cut.
              </p>
            ) : null}
            <p className="mt-2 text-xs text-muted">
              On this chart a US {outcome.result.size.us} fits a chest of {rangeText("bust", sizeIndex)} in, a waist of {rangeText("waist", sizeIndex)} in and hips of{" "}
              {rangeText("hips", sizeIndex)} in.
            </p>
          </>
        ) : (
          <p className="text-[15px] text-muted">
            {outcome.reason === "too_big"
              ? "This is past the end of this chart (US 22). Look at the brand's plus-size chart, which uses different numbers."
              : mode === "tape"
                ? "Type at least one measurement to see your size. All three give the best answer."
                : bodyReady && !bodyInRange
                  ? `Use a height from ${HEIGHT_CM.min} to ${HEIGHT_CM.max} cm and a weight from ${WEIGHT_KG.min} to ${WEIGHT_KG.max} kg.`
                  : "Type your height and weight to see your likely size."}
          </p>
        )}
      </div>
    </div>
  );
}
