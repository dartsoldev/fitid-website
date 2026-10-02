"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Copy, X } from "lucide-react";
import type { SerializedAdmin } from "@/lib/admin/auth/current";
import { api, ApiError, errorMessage } from "@/lib/admin/client";
import type { Permission } from "@/lib/admin/permissions";
import type { AdminView, InviteResult } from "@/lib/admin/services/admins";
import type { RoleView } from "@/lib/admin/services/roles";
import { ConfirmDialog } from "../ConfirmDialog";
import { Alert, Field, Input, Select } from "../form";
import { formatDateTime, StatusPill, Table, Td, Th } from "../primitives";
import { PermissionPicker } from "./PermissionPicker";
import { Button } from "@/components/ui/Button";

interface TeamManagerProps {
  admins: AdminView[];
  roles: RoleView[];
  current: SerializedAdmin;
  emailConfigured: boolean;
}

type Dialog =
  | { kind: "invite" }
  | { kind: "edit"; admin: AdminView }
  | { kind: "link"; title: string; url: string; expiresAt: string }
  | { kind: "confirm-status"; admin: AdminView; status: "active" | "disabled" }
  | { kind: "confirm-revoke"; admin: AdminView }
  | null;

export function TeamManager({ admins, roles, current, emailConfigured }: TeamManagerProps) {
  const router = useRouter();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const can = (p: Permission) => current.permissions.includes(p);

  async function run(fn: () => Promise<void>, success?: string) {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      if (success) setMessage({ tone: "success", text: success });
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  function showInviteResult(result: InviteResult, title: string) {
    if (result.inviteUrl) {
      setDialog({ kind: "link", title, url: result.inviteUrl, expiresAt: result.expiresAt });
    } else {
      setDialog(null);
      setMessage({ tone: "success", text: `${title} sent by email to ${result.admin.email}.` });
    }
  }

  return (
    <div className="grid gap-4">
      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}
      {!emailConfigured ? (
        <Alert>
          Email delivery is not configured, so invitation and reset links are shown to you once after you create them. Share
          them with the person directly.
        </Alert>
      ) : null}

      <div className="flex justify-end">{can("team.invite") ? <Button onClick={() => setDialog({ kind: "invite" })}>Invite team member</Button> : null}</div>

      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Role</Th>
            <Th>Status</Th>
            <Th>Last sign-in</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {admins.map((admin) => {
            const protectedSuper = admin.roleKey === "SUPER_ADMIN" && current.roleKey !== "SUPER_ADMIN";
            return (
              <tr key={admin.id}>
                <Td>
                  <p className="font-medium">
                    {admin.name} {admin.isSelf ? <span className="text-xs text-muted">(you)</span> : null}
                  </p>
                  <p className="text-xs text-muted">{admin.email}</p>
                </Td>
                <Td>
                  <p>{admin.roleName}</p>
                  {admin.grants.length || admin.denials.length ? <p className="text-xs text-primary-500">custom permissions</p> : null}
                </Td>
                <Td>
                  <StatusPill status={admin.status} />
                </Td>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(admin.lastLoginAt)}</Td>
                <Td className="text-right">
                  <div className="flex flex-wrap justify-end gap-1">
                    {can("team.edit") && !protectedSuper ? (
                      <Button size="sm" variant="ghost" onClick={() => setDialog({ kind: "edit", admin })}>
                        Edit
                      </Button>
                    ) : null}
                    {can("team.invite") && admin.status === "invited" && !protectedSuper ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            const result = await api<InviteResult>(`/api/admin/users/${admin.id}/reinvite`, { method: "POST" });
                            showInviteResult(result, "Invitation");
                          })
                        }
                      >
                        Re-send invite
                      </Button>
                    ) : null}
                    {can("team.edit") && admin.status === "active" && !admin.isSelf && !protectedSuper ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            const result = await api<{ url: string | null; expiresAt: string; delivered: boolean }>(`/api/admin/users/${admin.id}/reset-link`, { method: "POST" });
                            if (result.url) setDialog({ kind: "link", title: "Password reset link", url: result.url, expiresAt: result.expiresAt });
                            else setMessage({ tone: "success", text: `Reset link emailed to ${admin.email}.` });
                          })
                        }
                      >
                        Reset link
                      </Button>
                    ) : null}
                    {can("team.remove") && !admin.isSelf && !protectedSuper && admin.status !== "invited" ? (
                      <Button size="sm" variant="ghost" onClick={() => setDialog({ kind: "confirm-status", admin, status: admin.status === "disabled" ? "active" : "disabled" })}>
                        {admin.status === "disabled" ? "Reactivate" : "Deactivate"}
                      </Button>
                    ) : null}
                    {can("team.remove") && !admin.isSelf && !protectedSuper ? (
                      <Button size="sm" variant="ghost" className="text-error hover:bg-red-50" onClick={() => setDialog({ kind: "confirm-revoke", admin })}>
                        Revoke
                      </Button>
                    ) : null}
                  </div>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      {dialog?.kind === "invite" ? (
        <MemberDialog
          title="Invite a team member"
          roles={roles}
          current={current}
          onClose={() => setDialog(null)}
          onSubmit={async (body) => {
            const result = await api<InviteResult>("/api/admin/users", { method: "POST", body });
            router.refresh();
            showInviteResult(result, "Invitation");
          }}
        />
      ) : null}

      {dialog?.kind === "edit" ? (
        <MemberDialog
          title={`Edit ${dialog.admin.name}`}
          roles={roles}
          current={current}
          existing={dialog.admin}
          onClose={() => setDialog(null)}
          onSubmit={async (body) => {
            await api(`/api/admin/users/${dialog.admin.id}`, { method: "PATCH", body });
            setDialog(null);
            setMessage({ tone: "success", text: "Team member updated." });
            router.refresh();
          }}
        />
      ) : null}

      {dialog?.kind === "link" ? <LinkDialog title={dialog.title} url={dialog.url} expiresAt={dialog.expiresAt} onClose={() => setDialog(null)} /> : null}

      <ConfirmDialog
        open={dialog?.kind === "confirm-status"}
        title={dialog?.kind === "confirm-status" && dialog.status === "disabled" ? "Deactivate this account?" : "Reactivate this account?"}
        description={
          dialog?.kind === "confirm-status"
            ? dialog.status === "disabled"
              ? `${dialog.admin.email} will be signed out everywhere and unable to sign in until reactivated.`
              : `${dialog.admin.email} will be able to sign in again.`
            : undefined
        }
        confirmLabel={dialog?.kind === "confirm-status" && dialog.status === "disabled" ? "Deactivate" : "Reactivate"}
        destructive={dialog?.kind === "confirm-status" && dialog.status === "disabled"}
        pending={busy}
        onConfirm={() => {
          if (dialog?.kind !== "confirm-status") return;
          const { admin, status } = dialog;
          void run(async () => {
            await api(`/api/admin/users/${admin.id}/status`, { method: "POST", body: { status } });
            setDialog(null);
          }, status === "disabled" ? "Account deactivated." : "Account reactivated.");
        }}
        onCancel={() => setDialog(null)}
      />

      <ConfirmDialog
        open={dialog?.kind === "confirm-revoke"}
        title="Revoke access entirely?"
        description={dialog?.kind === "confirm-revoke" ? `${dialog.admin.email} will be removed, along with any pending invitation and active sessions. Their posts remain.` : undefined}
        confirmLabel="Revoke access"
        destructive
        pending={busy}
        onConfirm={() => {
          if (dialog?.kind !== "confirm-revoke") return;
          const { admin } = dialog;
          void run(async () => {
            await api(`/api/admin/users/${admin.id}`, { method: "DELETE" });
            setDialog(null);
          }, "Access revoked.");
        }}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function MemberDialog({
  title,
  roles,
  current,
  existing,
  onClose,
  onSubmit,
}: {
  title: string;
  roles: RoleView[];
  current: SerializedAdmin;
  existing?: AdminView;
  onClose: () => void;
  onSubmit: (body: Record<string, unknown>) => Promise<void>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const selectable = roles.filter((r) => current.roleKey === "SUPER_ADMIN" || r.key !== "SUPER_ADMIN");
  const [roleId, setRoleId] = useState(existing?.roleId ?? selectable.find((r) => r.key === "EDITOR")?.id ?? selectable[0]?.id ?? "");
  const [grants, setGrants] = useState<Permission[]>(existing?.grants ?? []);
  const [denials, setDenials] = useState<Permission[]>(existing?.denials ?? []);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const role = roles.find((r) => r.id === roleId);
  const isSuper = role?.key === "SUPER_ADMIN";
  const lockSelf = existing?.isSelf ?? false;

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    setErrors({});
    try {
      const body: Record<string, unknown> = { name: form.get("name"), roleId, grants: isSuper ? [] : grants, denials: isSuper ? [] : denials };
      if (!existing) body.email = form.get("email");
      if (lockSelf) {
        delete body.roleId;
        delete body.grants;
        delete body.denials;
      }
      await onSubmit(body);
    } catch (err) {
      if (err instanceof ApiError && err.details) setErrors(err.details);
      setError(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <dialog ref={ref} aria-labelledby={`${id}-title`} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()} className="m-auto w-[min(44rem,calc(100vw-2rem))] rounded-xl border border-line bg-white p-0 shadow-float backdrop:bg-ink/40">
      <form onSubmit={submit} className="flex max-h-[85vh] flex-col" noValidate>
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 id={`${id}-title`} className="text-base font-semibold text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex size-9 items-center justify-center rounded-md hover:bg-surface">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="grid flex-1 gap-4 overflow-y-auto p-5">
          {error ? <Alert tone="error">{error}</Alert> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor={`${id}-name`} error={errors.name}>
              <Input id={`${id}-name`} name="name" defaultValue={existing?.name ?? ""} required maxLength={100} invalid={Boolean(errors.name)} />
            </Field>
            <Field label="Email" htmlFor={`${id}-email`} error={errors.email} hint={existing ? "Email cannot be changed." : undefined}>
              <Input id={`${id}-email`} name="email" type="email" defaultValue={existing?.email ?? ""} required disabled={Boolean(existing)} invalid={Boolean(errors.email)} />
            </Field>
          </div>
          <Field label="Role" htmlFor={`${id}-role`} error={errors.roleId} hint={lockSelf ? "You cannot change your own role or permissions." : role?.description}>
            <Select id={`${id}-role`} value={roleId} onChange={(e) => setRoleId(e.target.value)} disabled={lockSelf}>
              {selectable.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Select>
          </Field>
          {isSuper ? (
            <Alert>Super Admins always have every permission; custom overrides do not apply.</Alert>
          ) : (
            <div>
              <p className="mb-2 text-sm font-medium text-ink">Permissions</p>
              <p className="mb-3 text-xs text-muted">Checked items come from the role. Untick to remove, tick extras to grant. Changes are marked “custom”.</p>
              <PermissionPicker base={role?.permissions ?? []} grants={grants} denials={denials} disabled={lockSelf} onChange={({ grants: g, denials: d }) => { setGrants(g); setDenials(d); }} />
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
          <Button type="button" variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : existing ? "Save changes" : "Send invitation"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

function LinkDialog({ title, url, expiresAt, onClose }: { title: string; url: string; expiresAt: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={`${id}-title`} onCancel={(e) => { e.preventDefault(); onClose(); }} className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-xl border border-line bg-white p-0 shadow-float backdrop:bg-ink/40">
      <div className="p-6">
        <h2 id={`${id}-title`} className="text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm text-muted">
          Copy this link and share it with the person directly. It is single-use and expires {formatDateTime(expiresAt)}. It will not be shown again.
        </p>
        <div className="mt-4 flex gap-2">
          <Input value={url} readOnly className="font-mono text-xs" onFocus={(e) => e.currentTarget.select()} />
          <Button
            type="button"
            variant="secondary"
            className="h-10 shrink-0"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                setCopied(true);
              } catch {
                /* select manually */
              }
            }}
            icon={<Copy className="size-4" />}
            iconPosition="left"
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="button" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </dialog>
  );
}
