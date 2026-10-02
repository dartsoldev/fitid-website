"use client";

import { PERMISSION_GROUPS, PERMISSIONS, type Permission } from "@/lib/admin/permissions";
import { cn } from "@/lib/utils";

interface PermissionPickerProps {
  /** Permissions granted by the selected role (shown as baseline). */
  base: Permission[];
  grants: Permission[];
  denials: Permission[];
  onChange: (next: { grants: Permission[]; denials: Permission[] }) => void;
  disabled?: boolean;
  /** Simple mode edits a single list (used for custom roles). */
  mode?: "overrides" | "simple";
  simpleValue?: Permission[];
  onSimpleChange?: (next: Permission[]) => void;
}

/**
 * Three-state per permission: inherited from role, explicitly granted,
 * explicitly denied. SUPER_ADMIN ignores overrides server-side.
 */
export function PermissionPicker({ base, grants, denials, onChange, disabled = false, mode = "overrides", simpleValue = [], onSimpleChange }: PermissionPickerProps) {
  function effective(p: Permission): boolean {
    if (mode === "simple") return simpleValue.includes(p);
    if (denials.includes(p)) return false;
    return base.includes(p) || grants.includes(p);
  }

  function toggle(p: Permission) {
    if (mode === "simple") {
      onSimpleChange?.(simpleValue.includes(p) ? simpleValue.filter((x) => x !== p) : [...simpleValue, p]);
      return;
    }
    const inRole = base.includes(p);
    const on = effective(p);
    if (on) {
      // Turning off: if role grants it, add a denial; otherwise remove the grant.
      onChange({ grants: grants.filter((x) => x !== p), denials: inRole ? [...denials, p] : denials });
    } else {
      // Turning on: if role denies-by-default, add a grant; otherwise remove the denial.
      onChange({ grants: inRole ? grants : [...grants, p], denials: denials.filter((x) => x !== p) });
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PERMISSION_GROUPS.map((group) => (
        <fieldset key={group.label} className="rounded-lg border border-line p-3">
          <legend className="px-1 text-xs font-semibold uppercase tracking-[0.08em] text-muted">{group.label}</legend>
          <ul className="grid gap-1.5">
            {group.permissions.map((p) => {
              const on = effective(p);
              const overridden = mode === "overrides" && (grants.includes(p) || denials.includes(p));
              return (
                <li key={p}>
                  <label className={cn("flex cursor-pointer items-start gap-2 rounded-md px-1.5 py-1 hover:bg-surface", disabled && "cursor-not-allowed opacity-70")}>
                    <input type="checkbox" checked={on} disabled={disabled} onChange={() => toggle(p)} className="mt-0.5 size-4 rounded border-line accent-primary-500" />
                    <span className="min-w-0">
                      <span className="block font-mono text-xs text-ink">{p}</span>
                      <span className="block text-xs text-muted">
                        {PERMISSIONS[p]}
                        {overridden ? <span className="ml-1 text-primary-500">(custom)</span> : null}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );
}
