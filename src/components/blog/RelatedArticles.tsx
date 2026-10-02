import type { PublicPostSummary } from "@/lib/blog";
import { BlogCard } from "./BlogCard";

export function RelatedArticles({ posts }: { posts: PublicPostSummary[] }) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="related-title" className="border-t border-line pt-12">
      <h2 id="related-title" className="text-2xl font-semibold tracking-tight text-ink">
        Related articles
      </h2>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
