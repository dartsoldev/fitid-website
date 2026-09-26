/**
 * Blog domain types.
 *
 * The content model is deliberately structured (not raw markdown) so it can be
 * stored in MongoDB and edited from the admin dashboard in PART 2 without a
 * markdown parser in the public bundle.
 */

export type BlogCategory =
  | "Fit & Sizing"
  | "Virtual Try-On"
  | "For Merchants"
  | "Product";

export interface BlogAuthor {
  name: string;
  role?: string;
  avatar?: string;
}

export type ContentBlock =
  | { type: "heading"; level: 2 | 3; text: string; id?: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "callout"; title?: string; text: string }
  | { type: "table"; headers: string[]; rows: string[][] };

export interface BlogImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface BlogPost {
  slug: string;
  title: string;
  /** Meta description + card excerpt. Keep under ~160 chars. */
  description: string;
  category: BlogCategory;
  author: BlogAuthor;
  /** ISO 8601 date strings */
  publishedAt: string;
  updatedAt?: string;
  status: "published" | "draft";
  image: BlogImage;
  tags?: string[];
  content: ContentBlock[];
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}
