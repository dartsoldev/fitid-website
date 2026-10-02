import type { Metadata } from "next";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { listMedia } from "@/lib/admin/services/media";
import { Forbidden } from "@/components/admin/Forbidden";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { PageHeader, Pagination } from "@/components/admin/primitives";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "media.manage")) return <Forbidden permission="media.manage" />;
  const { q = "", page = "1" } = await searchParams;
  const result = await listMedia({ q, page: Number(page) || 1, pageSize: 24 });

  return (
    <>
      <PageHeader title="Media" description="Images are optimized on upload (max 2400px, metadata stripped). JPEG, PNG or WebP up to 10 MB." />
      <MediaLibrary items={result.items} query={q} />
      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        total={result.total}
        pageSize={result.pageSize}
        buildHref={(p) => `/admin/media?${new URLSearchParams({ ...(q ? { q } : {}), ...(p > 1 ? { page: String(p) } : {}) }).toString()}`}
      />
    </>
  );
}
