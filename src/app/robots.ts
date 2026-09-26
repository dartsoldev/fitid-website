import type { MetadataRoute } from "next";
import { absoluteUrl, siteConfig } from "@/config/site";
import { disallowedPaths } from "@/constants/routes";

/**
 * Crawl directives. This is guidance for well-behaved crawlers, not a
 * security boundary — private routes must be protected server-side.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowedPaths.map((path) => `${path}/`).concat(disallowedPaths),
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteConfig.url,
  };
}
