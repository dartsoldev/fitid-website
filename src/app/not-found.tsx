import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

/** Root 404 for routes outside the public site group (e.g. unknown /admin paths). */
export default function RootNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 text-center">
      <LogoMark className="size-9" />
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.08em] text-primary-500">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">This page doesn&apos;t exist</h1>
      <p className="mt-3 max-w-md text-muted">The link may be out of date, or the page may have moved.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="inline-flex h-11 items-center rounded-lg bg-primary-500 px-5 text-[15px] font-medium text-white hover:bg-primary-600">
          Go to tryonclick.com
        </Link>
        <Link href="/admin" className="inline-flex h-11 items-center rounded-lg border border-line bg-white px-5 text-[15px] font-medium text-ink hover:bg-surface">
          Admin
        </Link>
      </div>
    </main>
  );
}
