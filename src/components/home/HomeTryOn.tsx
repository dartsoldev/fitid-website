"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Upload } from "lucide-react";
import { dresses, garments, getGarment, goesWith, type GarmentFor } from "@/constants/garments";
import { SizeQuiz } from "@/components/size/SizeQuiz";
import { cn } from "@/lib/utils";

/** A big part of the page's code, so it waits until the page itself has loaded, or until the visitor comes near it. */
const loadDemo = () => import("@/components/tryon/TryOnDemo").then((module) => module.TryOnDemo);
const TryOnDemo = dynamic(loadDemo, { ssr: false, loading: () => <DemoPlaceholder /> });

/** As tall as the demo at each screen size, so links to places further down the page land right. */
function DemoPlaceholder() {
  return <div className="h-[830px] w-full rounded-2xl bg-surface sm:h-[857px] md:h-[942px] lg:h-[760px] xl:h-[902px]" aria-hidden="true" />;
}

/** The page address never changes while the page is open. */
const noChange = () => () => {};

/** Picked instead of a garment slug when the visitor uploads their own garment photo. */
const OWN = "own";

const FILTERS: { value: GarmentFor | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
];

/**
 * The live demo on the home page: pick a garment (or upload your own), add a
 * photo, see it on you. A listed garment is sent as a link to our own picture,
 * exactly as the store widget does, so a visitor only has to add one photo.
 * With `dressesOnly` (the dress page) the row holds only dresses and has no men/women filter.
 */
export function HomeTryOn({ dressesOnly = false }: { dressesOnly?: boolean }) {
  const items = dressesOnly ? dresses : garments;
  const word = dressesOnly ? "dress" : "garment";
  const [slug, setSlug] = useState(items[0]!.slug);
  const [filter, setFilter] = useState<GarmentFor | "all">("all");
  // Links must be absolute; the page's own address is only known in the browser.
  const origin = useSyncExternalStore(noChange, () => window.location.origin, () => null);

  // The demo starts when it is about two screens away. A link to a place on this page starts it at once, so nothing moves after the jump.
  const demo = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = demo.current;
    if (!el || near) return;
    const start = () => setNear(true);
    const watcher = new IntersectionObserver(([entry]) => (entry?.isIntersecting || window.location.hash) && start(), { rootMargin: "1000px 0px" });
    watcher.observe(el);
    window.addEventListener("hashchange", start);
    return () => {
      watcher.disconnect();
      window.removeEventListener("hashchange", start);
    };
  }, [near]);

  // Fetch the code quietly once the page is done, so a tap on "Try it free" does not wait for it on a slow connection.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A failed early fetch does not matter: it is tried again when the demo is needed.
    const fetchSoon = () => (timer = setTimeout(() => void loadDemo().catch(() => undefined), 1000));
    if (document.readyState === "complete") fetchSoon();
    else window.addEventListener("load", fetchSoon, { once: true });
    return () => {
      window.removeEventListener("load", fetchSoon);
      clearTimeout(timer);
    };
  }, []);

  const own = slug === OWN;
  const garment = own ? null : (getGarment(slug) ?? items[0]!);
  const absolute = (path: string) => `${origin}${path}`;
  const outfit = garment ? goesWith(garment).map((piece) => absolute(piece.image)) : [];
  const shown = useMemo(() => (filter === "all" ? items : items.filter((item) => item.for === filter)), [filter, items]);

  return (
    <div>
      {/* min-w-0: a fieldset will not shrink below its content by default, so the scrolling row would widen the page on phones. */}
      <fieldset className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <legend className="text-sm font-semibold text-ink">1 · Pick a {word}, or upload your own</legend>
          <div
            role="group"
            aria-label="Show garments for"
            className={cn("flex gap-1 rounded-full border border-line bg-surface p-1", dressesOnly && "hidden")}
          >
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter === option.value}
                onClick={() => setFilter(option.value)}
                className={cn(
                  "h-8 rounded-full px-3.5 text-sm font-medium transition-colors",
                  filter === option.value ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <GarmentRow word={word} items={shown} selected={slug} onSelect={setSlug} />
      </fieldset>

      <div ref={demo} className="mt-6">
        {origin && near ? (
          <TryOnDemo
            garmentUrl={garment ? absolute(garment.image) : undefined}
            outfitGarments={outfit}
            onUseOwnGarment={() => setSlug(OWN)}
            startEarly
          />
        ) : (
          <DemoPlaceholder />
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

/** A row of garments that scrolls sideways: swipe on phones, arrows on bigger screens. */
function GarmentRow({ word, items, selected, onSelect }: { word: string; items: typeof garments; selected: string; onSelect: (slug: string) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
  }, []);

  // A new filter changes the row: start at the beginning and check the arrows again.
  useEffect(() => {
    row.current?.scrollTo({ left: 0 });
    measure();
  }, [items, measure]);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // Keep the chosen tile in view, e.g. after the cross on a garment picks "Your own". Sideways only, so the page never jumps.
  useEffect(() => {
    const el = row.current;
    const tile = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !tile) return;
    const left = tile.offsetLeft - el.offsetLeft;
    if (left < el.scrollLeft || left + tile.offsetWidth > el.scrollLeft + el.clientWidth) {
      el.scrollTo({ left: Math.max(0, left - 8), behavior: "smooth" });
    }
  }, [selected]);

  const move = (direction: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const tile = (active: boolean) =>
    cn(
      "w-28 shrink-0 snap-start rounded-xl border-2 bg-white p-1.5 text-left transition-colors sm:w-32",
      active ? "border-primary-500" : "border-line hover:border-primary-300",
    );

  return (
    <div className="relative mt-3">
      <div
        ref={row}
        onScroll={measure}
        className="flex snap-x snap-mandatory scroll-px-1 gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button type="button" aria-pressed={selected === OWN} onClick={() => onSelect(OWN)} className={tile(selected === OWN)}>
          <span className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-primary-300 bg-primary-50/60 px-2 text-center text-primary-500">
            <Upload className="size-6" aria-hidden="true" />
            <span className="text-xs font-medium leading-snug">Any {word} photo</span>
          </span>
          <span className="mt-1.5 block truncate px-0.5 text-xs font-medium text-ink sm:text-sm">Your own</span>
        </button>
        {items.map((option) => (
          <button key={option.slug} type="button" aria-pressed={option.slug === selected} onClick={() => onSelect(option.slug)} className={tile(option.slug === selected)}>
            <Image
              src={option.image}
              alt=""
              width={768}
              height={1024}
              sizes="(min-width: 640px) 112px, 96px"
              className="aspect-[3/4] w-full rounded-lg bg-surface object-cover"
            />
            <span className="mt-1.5 block truncate px-0.5 text-xs font-medium text-ink sm:text-sm">{option.name}</span>
          </button>
        ))}
      </div>

      {/* Arrows: hidden on touch screens, where a swipe is more natural. */}
      <RowArrow side="left" hidden={edges.start} onClick={() => move(-1)} />
      <RowArrow side="right" hidden={edges.end} onClick={() => move(1)} />
    </div>
  );
}

function RowArrow({ side, hidden, onClick }: { side: "left" | "right"; hidden: boolean; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden}
      aria-label={side === "left" ? "Show earlier garments" : "Show more garments"}
      className={cn(
        "absolute top-[38%] z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-ink shadow-card transition-opacity hover:bg-surface [@media(pointer:fine)]:flex",
        side === "left" ? "-left-3" : "-right-3",
        hidden && "pointer-events-none opacity-0",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
