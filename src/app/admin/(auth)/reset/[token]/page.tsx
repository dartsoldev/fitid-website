import type { Metadata } from "next";
import { peekToken } from "@/lib/admin/services/auth";
import { SetPasswordForm } from "@/components/admin/auth/SetPasswordForm";
import { Alert } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Set a new password" };
export const dynamic = "force-dynamic";

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const state = await peekToken("reset", token);

  if (!state.valid) {
    return (
      <div className="grid gap-4">
        <h1 className="text-xl font-semibold tracking-tight text-ink">Link unavailable</h1>
        <Alert tone="error">This reset link is invalid, has expired, or was already used. Request a new one.</Alert>
        <Button href="/admin/forgot-password" variant="secondary" fullWidth>
          Request a new link
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight text-ink">Set a new password</h1>
      <p className="mt-1 text-sm text-muted">All other sessions for this account will be signed out.</p>
      <div className="mt-6">
        <SetPasswordForm mode="reset" token={token} email={state.email ?? ""} />
      </div>
    </>
  );
}
