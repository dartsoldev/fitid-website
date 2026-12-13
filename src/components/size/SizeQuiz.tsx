"use client";

import { useEffect, useId, useState } from "react";
import { ArrowLeft, ArrowRight, Lock, RotateCcw } from "lucide-react";
import {
  HEIGHT_CM,
  WEIGHT_KG,
  cmToFeetInches,
  feetInchesToCm,
  heightInRange,
  kgToLb,
  lbToKg,
  recommendSizes,
  weightInRange,
  type FitPreference,
  type Sex,
  type Units,
} from "@/lib/size/quick-size";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "tryonist.size";
const STEPS = 4;

interface Saved {
  sex: Sex;
  heightCm: number;
  weightKg: number;
  fit: FitPreference;
  units: Units;
}

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: "female", label: "Women" },
  { value: "male", label: "Men" },
];

const FIT_OPTIONS: { value: FitPreference; label: string; hint: string }[] = [
  { value: "snug", label: "Snug", hint: "Close to the body" },
  { value: "regular", label: "Regular", hint: "Not tight, not loose" },
  { value: "relaxed", label: "Relaxed", hint: "Room to move" },
];

function readSaved(): Saved | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Saved> | null;
    if (!value) return null;
    const ok =
      (value.sex === "female" || value.sex === "male") &&
      typeof value.heightCm === "number" &&
      heightInRange(value.heightCm) &&
      typeof value.weightKg === "number" &&
      weightInRange(value.weightKg) &&
      FIT_OPTIONS.some((option) => option.value === value.fit) &&
      (value.units === "metric" || value.units === "imperial");
    return ok ? (value as Saved) : null;
  } catch {
    return null;
  }
}

function writeSaved(value: Saved | null): void {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage blocked: answers simply are not remembered */
  }
}

/** Four easy questions, one per screen, then a size. Nothing leaves the browser. */
export function SizeQuiz({ className }: { className?: string }) {
  const [step, setStep] = useState(0);
  const [units, setUnits] = useState<Units>("metric");
  const [sex, setSex] = useState<Sex | null>(null);
  const [cm, setCm] = useState("");
  const [feet, setFeet] = useState("");
  const [inches, setInches] = useState("");
  const [weight, setWeight] = useState("");
  const [fit, setFit] = useState<FitPreference | null>(null);
  const [error, setError] = useState("");
  const headingId = useId();

  // Bring back earlier answers, or pick the units most people in the visitor's country use.
  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      const saved = readSaved();
      if (!saved) {
        if (/^en-US$/i.test(navigator.language)) setUnits("imperial");
        return;
      }
      const ftIn = cmToFeetInches(saved.heightCm);
      setUnits(saved.units);
      setSex(saved.sex);
      setCm(String(Math.round(saved.heightCm)));
      setFeet(String(ftIn.feet));
      setInches(String(ftIn.inches));
      setWeight(String(saved.units === "imperial" ? kgToLb(saved.weightKg) : Math.round(saved.weightKg)));
      setFit(saved.fit);
      setStep(STEPS);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const heightCm = units === "metric" ? Number(cm) : feetInchesToCm(Number(feet), Number(inches || 0));
  const weightKg = units === "metric" ? Number(weight) : lbToKg(Number(weight));

  function switchUnits() {
    const next: Units = units === "metric" ? "imperial" : "metric";
    // Carry over what is already typed so nobody has to enter it twice.
    if (next === "imperial") {
      if (cm && heightInRange(Number(cm))) {
        const ftIn = cmToFeetInches(Number(cm));
        setFeet(String(ftIn.feet));
        setInches(String(ftIn.inches));
      }
      if (weight) setWeight(String(kgToLb(Number(weight))));
    } else {
      if (feet) setCm(String(Math.round(feetInchesToCm(Number(feet), Number(inches || 0)))));
      if (weight) setWeight(String(Math.round(lbToKg(Number(weight)))));
    }
    setUnits(next);
    setError("");
  }

  function next() {
    if (step === 1 && !heightInRange(heightCm)) {
      const low = cmToFeetInches(HEIGHT_CM.min);
      const high = cmToFeetInches(HEIGHT_CM.max);
      setError(
        units === "metric"
          ? `Enter a height between ${HEIGHT_CM.min} and ${HEIGHT_CM.max} cm.`
          : `Enter a height between ${low.feet} ft ${low.inches} in and ${high.feet} ft ${high.inches} in.`,
      );
      return;
    }
    if (step === 2 && !weightInRange(weightKg)) {
      setError(
        units === "metric"
          ? `Enter a weight between ${WEIGHT_KG.min} and ${WEIGHT_KG.max} kg.`
          : `Enter a weight between ${kgToLb(WEIGHT_KG.min)} and ${kgToLb(WEIGHT_KG.max)} lb.`,
      );
      return;
    }
    setError("");
    setStep((current) => current + 1);
  }

  function chooseSex(value: Sex) {
    setSex(value);
    setStep(1);
  }

  function chooseFit(value: FitPreference) {
    setFit(value);
    if (sex) writeSaved({ sex, heightCm, weightKg, fit: value, units });
    setStep(STEPS);
  }

  function startOver() {
    writeSaved(null);
    setSex(null);
    setCm("");
    setFeet("");
    setInches("");
    setWeight("");
    setFit(null);
    setError("");
    setStep(0);
  }

  const done = step >= STEPS && sex !== null && fit !== null;
  const results = done ? recommendSizes({ sex, heightCm, weightKg, fit }) : [];
  const numberInput =
    "h-14 w-full rounded-xl border border-line bg-white px-4 text-center text-2xl font-semibold text-ink outline-none focus:border-primary-500";

  return (
    <section aria-labelledby={headingId} className={cn("rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8", className)}>
      {!done ? (
        <>
          <div className="flex items-center gap-3">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep((current) => current - 1);
                }}
                aria-label="Back to the previous question"
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-ink hover:bg-surface"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </button>
            ) : null}
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-primary-50"
              role="progressbar"
              aria-label="Progress"
              aria-valuemin={0}
              aria-valuemax={STEPS}
              aria-valuenow={step}
            >
              <div className="h-full rounded-full bg-primary-500 transition-[width] duration-300" style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
            </div>
            <span className="shrink-0 text-sm font-medium text-muted">
              {step + 1} of {STEPS}
            </span>
          </div>

          <form
            className="mt-6"
            onSubmit={(event) => {
              event.preventDefault();
              next();
            }}
          >
            {step === 0 ? (
              <>
                <h3 id={headingId} className="text-2xl font-semibold tracking-tight text-ink">
                  Who is this for?
                </h3>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {SEX_OPTIONS.map((option) => (
                    <BigChoice key={option.value} selected={sex === option.value} onClick={() => chooseSex(option.value)} label={option.label} />
                  ))}
                </div>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <h3 id={headingId} className="text-2xl font-semibold tracking-tight text-ink">
                  How tall are you?
                </h3>
                {units === "metric" ? (
                  <label className="mt-5 block">
                    <span className="sr-only">Height in centimetres</span>
                    <span className="flex items-center gap-3">
                      <input autoFocus inputMode="numeric" pattern="[0-9]*" value={cm} onChange={(event) => setCm(event.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="170" className={numberInput} />
                      <span className="w-10 text-lg font-medium text-muted">cm</span>
                    </span>
                  </label>
                ) : (
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <label className="flex items-center gap-2">
                      <span className="sr-only">Feet</span>
                      <input autoFocus inputMode="numeric" pattern="[0-9]*" value={feet} onChange={(event) => setFeet(event.target.value.replace(/\D/g, "").slice(0, 1))} placeholder="5" className={numberInput} />
                      <span className="text-lg font-medium text-muted">ft</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <span className="sr-only">Inches</span>
                      <input inputMode="numeric" pattern="[0-9]*" value={inches} onChange={(event) => setInches(event.target.value.replace(/\D/g, "").slice(0, 2))} placeholder="7" className={numberInput} />
                      <span className="text-lg font-medium text-muted">in</span>
                    </label>
                  </div>
                )}
              </>
            ) : null}

            {step === 2 ? (
              <>
                <h3 id={headingId} className="text-2xl font-semibold tracking-tight text-ink">
                  How much do you weigh?
                </h3>
                <label className="mt-5 block">
                  <span className="sr-only">Weight in {units === "metric" ? "kilograms" : "pounds"}</span>
                  <span className="flex items-center gap-3">
                    <input autoFocus inputMode="numeric" pattern="[0-9]*" value={weight} onChange={(event) => setWeight(event.target.value.replace(/\D/g, "").slice(0, 3))} placeholder={units === "metric" ? "70" : "155"} className={numberInput} />
                    <span className="w-10 text-lg font-medium text-muted">{units === "metric" ? "kg" : "lb"}</span>
                  </span>
                </label>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <h3 id={headingId} className="text-2xl font-semibold tracking-tight text-ink">
                  How do you like your clothes?
                </h3>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {FIT_OPTIONS.map((option) => (
                    <BigChoice key={option.value} selected={fit === option.value} onClick={() => chooseFit(option.value)} label={option.label} hint={option.hint} />
                  ))}
                </div>
              </>
            ) : null}

            {error ? (
              <p role="alert" className="mt-3 text-sm text-error">
                {error}
              </p>
            ) : null}

            {step === 1 || step === 2 ? (
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary-500 px-6 text-base font-medium text-white transition-colors hover:bg-primary-600"
                >
                  Next
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={switchUnits} className="text-sm font-medium text-primary-500 underline underline-offset-2">
                  Switch to {units === "metric" ? "ft, lb" : "cm, kg"}
                </button>
              </div>
            ) : null}
          </form>
        </>
      ) : (
        <div aria-live="polite">
          <h3 id={headingId} className="text-sm font-semibold tracking-wide text-primary-500 uppercase">
            Your size
          </h3>
          <ul className={cn("mt-4 grid gap-3", results.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
            {results.map((result) => (
              <li key={result.category} className="rounded-xl border border-line bg-surface p-4">
                <p className="text-sm font-medium text-muted">{result.categoryLabel}</p>
                <p className="mt-1 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold tracking-tight text-ink">{result.size}</span>
                  <span className="text-sm text-muted">{result.sizeLabel}</span>
                </p>
                <p className="mt-2 text-sm text-ink">{result.reason}</p>
                {result.between ? (
                  <p className="mt-2 text-xs text-muted">
                    {result.between.snugger} is snugger · {result.between.looser} is looser
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            This is a best guess from your height and weight, using a general size chart. Brands cut differently, so check the
            store&apos;s own chart when it has one.
          </p>
          <button
            type="button"
            onClick={startOver}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-surface"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Change my answers
          </button>
        </div>
      )}

      <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
        <Lock className="size-3.5 shrink-0" aria-hidden="true" />
        Your answers stay on this device. They are not sent to us.
      </p>
    </section>
  );
}

function BigChoice({ label, hint, selected, onClick }: { label: string; hint?: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex min-h-16 flex-col items-center justify-center rounded-xl border-2 px-4 py-3 text-center transition-colors",
        selected ? "border-primary-500 bg-primary-50" : "border-line bg-white hover:border-primary-300 hover:bg-primary-50/40",
      )}
    >
      <span className="text-lg font-semibold text-ink">{label}</span>
      {hint ? <span className="mt-0.5 text-sm text-muted">{hint}</span> : null}
    </button>
  );
}
