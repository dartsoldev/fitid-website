"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { calculateReturns, checkReturnInput, type ReturnError, type ReturnResult } from "@/lib/tools/return-rate";

type Field = ReturnError;

const NEEDED: { key: Field; label: string; hint: string; example: string }[] = [
  { key: "sold", label: "Orders in one month", hint: "Use a month that ended at least 30 days ago", example: "400" },
  { key: "returned", label: "How many came back", hint: "Returns from those same orders", example: "90" },
];
const COSTS: { key: Field; label: string; hint: string; example: string; unit: string }[] = [
  { key: "costPerReturn", label: "Cost of one return", hint: "Shipping label, packing and staff time", example: "8", unit: "$" },
  { key: "productCost", label: "What the product cost you", hint: "Your cost, not the selling price", example: "15", unit: "$" },
  { key: "lostPercent", label: "Cannot be sold again", hint: "Out of every 100 returned items", example: "20", unit: "%" },
];
const ERRORS: Record<Field, string> = {
  sold: "Enter how many orders you had. It must be 1 or more.",
  returned: "Enter how many came back. It cannot be more than your orders.",
  costPerReturn: "Check the cost of one return.",
  productCost: "Check what the product cost you.",
  lostPercent: "Enter a number from 0 to 100.",
};
const EMPTY: Record<Field, string> = { sold: "", returned: "", costPerReturn: "", productCost: "", lostPercent: "" };

const clean = (text: string) => text.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 9);
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });

/** Orders and returns in, a return rate and its monthly cost out. Nothing leaves the browser. */
export function ReturnRateCalculator() {
  const id = useId();
  const [values, setValues] = useState(EMPTY);
  const [bad, setBad] = useState<Field | null>(null);
  const [result, setResult] = useState<ReturnResult | null>(null);

  function change(key: Field, text: string) {
    setValues((now) => ({ ...now, [key]: clean(text) }));
    // An old answer must not stay next to new numbers.
    setResult(null);
    setBad(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const input = {
      sold: Number(values.sold),
      returned: values.returned ? Number(values.returned) : Number.NaN,
      costPerReturn: Number(values.costPerReturn),
      productCost: Number(values.productCost),
      lostPercent: Number(values.lostPercent),
    };
    const wrong = checkReturnInput(input);
    setBad(wrong);
    setResult(wrong ? null : calculateReturns(input));
    if (wrong) document.getElementById(`${id}-${wrong}`)?.focus();
  }

  const field = ({ key, label, hint, example, unit }: { key: Field; label: string; hint: string; example: string; unit?: string }) => (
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
          placeholder={example}
          aria-invalid={bad === key}
          aria-describedby={`${id}-${key}-hint${bad === key ? ` ${id}-error` : ""}`}
          className={`h-14 w-full rounded-xl border bg-white pr-10 pl-4 text-2xl font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/50 focus:border-primary-500 ${bad === key ? "border-error" : "border-line"}`}
        />
        {unit ? (
          <span aria-hidden="true" className="absolute inset-y-0 right-4 flex items-center text-base text-muted">
            {unit}
          </span>
        ) : null}
      </span>
      <span id={`${id}-${key}-hint`} className="mt-1.5 block text-sm text-muted">
        {hint}
      </span>
    </div>
  );

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <form onSubmit={submit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">{NEEDED.map(field)}</div>
        <fieldset className="mt-6 border-t border-line pt-5">
          <legend className="float-left mb-4 w-full text-[15px] font-semibold text-ink">
            What do returns cost you? <span className="font-normal text-muted">Optional</span>
          </legend>
          <div className="clear-both grid gap-4 sm:grid-cols-3">{COSTS.map(field)}</div>
        </fieldset>

        {bad ? (
          <p id={`${id}-error`} role="alert" className="mt-4 text-sm text-error">
            {ERRORS[bad]}
          </p>
        ) : null}

        <button type="submit" className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-6 text-base font-medium text-white transition-colors hover:bg-primary-600 sm:w-auto">
          Calculate my return rate
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </form>

      <div aria-live="polite">
        {result ? (
          <div className="mt-8 rounded-xl bg-surface p-5 sm:p-6">
            <p className="text-sm font-semibold tracking-wide text-primary-500 uppercase">Your return rate</p>
            <p className="mt-1 text-5xl font-semibold tracking-tight text-ink">{result.rate}%</p>
            {result.monthly > 0 ? (
              <>
                <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                  {[
                    ["Cost each month", result.monthly],
                    ["Cost each year", result.yearly],
                    ["Average cost of one return", result.perReturn],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg border border-line bg-white p-4">
                      <dt className="text-sm text-muted">{label}</dt>
                      <dd className="mt-1 text-2xl font-semibold text-ink">{money(value as number)}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-[15px] text-muted">
                  That is {money(result.handling)} for handling and {money(result.lostStock)} for items you cannot sell again. If 1 return in 10 did not happen, you
                  would keep about <strong className="font-semibold text-ink">{money(result.tenthSaved)} a month</strong>.
                </p>
              </>
            ) : result.rate > 0 ? (
              <p className="mt-3 text-[15px] text-muted">Fill in the three cost boxes to see what these returns cost you each month.</p>
            ) : (
              <p className="mt-3 text-[15px] text-muted">No returns in that month. Check that enough time has passed for customers to send things back.</p>
            )}
          </div>
        ) : null}
      </div>

      <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
        <Lock className="size-3.5 shrink-0" aria-hidden="true" />
        Your numbers stay on this device. They are not sent to us.
      </p>
    </div>
  );
}
