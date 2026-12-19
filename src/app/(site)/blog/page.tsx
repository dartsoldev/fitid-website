import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { getCategories, getPublishedPosts } from "@/lib/blog";
import { createMetadata } from "@/lib/seo";
import { BlogCard } from "@/components/blog/BlogCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";

// Content is managed in the CMS; render on request so publishing is immediate.
// No loading.tsx in this folder: crawlers need the real content in the first HTML.
export const dynamic = "force-dynamic";

export const metadata: Metadata = createMetadata({
  title: "Blog: Fit, Sizing and Virtual Try-On Guides",
  description:
    "Practical guides on measuring yourself, reading size charts, why sizes vary between brands, how virtual try-on works, and reducing returns in fashion ecommerce.",
  path: routes.blog,
});

export default async function BlogIndexPage() {
  const [posts, categories] = await Promise.all([getPublishedPosts(), getCategories()]);
  const [featured, ...rest] = posts;

  return (
    <Container className="py-10 sm:py-14 lg:py-16">
      <Breadcrumbs items={[{ name: "Blog", path: routes.blog }]} />
      <header className="mt-8 max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">Blog</h1>
        <p className="mt-4 text-lg text-muted">
          Practical guides on fit, sizing and virtual try-on — for shoppers who want fewer returns and stores that want
          fewer guesses.
        </p>
        {categories.length > 0 ? (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Categories">
            {categories.map((category) => (
              <li key={category.slug}>
                <Badge>{category.name}</Badge>
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      {featured ? (
        <section aria-labelledby="featured-title" className="mt-12 border-t border-line pt-12">
          <h2 id="featured-title" className="sr-only">
            Latest article
          </h2>
          <BlogCard post={featured} featured priority />
        </section>
      ) : null}

      {rest.length > 0 ? (
        <section aria-labelledby="all-title" className="mt-16 border-t border-line pt-12">
          <h2 id="all-title" className="text-2xl font-semibold tracking-tight text-ink">
            All articles
          </h2>
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      ) : null}

      {posts.length === 0 ? (
        <p className="mt-12 rounded-xl border border-line p-8 text-center text-muted">
          No articles published yet. Check back soon.
        </p>
      ) : null}
    </Container>
  );
}
