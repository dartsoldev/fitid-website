"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Check, Lock } from "lucide-react";
import { ShapeFigure } from "@/components/size/ShapeFigure";
import { routes } from "@/constants/routes";
import { cmToIn, findShape, inToCm, MEASURE_IN, measureInRange, shapeInfo, type ShapeResult } from "@/lib/size/body-shape";

type Unit = "in" | "cm";
type Field = "chest" | "waist" | "hips" | "highHip";

const FIELDS: { key: Field; label: string; hint: string; example: number }[] = [
  { key: "chest", label: "Chest", hint: "Around the fullest part", example: 37 },
  { key: "waist", label: "Waist", hint: "Around the narrowest part", example: 30 },
  { key: "hips", label: "Hips", hint: "Around the widest part", example: 40 },
  { key: "highHip", label: "High hip (optional)", hint: "Around the top of your hip bones", example: 35 },
];
const EMPTY: Record<Field, string> = { chest: "", waist: "", hips: "", highHip: "" };

/** Accept "36.5" and "36,5"; keep digits and one separator while typing. */
const clean = (text: string) => text.replace(",", ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 5);
const toInches = (text: string, unit: Unit) => (unit === "in" ? Number(text) : cmToIn(Number(text)));

/** Three numbers in, a body shape and practical fit advice out. Nothing leaves the browser. */
export function BodyShapeCalculator() {
  const id = useId();
  const [unit, setUnit] = useState<Unit>("in");
  const [values, setValues] = useState(EMPTY);
  const [bad, setBad] = useState<Field | null>(null);
  const [result, setResult] = useState<ShapeResult | null>(null);

  function changeUnit(next: Unit) {
    if (next === unit) return;
    const convert = (text: string) => {
      if (!text || !Number(text)) return "";
      return String(next === "cm" ? inToCm(Number(text)) : Math.round((Number(text) / 2.54) * 4) / 4);
    };
    setValues((now) => ({ chest: convert(now.chest), waist: convert(now.waist), hips: convert(now.hips), highHip: convert(now.highHip) }));
    setUnit(next);
    setBad(null);
  }

  function change(key: Field, text: string) {
    setValues((now) => ({ ...now, [key]: clean(text) }));
    // An old answer must not stay next to new numbers.
    setResult(null);
    setBad(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const wrong = FIELDS.find(({ key }) => (key === "highHip" && !values.highHip ? false : !measureInRange(toInches(values[key], unit))));
    if (wrong) {
      setBad(wrong.key);
      setResult(null);
      document.getElementById(`${id}-${wrong.key}`)?.focus();
      return;
    }
    setResult(
      findShape({
        chest: toInches(values.chest, unit),
        waist: toInches(values.waist, unit),
        hips: toInches(values.hips, unit),
        highHip: values.highHip ? toInches(values.highHip, unit) : undefined,
      }),
    );
  }

  const low = unit === "in" ? MEASURE_IN.min : Math.ceil(MEASURE_IN.min * 2.54);
  const high = unit === "in" ? MEASURE_IN.max : Math.floor(MEASURE_IN.max * 2.54);
  const info = result ? shapeInfo[result.shape] : null;

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <form onSubmit={submit} noValidate>
        <fieldset className="flex items-center gap-3">
          <legend className="sr-only">Units</legend>
          {(["in", "cm"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={unit === option}
              onClick={() => changeUnit(option)}
              className={`h-11 rounded-lg border px-4 text-[15px] font-medium ${unit === option ? "border-primary-500 bg-primary-50 text-primary-500" : "border-line bg-white text-ink hover:bg-surface"}`}
            >
              {option === "in" ? "Inches" : "Centimeters"}
            </button>
          ))}
        </fieldset>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FIELDS.map(({ key, label, hint, example }) => (
            <div key={key}>
              <label htmlFor={`${id}-${key}`} className="block text-sm font-semibold text-ink">
                {label}
              </label>
              <span className="relative mt-1.5 block">
                <input
                  id={`${id}-${key}`}
                  inputMode="decimal"
                  autoComplete="off"
                  value={values[key]}
                  onChange={(event) => change(key, event.target.value)}
                  placeholder={String(unit === "in" ? example : Math.round(example * 2.54))}
                  aria-invalid={bad === key}
                  aria-describedby={`${id}-${key}-hint${bad === key ? ` ${id}-error` : ""}`}
                  className={`h-14 w-full rounded-xl border bg-white pr-12 pl-4 text-2xl font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/50 focus:border-primary-500 ${bad === key ? "border-error" : "border-line"}`}
                />
                <span aria-hidden="true" className="absolute inset-y-0 right-4 flex items-center text-base text-muted">
                  {unit}
                </span>
              </span>
              <span id={`${id}-${key}-hint`} className="mt-1.5 block text-sm text-muted">
                {hint}
              </span>
            </div>
          ))}
        </div>

        {bad ? (
          <p id={`${id}-error`} role="alert" className="mt-4 text-sm text-error">
            {FIELDS.find((field) => field.key === bad)!.label.replace(" (optional)", "")}: enter a number from {low} to {high} {unit}.
          </p>
        ) : null}

        <button type="submit" className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-6 text-base font-medium text-white transition-colors hover:bg-primary-600 sm:w-auto">
          Show my body shape
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </form>

      <div aria-live="polite">
        {result && info ? (
          <div className="mt-8 grid gap-6 rounded-xl bg-surface p-5 sm:grid-cols-[140px_1fr] sm:p-6">
            <ShapeFigure shape={result.shape} className="mx-auto h-44 text-primary-500" />
            <div>
              <p className="text-sm font-semibold tracking-wide text-primary-500 uppercase">Your body shape</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">{info.name}</p>
              <p className="mt-3 text-base text-ink">{info.meaning}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{info.fit}</p>
              <ul className="mt-4 space-y-2">
                {info.tips.map((tip) => (
                  <li key={tip} className="flex gap-2 text-[15px] text-ink">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
              {result.nearby.length ? (
                <p className="mt-4 text-sm text-muted">
                  You are close to another shape. If the tape moves half an inch, you could also be: {result.nearby.map((shape) => shapeInfo[shape].name).join(", ")}.
                </p>
              ) : null}
              {result.highHipWouldHelp ? (
                <p className="mt-2 text-sm text-muted">Add your high hip above to check for the spoon shape too.</p>
              ) : null}
              <a href={routes.tryOn} className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-primary-50">
                See clothes on your own photo
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : null}
      </div>

      <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
        <Lock className="size-3.5 shrink-0" aria-hidden="true" />
        Your measurements stay on this device. They are not sent to us.
      </p>
    </div>
  );
}
