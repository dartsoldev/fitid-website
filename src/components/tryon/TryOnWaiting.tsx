"use client";

import { Shirt } from "lucide-react";
import { estimateProgress, waitingText } from "@/lib/tryon/progress";

/** The result box while a picture is being made: the shopper's photo being scanned, with the garment beside it. */
export function TryOnWaiting({ photo, garment, sending, seconds, sentAfter }: { photo?: string; garment?: string; sending: boolean; seconds: number; sentAfter: number }) {
  const { title, detail } = waitingText(sending, sending ? seconds : seconds - sentAfter);
  return (
    <div className="tryon-scan relative size-full">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- the shopper's own photo (local blob)
        <img src={photo} alt="" className="size-full object-cover opacity-60" />
      ) : null}

      <span className="absolute right-3 top-3 z-10 flex size-20 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-white text-primary-500 shadow-lg sm:size-24">
        {garment ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob or the store's product picture
          <img src={garment} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
        ) : (
          <Shirt className="size-9" aria-hidden="true" />
        )}
      </span>

      <div className="absolute inset-x-3 bottom-3 z-10 rounded-xl bg-white/95 p-4 shadow-lg">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-base font-semibold text-ink">{title}</p>
          {/* Hidden from screen readers: it changes every second inside a live region. */}
          <span aria-hidden="true" className="shrink-0 text-sm tabular-nums text-muted">
            {seconds}s
          </span>
        </div>
        <p className="mt-0.5 text-sm text-muted">{detail}</p>
        <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-primary-100">
          <div className="h-full rounded-full bg-primary-500 transition-[width] duration-1000 ease-linear motion-reduce:transition-none" style={{ width: `${estimateProgress(seconds)}%` }} />
        </div>
      </div>
    </div>
  );
}
