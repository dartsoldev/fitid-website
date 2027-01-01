"use client";

import { useState } from "react";

/** One button, so a link checker that opens the email's link does not unsubscribe anyone by itself. */
export function UnsubscribeButton({ leadId, signature, storeName }: { leadId: string; signature: string; storeName: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  if (state === "done") {
    return (
      <p role="status" className="mt-6 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-[15px] text-success">
        Done. {storeName} will not send you more emails through Tryonclick.
      </p>
    );
  }
  return (
    <div className="mt-6">
      <button
        type="button"
        disabled={state === "busy"}
        className="inline-flex h-11 items-center rounded-lg bg-ink px-5 text-[15px] font-semibold text-white disabled:opacity-60"
        onClick={async () => {
          setState("busy");
          const response = await fetch("/api/stores/unsubscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ l: leadId, s: signature }),
          }).catch(() => null);
          setState(response?.ok ? "done" : "error");
        }}
      >
        {state === "busy" ? "One moment…" : "Unsubscribe"}
      </button>
      {state === "error" ? <p className="mt-3 text-sm text-error">Something went wrong. Please try again.</p> : null}
    </div>
  );
}
