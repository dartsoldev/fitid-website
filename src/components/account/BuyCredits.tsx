"use client";

import { useState } from "react";
import { siteApi } from "@/components/dashboard/api";
import { track } from "@/lib/tracking/client";

/** Sends the shopper to Stripe's checkout page for one pack of credits. */
export function BuyCredits({ label }: { label: string }) {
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
            const { url } = await siteApi<{ url: string }>("/api/billing/credits", "POST");
            track("begin_checkout", { item: "credits" });
            window.location.assign(url);
          } catch (problem) {
            setError(problem instanceof Error ? problem.message : "That did not work. Please try again.");
            setBusy(false);
          }
        }}
        className="inline-flex h-12 items-center rounded-lg bg-primary-500 px-5 text-[15px] font-medium text-white hover:bg-primary-600 disabled:opacity-60"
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
