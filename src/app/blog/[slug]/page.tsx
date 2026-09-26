import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { absoluteUrl } from "@/config/site";
import { routes } from "@/constants/routes";
import { buildToc, getPostBySlug, getPublishedPosts, getReadingTime, getRelatedPosts, TOC_MIN_HEADINGS } from "@/lib/blog";
import { articleSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { ArticleContent } from "@/components/blog/ArticleContent";
import { RelatedArticles } from "@/components/blog/RelatedArticles";
import { ShareActions } from "@/components/blog/ShareActions";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article not found", robots: { index: false, follow: false } };

  const path = routes.blogPost(post.slug);
  return createMetadata({
    title: post.title,
    description: post.description,
    path,
    type: "article",
    image: `${path}/opengraph-image`,
    imageAlt: post.title,
    keywords: post.tags,
    article: {
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author.name],
      section: post.category,
      tags: post.tags,
    },
  });
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const path = routes.blogPost(post.slug);
  const url = absoluteUrl(path);
  const { blocks, toc } = buildToc(post.content);
  const showToc = toc.length >= TOC_MIN_HEADINGS;
  const related = await getRelatedPosts(post);
  const minutes = getReadingTime(post);

  return (
    <Container className="py-10 sm:py-14 lg:py-16">
      <JsonLd data={articleSchema(post, path)} />
      <Breadcrumbs
        items={[
          { name: "Blog", path: routes.blog },
          { name: post.title, path },
        ]}
      />

      <article className="mt-8">
        <header className="mx-auto max-w-3xl">
          <Badge tone="primary">{post.category}</Badge>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            {post.title}
          </h1>
          <p className="mt-4 text-lg text-muted">{post.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="font-medium text-ink">{post.author.name}</span>
            {post.author.role ? <span>{post.author.role}</span> : null}
            <span aria-hidden="true">·</span>
            <span>
              Published <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            </span>
            {post.updatedAt ? (
              <span>
                · Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
              </span>
            ) : null}
            <span aria-hidden="true">·</span>
            <span>{minutes} min read</span>
          </div>
        </header>

        <figure className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-2xl border border-line bg-surface">
          <Image
            src={post.image.src}
            alt={post.image.alt}
            width={post.image.width}
            height={post.image.height}
            priority
            sizes="(min-width: 1024px) 64rem, 100vw"
            className="aspect-video w-full object-cover"
          />
        </figure>

        <div className="mx-auto mt-10 grid max-w-5xl gap-10 lg:grid-cols-12 lg:gap-12">
          {showToc ? (
            <div className="lg:col-span-3 lg:order-2">
              <div className="lg:sticky lg:top-24">
                <TableOfContents items={toc} />
              </div>
            </div>
          ) : null}
          <div className={showToc ? "lg:col-span-9 lg:order-1" : "lg:col-span-8 lg:col-start-3"}>
            <ArticleContent blocks={blocks} />
            <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-ink">Share this article</p>
              <ShareActions url={url} title={post.title} />
            </div>
          </div>
        </div>
      </article>

      <div className="mx-auto mt-16 max-w-5xl">
        <RelatedArticles posts={related} />
      </div>
    </Container>
  );
}
