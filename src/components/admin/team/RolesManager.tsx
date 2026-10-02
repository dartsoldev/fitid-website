"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, ApiError, errorMessage } from "@/lib/admin/client";
import type { Permission } from "@/lib/admin/permissions";
import type { RoleView } from "@/lib/admin/services/roles";
import { ConfirmDialog } from "../ConfirmDialog";
import { Alert, Field, Input, Textarea } from "../form";
import { Panel } from "../primitives";
import { PermissionPicker } from "./PermissionPicker";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function RolesManager({ roles, canManage }: { roles: RoleView[]; canManage: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<RoleView | null>(null);
  const [creating, setCreating] = useState(false);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toDelete, setToDelete] = useState<RoleView | null>(null);

  function startCreate() {
    setEditing(null);
    setCreating(true);
    setPermissions(["dashboard.view", "blog.view"]);
  }
  function startEdit(role: RoleView) {
    setCreating(false);
    setEditing(role);
    setPermissions(role.permissions);
  }
  function cancel() {
    setCreating(false);
    setEditing(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = { name: form.get("name"), description: form.get("description") ?? "", permissions };
    setPending(true);
    setMessage(null);
    setErrors({});
    try {
      if (editing) {
        await api(`/api/admin/roles/${editing.id}`, { method: "PATCH", body });
        setMessage({ tone: "success", text: "Role updated." });
      } else {
        await api("/api/admin/roles", { method: "POST", body });
        setMessage({ tone: "success", text: "Role created." });
      }
      cancel();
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
      await api(`/api/admin/roles/${toDelete.id}`, { method: "DELETE" });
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

  const showForm = creating || editing !== null;

  return (
    <div className="grid gap-6">
      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}
      {canManage && !showForm ? (
        <div className="flex justify-end">
          <Button onClick={startCreate}>New custom role</Button>
        </div>
      ) : null}

      {showForm ? (
        <Panel title={editing ? `Edit “${editing.name}”` : "New custom role"}>
          <form key={editing?.id ?? "new"} onSubmit={submit} className="grid gap-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" htmlFor="role-name" error={errors.name}>
                <Input id="role-name" name="name" defaultValue={editing?.name ?? ""} required maxLength={60} invalid={Boolean(errors.name)} />
              </Field>
              <Field label="Description" htmlFor="role-desc" optional>
                <Textarea id="role-desc" name="description" rows={1} defaultValue={editing?.description ?? ""} maxLength={300} />
              </Field>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-ink">Permissions</p>
              <PermissionPicker mode="simple" base={[]} grants={[]} denials={[]} onChange={() => {}} simpleValue={permissions} onSimpleChange={setPermissions} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={cancel} disabled={pending}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : editing ? "Save role" : "Create role"}
              </Button>
            </div>
          </form>
        </Panel>
      ) : null}

      <ul className="grid gap-4 md:grid-cols-2">
        {roles.map((role) => (
          <li key={role.id} className="rounded-xl border border-line bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-ink">{role.name}</h2>
                <p className="mt-0.5 text-sm text-muted">{role.description}</p>
              </div>
              <Badge tone={role.isSystem ? "primary" : "neutral"}>{role.isSystem ? "System" : "Custom"}</Badge>
            </div>
            <p className="mt-3 text-xs text-muted">
              {role.memberCount} member{role.memberCount === 1 ? "" : "s"} · {role.key === "SUPER_ADMIN" ? "all permissions" : `${role.permissions.length} permission${role.permissions.length === 1 ? "" : "s"}`}
            </p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {(role.key === "SUPER_ADMIN" ? ["*"] : role.permissions).map((p) => (
                <li key={p} className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] text-ink/80">
                  {p}
                </li>
              ))}
            </ul>
            {canManage && !role.isSystem ? (
              <div className="mt-4 flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => startEdit(role)}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" className="text-error hover:bg-red-50" disabled={role.memberCount > 0} onClick={() => setToDelete(role)}>
                  Delete
                </Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this role?"
        description={toDelete ? `“${toDelete.name}” has no members and will be removed.` : undefined}
        confirmLabel="Delete role"
        destructive
        pending={pending}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
