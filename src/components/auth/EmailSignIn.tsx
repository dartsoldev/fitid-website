"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { track } from "@/lib/tracking/client";
import { cn } from "@/lib/utils";

const field =
  "h-12 w-full rounded-lg border border-line bg-white px-4 text-base text-ink placeholder:text-muted focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20";

async function post(path: string, body: Record<string, string>): Promise<{ ok: boolean; data: { error?: string; next?: string } }> {
  try {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: response.ok, data: (await response.json().catch(() => ({}))) as { error?: string; next?: string } };
  } catch {
    return { ok: false, data: { error: "No connection. Please check your internet and try again." } };
  }
}

/**
 * "Sign up with email": type the address, get a 6-digit code, type the code.
 * The same two steps sign in an existing account, so there is no separate "log in" form.
 */
export function EmailSignIn({ next, from, startOpen = false, className }: { next?: string; from: string; startOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState(startOpen);
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);
  const codeInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  useEffect(() => {
    if (open && step === "email" && !startOpen) emailInput.current?.focus();
    if (step === "code") codeInput.current?.focus();
  }, [open, step, startOpen]);

  async function sendCode() {
    setBusy(true);
    setError("");
    const { ok, data } = await post("/api/auth/email/send", { email });
    setBusy(false);
    if (!ok) return setError(data.error ?? "We could not send the code. Please try again.");
    track("sign_in_clicked", { from: `${from}_email` });
    setStep("code");
    setCode("");
    setWait(30);
  }

  async function checkCode(value = code) {
    setBusy(true);
    setError("");
    const { ok, data } = await post("/api/auth/email/verify", { email, code: value, next: next ?? "" });
    if (!ok) {
      setBusy(false);
      return setError(data.error ?? "We could not sign you in. Please try again.");
    }
    window.location.assign(data.next || "/account");
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-lg border border-line bg-white px-6 text-base font-medium text-ink transition-colors hover:bg-surface",
          className,
        )}
      >
        <Mail className="size-5" aria-hidden="true" />
        Sign up with email
      </button>
    );
  }

  return (
    <div className={className}>
      {step === "email" ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void sendCode();
          }}
        >
          <label className="block text-sm font-medium text-ink" htmlFor={`${from}-email`}>
            Your email
          </label>
          <input
            ref={emailInput}
            id={`${from}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            className={cn(field, "mt-1.5")}
          />
          <button
            type="submit"
            disabled={busy}
            className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary-500 px-6 text-base font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
          >
            {busy ? "Sending…" : "Email me a code"}
          </button>
          <p className="mt-2 text-xs text-muted">No password. We send a 6-digit code to sign you in.</p>
        </form>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void checkCode();
          }}
        >
          <p className="text-sm text-ink">
            We sent a code to <strong className="break-all">{email}</strong>. It can take a minute. Check your spam folder too.
          </p>
          <label className="mt-3 block text-sm font-medium text-ink" htmlFor={`${from}-code`}>
            6-digit code
          </label>
          <input
            ref={codeInput}
            id={`${from}-code`}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 -]*"
            maxLength={9}
            required
            value={code}
            onChange={(event) => {
              const value = event.target.value;
              setCode(value);
              if (/^\d{6}$/.test(value.replace(/[\s-]/g, "")) && !busy) void checkCode(value);
            }}
            placeholder="123456"
            className={cn(field, "mt-1.5 text-center text-xl tracking-[0.4em]")}
          />
          <button
            type="submit"
            disabled={busy}
            className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary-500 px-6 text-base font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
          >
            {busy ? "Checking…" : "Sign in"}
          </button>
          <div className="mt-3 flex items-center justify-between text-sm">
            <button type="button" onClick={() => setStep("email")} className="inline-flex items-center gap-1 text-muted hover:text-ink">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Other email
            </button>
            <button type="button" disabled={wait > 0 || busy} onClick={() => void sendCode()} className="font-medium text-primary-500 disabled:text-muted">
              {wait > 0 ? `Send again in ${wait}s` : "Send a new code"}
            </button>
          </div>
        </form>
      )}
      {error ? (
        <p role="alert" className="mt-3 rounded-lg border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
