"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { api, errorMessage } from "@/lib/admin/client";
import type { SerializedAdmin } from "@/lib/admin/auth/current";
import type { Permission } from "@/lib/admin/permissions";
import type { PostRow } from "@/lib/admin/services/posts";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

interface PostRowActionsProps {
  post: PostRow;
  admin: SerializedAdmin;
}

type Pending = null | { kind: "delete" } | { kind: "archive" };

/** Kebab menu per row. Buttons are hidden without permission, but the API enforces it regardless. */
export function PostRowActions({ post, admin }: PostRowActionsProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const can = (p: Permission) => admin.permissions.includes(p);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function transition(action: "publish" | "unpublish" | "archive" | "restore") {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/admin/posts/${post.id}/status`, { method: "POST", body: { action } });
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      setOpen(false);
      setConfirm(null);
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/admin/posts/${post.id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  const item = "block w-full rounded-md px-3 py-2 text-left text-sm text-ink hover:bg-surface disabled:opacity-50";

  return (
    <div ref={rootRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions for ${post.title || "post"}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-9 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-ink"
      >
        <MoreHorizontal className="size-4" aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 z-20 mt-1 w-44 rounded-lg border border-line bg-white p-1 shadow-float">
          <Link role="menuitem" href={`/admin/blogs/${post.id}/edit`} className={item}>
            Edit
          </Link>
          <Link role="menuitem" href={`/admin/blogs/${post.id}/preview`} target="_blank" className={item}>
            Preview
          </Link>
          {post.status === "published" ? (
            <Link role="menuitem" href={`/blog/${post.slug}`} target="_blank" className={item}>
              View live
            </Link>
          ) : null}
          {can("blog.publish") && (post.status === "draft" || post.status === "scheduled") ? (
            <button role="menuitem" type="button" disabled={busy} onClick={() => transition("publish")} className={item}>
              Publish now
            </button>
          ) : null}
          {can("blog.publish") && (post.status === "published" || post.status === "scheduled") ? (
            <button role="menuitem" type="button" disabled={busy} onClick={() => transition("unpublish")} className={item}>
              Unpublish
            </button>
          ) : null}
          {can("blog.edit") && post.status === "archived" ? (
            <button role="menuitem" type="button" disabled={busy} onClick={() => transition("restore")} className={item}>
              Restore to draft
            </button>
          ) : null}
          {can("blog.delete") && post.status !== "archived" ? (
            <button role="menuitem" type="button" disabled={busy} onClick={() => setConfirm({ kind: "archive" })} className={item}>
              Archive
            </button>
          ) : null}
          {can("blog.delete") ? (
            <button role="menuitem" type="button" disabled={busy} onClick={() => setConfirm({ kind: "delete" })} className={`${item} text-error hover:bg-red-50`}>
              Delete
            </button>
          ) : null}
        </div>
      ) : null}
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}

      <ConfirmDialog
        open={confirm?.kind === "delete"}
        title="Delete this post?"
        description={`“${post.title}” will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete post"
        destructive
        pending={busy}
        onConfirm={remove}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm?.kind === "archive"}
        title="Archive this post?"
        description="Archived posts are removed from the public site but kept in the CMS. You can restore them later."
        confirmLabel="Archive"
        pending={busy}
        onConfirm={() => transition("archive")}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
