"use client";

import { useState } from "react";
import { siteApi } from "@/components/dashboard/api";
import { track } from "@/lib/tracking/client";
import { cn } from "@/lib/utils";

/** Sends the shopper to Stripe's checkout page for the chosen pack of credits. */
export function BuyCredits({ pack, label, primary = true }: { pack: string; label: string; primary?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const { url } = await siteApi<{ url: string }>("/api/billing/credits", "POST", { pack });
            track("begin_checkout", { item: "credits" });
            window.location.assign(url);
          } catch (problem) {
            setError(problem instanceof Error ? problem.message : "That did not work. Please try again.");
            setBusy(false);
          }
        }}
        className={cn(
          "inline-flex h-12 w-full items-center justify-center rounded-lg px-5 text-[15px] font-medium transition-colors disabled:opacity-60",
          primary ? "bg-primary-500 text-white hover:bg-primary-600" : "border border-line bg-white text-ink hover:bg-surface",
        )}
      >
        {busy ? "Opening checkout…" : label}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
