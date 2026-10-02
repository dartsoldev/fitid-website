"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError, errorMessage } from "@/lib/admin/client";
import { Alert, Field, Input } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    try {
      await api("/api/admin/auth/login", {
        method: "POST",
        body: { email: form.get("email"), password: form.get("password") },
      });
      router.replace(next);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.details) setFieldErrors(err.details);
      setError(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Field label="Email" htmlFor="login-email" error={fieldErrors.email}>
        <Input id="login-email" name="email" type="email" autoComplete="username" inputMode="email" required autoFocus invalid={Boolean(fieldErrors.email)} />
      </Field>
      <Field label="Password" htmlFor="login-password" error={fieldErrors.password}>
        <Input id="login-password" name="password" type="password" autoComplete="current-password" required invalid={Boolean(fieldErrors.password)} />
      </Field>
      <Button type="submit" disabled={pending} fullWidth size="lg">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-center text-sm text-muted">
        <Link href="/admin/forgot-password" className="underline underline-offset-2 hover:text-ink">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}
