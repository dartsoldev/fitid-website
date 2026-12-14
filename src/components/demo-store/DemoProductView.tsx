"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEMO_WIDGET_SETTINGS, demoProductPath, formatDemoPrice, type DemoProduct } from "@/constants/demo-store";
import { cn } from "@/lib/utils";

const WIDGET_PARTS = "[data-tryonclick-button], [data-tryonclick-chip], [data-tryonclick-overlay]";

/**
 * Loads the real store widget (/widget.js) for the product now on show, and
 * takes it away again when the shopper changes colour or leaves the page.
 * A real store only pastes the script line; this extra care is needed here
 * because this site changes pages without a full reload.
 */
function useStoreWidget(productImage: string) {
  useEffect(() => {
    const flags = window as unknown as { __tryonclickWidget?: boolean };
    delete flags.__tryonclickWidget;

    const script = document.createElement("script");
    script.src = "/widget.js";
    script.async = true;
    Object.assign(script.dataset, DEMO_WIDGET_SETTINGS);
    document.body.appendChild(script);

    return () => {
      script.remove();
      document.querySelectorAll(WIDGET_PARTS).forEach((node) => node.remove());
      document.documentElement.style.removeProperty("overflow");
      delete flags.__tryonclickWidget;
    };
  }, [productImage]);
}

export function DemoProductView({ product, pairs }: { product: DemoProduct; pairs: DemoProduct[] }) {
  const [colourIndex, setColourIndex] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [notice, setNotice] = useState(false);
  const colour = product.colours[colourIndex] ?? product.colours[0]!;

  useStoreWidget(colour.image);

  return (
    <div>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="overflow-hidden rounded-xl bg-surface">
          {/* A plain <img> on purpose: the widget reads this picture's address and may swap it for the try-on. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- the store widget needs the real image address */}
          <img
            key={colour.image}
            id="demo-product-image"
            src={colour.image}
            alt={`${product.name} in ${colour.name}`}
            width={900}
            height={1200}
            className="aspect-[3/4] w-full object-cover"
          />
        </div>

        <div>
          <p className="text-sm text-muted">{product.kind}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-2xl font-semibold text-ink">{formatDemoPrice(product.price)}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-base">{product.description}</p>

          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-ink">
              Colour: <span className="font-normal text-muted">{colour.name}</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.colours.map((option, index) => (
                <button
                  key={option.name}
                  type="button"
                  data-demo-colour=""
                  data-tryonclick-image={option.image}
                  aria-label={option.name}
                  aria-pressed={index === colourIndex}
                  onClick={() => setColourIndex(index)}
                  className={cn(
                    "size-11 rounded-full border-2 p-1 transition-colors",
                    index === colourIndex ? "border-ink" : "border-transparent hover:border-line",
                  )}
                >
                  <span className="block size-full rounded-full border border-black/10" style={{ backgroundColor: option.hex }} />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-ink">Size</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.chart.sizes.map((option) => (
                <button
                  key={option.size}
                  type="button"
                  aria-pressed={size === option.size}
                  onClick={() => setSize(option.size)}
                  className={cn(
                    "h-11 min-w-12 rounded-lg border px-3 text-[15px] font-medium transition-colors",
                    size === option.size ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink/40",
                  )}
                >
                  {option.size}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-7">
            <button
              type="button"
              onClick={() => setNotice(true)}
              className="h-12 w-full rounded-[10px] border border-ink bg-white text-base font-semibold text-ink transition-colors hover:bg-surface"
            >
              Add to bag
            </button>
            {/* The widget puts its "See it on me" button right after this marker. */}
            <div>
              <span id="demo-try-on-slot" />
            </div>
            <p role="status" className={cn("mt-1 text-sm text-muted", !notice && "sr-only")}>
              {notice ? "This is a demo store, so nothing was added and nothing is for sale." : ""}
            </p>
          </div>

          <ul className="mt-6 list-disc space-y-1 pl-5 text-[15px] text-muted">
            {product.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </div>
      </div>

      {pairs.length ? (
        <section aria-labelledby="pairs-title" className="mt-12 border-t border-line pt-8">
          <h2 id="pairs-title" className="text-lg font-semibold text-ink">
            Wear it with
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {pairs.map((pair) => (
              <li key={pair.slug}>
                <Link href={demoProductPath(pair.slug)} className="group block rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element -- read by the store widget */}
                  <img
                    data-demo-pair=""
                    src={pair.colours[0]!.image}
                    alt={pair.name}
                    width={900}
                    height={1200}
                    loading="lazy"
                    className="aspect-[3/4] w-full rounded-xl bg-surface object-cover"
                  />
                  <span className="mt-3 block text-[15px] font-medium text-ink group-hover:underline">{pair.name}</span>
                  <span className="block text-sm text-muted">{formatDemoPrice(pair.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
