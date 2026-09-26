import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { routes, sitemapRoutes } from "@/constants/routes";
import { getPublishedPosts } from "@/lib/blog";

/**
 * Public sitemap: static marketing pages + published blog posts only.
 * Drafts, admin, auth and API routes are never included.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  const latestPostDate = posts[0]?.updatedAt ?? posts[0]?.publishedAt;

  const staticEntries: MetadataRoute.Sitemap = sitemapRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: route.path === routes.blog && latestPostDate ? new Date(latestPostDate) : new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(routes.blogPost(post.slug)),
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...postEntries];
}
