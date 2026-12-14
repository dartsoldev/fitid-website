"use client";

import { useActionState, useId, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { sendContactMessage } from "@/lib/actions/leads";
import { initialFormState } from "@/lib/forms";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const topics = [
  { value: "general", label: "General question" },
  { value: "business", label: "Tryonclick for Business / partnerships" },
  { value: "developers", label: "API & developer access" },
  { value: "press", label: "Press & media" },
  { value: "security", label: "Security or privacy" },
] as const;

const inputClass =
  "w-full rounded-lg border bg-white px-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-primary-500";

export function ContactForm({ defaultTopic = "general" }: { defaultTopic?: (typeof topics)[number]["value"] }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialFormState);
  const id = useId();
  const errors = state.fieldErrors ?? {};

  if (state.status === "success") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-lg border border-green-100 bg-green-50 p-5 text-ink">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
        <p>{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="grid gap-5">
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-name`} label="Name" error={errors.name}>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.name)}
            className={cn(inputClass, "h-11", errors.name ? "border-error" : "border-line")}
          />
        </Field>
        <Field id={`${id}-email`} label="Email" error={errors.email}>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            aria-invalid={Boolean(errors.email)}
            className={cn(inputClass, "h-11", errors.email ? "border-error" : "border-line")}
          />
        </Field>
      </div>

      <Field id={`${id}-topic`} label="Topic" error={errors.topic}>
        <select
          id={`${id}-topic`}
          name="topic"
          defaultValue={defaultTopic}
          className={cn(inputClass, "h-11 border-line")}
        >
          {topics.map((topic) => (
            <option key={topic.value} value={topic.value}>
              {topic.label}
            </option>
          ))}
        </select>
      </Field>

      <Field id={`${id}-message`} label="Message" error={errors.message}>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          required
          minLength={10}
          maxLength={4000}
          aria-invalid={Boolean(errors.message)}
          className={cn(inputClass, "py-3", errors.message ? "border-error" : "border-line")}
        />
      </Field>

      {state.status === "error" && Object.keys(errors).length === 0 ? (
        <p role="alert" className="text-sm text-error">
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          By sending this form you agree to our{" "}
          <a href="/privacy" className="underline underline-offset-2 hover:text-ink">
            Privacy Policy
          </a>
          .
        </p>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
