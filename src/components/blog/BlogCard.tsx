import Image from "next/image";
import Link from "next/link";
import { routes } from "@/constants/routes";
import type { PublicPostSummary } from "@/lib/blog";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

interface BlogCardProps {
  post: PublicPostSummary;
  /** Larger presentation for the newest post on the index */
  featured?: boolean;
  /** Set for above-the-fold cards */
  priority?: boolean;
}

export function BlogCard({ post, featured = false, priority = false }: BlogCardProps) {
  const href = routes.blogPost(post.slug);

  return (
    <article className={featured ? "grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-10" : "flex flex-col"}>
      <Link href={href} className="block overflow-hidden rounded-xl border border-line bg-surface" tabIndex={-1} aria-hidden="true">
        {post.image ? (
          <Image
            src={post.image.src}
            alt=""
            width={1200}
            height={675}
            priority={priority}
            unoptimized={!post.image.src.startsWith("/")}
            sizes={featured ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
            className="aspect-video w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
        ) : (
          <div className="bg-dot-grid flex aspect-video w-full items-center justify-center bg-primary-50">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary-500">
              {post.category?.name ?? "Article"}
            </span>
          </div>
        )}
      </Link>
      <div className={featured ? "" : "mt-5 flex flex-1 flex-col"}>
        {post.category ? <Badge tone="primary">{post.category.name}</Badge> : null}
        <h3 className={featured ? "mt-4 text-2xl font-semibold leading-snug text-ink sm:text-3xl" : "mt-3 text-lg font-semibold leading-snug text-ink"}>
          <Link href={href} className="hover:text-primary-500">
            {post.title}
          </Link>
        </h3>
        <p className={`mt-2 text-muted ${featured ? "text-base sm:text-lg" : "line-clamp-3 text-[15px]"}`}>{post.description}</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span className="font-medium text-ink">{post.author.name}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime} min read</span>
        </p>
      </div>
    </article>
  );
}
