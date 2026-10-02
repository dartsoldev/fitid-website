"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarClock, Eye, Save, Send, X } from "lucide-react";
import type { SerializedAdmin } from "@/lib/admin/auth/current";
import type { Permission } from "@/lib/admin/permissions";
import { api, ApiError, errorMessage } from "@/lib/admin/client";
import type { MediaView } from "@/lib/admin/services/media";
import type { PostDetail } from "@/lib/admin/services/posts";
import type { PostSeo, PostSocial, PostStatus } from "@/lib/admin/types";
import { EMPTY_DOC, type RichDoc } from "@/lib/content/schema";
import { slugify } from "@/lib/utils";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Alert, Field, Input, Select, Textarea } from "@/components/admin/form";
import { StatusPill, formatDateTime } from "@/components/admin/primitives";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { MediaPicker } from "./MediaPicker";
import { RichTextEditor } from "./RichTextEditor";
import { SeoPanel } from "./SeoPanel";

interface PostEditorProps {
  initial: PostDetail | null;
  categories: { id: string; name: string }[];
  tagSuggestions: string[];
  admin: SerializedAdmin;
  siteUrl: string;
}

interface FormState {
  title: string;
  slug: string;
  slugTouched: boolean;
  excerpt: string;
  content: RichDoc;
  featuredImage: string;
  featuredImageAlt: string;
  categoryId: string;
  tags: string;
  seo: PostSeo;
  social: PostSocial;
}

function fromDetail(post: PostDetail | null): FormState {
  return {
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    slugTouched: Boolean(post),
    excerpt: post?.excerpt ?? "",
    content: post?.content ?? EMPTY_DOC,
    featuredImage: post?.featuredImage ?? "",
    featuredImageAlt: post?.featuredImageAlt ?? "",
    categoryId: post?.categoryId ?? "",
    tags: post?.tags.join(", ") ?? "",
    seo: post?.seo ?? { metaTitle: "", metaDescription: "", canonicalUrl: "", focusKeyword: "", noindex: false },
    social: post?.social ?? { ogTitle: "", ogDescription: "", ogImage: "" },
  };
}

function toPayload(form: FormState) {
  return {
    title: form.title,
    slug: form.slug || undefined,
    excerpt: form.excerpt,
    content: form.content,
    featuredImage: form.featuredImage,
    featuredImageAlt: form.featuredImageAlt,
    categoryId: form.categoryId || null,
    tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    seo: form.seo,
    social: form.social,
  };
}

type Tab = "content" | "seo";

export function PostEditor({ initial, categories, tagSuggestions, admin, siteUrl }: PostEditorProps) {
  const router = useRouter();
  const [post, setPost] = useState<PostDetail | null>(initial);
  const [form, setForm] = useState<FormState>(() => fromDetail(initial));
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<Tab>("content");
  const [busy, setBusy] = useState<null | "save" | "publish" | "schedule" | "unpublish" | "archive" | "preview">(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [confirmArchive, setConfirmArchive] = useState(false);
  const contentRef = useRef(form.content);

  const can = (p: Permission) => admin.permissions.includes(p);
  const canEdit = post ? can("blog.edit") : can("blog.create");
  const canPublish = can("blog.publish");
  const status: PostStatus | null = post?.status ?? null;

  const update = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }, []);

  const onContentChange = useCallback((doc: RichDoc) => {
    contentRef.current = doc;
    setForm((prev) => ({ ...prev, content: doc }));
    setDirty(true);
  }, []);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function onTitleChange(value: string) {
    setForm((prev) => ({ ...prev, title: value, slug: prev.slugTouched ? prev.slug : slugify(value) }));
    setDirty(true);
  }

  /** Persist the current form. Creates on first save, then updates. */
  async function save(): Promise<PostDetail | null> {
    setFieldErrors({});
    setMessage(null);
    try {
      const payload = toPayload({ ...form, content: contentRef.current });
      const result = post
        ? await api<{ post: PostDetail }>(`/api/admin/posts/${post.id}`, { method: "PUT", body: payload })
        : await api<{ post: PostDetail }>("/api/admin/posts", { method: "POST", body: payload });
      setPost(result.post);
      setForm((prev) => ({ ...prev, slug: result.post.slug, slugTouched: true }));
      setDirty(false);
      if (!post) router.replace(`/admin/blogs/${result.post.id}/edit`);
      return result.post;
    } catch (err) {
      if (err instanceof ApiError && err.details) setFieldErrors(err.details);
      setMessage({ tone: "error", text: errorMessage(err) });
      return null;
    }
  }

  async function onSave() {
    setBusy("save");
    const saved = await save();
    if (saved) setMessage({ tone: "success", text: saved.status === "published" ? "Changes saved and live." : "Draft saved." });
    setBusy(null);
  }

  async function onPreview() {
    setBusy("preview");
    const saved = dirty || !post ? await save() : post;
    setBusy(null);
    if (saved) window.open(`/admin/blogs/${saved.id}/preview`, "_blank", "noopener");
  }

  async function transition(action: "publish" | "schedule" | "unpublish" | "archive", extra?: { scheduledAt?: string }) {
    setBusy(action);
    const saved = dirty || !post ? await save() : post;
    if (!saved) {
      setBusy(null);
      return;
    }
    try {
      const result = await api<{ post: PostDetail }>(`/api/admin/posts/${saved.id}/status`, { method: "POST", body: { action, ...extra } });
      setPost(result.post);
      setMessage({
        tone: "success",
        text:
          action === "publish"
            ? "Published. The post is live."
            : action === "schedule"
              ? `Scheduled for ${formatDateTime(result.post.scheduledAt)}.`
              : action === "unpublish"
                ? "Unpublished. The post is now a draft."
                : "Archived.",
      });
      setScheduleOpen(false);
      setConfirmArchive(false);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.details) setFieldErrors(err.details);
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  }

  const disabled = !canEdit || busy !== null;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main column */}
      <div className="grid gap-5 lg:col-span-8">
        {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}
        {!canEdit ? <Alert>You can view this post but do not have permission to edit it.</Alert> : null}

        <Field label="Title" htmlFor="post-title" error={fieldErrors.title}>
          <Input
            id="post-title"
            value={form.title}
            onChange={(e) => onTitleChange(e.target.value)}
            disabled={disabled}
            maxLength={200}
            placeholder="A clear, specific title"
            className="h-12 text-lg font-medium"
            invalid={Boolean(fieldErrors.title)}
          />
        </Field>

        <Field label="Slug" htmlFor="post-slug" error={fieldErrors.slug} hint={`${siteUrl}/blog/${form.slug || "…"}`}>
          <Input
            id="post-slug"
            value={form.slug}
            onChange={(e) => setForm((prev) => ({ ...prev, slug: slugify(e.target.value.replace(/\s+/g, "-")) || e.target.value.toLowerCase(), slugTouched: true }))}
            onBlur={() => setDirty(true)}
            disabled={disabled}
            maxLength={120}
            className="font-mono text-[13px]"
            invalid={Boolean(fieldErrors.slug)}
          />
        </Field>

        <div className="flex gap-1 border-b border-line" role="tablist" aria-label="Editor sections">
          {(["content", "seo"] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "-mb-px border-b-2 px-3 py-2 text-sm font-medium",
                tab === t ? "border-primary-500 text-primary-500" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {t === "content" ? "Content" : "SEO & social"}
            </button>
          ))}
        </div>

        <div className={tab === "content" ? "grid gap-5" : "hidden"} role="tabpanel">
          <Field label="Excerpt" htmlFor="post-excerpt" error={fieldErrors.excerpt} hint="Shown on cards and used as the default meta description.">
            <Textarea id="post-excerpt" rows={3} value={form.excerpt} onChange={(e) => update("excerpt", e.target.value)} disabled={disabled} maxLength={500} />
          </Field>
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink">Content</p>
            <RichTextEditor initial={initial?.content ?? EMPTY_DOC} onChange={onContentChange} disabled={disabled} />
            {fieldErrors.content ? <p className="mt-1.5 text-sm text-error">{fieldErrors.content}</p> : null}
          </div>
        </div>

        <div className={tab === "seo" ? "" : "hidden"} role="tabpanel">
          <SeoPanel
            title={form.title}
            slug={form.slug}
            excerpt={form.excerpt}
            content={form.content}
            featuredImage={form.featuredImage}
            featuredImageAlt={form.featuredImageAlt}
            seo={form.seo}
            social={form.social}
            onSeoChange={(seo) => update("seo", seo)}
            onSocialChange={(social) => update("social", social)}
            siteUrl={siteUrl}
          />
        </div>
      </div>

      {/* Sidebar */}
      <aside className="grid content-start gap-5 lg:col-span-4">
        <div className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Status</p>
            {status ? <StatusPill status={status} /> : <span className="text-xs text-muted">Not saved yet</span>}
          </div>
          {post?.publishedAt ? <p className="mt-1 text-xs text-muted">Published {formatDateTime(post.publishedAt)}</p> : null}
          {post?.scheduledAt && status === "scheduled" ? <p className="mt-1 text-xs text-muted">Goes live {formatDateTime(post.scheduledAt)}</p> : null}
          {post ? <p className="mt-1 text-xs text-muted">Last saved {formatDateTime(post.updatedAt)}</p> : null}
          {dirty ? <p className="mt-2 text-xs font-medium text-amber-700">Unsaved changes</p> : null}

          <div className="mt-4 grid gap-2">
            <Button type="button" onClick={onSave} disabled={disabled} variant="secondary" icon={<Save className="size-4" />} iconPosition="left">
              {busy === "save" ? "Saving…" : status === "published" ? "Save changes" : "Save draft"}
            </Button>
            <Button type="button" onClick={onPreview} disabled={disabled} variant="secondary" icon={<Eye className="size-4" />} iconPosition="left">
              {busy === "preview" ? "Opening…" : "Preview"}
            </Button>
            {status !== "published" ? (
              <Button type="button" onClick={() => transition("publish")} disabled={disabled || !canPublish} icon={<Send className="size-4" />} iconPosition="left">
                {busy === "publish" ? "Publishing…" : "Publish"}
              </Button>
            ) : null}
            {status !== "published" ? (
              <Button type="button" variant="secondary" onClick={() => setScheduleOpen((v) => !v)} disabled={disabled || !canPublish} icon={<CalendarClock className="size-4" />} iconPosition="left">
                Schedule
              </Button>
            ) : null}
            {scheduleOpen && canPublish ? (
              <div className="rounded-lg border border-line bg-surface p-3">
                <Field label="Publish at" htmlFor="post-schedule" error={fieldErrors.scheduledAt} hint="Your local time.">
                  <Input id="post-schedule" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
                </Field>
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={!scheduledAt || busy !== null}
                    onClick={() => transition("schedule", { scheduledAt: new Date(scheduledAt).toISOString() })}
                  >
                    {busy === "schedule" ? "Scheduling…" : "Confirm"}
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setScheduleOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : null}
            {(status === "published" || status === "scheduled") && canPublish ? (
              <Button type="button" variant="secondary" onClick={() => transition("unpublish")} disabled={disabled}>
                {busy === "unpublish" ? "Unpublishing…" : "Unpublish"}
              </Button>
            ) : null}
            {post && status !== "archived" && can("blog.delete") ? (
              <Button type="button" variant="ghost" onClick={() => setConfirmArchive(true)} disabled={disabled} className="text-muted">
                Archive
              </Button>
            ) : null}
          </div>
          {!canPublish ? <p className="mt-3 text-xs text-muted">You can save and edit, but publishing requires the blog.publish permission.</p> : null}
          {post?.status === "published" ? (
            <Link href={`/blog/${post.slug}`} target="_blank" className="mt-3 inline-block text-xs font-medium text-primary-500 hover:underline">
              View live post
            </Link>
          ) : null}
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <p className="mb-3 text-sm font-semibold text-ink">Featured image</p>
          {form.featuredImage ? (
            <div className="relative overflow-hidden rounded-lg border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary media URL */}
              <img src={form.featuredImage} alt={form.featuredImageAlt} className="aspect-video w-full object-cover" />
              <button
                type="button"
                aria-label="Remove featured image"
                disabled={disabled}
                onClick={() => {
                  update("featuredImage", "");
                  update("featuredImageAlt", "");
                }}
                className="absolute right-2 top-2 inline-flex size-8 items-center justify-center rounded-md bg-white/90 text-ink shadow-card hover:bg-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Button type="button" variant="secondary" fullWidth onClick={() => setPickerOpen(true)} disabled={disabled}>
              Choose image
            </Button>
          )}
          {form.featuredImage ? (
            <Field label="Alt text" htmlFor="post-featured-alt" className="mt-3" error={fieldErrors.featuredImageAlt}>
              <Input id="post-featured-alt" value={form.featuredImageAlt} onChange={(e) => update("featuredImageAlt", e.target.value)} disabled={disabled} maxLength={300} />
            </Field>
          ) : null}
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <Field label="Category" htmlFor="post-category" error={fieldErrors.categoryId}>
            <Select id="post-category" value={form.categoryId} onChange={(e) => update("categoryId", e.target.value)} disabled={disabled}>
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Tags" htmlFor="post-tags" className="mt-4" optional hint="Comma-separated." error={fieldErrors.tags}>
            <Input id="post-tags" value={form.tags} onChange={(e) => update("tags", e.target.value)} disabled={disabled} list="tag-suggestions" placeholder="sizing, virtual try-on" />
            <datalist id="tag-suggestions">
              {tagSuggestions.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </Field>
          {post ? <p className="mt-4 text-xs text-muted">Author: {post.authorName}</p> : <p className="mt-4 text-xs text-muted">Author: {admin.name}</p>}
        </div>
      </aside>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(media: MediaView) => {
          update("featuredImage", media.url);
          update("featuredImageAlt", media.alt);
          setPickerOpen(false);
        }}
      />
      <ConfirmDialog
        open={confirmArchive}
        title="Archive this post?"
        description="It will be removed from the public site and kept in the CMS. You can restore it later."
        confirmLabel="Archive"
        pending={busy === "archive"}
        onConfirm={() => transition("archive")}
        onCancel={() => setConfirmArchive(false)}
      />
    </div>
  );
}
