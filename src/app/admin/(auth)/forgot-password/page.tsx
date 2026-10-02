import type { Metadata } from "next";
import { ForgotForm } from "@/components/admin/auth/ForgotForm";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight text-ink">Reset your password</h1>
      <p className="mt-1 text-sm text-muted">Enter your staff email and we will send a single-use reset link.</p>
      <div className="mt-6">
        <ForgotForm />
      </div>
    </>
  );
}
