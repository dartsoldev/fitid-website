"use client";

import { useEffect, useState } from "react";
import { ArrowDown, Ruler } from "lucide-react";
import { recommendSizes, type QuickCategory, type SizeResult } from "@/lib/size/quick-size";
import { SIZE_ANSWERS_EVENT, readSavedAnswers, type SavedAnswers } from "@/lib/size/saved-answers";
import { recommendFromStoreChart, type StoreChart } from "@/lib/size/store-chart";
import { cn } from "@/lib/utils";

/**
 * The shopper's size, shown straight away next to a try-on while the image is
 * still being made. It reads the quiz answers saved in this browser; when there
 * are none it offers the quiz instead.
 */
export function SizeSummary({
  focus,
  quizHref,
  storeChart,
  className,
  compact = false,
}: {
  /** One short line, for phones, right under the photos. */
  compact?: boolean;
  /** Store widget: the store's own size chart for this product. Its size replaces our generic ones. */
  storeChart?: StoreChart | null;
  /** The kind of garment being tried on, when known. That size is shown large. */
  focus?: QuickCategory;
  /** Where the size quiz is on this page, e.g. "#quick-size". */
  quizHref: string;
  className?: string;
}) {
  const [answers, setAnswers] = useState<SavedAnswers | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      setAnswers(readSavedAnswers());
      setReady(true);
    };
    const first = setTimeout(load, 0);
    window.addEventListener(SIZE_ANSWERS_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      clearTimeout(first);
      window.removeEventListener(SIZE_ANSWERS_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  // Nothing until we know: avoids a flash of the "find your size" prompt for people who already answered.
  if (!ready) return null;

  const fromStore = answers && storeChart ? recommendFromStoreChart(storeChart, answers) : null;
  const results: SizeResult[] | null = fromStore ? [fromStore] : answers ? recommendSizes(answers) : null;

  if (compact) {
    const pick = results ? (fromStore ?? results.find((result) => result.category === focus) ?? results[0]) : undefined;
    return (
      <a
        href={quizHref}
        className={cn(
          "flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-sm transition-colors hover:border-primary-300",
          className,
        )}
      >
        <Ruler className="size-4 shrink-0 text-primary-500" aria-hidden="true" />
        {pick ? (
          <span className="flex-1 text-muted">
            Your size: <span className="font-semibold text-ink">{pick.size}</span> {pick.categoryLabel.toLowerCase()}
          </span>
        ) : (
          <span className="flex-1 text-muted">
            <span className="font-semibold text-ink">Not sure of your size?</span> Find it in 4 taps.
          </span>
        )}
        <span className="shrink-0 text-xs font-medium text-primary-500">{pick ? "Change" : "Start"}</span>
      </a>
    );
  }

  if (!results) {
    return (
      <a
        href={quizHref}
        className={cn(
          "flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm transition-colors hover:border-primary-300 hover:bg-primary-50/40",
          className,
        )}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-500" aria-hidden="true">
          <Ruler className="size-4" />
        </span>
        <span className="flex-1">
          <span className="block font-semibold text-ink">Not sure about your size?</span>
          <span className="block text-muted">Four taps, no tape measure.</span>
        </span>
        <ArrowDown className="size-4 shrink-0 text-primary-500" aria-hidden="true" />
      </a>
    );
  }

  // Dresses are only estimated for women; fall back to the top size otherwise.
  const main = fromStore ?? results.find((result) => result.category === focus) ?? (focus === "dresses" ? results[0] : undefined);
  const others = results.filter((result) => result !== main);

  return (
    <div className={cn("rounded-xl border border-line bg-white px-4 py-3", className)} aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-wide text-primary-500 uppercase">Your size</p>
        <a href={quizHref} className="text-xs font-medium text-primary-500 underline underline-offset-2">
          Change
        </a>
      </div>

      {main ? (
        <>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-ink">{main.size}</span>
            <span className="text-sm text-muted">
              {main.sizeLabel === main.size ? "" : `${main.sizeLabel} · `}
              {main.categoryLabel.toLowerCase()}
            </span>
          </p>
          {main.between ? (
            <p className="mt-1 text-sm text-ink">
              Between two sizes: {main.between.snugger} is snugger, {main.between.looser} is looser.
            </p>
          ) : null}
        </>
      ) : null}

      <p className={cn("flex flex-wrap gap-x-4 gap-y-1 text-sm", main ? "mt-2 text-muted" : "mt-1.5 text-ink")}>
        {others.map((result) => (
          <span key={result.category}>
            {result.categoryLabel} <span className="font-semibold text-ink">{result.size}</span>
          </span>
        ))}
      </p>
      <p className="mt-1.5 text-xs text-muted">
        {fromStore ? "From this store's size chart and your height and weight." : "A best guess from your height and weight."}
      </p>
    </div>
  );
}
