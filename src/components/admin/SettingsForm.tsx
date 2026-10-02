"use client";

import { useState, type FormEvent } from "react";
import { api, ApiError, errorMessage } from "@/lib/admin/client";
import type { SeoSettingsView } from "@/lib/admin/services/settings";
import { Alert, Field, Input, Textarea } from "./form";
import { formatDateTime } from "./primitives";
import { Button } from "@/components/ui/Button";

export function SettingsForm({ initial, canEdit }: { initial: SeoSettingsView; canEdit: boolean }) {
  const [settings, setSettings] = useState(initial);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage(null);
    setErrors({});
    try {
      const result = await api<{ settings: SeoSettingsView }>("/api/admin/settings", {
        method: "PUT",
        body: {
          blogTitleSuffix: form.get("blogTitleSuffix"),
          blogDefaultDescription: form.get("blogDefaultDescription"),
          defaultOgImage: form.get("defaultOgImage"),
          twitterHandle: form.get("twitterHandle"),
        },
      });
      setSettings(result.settings);
      setMessage({ tone: "success", text: "Settings saved." });
    } catch (err) {
      if (err instanceof ApiError && err.details) setErrors(err.details);
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}
      <Field label="Blog title suffix" htmlFor="s-suffix" error={errors.blogTitleSuffix} hint="Reserved for future use in blog listing titles.">
        <Input id="s-suffix" name="blogTitleSuffix" defaultValue={settings.blogTitleSuffix} maxLength={60} disabled={!canEdit} />
      </Field>
      <Field label="Default blog description" htmlFor="s-desc" error={errors.blogDefaultDescription} hint="Used when a post has neither a meta description nor an excerpt.">
        <Textarea id="s-desc" name="blogDefaultDescription" rows={3} defaultValue={settings.blogDefaultDescription} maxLength={320} disabled={!canEdit} />
      </Field>
      <Field label="Default OG image" htmlFor="s-og" optional error={errors.defaultOgImage} hint="Absolute URL or /path. Falls back to a generated card.">
        <Input id="s-og" name="defaultOgImage" defaultValue={settings.defaultOgImage} disabled={!canEdit} placeholder="https://" />
      </Field>
      <Field label="X / Twitter handle" htmlFor="s-tw" optional error={errors.twitterHandle} hint="Without the @. Added as twitter:site on blog posts.">
        <Input id="s-tw" name="twitterHandle" defaultValue={settings.twitterHandle} maxLength={30} disabled={!canEdit} />
      </Field>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">Last updated {formatDateTime(settings.updatedAt)}</p>
        {canEdit ? (
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save settings"}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
