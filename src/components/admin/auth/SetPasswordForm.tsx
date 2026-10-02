"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError, errorMessage } from "@/lib/admin/client";
import { PASSWORD_MIN_LENGTH } from "@/lib/admin/constants";
import { Alert, Field, Input } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";

interface SetPasswordFormProps {
  mode: "invite" | "reset";
  token: string;
  email: string;
}

/** Shared by invitation acceptance and password reset. */
export function SetPasswordForm({ mode, token, email }: SetPasswordFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    setError(null);
    setFieldErrors({});
    if (password !== confirm) {
      setFieldErrors({ confirm: "Passwords do not match." });
      return;
    }
    setPending(true);
    try {
      if (mode === "invite") {
        await api("/api/admin/auth/accept-invite", { method: "POST", body: { token, password, name: form.get("name") || undefined } });
        router.replace("/admin");
        router.refresh();
      } else {
        await api("/api/admin/auth/reset-password", { method: "POST", body: { token, password } });
        setDone(true);
      }
    } catch (err) {
      if (err instanceof ApiError && err.details) setFieldErrors(err.details);
      setError(errorMessage(err));
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="grid gap-4">
        <Alert tone="success">Your password has been updated. Sign in with your new password.</Alert>
        <Button href="/admin/login" fullWidth>
          Go to sign in
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Field label="Email" htmlFor="sp-email">
        <Input id="sp-email" type="email" value={email} readOnly disabled autoComplete="username" />
      </Field>
      {mode === "invite" ? (
        <Field label="Your name" htmlFor="sp-name" optional hint="Shown as the author name on posts you write.">
          <Input id="sp-name" name="name" type="text" autoComplete="name" maxLength={100} />
        </Field>
      ) : null}
      <Field label="New password" htmlFor="sp-password" error={fieldErrors.password} hint={`At least ${PASSWORD_MIN_LENGTH} characters. A passphrase works well.`}>
        <Input id="sp-password" name="password" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} invalid={Boolean(fieldErrors.password)} />
      </Field>
      <Field label="Confirm password" htmlFor="sp-confirm" error={fieldErrors.confirm}>
        <Input id="sp-confirm" name="confirm" type="password" autoComplete="new-password" required invalid={Boolean(fieldErrors.confirm)} />
      </Field>
      <Button type="submit" disabled={pending} fullWidth size="lg">
        {pending ? "Saving…" : mode === "invite" ? "Set password and sign in" : "Update password"}
      </Button>
    </form>
  );
}
