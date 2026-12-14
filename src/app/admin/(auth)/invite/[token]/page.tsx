import type { Metadata } from "next";
import { peekToken } from "@/lib/admin/services/auth";
import { SetPasswordForm } from "@/components/admin/auth/SetPasswordForm";
import { Alert } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Accept invitation" };
export const dynamic = "force-dynamic";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const state = await peekToken("invite", token);

  if (!state.valid) {
    return (
      <div className="grid gap-4">
        <h1 className="text-xl font-semibold tracking-tight text-ink">Invitation unavailable</h1>
        <Alert tone="error">This invitation link is invalid, has expired, or was already used. Ask the person who invited you to send a new one.</Alert>
        <Button href="/admin/login" variant="secondary" fullWidth>
          Go to sign in
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight text-ink">Welcome to the Tryonclick admin</h1>
      <p className="mt-1 text-sm text-muted">Choose a password to activate your account. You will be signed in afterwards.</p>
      <div className="mt-6">
        <SetPasswordForm mode="invite" token={token} email={state.email ?? ""} />
      </div>
    </>
  );
}
