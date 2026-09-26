import type { BlogPost, ContentBlock, TocItem } from "@/types/blog";
import { readingTimeMinutes, slugify } from "@/lib/utils";
import { blogRepository } from "./repository";

export async function getPublishedPosts(): Promise<BlogPost[]> {
  return blogRepository.listPublished();
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  return blogRepository.findBySlug(slug);
}

/** Related = same category first, then most recent others. Excludes self. */
export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const all = (await getPublishedPosts()).filter((p) => p.slug !== post.slug);
  const sameCategory = all.filter((p) => p.category === post.category);
  const others = all.filter((p) => p.category !== post.category);
  return [...sameCategory, ...others].slice(0, limit);
}

export async function getCategories(): Promise<string[]> {
  const all = await getPublishedPosts();
  return Array.from(new Set(all.map((p) => p.category)));
}

/** Flattens blocks to plain text for reading-time estimation. */
export function blocksToText(blocks: ContentBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading":
        case "paragraph":
          return b.text;
        case "list":
          return b.items.join(" ");
        case "callout":
          return `${b.title ?? ""} ${b.text}`;
        case "table":
          return [b.headers.join(" "), ...b.rows.map((r) => r.join(" "))].join(" ");
      }
    })
    .join(" ");
}

export function getReadingTime(post: BlogPost): number {
  return readingTimeMinutes(blocksToText(post.content));
}

/** Assigns stable heading ids and returns the TOC. Ids are deduplicated. */
export function buildToc(blocks: ContentBlock[]): { blocks: ContentBlock[]; toc: TocItem[] } {
  const seen = new Map<string, number>();
  const toc: TocItem[] = [];

  const withIds = blocks.map((block) => {
    if (block.type !== "heading") return block;
    const base = block.id ?? slugify(block.text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    toc.push({ id, text: block.text, level: block.level });
    return { ...block, id };
  });

  return { blocks: withIds, toc };
}

/** Longer articles get a table of contents; short ones don't need one. */
export const TOC_MIN_HEADINGS = 4;
