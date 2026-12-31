"use client";

import { useState, useSyncExternalStore } from "react";
import { Shuffle } from "lucide-react";
import { getGarment, type Garment, type GarmentFor } from "@/constants/garments";
import { countOutfits, outfitPieces, shuffleOutfit } from "@/lib/tools/outfits";
import { TryOnDemo } from "@/components/tryon/TryOnDemo";
import { cn } from "@/lib/utils";

/** The page address never changes while the page is open. */
const noChange = () => () => {};

const WHO: { value: GarmentFor; label: string }[] = [
  { value: "women", label: "Women" },
  { value: "men", label: "Men" },
];

const first = (who: GarmentFor) => {
  const { tops, bottoms } = outfitPieces(who);
  return { top: tops[0]!.slug, bottom: bottoms[0]!.slug };
};

/**
 * Outfit creator: pick a top and a bottom, see them together, then see the outfit on your own photo.
 * The top is tried on first; the bottom waits under "Wear it with" and is added to the same picture.
 */
export function OutfitCreator() {
  const [who, setWho] = useState<GarmentFor>("women");
  const [outfit, setOutfit] = useState(() => first("women"));
  // Links must be absolute; the page's own address is only known in the browser.
  const origin = useSyncExternalStore(noChange, () => window.location.origin, () => null);

  const { tops, bottoms } = outfitPieces(who);
  const top = getGarment(outfit.top) ?? tops[0]!;
  const bottom = getGarment(outfit.bottom) ?? bottoms[0]!;

  const changeWho = (next: GarmentFor) => {
    setWho(next);
    setOutfit(first(next));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Show clothes for" className="flex gap-1 rounded-full border border-line bg-surface p-1">
          {WHO.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={who === option.value}
              onClick={() => changeWho(option.value)}
              className={cn("h-9 rounded-full px-4 text-sm font-medium transition-colors", who === option.value ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink")}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted">
          {tops.length} tops × {bottoms.length} bottoms = <strong className="text-ink">{countOutfits(who)} outfits</strong>
        </p>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <PieceGrid legend="1 · Pick a top" items={tops} selected={top.slug} onSelect={(slug) => setOutfit((o) => ({ ...o, top: slug }))} />
          <PieceGrid legend="2 · Pick a bottom" items={bottoms} selected={bottom.slug} onSelect={(slug) => setOutfit((o) => ({ ...o, bottom: slug }))} />
        </div>

        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-line bg-surface p-4 lg:sticky lg:top-24" aria-live="polite">
            <p className="text-sm font-semibold text-ink">Your outfit</p>
            <div className="mx-auto mt-3 grid max-w-[15rem] gap-2">
              {[top, bottom].map((piece) => (
                // eslint-disable-next-line @next/next/no-img-element -- small local product pictures
                <img key={piece.slug} src={piece.image} alt={piece.name} width={768} height={1024} className="aspect-[4/5] w-full rounded-xl bg-white object-cover" />
              ))}
            </div>
            <p className="mt-3 text-center text-[15px] font-medium text-ink">
              {top.name} + {bottom.name}
            </p>
            <button
              type="button"
              onClick={() => setOutfit((current) => shuffleOutfit(who, current))}
              className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white text-[15px] font-medium text-ink hover:bg-primary-50/60"
            >
              <Shuffle className="size-4" aria-hidden="true" />
              Shuffle
            </button>
          </div>
        </div>
      </div>

      <div id="see-outfit" className="mt-10 scroll-mt-24 border-t border-line pt-8">
        <h3 className="text-lg font-semibold text-ink">3 · See this outfit on you</h3>
        <p className="mt-1 text-[15px] text-muted">
          Add your photo. The top goes on first. Then tap the bottom under &ldquo;Wear it with&rdquo; to add it to the same picture. A full outfit
          uses 2 tries.
        </p>
        <div className="mt-6">
          {origin ? (
            <TryOnDemo garmentUrl={`${origin}${top.image}`} outfitGarments={[`${origin}${bottom.image}`]} startEarly />
          ) : (
            <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-white" aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}

function PieceGrid({ legend, items, selected, onSelect }: { legend: string; items: Garment[]; selected: string; onSelect: (slug: string) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 xl:grid-cols-6">
        {items.map((item) => (
          <button
            key={item.slug}
            type="button"
            aria-pressed={item.slug === selected}
            onClick={() => onSelect(item.slug)}
            className={cn("rounded-xl border-2 bg-white p-1.5 text-left transition-colors", item.slug === selected ? "border-primary-500" : "border-line hover:border-primary-300")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- small local product pictures */}
            <img src={item.image} alt="" width={768} height={1024} loading="lazy" className="aspect-[3/4] w-full rounded-lg bg-surface object-cover" />
            <span className="mt-1.5 block truncate px-0.5 text-xs font-medium text-ink sm:text-sm">{item.name}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
