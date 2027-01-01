"use client";

import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { SizeQuiz } from "@/components/size/SizeQuiz";
import { TryOnDemo } from "@/components/tryon/TryOnDemo";
import { LogoMark } from "@/components/ui/Logo";
import { LookEmailBox } from "./LookEmailBox";
import { sanitizeStoreChart, type StoreChart } from "@/lib/size/store-chart";
import { warmUpTryOn } from "@/lib/tryon/warm";

/**
 * The try-on panel a store shows inside its own product page (in an iframe
 * opened by /widget.js). It talks to the store page with two messages:
 *   { type: "tryonclick:result", image: Blob }  the try-on image now on show (also when a colour is switched)
 *   { type: "tryonclick:close" }                the shopper closed the panel
 *   { type: "tryonclick:ready" }                the panel has loaded
 * and accepts one from it:
 *   { type: "tryonclick:sizes", chart }         the store's size chart for this product
 * Messages are only sent to, and accepted from, the store origin the widget told us about.
 */
export function EmbedTryOn({
  garmentUrl,
  moreGarments,
  outfitGarments,
  storeOrigin,
  storeToken,
  storeVisit,
  emailStore,
}: {
  /** Products that go with this one (optional). */
  outfitGarments: readonly string[];
  garmentUrl: string;
  /** The same product in other colours (optional). */
  moreGarments: readonly string[];
  storeOrigin: string;
  /** Set when the widget sent a valid store key for this website. */
  storeToken?: string;
  /** The shopper's random id and the product page, for the store's "sales after a try-on". */
  storeVisit?: { visitor: string; page: string | null };
  /** Set when this store collects "Email me this look" addresses (and email delivery is on). */
  emailStore?: { name: string };
}) {
  // The newest picture that exists on our server (a copy remembered on the device has none).
  const [jobId, setJobId] = useState<string | null>(null);
  const sendResult = useCallback((image: Blob, id?: string) => {
    if (id) setJobId(id);
    if (window.parent !== window) window.parent.postMessage({ type: "tryonclick:result", image }, storeOrigin);
  }, [storeOrigin]);

  const post = useCallback(
    (message: Record<string, unknown>) => {
      if (window.parent !== window) window.parent.postMessage(message, storeOrigin);
    },
    [storeOrigin],
  );

  // Opening this window is a clear sign a try-on is coming, so start the AI server now.
  useEffect(() => warmUpTryOn(), []);

  const close = useCallback(() => post({ type: "tryonclick:close" }), [post]);

  // Ask the store page for its size chart (if it has one) and keep only a clean copy.
  const [storeChart, setStoreChart] = useState<StoreChart | null>(null);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== storeOrigin || event.source !== window.parent) return;
      const data = event.data as { type?: unknown; chart?: unknown } | null;
      if (data?.type === "tryonclick:sizes") setStoreChart(sanitizeStoreChart(data.chart));
    };
    window.addEventListener("message", onMessage);
    post({ type: "tryonclick:ready" });
    return () => window.removeEventListener("message", onMessage);
  }, [post, storeOrigin]);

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
        <TryOnDemo garmentUrl={garmentUrl} moreGarments={moreGarments} outfitGarments={outfitGarments} storeChart={storeChart} storeToken={storeToken} storeVisit={storeVisit} onResult={sendResult} />
        {emailStore && storeToken && jobId ? (
          <LookEmailBox key={jobId} storeName={emailStore.name} storeToken={storeToken} storeOrigin={storeOrigin} page={storeVisit?.page ?? null} jobId={jobId} />
        ) : null}
      </div>

      <div id="quick-size" className="mt-8 scroll-mt-20">
        <h2 className="text-lg font-semibold text-ink">Find your size in four taps</h2>
        <SizeQuiz className="mt-3" storeChart={storeChart} />
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        Your photo is used only to make this picture and is removed within 7 days. Try-on images are a visualization; fit may
        vary. Powered by Tryonclick.
      </p>
    </div>
  );
}
