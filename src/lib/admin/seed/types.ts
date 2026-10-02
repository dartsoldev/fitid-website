import type { RichDoc } from "@/lib/content/schema";

/** Post shape used by the seeder. Mirrors the editor's fields. */
export interface SeedPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string; // category name; created if missing
  tags: string[];
  publishedAt: string; // ISO
  updatedAt?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  focusKeyword: string;
  metaTitle?: string;
  metaDescription?: string;
  content: RichDoc;
}
