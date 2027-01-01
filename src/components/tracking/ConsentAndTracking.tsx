"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { readConsent, saveConsent, startTracking, trackPageView } from "@/lib/tracking/client";
import type { ConsentChoice } from "@/lib/tracking/config";

const noChange = () => () => {};

/**
 * The cookie banner and, only after "Accept", Google Analytics and the Meta Pixel.
 * Rendered only when at least one tracking ID is set. Accept and Decline are equal buttons.
 */
export function ConsentAndTracking({ ga, gtm, pixel, privacyHref }: { ga: string; gtm: string; pixel: string; privacyHref: string }) {
  const pathname = usePathname();
  // The saved choice lives in the browser: null on the server and before hydration.
  const stored = useSyncExternalStore(noChange, readConsent, () => null);
  const [choice, setChoice] = useState<ConsentChoice | null | undefined>(undefined);
  const [reopened, setReopened] = useState(false);
  const current = choice === undefined ? stored : choice;
  const mounted = useSyncExternalStore(noChange, () => true, () => false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener("site:consent-open", open);
    return () => window.removeEventListener("site:consent-open", open);
  }, []);

  // Start the tools after consent, and count each page the visitor opens.
  useEffect(() => {
    if (current !== "accepted") return;
    startTracking({ ga, gtm, pixel });
    trackPageView(pathname);
  }, [current, pathname, ga, gtm, pixel]);

  if (!mounted || (current && !reopened)) return null;

  const decide = (value: ConsentChoice) => {
    saveConsent(value);
    setChoice(value);
    setReopened(false);
    // Turning tracking off after it was on needs a fresh page, so nothing keeps running.
    if (value === "declined" && window.__siteTracking) window.location.reload();
  };

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="consent-title" className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:max-w-md">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-xl">
        <p id="consent-title" className="text-base font-semibold text-ink">
          Cookies on Tryonclick
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Essential cookies keep you signed in and make payments work, so they are always on. With your OK we also use Google Analytics
          {pixel ? " and the Meta Pixel" : ""} to see which pages and ads bring visitors. Your try-on photos are never shared with them.{" "}
          <a href={privacyHref} className="text-primary-500 underline underline-offset-2">
            Privacy policy
          </a>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => decide("declined")} className="h-11 rounded-lg border border-line bg-white text-[15px] font-medium text-ink hover:bg-surface">
            Essential only
          </button>
          <button type="button" onClick={() => decide("accepted")} className="h-11 rounded-lg bg-primary-500 text-[15px] font-medium text-white hover:bg-primary-600">
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
