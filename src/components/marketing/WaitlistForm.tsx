"use client";

import { useActionState, useId } from "react";
import { CheckCircle2 } from "lucide-react";
import { joinWaitlist } from "@/lib/actions/leads";
import { initialFormState } from "@/lib/forms";
import type { WaitlistAudience } from "@/lib/repositories/leads";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface WaitlistFormProps {
  audience: WaitlistAudience;
  /** Where the signup originated, e.g. "integrations/shopify" */
  source: string;
  /** Optional second field, e.g. "Store URL" or "Company" */
  contextLabel?: string;
  contextPlaceholder?: string;
  buttonLabel?: string;
  className?: string;
  /** Compact = single-row email + button */
  layout?: "stacked" | "inline";
}

export function WaitlistForm({
  audience,
  source,
  contextLabel,
  contextPlaceholder,
  buttonLabel = "Join the waitlist",
  className,
  layout = "stacked",
}: WaitlistFormProps) {
  const [state, formAction, pending] = useActionState(joinWaitlist, initialFormState);
  const id = useId();
  const emailError = state.fieldErrors?.email;

  if (state.status === "success") {
    return (
      <div
        role="status"
        className={cn("flex items-start gap-3 rounded-lg border border-green-100 bg-green-50 p-4 text-sm text-ink", className)}
      >
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
        <p>{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className={cn("w-full", className)} noValidate>
      <input type="hidden" name="audience" value={audience} />
      <input type="hidden" name="source" value={source} />
      {/* Honeypot — hidden from real users, tempting for bots */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={cn("gap-3", layout === "inline" ? "flex flex-col sm:flex-row sm:items-start" : "grid")}>
        <div className="flex-1">
          <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium text-ink">
            Email address
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? `${id}-email-error` : undefined}
            placeholder="you@example.com"
            className={cn(
              "h-11 w-full rounded-lg border bg-white px-3.5 text-[15px] text-ink placeholder:text-muted/70",
              emailError ? "border-error" : "border-line focus:border-primary-500",
            )}
          />
          {emailError ? (
            <p id={`${id}-email-error`} className="mt-1.5 text-sm text-error">
              {emailError}
            </p>
          ) : null}
        </div>

        {contextLabel ? (
          <div className="flex-1">
            <label htmlFor={`${id}-context`} className="mb-1.5 block text-sm font-medium text-ink">
              {contextLabel} <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id={`${id}-context`}
              name="context"
              type="text"
              maxLength={200}
              placeholder={contextPlaceholder}
              className="h-11 w-full rounded-lg border border-line bg-white px-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-primary-500"
            />
          </div>
        ) : null}

        <div className={cn(layout === "inline" && "sm:pt-[26px]")}>
          <Button type="submit" disabled={pending} fullWidth={layout === "stacked"}>
            {pending ? "Joining…" : buttonLabel}
          </Button>
        </div>
      </div>

      {state.status === "error" && !emailError ? (
        <p role="alert" className="mt-3 text-sm text-error">
          {state.message}
        </p>
      ) : null}
      <p className="mt-3 text-xs text-muted">
        We only use your email to tell you about Tryonclick availability. No spam, unsubscribe any time.
      </p>
    </form>
  );
}
