import Image from "next/image";
import type { PublicPost, PublicPostSummary } from "@/lib/blog";
import { headingIds, TOC_MIN_HEADINGS } from "@/lib/content/toc";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { RelatedArticles } from "./RelatedArticles";
import { RichContent } from "./RichContent";
import { ShareActions } from "./ShareActions";
import { TableOfContents } from "./TableOfContents";

interface ArticleViewProps {
  post: PublicPost;
  related: PublicPostSummary[];
  url: string;
  /** Admin preview: hides share actions and marks the page as a preview. */
  preview?: boolean;
}

/** Article body shared by the public post page and the admin preview. */
export function ArticleView({ post, related, url, preview = false }: ArticleViewProps) {
  const { toc } = headingIds(post.content);
  const showToc = toc.length >= TOC_MIN_HEADINGS;
  const updated = post.updatedAt !== post.publishedAt;

  return (
    <>
      <article className="mt-8">
        <header className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            {post.category ? <Badge tone="primary">{post.category.name}</Badge> : null}
            {preview ? <Badge tone="warning">Preview — not public</Badge> : null}
          </div>
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            {post.title}
          </h1>
          {post.description ? <p className="mt-4 text-lg text-muted">{post.description}</p> : null}
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="font-medium text-ink">{post.author.name}</span>
            <span aria-hidden="true">·</span>
            <span>
              Published <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            </span>
            {updated ? (
              <span>
                · Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
              </span>
            ) : null}
            <span aria-hidden="true">·</span>
            <span>{post.readingTime} min read</span>
          </div>
        </header>

        {post.image ? (
          <figure className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-2xl border border-line bg-surface">
            <Image
              src={post.image.src}
              alt={post.image.alt}
              width={1200}
              height={675}
              priority
              unoptimized={!post.image.src.startsWith("/")}
              sizes="(min-width: 1024px) 64rem, 100vw"
              className="aspect-video w-full object-cover"
            />
          </figure>
        ) : null}

        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {showToc ? (
            <div className="lg:order-2 lg:col-span-3">
              <div className="lg:sticky lg:top-24">
                <TableOfContents items={toc} />
              </div>
            </div>
          ) : null}
          <div className={showToc ? "lg:order-1 lg:col-span-9" : "lg:col-span-8 lg:col-start-3"}>
            <RichContent doc={post.content} />
            {post.tags.length ? (
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Badge>{tag}</Badge>
                  </li>
                ))}
              </ul>
            ) : null}
            {!preview ? (
              <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-medium text-ink">Share this article</p>
                <ShareActions url={url} title={post.title} />
              </div>
            ) : null}
          </div>
        </div>
      </article>

      {related.length ? (
        <div className="mx-auto mt-16 max-w-5xl">
          <RelatedArticles posts={related} />
        </div>
      ) : null}
    </>
  );
}
