import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentAdmin, hasPermission, serializeAdmin } from "@/lib/admin/auth/current";
import { listCategories } from "@/lib/admin/services/categories";
import { listPosts } from "@/lib/admin/services/posts";
import { postListQuerySchema } from "@/lib/admin/validation";
import { Forbidden } from "@/components/admin/Forbidden";
import { PostFilters } from "@/components/admin/posts/PostFilters";
import { PostRowActions } from "@/components/admin/posts/PostRowActions";
import { EmptyState, formatDateTime, PageHeader, Pagination, StatusPill, Table, Td, Th } from "@/components/admin/primitives";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Blog posts" };

export default async function AdminBlogsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "blog.view")) return <Forbidden permission="blog.view" />;

  const raw = await searchParams;
  const flat = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const parsed = postListQuerySchema.safeParse(flat);
  const query = parsed.success ? parsed.data : postListQuerySchema.parse({});

  const [result, categories] = await Promise.all([listPosts(query), listCategories()]);
  const serialized = serializeAdmin(admin!);

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    if (query.q) params.set("q", query.q);
    if (query.status) params.set("status", query.status);
    if (query.categoryId) params.set("categoryId", query.categoryId);
    if (query.authorId) params.set("authorId", query.authorId);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return `/admin/blogs${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Blog posts"
        description="Write, schedule and publish articles for tryonclick.com/blog."
        actions={hasPermission(admin, "blog.create") ? <Button href="/admin/blogs/new">New post</Button> : undefined}
      />

      <PostFilters
        query={query}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        authors={result.authors}
      />

      {result.items.length === 0 ? (
        <EmptyState
          title={result.total === 0 && !query.q && !query.status ? "No posts yet" : "No posts match these filters"}
          description={result.total === 0 && !query.q ? "Create your first article to get started." : "Try clearing the search or filters."}
          action={hasPermission(admin, "blog.create") && result.total === 0 ? <Button href="/admin/blogs/new">New post</Button> : undefined}
        />
      ) : (
        <Table className="mt-4">
          <thead>
            <tr>
              <Th>Title</Th>
              <Th>Status</Th>
              <Th>Category</Th>
              <Th>Author</Th>
              <Th>Updated</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((post) => (
              <tr key={post.id} className="hover:bg-surface/60">
                <Td>
                  <Link href={`/admin/blogs/${post.id}/edit`} className="font-medium text-ink hover:text-primary-500">
                    {post.title || "Untitled"}
                  </Link>
                  <p className="mt-0.5 font-mono text-xs text-muted">/blog/{post.slug}</p>
                </Td>
                <Td>
                  <div className="flex flex-col items-start gap-1">
                    <StatusPill status={post.status} />
                    {post.status === "scheduled" && post.scheduledAt ? <span className="text-xs text-muted">{formatDateTime(post.scheduledAt)}</span> : null}
                    {post.noindex ? <span className="text-xs text-amber-700">noindex</span> : null}
                  </div>
                </Td>
                <Td className="text-muted">{post.categoryName ?? "—"}</Td>
                <Td className="text-muted">{post.authorName}</Td>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(post.updatedAt)}</Td>
                <Td className="text-right">
                  <PostRowActions post={post} admin={serialized} />
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Pagination page={result.page} totalPages={result.totalPages} total={result.total} pageSize={result.pageSize} buildHref={buildHref} />
    </>
  );
}
