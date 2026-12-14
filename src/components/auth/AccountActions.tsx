"use client";

import { useState } from "react";
import { LogOut, Trash2 } from "lucide-react";

/** Sign out and delete-account buttons on the account page. */
export function AccountActions() {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  async function call(url: string, method: "POST" | "DELETE") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(url, { method });
      if (!response.ok) throw new Error();
      // A full page load on purpose: it clears every piece of signed-in state held in the browser.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    } catch {
      setError("That did not work. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => call("/api/auth/logout", "POST")}
          className="inline-flex h-12 items-center gap-2 rounded-lg border border-line bg-white px-5 text-[15px] font-medium text-ink hover:bg-surface disabled:opacity-60"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </button>
        {!confirming ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirming(true)}
            className="inline-flex h-12 items-center gap-2 rounded-lg px-5 text-[15px] font-medium text-error hover:bg-error/5 disabled:opacity-60"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Delete my account
          </button>
        ) : null}
      </div>

      {confirming ? (
        <div role="alertdialog" aria-label="Delete account" className="mt-4 rounded-xl border border-error/30 bg-error/5 p-4">
          <p className="text-sm font-semibold text-ink">Delete your account?</p>
          <p className="mt-1 text-sm text-muted">This removes your account from Tryonclick for good. It cannot be undone.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => call("/api/auth/me", "DELETE")}
              className="inline-flex h-11 items-center rounded-lg bg-error px-4 text-sm font-medium text-white disabled:opacity-60"
            >
              Yes, delete it
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirming(false)}
              className="inline-flex h-11 items-center rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink"
            >
              Keep my account
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
