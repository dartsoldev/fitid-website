import type { Metadata } from "next";
import { absoluteUrl, siteConfig } from "@/config/site";
import { shareImagePath } from "@/constants/share-cards";

interface CreateMetadataOptions {
  title: string;
  description: string;
  /** Path beginning with "/" — used for canonical + og:url */
  path: string;
  /** Absolute or site-relative image URL. Defaults to the page's own share card. */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  keywords?: string[];
  article?: {
    publishedTime: string;
    modifiedTime?: string;
    authors?: string[];
    section?: string;
    tags?: string[];
  };
}

/**
 * Builds a complete, consistent Metadata object for a public page.
 * Titles here are page titles only — the root layout applies the
 * "%s | Tryonclick" template.
 */
export function createMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  noIndex = false,
  keywords,
  article,
}: CreateMetadataOptions): Metadata {
  const url = absoluteUrl(path);
  const ogImage = absoluteUrl(image ?? shareImagePath(path));
  // The size is only known for our own cards. A wrong size makes some apps crop or skip the picture.
  const size = image ? {} : { width: 1200, height: 630, type: "image/jpeg" };

  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      images: [{ url: ogImage, ...size, alt: imageAlt ?? title }],
      ...(type === "article" && article
        ? {
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: article.authors,
            section: article.section,
            tags: article.tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
      ...(siteConfig.twitterHandle
        ? { site: `@${siteConfig.twitterHandle}`, creator: `@${siteConfig.twitterHandle}` }
        : {}),
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}
