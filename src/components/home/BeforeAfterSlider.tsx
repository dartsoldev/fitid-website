"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Drag a line across one picture: the photo we were given on the left, our try-on on the right.
 * Until the visitor touches it, the line moves slowly by itself while it is on screen ("ba-" in
 * globals.css); off screen it stops, because it makes the phone redraw on every frame. It stands still for visitors who prefer reduced motion. A plain range input does the dragging, so it
 * works with a mouse, a finger and the arrow keys.
 */
export function BeforeAfterSlider({ before, after, beforeAlt, afterAlt }: { before: string; after: string; beforeAlt: string; afterAlt: string }) {
  const [position, setPosition] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const style = position === null ? undefined : ({ "--ba": `${position}%` } as CSSProperties);

  useEffect(() => {
    if (!box.current) return;
    const watcher = new IntersectionObserver(([entry]) => setOnScreen(Boolean(entry?.isIntersecting)));
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={box} className={cn("ba relative aspect-[2/3] w-full overflow-hidden rounded-3xl bg-surface shadow-float ring-1 ring-ink/5", position === null && onScreen && "ba-auto")} style={style}>
      <Image src={before} alt={beforeAlt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
      <div className="ba-after absolute inset-0">
        <Image src={after} alt={afterAlt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
      </div>
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink shadow-card">Before</span>
      <span className="absolute right-3 top-3 rounded-full bg-ink/90 px-3 py-1 text-xs font-semibold text-white shadow-card">After</span>
      <span aria-hidden="true" className="ba-line pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(17_24_39/0.15)]">
        <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-float">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={position ?? 50}
        onChange={(event) => setPosition(Number(event.target.value))}
        onPointerDown={() => setPosition((current) => current ?? 50)}
        aria-label="Move the line to compare before and after"
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}
