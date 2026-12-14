"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { demoProducts, getDemoProduct } from "@/constants/demo-store";
import { routes } from "@/constants/routes";
import { SizeQuiz } from "@/components/size/SizeQuiz";
import { TryOnDemo } from "@/components/tryon/TryOnDemo";
import { cn } from "@/lib/utils";

/** The page address never changes while the page is open. */
const noChange = () => () => {};

/**
 * The live demo on the home page: pick one of the demo store's garments, add
 * a photo, see it on you. The garment is sent as a link to our own picture,
 * exactly as the store widget does, so a visitor only has to add one photo.
 */
export function HomeTryOn() {
  const [slug, setSlug] = useState(demoProducts[0]!.slug);
  // Links must be absolute; the page's own address is only known in the browser.
  const origin = useSyncExternalStore(noChange, () => window.location.origin, () => null);

  const product = getDemoProduct(slug) ?? demoProducts[0]!;
  const absolute = (path: string) => `${origin}${path}`;
  const [first, ...others] = product.colours;
  const outfit = product.pairsWith.flatMap((pair) => {
    const piece = getDemoProduct(pair)?.colours[0];
    return piece ? [absolute(piece.image)] : [];
  });

  return (
    <div>
      {/* min-w-0: a fieldset will not shrink below its content by default, so the scrolling row would widen the page on phones. */}
      <fieldset className="min-w-0">
        <legend className="text-sm font-semibold text-ink">1 · Pick a garment</legend>
        <div className="mt-3 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
          {demoProducts.map((option) => (
            <button
              key={option.slug}
              type="button"
              aria-pressed={option.slug === slug}
              onClick={() => setSlug(option.slug)}
              className={cn(
                "w-24 shrink-0 rounded-xl border-2 bg-white p-1.5 text-left transition-colors sm:w-28",
                option.slug === slug ? "border-primary-500" : "border-line hover:border-primary-300",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small local product drawings */}
              <img
                src={option.colours[0]!.image}
                alt=""
                width={900}
                height={1200}
                loading="lazy"
                className="aspect-[3/4] w-full rounded-lg bg-surface object-cover"
              />
              <span className="mt-1.5 block truncate px-0.5 text-xs font-medium text-ink sm:text-sm">{option.name}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">
          Want to use your own garment photo?{" "}
          <Link href={routes.tryOn} className="font-medium text-primary-500 underline underline-offset-2">
            Try it with any photo
          </Link>
        </p>
      </fieldset>

      <div className="mt-8">
        {origin ? (
          <TryOnDemo
            key={product.slug}
            garmentUrl={absolute(first!.image)}
            moreGarments={others.map((colour) => absolute(colour.image))}
            outfitGarments={outfit}
            storeChart={product.chart}
          />
        ) : (
          <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-surface" aria-hidden="true" />
        )}
      </div>

      <div id="quick-size" className="mt-12 scroll-mt-20 border-t border-line pt-10">
        <h3 className="text-lg font-semibold text-ink">Not sure about your size?</h3>
        <p className="mt-1 text-[15px] text-muted">Answer four easy questions. No tape measure, no account.</p>
        <SizeQuiz className="mt-6" />
      </div>
    </div>
  );
}
