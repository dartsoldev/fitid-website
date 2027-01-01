import { absoluteUrl, siteConfig } from "@/config/site";
import { shareImagePath } from "@/constants/share-cards";
import type { FaqItem } from "@/types";

/** Minimal article shape needed for structured data (matches PublicPost). */
export interface ArticleLike {
  title: string;
  description: string;
  image: { src: string; alt: string } | null;
  publishedAt: string;
  updatedAt: string;
  author: { name: string };
  category: { name: string } | null;
  tags: string[];
}

/**
 * JSON-LD builders. Only emit schema that reflects visible page content.
 * No ratings, reviews, or counts — those must be earned, not declared.
 */

type JsonLd = Record<string, unknown>;

const ORG_ID = `${siteConfig.url}/#organization`;
const WEBSITE_ID = `${siteConfig.url}/#website`;

export function organizationSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.name,
    alternateName: "Tryonclick by DartSol",
    url: siteConfig.url,
    sameAs: [...siteConfig.profiles, ...siteConfig.social.map((account) => account.url)],
    parentOrganization: {
      "@type": "Organization",
      name: siteConfig.legal.entityName,
      url: siteConfig.legal.entityUrl,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.legal.address.street,
      addressLocality: siteConfig.legal.address.city,
      addressRegion: siteConfig.legal.address.region,
      postalCode: siteConfig.legal.address.postalCode,
      addressCountry: siteConfig.legal.address.countryCode,
    },
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/icon"),
    },
    description: siteConfig.description,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: siteConfig.contact.general,
      },
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: siteConfig.contact.business,
      },
    ],
  };
}

export function webSiteSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: siteConfig.name,
    alternateName: ["Tryonclick by DartSol", "tryonclick.com"],
    url: siteConfig.url,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export function breadcrumbSchema(entries: BreadcrumbEntry[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: absoluteUrl(entry.path),
    })),
  };
}

export function faqSchema(items: FaqItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function articleSchema(post: ArticleLike, path: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    image: [absoluteUrl(shareImagePath(path))],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Person",
      name: post.author.name,
      url: siteConfig.url,
    },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
    ...(post.category ? { articleSection: post.category.name } : {}),
    ...(post.tags.length ? { keywords: post.tags.join(", ") } : {}),
    inLanguage: "en",
  };
}

/**
 * Tryonclick itself, as a free web app. The offer is true today (early access is
 * free for shoppers and stores). No rating or review fields: none exist yet.
 */
export function softwareApplicationSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${siteConfig.url}/#app`,
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    applicationCategory: "ShoppingApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    featureList: ["AI virtual try-on", "Size recommendation from the store's size chart", "Try-on button for online stores"],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free in early access",
    },
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

/** Serialize for a <script type="application/ld+json"> without XSS risk. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
