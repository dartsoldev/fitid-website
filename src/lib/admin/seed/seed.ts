import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { legacyBlocksToDoc } from "@/lib/content/convert-legacy";
import { slugify } from "@/lib/utils";
import { ensureSeoSettings, ensureSystemRoles } from "../auth/bootstrap";
import type { CategoryDoc, PostDoc } from "../types";
import { upsertTags } from "../services/categories";
import { legacyPosts } from "./legacy-posts";
import { newPosts } from "./new-posts";
import { servicePosts } from "./service-posts";
import { seoTargets } from "./seo-targets";
import type { SeedPost } from "./types";

/**
 * Idempotent content seed: creates categories and the initial articles.
 * Existing posts (matched by slug) are left untouched so editors' changes
 * are never overwritten. Run with `npm run seed:content`, or name the slugs to
 * add only those: `npm run seed:content -- my-new-post`.
 */
export interface SeedSummary {
  categoriesCreated: number;
  postsCreated: number;
  postsSkipped: number;
}

async function ensureCategory(name: string, cache: Map<string, ObjectId>): Promise<ObjectId> {
  const key = name.toLowerCase();
  const cached = cache.get(key);
  if (cached) return cached;
  const db = await getDb();
  const col = db.collection<CategoryDoc>(collections.blogCategories);
  const slug = slugify(name);
  const now = new Date();
  await col.updateOne({ slug }, { $setOnInsert: { name, slug, description: "", createdAt: now, updatedAt: now } }, { upsert: true });
  const doc = (await col.findOne({ slug })) as CategoryDoc;
  cache.set(key, doc._id);
  return doc._id;
}

function legacyToSeed(): SeedPost[] {
  return legacyPosts
    .filter((p) => p.status === "published")
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.description,
      category: p.category,
      tags: p.tags ?? [],
      publishedAt: p.publishedAt,
      updatedAt: p.updatedAt,
      featuredImage: p.image.src,
      featuredImageAlt: p.image.alt,
      focusKeyword: "",
      content: legacyBlocksToDoc(p.content),
    }));
}

export async function seedContent(onlySlugs: string[] = []): Promise<SeedSummary> {
  await ensureSystemRoles();
  await ensureSeoSettings();
  const db = await getDb();
  const posts = db.collection<PostDoc>(collections.blogPosts);
  const categoryCache = new Map<string, ObjectId>();
  const before = await db.collection(collections.blogCategories).countDocuments();
  const summary: SeedSummary = { categoriesCreated: 0, postsCreated: 0, postsSkipped: 0 };

  // Articles get the time they actually go live, never an earlier date. Each one is
  // a minute apart so the blog keeps the intended order (the last one is newest).
  const seedTime = Date.now();
  const everything = [...legacyToSeed(), ...newPosts, ...servicePosts];
  const unknown = onlySlugs.filter((slug) => !everything.some((post) => post.slug === slug));
  if (unknown.length) throw new Error(`No such post: ${unknown.join(", ")}`);
  const all = onlySlugs.length ? everything.filter((post) => onlySlugs.includes(post.slug)) : everything;
  for (const [index, base] of all.entries()) {
    const post: SeedPost = { ...base, ...seoTargets[base.slug] };
    const existing = await posts.findOne({ slug: post.slug }, { projection: { _id: 1 } });
    if (existing) {
      summary.postsSkipped++;
      continue;
    }
    const categoryId = await ensureCategory(post.category, categoryCache);
    const tags = await upsertTags(post.tags);
    const publishedAt = new Date(seedTime - (all.length - 1 - index) * 60_000);
    const updatedAt = publishedAt;
    const doc: Omit<PostDoc, "_id"> = {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      featuredImage: post.featuredImage ?? "",
      featuredImageAlt: post.featuredImageAlt ?? "",
      authorId: null,
      authorName: "Tryonclick Team",
      categoryId,
      tags,
      status: "published",
      seo: {
        metaTitle: post.metaTitle ?? "",
        metaDescription: post.metaDescription ?? "",
        canonicalUrl: "",
        focusKeyword: post.focusKeyword,
        noindex: false,
      },
      social: { ogTitle: "", ogDescription: "", ogImage: "" },
      createdAt: publishedAt,
      updatedAt,
      publishedAt,
      scheduledAt: null,
      createdBy: null,
      updatedBy: null,
    };
    await posts.insertOne(doc as PostDoc);
    summary.postsCreated++;
  }

  summary.categoriesCreated = (await db.collection(collections.blogCategories).countDocuments()) - before;
  return summary;
}
