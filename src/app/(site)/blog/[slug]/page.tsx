import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { absoluteUrl } from "@/config/site";
import { routes } from "@/constants/routes";
import { getPostBySlug, getRelatedPosts } from "@/lib/blog";
import { getSeoSettings } from "@/lib/admin/services/settings";
import { articleSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { ArticleView } from "@/components/blog/ArticleView";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";

/**
 * Each article is built once, on its first visit, and then served ready-made. Search and AI
 * crawlers get the whole article in the page itself, and an unknown address is a real 404.
 * It is rebuilt after five minutes (so scheduled posts appear), and at once when the admin
 * changes a post: every blog read carries the public-blog cache tag.
 * Nothing is built during deployment, so a deploy never depends on the database.
 *
 * Do not add a loading.tsx above this page: it would send a placeholder first, and crawlers
 * that do not run JavaScript would see only that.
 */
export const revalidate = 300;
export function generateStaticParams(): { slug: string }[] {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article not found", robots: { index: false, follow: false } };

  const settings = await getSeoSettings();
  const path = routes.blogPost(post.slug);
  const title = post.seo.metaTitle || post.title;
  const description = post.seo.metaDescription || post.description || settings.blogDefaultDescription;
  // The article's own drawing is an SVG, which WhatsApp and Facebook do not show. Without a
  // picture chosen in the admin, the page uses its share card (/og/blog/<slug>.jpg).
  const ogImage = post.social.ogImage || settings.defaultOgImage || undefined;

  const metadata = createMetadata({
    title,
    description,
    path,
    type: "article",
    image: ogImage,
    imageAlt: post.title,
    keywords: post.tags,
    noIndex: post.seo.noindex,
    article: {
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author.name],
      section: post.category?.name,
      tags: post.tags,
    },
  });

  // Per-post overrides: canonical, social copy, site-wide twitter handle.
  if (post.seo.canonicalUrl) metadata.alternates = { canonical: post.seo.canonicalUrl };
  if (metadata.openGraph) {
    metadata.openGraph.title = post.social.ogTitle || title;
    metadata.openGraph.description = post.social.ogDescription || description;
  }
  if (metadata.twitter) {
    metadata.twitter.title = post.social.ogTitle || title;
    metadata.twitter.description = post.social.ogDescription || description;
    if (settings.twitterHandle) metadata.twitter = { ...metadata.twitter, site: `@${settings.twitterHandle}` };
  }
  return metadata;
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const path = routes.blogPost(post.slug);
  const url = absoluteUrl(path);
  const related = await getRelatedPosts(post);

  return (
    <Container className="py-10 sm:py-14 lg:py-16">
      <JsonLd data={articleSchema(post, path)} />
      <Breadcrumbs
        items={[
          { name: "Blog", path: routes.blog },
          { name: post.title, path },
        ]}
      />
      <ArticleView post={post} related={related} url={url} />
    </Container>
  );
}
