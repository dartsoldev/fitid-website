"use client";

import { useId, useState } from "react";
import {
  estimateBody,
  feetInchesToCm,
  HEIGHT_CM,
  heightInRange,
  kgToLb,
  lbToKg,
  recommendSizes,
  WEIGHT_KG,
  weightInRange,
  cmToFeetInches,
  type FitPreference,
  type Sex,
  type Units,
} from "@/lib/size/quick-size";
import { cn } from "@/lib/utils";

const field = "mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3 text-base text-ink focus:border-primary-500";
const CM_PER_INCH = 2.54;
const FITS: { value: FitPreference; label: string }[] = [
  { value: "snug", label: "Snug" },
  { value: "regular", label: "Regular" },
  { value: "relaxed", label: "Relaxed" },
];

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

/**
 * Height and weight in, clothing sizes out, on one screen. The answer updates as you type.
 * Everything is worked out in the browser; nothing is sent anywhere.
 */
export function HeightWeightCalculator() {
  const id = useId();
  const [sex, setSex] = useState<Sex>("female");
  const [units, setUnits] = useState<Units>("imperial");
  const [fit, setFit] = useState<FitPreference>("regular");
  // Kept as the visitor typed them, so switching units can convert the numbers.
  const [feet, setFeet] = useState("5");
  const [inches, setInches] = useState("5");
  const [cm, setCm] = useState("165");
  const [lb, setLb] = useState("150");
  const [kg, setKg] = useState("68");

  const heightCm = units === "imperial" ? feetInchesToCm(Number(feet) || 0, Number(inches) || 0) : Number(cm);
  const weightKg = units === "imperial" ? lbToKg(Number(lb)) : Number(kg);
  const heightOk = heightInRange(heightCm);
  const weightOk = weightInRange(weightKg);
  const ready = heightOk && weightOk;

  function changeUnits(next: Units) {
    if (next === units) return;
    if (next === "metric") {
      if (heightOk) setCm(String(Math.round(heightCm)));
      if (weightOk) setKg(String(Math.round(weightKg)));
    } else {
      if (heightOk) {
        const h = cmToFeetInches(heightCm);
        setFeet(String(h.feet));
        setInches(String(h.inches));
      }
      if (weightOk) setLb(String(kgToLb(weightKg)));
    }
    setUnits(next);
  }

  const results = ready ? recommendSizes({ sex, heightCm, weightKg, fit }) : [];
  const body = ready ? estimateBody({ sex, heightCm, weightKg }) : null;
  const show = (valueCm: number) => (units === "imperial" ? `${(valueCm / CM_PER_INCH).toFixed(1)} in` : `${Math.round(valueCm)} cm`);
  const minHeight = cmToFeetInches(HEIGHT_CM.min);
  const maxHeight = cmToFeetInches(HEIGHT_CM.max);

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Sizes for" value={sex} onChange={setSex} options={[{ value: "female", label: "Women" }, { value: "male", label: "Men" }]} />
        <Toggle label="Units" value={units} onChange={changeUnits} options={[{ value: "imperial", label: "ft and lb" }, { value: "metric", label: "cm and kg" }]} />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {units === "imperial" ? (
          <fieldset className="min-w-0">
            <legend className="text-sm font-semibold text-ink">Height</legend>
            <div className="grid grid-cols-2 gap-2">
              <label htmlFor={`${id}-ft`} className="sr-only">
                Feet
              </label>
              <div className="relative">
                <input id={`${id}-ft`} inputMode="numeric" value={feet} onChange={(event) => setFeet(event.target.value.replace(/[^\d]/g, "").slice(0, 1))} className={cn(field, "pr-9")} />
                <span className="pointer-events-none absolute right-3 top-[1.15rem] text-sm text-muted">ft</span>
              </div>
              <label htmlFor={`${id}-in`} className="sr-only">
                Inches
              </label>
              <div className="relative">
                <input id={`${id}-in`} inputMode="numeric" value={inches} onChange={(event) => setInches(event.target.value.replace(/[^\d]/g, "").slice(0, 2))} className={cn(field, "pr-9")} />
                <span className="pointer-events-none absolute right-3 top-[1.15rem] text-sm text-muted">in</span>
              </div>
            </div>
          </fieldset>
        ) : (
          <label htmlFor={`${id}-cm`} className="block text-sm font-semibold text-ink">
            Height (cm)
            <input id={`${id}-cm`} inputMode="decimal" value={cm} onChange={(event) => setCm(event.target.value.replace(/[^\d.]/g, "").slice(0, 5))} className={field} />
          </label>
        )}

        {units === "imperial" ? (
          <label htmlFor={`${id}-lb`} className="block text-sm font-semibold text-ink">
            Weight (lb)
            <input id={`${id}-lb`} inputMode="numeric" value={lb} onChange={(event) => setLb(event.target.value.replace(/[^\d.]/g, "").slice(0, 5))} className={field} />
          </label>
        ) : (
          <label htmlFor={`${id}-kg`} className="block text-sm font-semibold text-ink">
            Weight (kg)
            <input id={`${id}-kg`} inputMode="decimal" value={kg} onChange={(event) => setKg(event.target.value.replace(/[^\d.]/g, "").slice(0, 5))} className={field} />
          </label>
        )}

        <label htmlFor={`${id}-fit`} className="block text-sm font-semibold text-ink">
          How you like your clothes
          <select id={`${id}-fit`} value={fit} onChange={(event) => setFit(event.target.value as FitPreference)} className={field}>
            {FITS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div aria-live="polite" className="mt-6">
        {ready ? (
          <>
            <dl className="grid gap-3 sm:grid-cols-3">
              {results.map((result) => (
                <div key={result.category} className="rounded-xl bg-surface p-4 text-center first:bg-primary-500 first:text-white">
                  <dt className="text-sm">{result.categoryLabel}</dt>
                  <dd className="mt-1 text-4xl font-semibold tracking-tight">{result.size}</dd>
                  <dd className="mt-0.5 text-sm opacity-80">{result.sizeLabel}</dd>
                  {result.between ? (
                    <dd className="mt-2 text-xs opacity-90">
                      Between {result.between.snugger} and {result.between.looser}
                    </dd>
                  ) : null}
                </div>
              ))}
            </dl>
            {body ? (
              <p className="mt-4 text-sm text-muted">
                We estimate your chest at about <strong className="text-ink">{show(body.chestCm)}</strong>, your waist at about{" "}
                <strong className="text-ink">{show(body.waistCm)}</strong> and your hips at about <strong className="text-ink">{show(body.hipsCm)}</strong>.
                These are averages for your height and weight, so your own body can differ.
              </p>
            ) : null}
          </>
        ) : (
          <p role="alert" className="rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
            {!heightOk
              ? units === "imperial"
                ? `Enter a height between ${minHeight.feet} ft ${minHeight.inches} in and ${maxHeight.feet} ft ${maxHeight.inches} in.`
                : `Enter a height between ${HEIGHT_CM.min} and ${HEIGHT_CM.max} cm.`
              : units === "imperial"
                ? `Enter a weight between ${kgToLb(WEIGHT_KG.min)} and ${kgToLb(WEIGHT_KG.max)} lb.`
                : `Enter a weight between ${WEIGHT_KG.min} and ${WEIGHT_KG.max} kg.`}
          </p>
        )}
      </div>
    </div>
  );
}
