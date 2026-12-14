import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/ui/Logo";

export const metadata: Metadata = {
  title: { default: "Tryonclick Admin", template: "%s | Tryonclick Admin" },
  robots: { index: false, follow: false, nocache: true },
};

/** Centered card layout for unauthenticated admin flows. */
export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-center gap-2">
            <LogoMark />
            <span className="text-lg font-semibold tracking-tight text-ink">Tryonclick Admin</span>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">{children}</div>
          <p className="mt-6 text-center text-xs text-muted">
            Staff access only. This is not the Tryonclick shopper app.{" "}
            <Link href="/" className="underline underline-offset-2 hover:text-ink">
              Back to tryonclick.com
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
