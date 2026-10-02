import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { absoluteUrl } from "@/config/site";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { NotFoundError } from "@/lib/admin/auth/errors";
import { listCategories } from "@/lib/admin/services/categories";
import { getPostDoc } from "@/lib/admin/services/posts";
import type { PublicPost } from "@/lib/blog";
import { readingTimeMinutes } from "@/lib/content/schema";
import { ArticleView } from "@/components/blog/ArticleView";
import { Forbidden } from "@/components/admin/Forbidden";
import { Alert } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Preview" };

/** Renders any post (draft, scheduled, archived) with the public article layout. Admin-only. */
export default async function PreviewPostPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "blog.view")) return <Forbidden permission="blog.view" />;
  const { id } = await params;

  let doc;
  try {
    doc = await getPostDoc(id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
  const categories = await listCategories();
  const category = doc.categoryId ? categories.find((c) => c.id === doc.categoryId!.toString()) : null;
  const publishedAt = (doc.publishedAt ?? doc.scheduledAt ?? doc.updatedAt).toISOString();

  const post: PublicPost = {
    id: doc._id.toString(),
    slug: doc.slug,
    title: doc.title,
    description: doc.excerpt,
    category: category ? { name: category.name, slug: category.slug } : null,
    author: { name: doc.authorName },
    publishedAt,
    updatedAt: doc.updatedAt > new Date(publishedAt) ? doc.updatedAt.toISOString() : publishedAt,
    image: doc.featuredImage ? { src: doc.featuredImage, alt: doc.featuredImageAlt } : null,
    tags: doc.tags,
    content: doc.content,
    readingTime: readingTimeMinutes(doc.content),
    seo: doc.seo,
    social: doc.social,
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Alert className="flex-1">
          Preview of a <strong className="capitalize">{doc.status}</strong> post as it will appear on the public site. Only signed-in staff can see this page.
        </Alert>
        <Button href={`/admin/blogs/${doc._id.toString()}/edit`} variant="secondary">
          Back to editor
        </Button>
      </div>
      <div className="rounded-2xl border border-line bg-white px-4 py-6 sm:px-8 lg:px-12">
        <ArticleView post={post} related={[]} url={absoluteUrl(`/blog/${doc.slug}`)} preview />
      </div>
    </div>
  );
}
