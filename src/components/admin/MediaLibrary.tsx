"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Copy, Upload } from "lucide-react";
import { api, errorMessage } from "@/lib/admin/client";
import type { MediaView } from "@/lib/admin/services/media";
import { ConfirmDialog } from "./ConfirmDialog";
import { Alert, Field, Input } from "./form";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function MediaLibrary({ items, query }: { items: MediaView[]; query: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState<MediaView | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [toDelete, setToDelete] = useState<MediaView | null>(null);
  const [uploadAlt, setUploadAlt] = useState("");

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setMessage(null);
    let ok = 0;
    for (const file of Array.from(files)) {
      try {
        const form = new FormData();
        form.set("file", file);
        form.set("alt", uploadAlt);
        await api("/api/admin/media", { method: "POST", formData: form });
        ok++;
      } catch (err) {
        setMessage({ tone: "error", text: `${file.name}: ${errorMessage(err)}` });
      }
    }
    if (ok > 0) setMessage((m) => m ?? { tone: "success", text: `Uploaded ${ok} image${ok === 1 ? "" : "s"}.` });
    setUploading(false);
    router.refresh();
  }

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const { media } = await api<{ media: MediaView }>(`/api/admin/media/${selected.id}`, {
        method: "PATCH",
        body: { title: form.get("title"), alt: form.get("alt") },
      });
      setSelected(media);
      setMessage({ tone: "success", text: "Details saved." });
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!toDelete) return;
    setPending(true);
    try {
      await api(`/api/admin/media/${toDelete.id}`, { method: "DELETE" });
      setMessage({ tone: "success", text: "Image deleted." });
      if (selected?.id === toDelete.id) setSelected(null);
      setToDelete(null);
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
      setToDelete(null);
    } finally {
      setPending(false);
    }
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/admin/media?q=${encodeURIComponent(q)}` : "/admin/media");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="grid content-start gap-4 lg:col-span-2">
        {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}

        <div className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field label="Alt text for uploads" htmlFor="media-alt" hint="Applied to each file in this batch; edit per image afterwards.">
            <Input id="media-alt" value={uploadAlt} onChange={(e) => setUploadAlt(e.target.value)} maxLength={500} />
          </Field>
          <label className={cn("inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 text-sm font-medium text-white hover:bg-primary-600", uploading && "pointer-events-none opacity-60")}>
            <Upload className="size-4" aria-hidden="true" />
            {uploading ? "Uploading…" : "Upload images"}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => void upload(e.target.files)} />
          </label>
        </div>

        <form onSubmit={search} role="search" className="flex gap-2">
          <Input name="q" type="search" defaultValue={query} placeholder="Search by title, alt or filename" aria-label="Search media" />
          <Button type="submit" variant="secondary" className="h-10 shrink-0">
            Search
          </Button>
        </form>

        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-white p-10 text-center text-sm text-muted">No images {query ? "match this search" : "uploaded yet"}.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {items.map((media) => (
              <li key={media.id}>
                <button
                  type="button"
                  onClick={() => setSelected(media)}
                  aria-pressed={selected?.id === media.id}
                  className={cn(
                    "block w-full overflow-hidden rounded-lg border bg-white text-left hover:border-primary-300",
                    selected?.id === media.id ? "border-primary-500 ring-2 ring-primary-100" : "border-line",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails */}
                  <img src={media.url} alt={media.alt || media.title} loading="lazy" className="aspect-[4/3] w-full bg-surface object-cover" />
                  <span className="block truncate px-2 py-1.5 text-xs text-ink">{media.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        {selected ? (
          <div className="rounded-xl border border-line bg-white p-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
            <img src={selected.url} alt={selected.alt || selected.title} className="w-full rounded-lg border border-line bg-surface" />
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted">
              <dt>Type</dt>
              <dd className="text-ink">{selected.mimeType.replace("image/", "").toUpperCase()}</dd>
              <dt>Size</dt>
              <dd className="text-ink">{formatBytes(selected.size)}</dd>
              <dt>Dimensions</dt>
              <dd className="text-ink">{selected.width && selected.height ? `${selected.width} × ${selected.height}` : "—"}</dd>
              <dt>Original</dt>
              <dd className="truncate text-ink" title={selected.originalName}>{selected.originalName}</dd>
            </dl>
            <form key={selected.id} onSubmit={saveDetails} className="mt-4 grid gap-3">
              <Field label="Title" htmlFor="media-title">
                <Input id="media-title" name="title" defaultValue={selected.title} maxLength={200} />
              </Field>
              <Field label="Alt text" htmlFor="media-alt-edit" hint="Describe the image for screen readers.">
                <Input id="media-alt-edit" name="alt" defaultValue={selected.alt} maxLength={500} />
              </Field>
              <Field label="URL" htmlFor="media-url">
                <div className="flex gap-2">
                  <Input id="media-url" value={selected.url} readOnly className="font-mono text-xs" />
                  <Button type="button" variant="secondary" size="sm" className="h-10 shrink-0" aria-label="Copy URL" onClick={() => navigator.clipboard?.writeText(selected.url)}>
                    <Copy className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </Field>
              <div className="flex justify-between gap-2">
                <Button type="button" variant="ghost" className="text-error hover:bg-red-50" onClick={() => setToDelete(selected)} disabled={pending}>
                  Delete
                </Button>
                <Button type="submit" disabled={pending}>
                  {pending ? "Saving…" : "Save"}
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">Select an image to edit its details.</p>
        )}
      </aside>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this image?"
        description="The file is removed from storage. Posts that reference it will show a broken image until updated."
        confirmLabel="Delete image"
        destructive
        pending={pending}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
