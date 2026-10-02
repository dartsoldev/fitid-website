import { ShieldAlert } from "lucide-react";
import type { Permission } from "@/lib/admin/permissions";
import { PERMISSIONS } from "@/lib/admin/permissions";
import { Button } from "@/components/ui/Button";

/** Rendered by admin pages when the signed-in user lacks a permission (HTTP 403 semantics). */
export function Forbidden({ permission }: { permission: Permission }) {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-line bg-white px-6 py-12 text-center">
      <ShieldAlert className="mx-auto size-8 text-error" aria-hidden="true" />
      <h1 className="mt-4 text-xl font-semibold text-ink">You don&apos;t have access to this page</h1>
      <p className="mt-2 text-sm text-muted">
        This area requires the <span className="font-mono text-xs">{permission}</span> permission ({PERMISSIONS[permission].toLowerCase()}).
        Ask a Super Admin if you need it.
      </p>
      <div className="mt-6">
        <Button href="/admin" variant="secondary">
          Back to dashboard
        </Button>
      </div>
    </div>
  );
}
