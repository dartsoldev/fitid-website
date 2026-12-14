import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ensureBootstrapAdmin } from "@/lib/admin/auth/bootstrap";
import { getCurrentAdmin } from "@/lib/admin/auth/current";
import { LoginForm } from "@/components/admin/auth/LoginForm";
import { Alert } from "@/components/admin/form";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [admin, bootstrapResult, { next }] = await Promise.all([getCurrentAdmin(), ensureBootstrapAdmin(), searchParams]);
  const safeNext = next && next.startsWith("/admin") && !next.includes("//") && !next.includes("\\") ? next : "/admin";
  if (admin) redirect(safeNext);
  // Setup hints are shown only outside production so the login page never
  // advertises the account state of a live deployment.
  const bootstrap = process.env.NODE_ENV === "production" ? ({ status: "exists" } as const) : bootstrapResult;

  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight text-ink">Sign in</h1>
      <p className="mt-1 text-sm text-muted">Use your staff account to manage the Tryonclick website.</p>
      {bootstrap.status === "not-configured" ? (
        <Alert className="mt-5">
          No admin accounts exist yet. Set <code className="font-mono text-xs">ADMIN_BOOTSTRAP_EMAIL</code> and{" "}
          <code className="font-mono text-xs">ADMIN_BOOTSTRAP_PASSWORD</code> in the environment and reload to create the
          first Super Admin.
        </Alert>
      ) : null}
      {bootstrap.status === "invalid" ? (
        <Alert tone="error" className="mt-5">
          {bootstrap.reason}
        </Alert>
      ) : null}
      {bootstrap.status === "created" ? (
        <Alert tone="success" className="mt-5">
          Super Admin created for {bootstrap.email}. Remove the bootstrap variables from the environment now.
        </Alert>
      ) : null}
      <div className="mt-6">
        <LoginForm next={safeNext} />
      </div>
    </>
  );
}
