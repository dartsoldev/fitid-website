"use client";

import { useId, useState } from "react";
import { Lock } from "lucide-react";
import { KEYSTONE_MARKUP, markupFromPrice, priceFromMarkup, type MarkupError } from "@/lib/tools/markup";
import { cn } from "@/lib/utils";

type Mode = "price" | "markup";
const MODES: { id: Mode; label: string }[] = [
  { id: "price", label: "Find my selling price" },
  { id: "markup", label: "Find my markup" },
];
const QUICK = [50, KEYSTONE_MARKUP, 150, 200];
const ERRORS: Record<MarkupError, string> = {
  cost: "Enter what the item cost you. It must be more than 0.",
  extra: "Check the extra costs.",
  markup: "Enter a markup from 0 to 10,000.",
  price: "Enter your selling price. It must be more than 0.",
};

const clean = (text: string) => text.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 9);
const money = (n: number) => `${n < 0 ? "-" : ""}${Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD" })}`;
const box = "h-12 w-full rounded-xl border border-line bg-white pr-10 pl-4 text-xl font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/50 focus:border-primary-500";

/** Cost in; a selling price, markup and margin out. It updates as you type. Nothing leaves the browser. */
export function MarkupCalculator() {
  const id = useId();
  const [mode, setMode] = useState<Mode>("price");
  const [cost, setCost] = useState("");
  const [extra, setExtra] = useState("");
  const [markup, setMarkup] = useState(String(KEYSTONE_MARKUP));
  const [price, setPrice] = useState("");

  const ready = cost !== "" && (mode === "price" ? markup !== "" : price !== "");
  const numbers = { cost: Number(cost), extra: extra === "" ? 0 : Number(extra) };
  const outcome = !ready ? null : mode === "price" ? priceFromMarkup({ ...numbers, markup: Number(markup) }) : markupFromPrice({ ...numbers, price: Number(price) });
  const result = outcome && typeof outcome === "object" ? outcome : null;
  const error = typeof outcome === "string" ? outcome : null;

  const input = (key: string, label: string, hint: string, value: string, set: (text: string) => void, example: string, unit: string) => (
    <div>
      <label htmlFor={`${id}-${key}`} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <span className="relative mt-1.5 block">
        <input id={`${id}-${key}`} inputMode="decimal" autoComplete="off" value={value} onChange={(event) => set(clean(event.target.value))} placeholder={example} className={box} />
        <span aria-hidden="true" className="absolute inset-y-0 right-4 flex items-center text-base text-muted">
          {unit}
        </span>
      </span>
      <span className="mt-1.5 block text-sm text-muted">{hint}</span>
    </div>
  );

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div role="group" aria-label="What to work out" className="flex flex-wrap gap-1 rounded-xl border border-line bg-surface p-1 sm:inline-flex">
        {MODES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            onClick={() => setMode(option.id)}
            className={cn("h-10 flex-1 rounded-lg px-4 text-sm font-medium sm:flex-none", mode === option.id ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink")}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {input("cost", "What the item cost you", "Wholesale price, or fabric and sewing", cost, setCost, "20", "$")}
        {input("extra", "Extra costs for one item", "Optional: shipping to you, tags, packing", extra, setExtra, "0", "$")}
        {mode === "price"
          ? input("markup", "Markup", "100% doubles your cost", markup, setMarkup, "100", "%")
          : input("price", "Your selling price", "What the customer pays, before tax", price, setPrice, "50", "$")}
      </div>

      {mode === "price" ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Quick choice:</span>
          {QUICK.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={markup === String(value)}
              onClick={() => setMarkup(String(value))}
              className={cn("h-8 rounded-full border px-3 text-sm font-medium", markup === String(value) ? "border-primary-500 bg-primary-50 text-primary-600" : "border-line text-muted hover:text-ink")}
            >
              {value}%{value === KEYSTONE_MARKUP ? " (keystone)" : ""}
            </button>
          ))}
        </div>
      ) : null}

      <div aria-live="polite" className="mt-6 rounded-xl bg-surface p-5 sm:p-6">
        {result ? (
          <>
            <p className="text-sm font-semibold tracking-wide text-primary-500 uppercase">{mode === "price" ? "Selling price" : "Your markup"}</p>
            <p className="mt-1 text-5xl font-semibold tracking-tight text-ink">{mode === "price" ? money(result.price) : `${result.markupPercent}%`}</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                [mode === "price" ? "Markup" : "Selling price", mode === "price" ? `${result.markupPercent}%` : money(result.price)],
                ["Profit margin", `${result.marginPercent}%`],
                [result.profit < 0 ? "Loss on each item" : "Profit on each item", money(Math.abs(result.profit))],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-line bg-white p-4">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="mt-1 text-2xl font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              {result.profit < 0
                ? `This price is below your cost of ${money(result.cost)}, so you lose money on each sale.`
                : `Your full cost is ${money(result.cost)}. Out of every ${money(result.price)} sale you keep ${money(result.profit)}, before rent, ads and your own time.`}
            </p>
          </>
        ) : (
          <p className="text-[15px] text-muted">{error ? ERRORS[error] : mode === "price" ? "Type what the item cost you to see the selling price." : "Type your cost and your selling price to see the markup."}</p>
        )}
      </div>

      <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
        <Lock className="size-3.5 shrink-0" aria-hidden="true" />
        Your numbers stay on this device. They are not sent to us.
      </p>
    </div>
  );
}
