"use client";

import { useCallback, useEffect } from "react";
import { X } from "lucide-react";
import { SizeQuiz } from "@/components/size/SizeQuiz";
import { TryOnDemo } from "@/components/tryon/TryOnDemo";
import { LogoMark } from "@/components/ui/Logo";

/**
 * The try-on panel a store shows inside its own product page (in an iframe
 * opened by /widget.js). It talks to the store page with two messages:
 *   { type: "tryonist:result", image: Blob }  the try-on image now on show (also when a colour is switched)
 *   { type: "tryonist:close" }                the shopper closed the panel
 * Messages are only sent to the store origin the widget told us about.
 */
export function EmbedTryOn({
  garmentUrl,
  moreGarments,
  outfitGarments,
  storeOrigin,
}: {
  /** Products that go with this one (optional). */
  outfitGarments: readonly string[];
  garmentUrl: string;
  /** The same product in other colours (optional). */
  moreGarments: readonly string[];
  storeOrigin: string;
}) {
  const sendResult = useCallback((image: Blob) => {
    if (window.parent !== window) window.parent.postMessage({ type: "tryonist:result", image }, storeOrigin);
  }, [storeOrigin]);

  const post = useCallback(
    (message: Record<string, unknown>) => {
      if (window.parent !== window) window.parent.postMessage(message, storeOrigin);
    },
    [storeOrigin],
  );

  const close = useCallback(() => post({ type: "tryonist:close" }), [post]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-10 sm:px-6">
      <header className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-3 border-b border-line bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <p className="flex items-center gap-2 text-base font-semibold text-ink">
          <LogoMark className="size-7" />
          See it on you
        </p>
        <button
          type="button"
          onClick={close}
          aria-label="Close and go back to the product"
          className="flex size-10 items-center justify-center rounded-full text-ink hover:bg-surface"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </header>

      <div className="pt-5">
        <TryOnDemo garmentUrl={garmentUrl} moreGarments={moreGarments} outfitGarments={outfitGarments} onResult={sendResult} />
      </div>

      <div id="quick-size" className="mt-8 scroll-mt-20">
        <h2 className="text-lg font-semibold text-ink">Find your size in four taps</h2>
        <SizeQuiz className="mt-3" />
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        Your photo is used only to make this picture and is removed within 7 days. Try-on images are a visualization; fit may
        vary. Powered by Tryonist.
      </p>
    </div>
  );
}
