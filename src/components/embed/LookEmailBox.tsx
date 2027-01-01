"use client";

import { useId, useState } from "react";
import { Mail } from "lucide-react";
import { marketingWording } from "@/lib/stores/look-wording";

/**
 * "Email me this look": optional, shown after a picture inside a store. The marketing box is
 * separate and unticked; its words are the ones saved with a yes.
 */
export function LookEmailBox({
  storeName,
  storeToken,
  storeOrigin,
  page,
  jobId,
}: {
  storeName: string;
  storeToken: string;
  storeOrigin: string;
  page: string | null;
  jobId: string;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  if (state === "sent") {
    return (
      <p role="status" className="mt-5 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-[15px] text-success">
        Sent. Check your inbox for your picture.
      </p>
    );
  }

  return (
    <form
      className="mt-5 rounded-2xl border border-line bg-white p-4 sm:p-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setState("busy");
        const response = await fetch("/api/stores/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ storeToken, jobId, email, marketing, storeOrigin, page }),
        }).catch(() => null);
        if (response?.ok) {
          setState("sent");
          return;
        }
        const data = (await response?.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Something went wrong. Please try again.");
        setState("idle");
      }}
    >
      <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
        <Mail className="size-4" aria-hidden="true" />
        Email me this look
      </p>
      <p className="mt-1 text-sm text-muted">Optional. Get this picture by email to keep it or share it later.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          Your email
        </label>
        <input
          id={`${id}-email`}
          type="email"
          required
          autoComplete="email"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="h-11 flex-1 rounded-lg border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-primary-500"
        />
        <button
          type="submit"
          disabled={state === "busy"}
          className="h-11 rounded-lg bg-primary-500 px-5 text-[15px] font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
        >
          {state === "busy" ? "Sending…" : "Send"}
        </button>
      </div>
      <label className="mt-3 flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" checked={marketing} onChange={(event) => setMarketing(event.target.checked)} className="mt-0.5 size-4 shrink-0" />
        <span>{marketingWording(storeName)}</span>
      </label>
      <p className="mt-2 text-xs text-muted">
        Your email goes to {storeName} and Tryonclick. See our{" "}
        <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-2">
          Privacy Policy
        </a>
        .
      </p>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}
