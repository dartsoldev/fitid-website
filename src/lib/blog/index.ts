import "server-only";
import { ObjectId, type Filter } from "mongodb";
import { revalidateTag, unstable_cache } from "next/cache";
import { collections, getDb } from "@/lib/db/mongo";
import { promoteDuePosts } from "@/lib/admin/services/posts";
import type { CategoryDoc, PostDoc } from "@/lib/admin/types";
import { readingTimeMinutes, type RichDoc } from "@/lib/content/schema";

/**
 * Public blog data access. Only posts that are actually live are returned:
 * status "published" (scheduled posts are promoted when their time arrives).
 * Draft, scheduled and archived posts never leave this module.
 *
 * Every public read is cached for a few minutes, so blog pages do not wait for
 * the database on each visit. The admin calls `refreshPublicBlog()` after any
 * change to a post or category, so changes still show at once.
 */

/** Cache tag shared by every public blog read. */
export const BLOG_CACHE_TAG = "public-blog";
/** Seconds a cached read is used before it is fetched again (also how late a scheduled post can appear). */
const BLOG_CACHE_SECONDS = 300;
/** Call after the admin changes a post or category, so the public blog shows it at once. */
export function refreshPublicBlog(): void {
  revalidateTag(BLOG_CACHE_TAG, { expire: 0 });
}

const cached = <A extends unknown[], R>(name: string, load: (...args: A) => Promise<R>) =>
  unstable_cache(load, ["blog", name], { tags: [BLOG_CACHE_TAG], revalidate: BLOG_CACHE_SECONDS });

export interface PublicPost {
  id: string;
  slug: string;
  title: string;
  description: string; // excerpt
  category: { name: string; slug: string } | null;
  author: { name: string };
  publishedAt: string;
  updatedAt: string;
  image: { src: string; alt: string } | null;
  tags: string[];
  content: RichDoc;
  readingTime: number;
  seo: PostDoc["seo"];
  social: PostDoc["social"];
}

export interface PublicPostSummary extends Omit<PublicPost, "content"> {
  content?: undefined;
}

const LIVE: Filter<PostDoc> = { status: "published" };

async function categoryMap(): Promise<Map<string, { name: string; slug: string }>> {
  const db = await getDb();
  const cats = await db.collection<CategoryDoc>(collections.blogCategories).find({}).toArray();
  return new Map(cats.map((c) => [c._id.toString(), { name: c.name, slug: c.slug }]));
}

function toPublic(doc: PostDoc, cats: Map<string, { name: string; slug: string }>): PublicPost {
  const publishedAt = doc.publishedAt ?? doc.createdAt;
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    title: doc.title,
    description: doc.excerpt,
    category: doc.categoryId ? (cats.get(doc.categoryId.toString()) ?? null) : null,
    author: { name: doc.authorName },
    publishedAt: publishedAt.toISOString(),
    updatedAt: (doc.updatedAt > publishedAt ? doc.updatedAt : publishedAt).toISOString(),
    image: doc.featuredImage ? { src: doc.featuredImage, alt: doc.featuredImageAlt } : null,
    tags: doc.tags,
    content: doc.content,
    readingTime: readingTimeMinutes(doc.content),
    seo: doc.seo,
    social: doc.social,
  };
}

function summary(post: PublicPost): PublicPostSummary {
  const { content: _content, ...rest } = post;
  void _content;
  return rest;
}

async function loadPublishedPosts(limit = 200): Promise<PublicPostSummary[]> {
  await promoteDuePosts();
  const db = await getDb();
  const [docs, cats] = await Promise.all([
    db.collection<PostDoc>(collections.blogPosts).find(LIVE).sort({ publishedAt: -1 }).limit(limit).toArray(),
    categoryMap(),
  ]);
  return docs.map((d) => summary(toPublic(d, cats)));
}

async function loadPostBySlug(slug: string): Promise<PublicPost | null> {
  await promoteDuePosts();
  const db = await getDb();
  const doc = await db.collection<PostDoc>(collections.blogPosts).findOne({ ...LIVE, slug });
  if (!doc) return null;
  return toPublic(doc, await categoryMap());
}

async function loadRelatedPosts(postId: string, categorySlug: string | null, limit: number): Promise<PublicPostSummary[]> {
  const db = await getDb();
  const cats = await categoryMap();
  const exclude = new ObjectId(postId);
  const col = db.collection<PostDoc>(collections.blogPosts);
  const sameCategory = categorySlug
    ? await col
        .find({ ...LIVE, _id: { $ne: exclude }, categoryId: { $in: Array.from(cats.entries()).filter(([, c]) => c.slug === categorySlug).map(([id]) => new ObjectId(id)) } })
        .sort({ publishedAt: -1 })
        .limit(limit)
        .toArray()
    : [];
  const need = limit - sameCategory.length;
  const others =
    need > 0
      ? await col
          .find({ ...LIVE, _id: { $nin: [exclude, ...sameCategory.map((d) => d._id)] } })
          .sort({ publishedAt: -1 })
          .limit(need)
          .toArray()
      : [];
  return [...sameCategory, ...others].map((d) => summary(toPublic(d, cats)));
}

async function loadCategories(): Promise<{ name: string; slug: string; count: number }[]> {
  await promoteDuePosts();
  const db = await getDb();
  const counts = await db
    .collection<PostDoc>(collections.blogPosts)
    .aggregate<{ _id: ObjectId | null; count: number }>([{ $match: LIVE }, { $group: { _id: "$categoryId", count: { $sum: 1 } } }])
    .toArray();
  const cats = await categoryMap();
  return counts
    .filter((c) => c._id && cats.has(c._id.toString()))
    .map((c) => ({ ...cats.get(c._id!.toString())!, count: c.count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function loadSitemapPosts(): Promise<{ slug: string; lastModified: string }[]> {
  await promoteDuePosts();
  const db = await getDb();
  const docs = await db
    .collection<PostDoc>(collections.blogPosts)
    .find({ ...LIVE, "seo.noindex": { $ne: true } })
    .project<Pick<PostDoc, "slug" | "updatedAt" | "publishedAt">>({ slug: 1, updatedAt: 1, publishedAt: 1 })
    .toArray();
  // Dates are kept as text, because cached values are stored as JSON.
  return docs.map((d) => ({ slug: d.slug, lastModified: (d.updatedAt > (d.publishedAt ?? d.updatedAt) ? d.updatedAt : (d.publishedAt ?? d.updatedAt)).toISOString() }));
}

export const getPublishedPosts = cached("posts", loadPublishedPosts);
export const getPostBySlug = cached("post", loadPostBySlug);
export const getCategories = cached("categories", loadCategories);
const relatedPosts = cached("related", loadRelatedPosts);
const sitemapPosts = cached("sitemap", loadSitemapPosts);

/** Same category first, then most recent. Never includes the post itself. */
export function getRelatedPosts(post: PublicPost, limit = 3): Promise<PublicPostSummary[]> {
  return relatedPosts(post.id, post.category?.slug ?? null, limit);
}

/** Sitemap entries: live and indexable only. */
export async function getSitemapPosts(): Promise<{ slug: string; lastModified: Date }[]> {
  return (await sitemapPosts()).map((post) => ({ slug: post.slug, lastModified: new Date(post.lastModified) }));
}
