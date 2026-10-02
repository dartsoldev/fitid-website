"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError, errorMessage } from "@/lib/admin/client";
import type { CategoryView } from "@/lib/admin/services/categories";
import { ConfirmDialog } from "./ConfirmDialog";
import { Alert, Field, Input, Textarea } from "./form";
import { Panel, Table, Td, Th } from "./primitives";
import { Button } from "@/components/ui/Button";

export function CategoryManager({ initial, canManage }: { initial: CategoryView[]; canManage: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<CategoryView | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toDelete, setToDelete] = useState<CategoryView | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = { name: form.get("name"), slug: form.get("slug") || undefined, description: form.get("description") ?? "" };
    setPending(true);
    setMessage(null);
    setErrors({});
    try {
      if (editing) {
        await api(`/api/admin/categories/${editing.id}`, { method: "PATCH", body });
        setMessage({ tone: "success", text: "Category updated." });
      } else {
        await api("/api/admin/categories", { method: "POST", body });
        setMessage({ tone: "success", text: "Category created." });
        event.currentTarget.reset();
      }
      setEditing(null);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.details) setErrors(err.details);
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!toDelete) return;
    setPending(true);
    try {
      await api(`/api/admin/categories/${toDelete.id}`, { method: "DELETE" });
      setMessage({ tone: "success", text: `Deleted “${toDelete.name}”.` });
      setToDelete(null);
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
      setToDelete(null);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6">
      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}

      {canManage ? (
        <Panel title={editing ? `Edit “${editing.name}”` : "Add a category"}>
          <form key={editing?.id ?? "new"} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
            <Field label="Name" htmlFor="cat-name" error={errors.name}>
              <Input id="cat-name" name="name" defaultValue={editing?.name ?? ""} required maxLength={60} invalid={Boolean(errors.name)} />
            </Field>
            <Field label="Slug" htmlFor="cat-slug" optional error={errors.slug} hint="Generated from the name when empty.">
              <Input id="cat-slug" name="slug" defaultValue={editing?.slug ?? ""} maxLength={120} className="font-mono text-[13px]" invalid={Boolean(errors.slug)} />
            </Field>
            <Field label="Description" htmlFor="cat-desc" optional className="sm:col-span-2" error={errors.description}>
              <Textarea id="cat-desc" name="description" rows={2} defaultValue={editing?.description ?? ""} maxLength={300} />
            </Field>
            <div className="flex justify-end gap-2 sm:col-span-2">
              {editing ? (
                <Button type="button" variant="ghost" onClick={() => setEditing(null)} disabled={pending}>
                  Cancel
                </Button>
              ) : null}
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : editing ? "Save changes" : "Add category"}
              </Button>
            </div>
          </form>
        </Panel>
      ) : null}

      {initial.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">No categories yet.</p>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Slug</Th>
              <Th>Posts</Th>
              {canManage ? <Th className="text-right">Actions</Th> : null}
            </tr>
          </thead>
          <tbody>
            {initial.map((category) => (
              <tr key={category.id}>
                <Td>
                  <p className="font-medium">{category.name}</p>
                  {category.description ? <p className="text-xs text-muted">{category.description}</p> : null}
                </Td>
                <Td className="font-mono text-xs text-muted">{category.slug}</Td>
                <Td className="text-muted">{category.postCount}</Td>
                {canManage ? (
                  <Td className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(category)}>
                        Edit
                      </Button>
                      <Button type="button" size="sm" variant="ghost" className="text-error hover:bg-red-50" onClick={() => setToDelete(category)} disabled={category.postCount > 0}>
                        Delete
                      </Button>
                    </div>
                  </Td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this category?"
        description={toDelete ? `“${toDelete.name}” will be removed. Posts are not affected because none use it.` : undefined}
        confirmLabel="Delete"
        destructive
        pending={pending}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
