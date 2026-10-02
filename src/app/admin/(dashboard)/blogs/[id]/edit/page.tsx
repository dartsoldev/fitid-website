import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getCurrentAdmin, hasPermission, serializeAdmin } from "@/lib/admin/auth/current";
import { NotFoundError } from "@/lib/admin/auth/errors";
import { listCategories, listTags } from "@/lib/admin/services/categories";
import { getPost } from "@/lib/admin/services/posts";
import { Forbidden } from "@/components/admin/Forbidden";
import { PostEditor } from "@/components/admin/posts/PostEditor";
import { PageHeader } from "@/components/admin/primitives";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "blog.view")) return <Forbidden permission="blog.view" />;
  const { id } = await params;

  let post;
  try {
    post = await getPost(id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  const [categories, tags] = await Promise.all([listCategories(), listTags()]);

  return (
    <>
      <PageHeader title={post.title || "Untitled"} backHref="/admin/blogs" backLabel="Blog posts" />
      <PostEditor
        initial={post}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        tagSuggestions={tags.map((t) => t.name)}
        admin={serializeAdmin(admin!)}
        siteUrl={siteConfig.url}
      />
    </>
  );
}
