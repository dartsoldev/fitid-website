"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { calculateRoi, checkRoiInput, DEFAULT_USE_PERCENT, type RoiError, type RoiResult } from "@/lib/tools/try-on-roi";
import type { StorePlan } from "@/lib/stores/rules";

type Field = RoiError;
interface Box {
  key: Field;
  label: string;
  hint: string;
  example: string;
  unit?: string;
}

const STORE: Box[] = [
  { key: "visitors", label: "Product page visits a month", hint: "From your store's analytics", example: "5000" },
  { key: "orders", label: "Orders a month", hint: "Use a normal month, not a sale month", example: "150" },
  { key: "orderValue", label: "Average order value", hint: "What one order brings in", example: "60", unit: "$" },
  { key: "marginPercent", label: "Profit margin", hint: "What you keep after the product, shipping and fees", example: "40", unit: "%" },
];
const TOOL: Box[] = [
  { key: "usePercent", label: "Visitors who use try-on", hint: "A guess. Change it when you have real numbers", example: "3", unit: "%" },
  { key: "ownCost", label: "Tool price a month", hint: "Leave empty to use Tryonclick's planned prices", example: "", unit: "$" },
];
const GUESS: Box[] = [
  { key: "extraOrdersPercent", label: "Extra orders", hint: "Your guess, as a percent of your orders", example: "2", unit: "%" },
  { key: "returnPercent", label: "Orders returned today", hint: "Your return rate", example: "20", unit: "%" },
  { key: "costPerReturn", label: "Cost of one return", hint: "Label, packing and staff time", example: "8", unit: "$" },
  { key: "fewerReturnsPercent", label: "Returns avoided", hint: "Your guess, out of every 100 returns", example: "10", unit: "%" },
];
const ERRORS: Record<Field, string> = {
  visitors: "Enter your product page visits. It must be 1 or more.",
  orders: "Enter your orders in a month. It must be 1 or more.",
  orderValue: "Enter your average order value. It must be more than 0.",
  marginPercent: "Enter your profit margin, from 1 to 100.",
  usePercent: "Enter the share of visitors who use try-on, from 0.1 to 100.",
  ownCost: "Check the tool price.",
  extraOrdersPercent: "Check your guess for extra orders.",
  returnPercent: "Enter a return rate from 0 to 100.",
  costPerReturn: "Check the cost of one return.",
  fewerReturnsPercent: "Enter a number from 0 to 100.",
};
const EMPTY: Record<Field, string> = {
  visitors: "",
  orders: "",
  orderValue: "",
  marginPercent: "",
  usePercent: String(DEFAULT_USE_PERCENT),
  ownCost: "",
  extraOrdersPercent: "",
  returnPercent: "",
  costPerReturn: "",
  fewerReturnsPercent: "",
};

const clean = (text: string) => text.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 9);
const money = (n: number) => `${n < 0 ? "-" : ""}${Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0 })}`;
const count = (n: number) => n.toLocaleString("en-US");
const optional = (text: string) => (text === "" ? undefined : Number(text));

/** A store's own numbers in; the break-even point and the value of the owner's own guess out. Nothing leaves the browser. */
export function TryOnRoiCalculator({ plans }: { plans: readonly StorePlan[] }) {
  const id = useId();
  const [values, setValues] = useState(EMPTY);
  const [bad, setBad] = useState<Field | null>(null);
  const [result, setResult] = useState<RoiResult | null>(null);
  const [orders, setOrders] = useState(0);

  function change(key: Field, text: string) {
    setValues((now) => ({ ...now, [key]: clean(text) }));
    // An old answer must not stay next to new numbers.
    setResult(null);
    setBad(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const required = (text: string) => (text === "" ? Number.NaN : Number(text));
    const input = {
      visitors: required(values.visitors),
      orders: required(values.orders),
      orderValue: required(values.orderValue),
      marginPercent: required(values.marginPercent),
      usePercent: required(values.usePercent),
      ownCost: optional(values.ownCost),
      extraOrdersPercent: optional(values.extraOrdersPercent),
      returnPercent: optional(values.returnPercent),
      costPerReturn: optional(values.costPerReturn),
      fewerReturnsPercent: optional(values.fewerReturnsPercent),
    };
    const wrong = checkRoiInput(input);
    setBad(wrong);
    setResult(wrong ? null : calculateRoi(input, plans));
    setOrders(input.orders);
    if (wrong) document.getElementById(`${id}-${wrong}`)?.focus();
  }

  const field = ({ key, label, hint, example, unit }: Box) => (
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
          className={`h-12 w-full rounded-xl border bg-white pr-10 pl-4 text-xl font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/50 focus:border-primary-500 ${bad === key ? "border-error" : "border-line"}`}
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

  const group = (title: string, note: string, boxes: Box[], columns: string) => (
    <fieldset className="mt-6 border-t border-line pt-5">
      <legend className="float-left mb-4 w-full text-[15px] font-semibold text-ink">
        {title} <span className="font-normal text-muted">{note}</span>
      </legend>
      <div className={`clear-both grid gap-4 ${columns}`}>{boxes.map(field)}</div>
    </fieldset>
  );

  const guess = result?.guess ?? null;
  const returnBoxes = [values.returnPercent, values.costPerReturn, values.fewerReturnsPercent].filter((text) => text !== "").length;
  const returnsLeftOut = returnBoxes > 0 && returnBoxes < 3;

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <form onSubmit={submit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">{STORE.map(field)}</div>
        {group("The try-on tool", "", TOOL, "sm:grid-cols-2")}
        {group("What do you expect it to change?", "Optional. These are your guesses, not a promise.", GUESS, "sm:grid-cols-2 lg:grid-cols-4")}

        {bad ? (
          <p id={`${id}-error`} role="alert" className="mt-4 text-sm text-error">
            {ERRORS[bad]}
          </p>
        ) : null}

        <button type="submit" className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-6 text-base font-medium text-white transition-colors hover:bg-primary-600 sm:w-auto">
          Calculate
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </form>

      <div aria-live="polite">
        {result ? (
          <div className="mt-8 rounded-xl bg-surface p-5 sm:p-6">
            <p className="text-sm font-semibold tracking-wide text-primary-500 uppercase">To pay for itself</p>
            <p className="mt-1 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              {result.breakEvenOrders === 0 ? "Nothing to cover" : `${count(result.breakEvenOrders)} extra ${result.breakEvenOrders === 1 ? "order" : "orders"} a month`}
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {result.breakEvenOrders === 0
                ? "The tool costs nothing, so any extra order is profit."
                : `That is ${result.breakEvenPercent < 0.1 ? "less than 0.1" : result.breakEvenPercent}% more than your ${count(orders)} orders. Each order leaves you ${money(result.profitPerOrder)}, and the tool costs ${money(result.cost)} a month.`}
            </p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                ["Try-ons a month", count(result.tryOns)],
                [result.plan ? `Tool cost (${result.plan.name} plan)` : "Tool cost a month", money(result.cost)],
                ["Profit on one order", money(result.profitPerOrder)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-line bg-white p-4">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="mt-1 text-2xl font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {result.plan ? (
              <p className="mt-4 text-sm text-muted">This uses Tryonclick&apos;s planned price. Today it is free in early access, so your cost right now is $0.</p>
            ) : null}

            {guess ? (
              <div className="mt-6 border-t border-line pt-5">
                <p className="text-sm font-semibold tracking-wide text-primary-500 uppercase">If your guess is right</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">
                  {guess.net >= 0 ? `${money(guess.net)} a month ahead` : `${money(Math.abs(guess.net))} a month behind`}
                  {guess.roiPercent !== null ? <span className="ml-2 text-lg font-medium text-muted">ROI {count(guess.roiPercent)}%</span> : null}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">
                  {guess.extraOrders > 0 ? `${count(guess.extraOrders)} extra orders bring ${money(guess.extraProfit)} in profit. ` : ""}
                  {guess.returnsAvoided > 0 ? `${count(guess.returnsAvoided)} fewer returns save ${money(guess.returnsSaved)}. ` : ""}
                  Take away the {money(result.cost)} for the tool{guess.net < 0 ? ", and it does not pay for itself at these numbers." : "."}
                </p>
              </div>
            ) : (
              <p className="mt-5 text-[15px] text-muted">Add your own guess above to see what it would be worth each month.</p>
            )}
            {returnsLeftOut ? <p className="mt-3 text-sm text-muted">Returns are not counted yet. Fill in all three return boxes to include them.</p> : null}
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
