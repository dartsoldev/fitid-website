"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { api, errorMessage } from "@/lib/admin/client";
import type { MediaListResult, MediaView } from "@/lib/admin/services/media";
import { Alert, Field, Input } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface MediaPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: MediaView) => void;
}

/** Modal library + uploader used for featured images and inline images. */
export function MediaPicker({ open, onClose, onSelect }: MediaPickerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [data, setData] = useState<{ key: string; items: MediaView[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const requestKey = q;
  const items = data?.items ?? [];
  const loading = open && data?.key !== requestKey;
  const [uploading, setUploading] = useState(false);
  const [alt, setAlt] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    api<MediaListResult>(`/api/admin/media?pageSize=48${requestKey ? `&q=${encodeURIComponent(requestKey)}` : ""}`)
      .then((result) => {
        if (!cancelled) setData({ key: requestKey, items: result.items });
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [open, requestKey]);

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("alt", alt);
      const { media } = await api<{ media: MediaView }>("/api/admin/media", { method: "POST", formData: form });
      setData((prev) => ({ key: requestKey, items: [media, ...(prev?.items ?? [])] }));
      onSelect(media);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(56rem,calc(100vw-2rem))] rounded-xl border border-line bg-white p-0 shadow-float backdrop:bg-ink/40"
    >
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 id={titleId} className="text-base font-semibold text-ink">
            Choose an image
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex size-9 items-center justify-center rounded-md hover:bg-surface">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-3 border-b border-line px-5 py-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Alt text for new upload" htmlFor={`${titleId}-alt`} hint="Describe the image; it is saved with the file.">
            <Input id={`${titleId}-alt`} value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={500} />
          </Field>
          <Field label="Search library" htmlFor={`${titleId}-q`}>
            <Input id={`${titleId}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, alt or filename" />
          </Field>
          <label className={cn("inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 text-sm font-medium text-white hover:bg-primary-600", uploading && "pointer-events-none opacity-60")}>
            <Upload className="size-4" aria-hidden="true" />
            {uploading ? "Uploading…" : "Upload"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void upload(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {error ? <Alert tone="error" className="mb-4">{error}</Alert> : null}
          {loading ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-muted">No images yet. Upload a JPEG, PNG or WebP (max 10 MB).</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((media) => (
                <li key={media.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(media)}
                    className="group block w-full overflow-hidden rounded-lg border border-line bg-surface text-left hover:border-primary-300 focus-visible:border-primary-500"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails, local or bucket URLs */}
                    <img src={media.url} alt={media.alt || media.title} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                    <span className="block truncate px-2 py-1.5 text-xs text-ink">{media.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex justify-end border-t border-line px-5 py-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </dialog>
  );
}
