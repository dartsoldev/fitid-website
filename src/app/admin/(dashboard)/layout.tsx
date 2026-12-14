import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentAdmin, serializeAdmin } from "@/lib/admin/auth/current";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Tryonclick Admin" },
  robots: { index: false, follow: false, nocache: true },
};

// Every admin page is personalized and must never be cached.
export const dynamic = "force-dynamic";

/**
 * Server-side gate for the whole admin area. The proxy only checks that a
 * cookie exists; this layout validates the session against the store.
 * Individual pages and API routes additionally check permissions.
 */
export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return <AdminShell admin={serializeAdmin(admin)}>{children}</AdminShell>;
}
