"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/admin/client";
import { Alert, Field, Input } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";

export function ForgotForm() {
  const [pending, setPending] = useState(false);
  const [delivery, setDelivery] = useState<"email" | "none" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      const result = await api<{ delivery: "email" | "none" }>("/api/admin/auth/forgot-password", {
        method: "POST",
        body: { email: form.get("email") },
      });
      setDelivery(result.delivery);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  if (delivery) {
    return (
      <div className="grid gap-4">
        {delivery === "email" ? (
          <Alert tone="success">If an active account exists for that email, a reset link has been sent. It expires in one hour.</Alert>
        ) : (
          <Alert>
            Email delivery is not configured for this deployment. Ask a Super Admin to generate a reset link for you from the
            Team page — they can hand it to you directly.
          </Alert>
        )}
        <Button href="/admin/login" variant="secondary" fullWidth>
          Back to sign in
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Field label="Email" htmlFor="forgot-email">
        <Input id="forgot-email" name="email" type="email" autoComplete="username" inputMode="email" required autoFocus />
      </Field>
      <Button type="submit" disabled={pending} fullWidth size="lg">
        {pending ? "Sending…" : "Send reset link"}
      </Button>
      <p className="text-center text-sm text-muted">
        <Link href="/admin/login" className="underline underline-offset-2 hover:text-ink">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
