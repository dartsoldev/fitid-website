import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { routes, sitemapRoutes } from "@/constants/routes";
import { getSitemapPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

/**
 * Public sitemap: static marketing pages + live, indexable blog posts.
 * Drafts, scheduled, archived and noindex posts are excluded by the data
 * layer; admin, auth and API routes are never listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getSitemapPosts();
  const latestPost = posts.reduce<Date | null>((latest, p) => (!latest || p.lastModified > latest ? p.lastModified : latest), null);

  const staticEntries: MetadataRoute.Sitemap = sitemapRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: route.path === routes.blog && latestPost ? latestPost : undefined,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(routes.blogPost(post.slug)),
    lastModified: post.lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...postEntries];
}
