import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getCurrentAdmin, hasPermission, serializeAdmin } from "@/lib/admin/auth/current";
import { listCategories, listTags } from "@/lib/admin/services/categories";
import { Forbidden } from "@/components/admin/Forbidden";
import { PostEditor } from "@/components/admin/posts/PostEditor";
import { PageHeader } from "@/components/admin/primitives";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "blog.create")) return <Forbidden permission="blog.create" />;
  const [categories, tags] = await Promise.all([listCategories(), listTags()]);

  return (
    <>
      <PageHeader title="New post" backHref="/admin/blogs" backLabel="Blog posts" />
      <PostEditor
        initial={null}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        tagSuggestions={tags.map((t) => t.name)}
        admin={serializeAdmin(admin!)}
        siteUrl={siteConfig.url}
      />
    </>
  );
}
