import "server-only";
import { ObjectId, type Filter } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { EMPTY_DOC, isEmptyDoc, sanitizeDoc, type RichDoc } from "@/lib/content/schema";
import { slugify } from "@/lib/utils";
import { audit } from "../audit";
import type { CurrentAdmin } from "../auth/current";
import { ConflictError, NotFoundError, ValidationError } from "../auth/errors";
import type { AdminDoc, CategoryDoc, PostDoc, PostStatus } from "../types";
import type { PostInput, PostListQuery, PostStatusAction } from "../validation";
import { upsertTags } from "./categories";

/* ------------------------------------------------------------------ */
/* Views                                                               */
/* ------------------------------------------------------------------ */

export interface PostRow {
  id: string;
  title: string;
  slug: string;
  status: PostStatus;
  categoryName: string | null;
  authorName: string;
  authorId: string | null;
  updatedAt: string;
  publishedAt: string | null;
  scheduledAt: string | null;
  noindex: boolean;
}

export interface PostDetail {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: RichDoc;
  featuredImage: string;
  featuredImageAlt: string;
  authorId: string | null;
  authorName: string;
  categoryId: string | null;
  tags: string[];
  status: PostStatus;
  seo: PostDoc["seo"];
  social: PostDoc["social"];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  scheduledAt: string | null;
}

export function toDetail(doc: PostDoc): PostDetail {
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt,
    content: doc.content,
    featuredImage: doc.featuredImage,
    featuredImageAlt: doc.featuredImageAlt,
    authorId: doc.authorId?.toString() ?? null,
    authorName: doc.authorName,
    categoryId: doc.categoryId?.toString() ?? null,
    tags: doc.tags,
    status: doc.status,
    seo: doc.seo,
    social: doc.social,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
    publishedAt: doc.publishedAt?.toISOString() ?? null,
    scheduledAt: doc.scheduledAt?.toISOString() ?? null,
  };
}

/* ------------------------------------------------------------------ */
/* Scheduling                                                          */
/* ------------------------------------------------------------------ */

/**
 * Scheduled posts whose time has arrived become "published". Called before
 * public reads and admin listings so status is always truthful without a
 * separate scheduler process.
 */
export async function promoteDuePosts(): Promise<number> {
  const db = await getDb();
  const now = new Date();
  const result = await db
    .collection<PostDoc>(collections.blogPosts)
    .updateMany({ status: "scheduled", scheduledAt: { $lte: now } }, [
      { $set: { status: "published", publishedAt: "$scheduledAt", updatedAt: now } },
    ]);
  return result.modifiedCount;
}

/* ------------------------------------------------------------------ */
/* Listing                                                             */
/* ------------------------------------------------------------------ */

export interface PostListResult {
  items: PostRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  authors: { id: string; name: string }[];
}

export async function listPosts(query: PostListQuery): Promise<PostListResult> {
  await promoteDuePosts();
  const db = await getDb();
  const filter: Filter<PostDoc> = {};
  if (query.status) filter.status = query.status;
  if (query.categoryId && ObjectId.isValid(query.categoryId)) filter.categoryId = new ObjectId(query.categoryId);
  if (query.authorId && ObjectId.isValid(query.authorId)) filter.authorId = new ObjectId(query.authorId);
  if (query.q) {
    const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ title: { $regex: escaped, $options: "i" } }, { slug: { $regex: escaped, $options: "i" } }];
  }

  const col = db.collection<PostDoc>(collections.blogPosts);
  const [total, docs, categories, authors] = await Promise.all([
    col.countDocuments(filter),
    col
      .find(filter)
      .sort({ updatedAt: -1 })
      .skip((query.page - 1) * query.pageSize)
      .limit(query.pageSize)
      .project<Pick<PostDoc, "_id" | "title" | "slug" | "status" | "categoryId" | "authorName" | "authorId" | "updatedAt" | "publishedAt" | "scheduledAt" | "seo">>({
        title: 1, slug: 1, status: 1, categoryId: 1, authorName: 1, authorId: 1, updatedAt: 1, publishedAt: 1, scheduledAt: 1, "seo.noindex": 1,
      })
      .toArray(),
    db.collection<CategoryDoc>(collections.blogCategories).find({}).project<Pick<CategoryDoc, "_id" | "name">>({ name: 1 }).toArray(),
    col.aggregate<{ _id: ObjectId; name: string }>([
      { $match: { authorId: { $ne: null } } },
      { $group: { _id: "$authorId", name: { $first: "$authorName" } } },
      { $sort: { name: 1 } },
    ]).toArray(),
  ]);
  const categoryMap = new Map(categories.map((c) => [c._id.toString(), c.name]));

  return {
    items: docs.map((d) => ({
      id: d._id.toString(),
      title: d.title,
      slug: d.slug,
      status: d.status,
      categoryName: d.categoryId ? (categoryMap.get(d.categoryId.toString()) ?? null) : null,
      authorName: d.authorName,
      authorId: d.authorId?.toString() ?? null,
      updatedAt: d.updatedAt.toISOString(),
      publishedAt: d.publishedAt?.toISOString() ?? null,
      scheduledAt: d.scheduledAt?.toISOString() ?? null,
      noindex: Boolean(d.seo?.noindex),
    })),
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    authors: authors.map((a) => ({ id: a._id.toString(), name: a.name })),
  };
}

export async function getPostDoc(id: string): Promise<PostDoc> {
  if (!ObjectId.isValid(id)) throw new NotFoundError("Post not found.");
  const db = await getDb();
  const doc = await db.collection<PostDoc>(collections.blogPosts).findOne({ _id: new ObjectId(id) });
  if (!doc) throw new NotFoundError("Post not found.");
  return doc;
}

export async function getPost(id: string): Promise<PostDetail> {
  return toDetail(await getPostDoc(id));
}

/* ------------------------------------------------------------------ */
/* Create / update                                                     */
/* ------------------------------------------------------------------ */

async function uniqueSlug(base: string, excludeId?: ObjectId): Promise<string> {
  const db = await getDb();
  const col = db.collection<PostDoc>(collections.blogPosts);
  let candidate = base;
  for (let i = 2; i < 200; i++) {
    const clash = await col.findOne({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }, { projection: { _id: 1 } });
    if (!clash) return candidate;
    candidate = `${base}-${i}`;
  }
  throw new ConflictError("Could not find a unique slug for this title.");
}

async function resolveCategory(categoryId: string | null): Promise<ObjectId | null> {
  if (!categoryId) return null;
  const db = await getDb();
  const cat = await db.collection<CategoryDoc>(collections.blogCategories).findOne({ _id: new ObjectId(categoryId) }, { projection: { _id: 1 } });
  if (!cat) throw new ValidationError("Selected category does not exist.", { categoryId: "Unknown category." });
  return cat._id;
}

async function buildFields(input: PostInput, existing: PostDoc | null) {
  const baseSlug = input.slug || slugify(input.title) || "post";
  const slug = await uniqueSlug(baseSlug, existing?._id);
  return {
    title: input.title,
    slug,
    excerpt: input.excerpt,
    content: sanitizeDoc(input.content ?? EMPTY_DOC),
    featuredImage: input.featuredImage,
    featuredImageAlt: input.featuredImageAlt,
    categoryId: await resolveCategory(input.categoryId),
    tags: await upsertTags(input.tags),
    seo: input.seo,
    social: input.social,
  };
}

export async function createPost(input: PostInput, actor: CurrentAdmin, ip: string | null): Promise<PostDetail> {
  const db = await getDb();
  const fields = await buildFields(input, null);
  const now = new Date();
  const doc: Omit<PostDoc, "_id"> = {
    ...fields,
    authorId: actor.id,
    authorName: actor.name,
    status: "draft",
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
    scheduledAt: null,
    createdBy: actor.id,
    updatedBy: actor.id,
  };
  const id = (await db.collection<Omit<PostDoc, "_id">>(collections.blogPosts).insertOne(doc)).insertedId;
  await audit("blog.create", { id: actor.id, email: actor.email }, {
    resourceType: "post",
    resourceId: id,
    ip,
    metadata: { title: doc.title, slug: doc.slug },
  });
  return toDetail({ ...doc, _id: id });
}

export async function updatePost(id: string, input: PostInput, actor: CurrentAdmin, ip: string | null): Promise<PostDetail> {
  const existing = await getPostDoc(id);
  const db = await getDb();
  const fields = await buildFields(input, existing);
  const now = new Date();
  await db.collection<PostDoc>(collections.blogPosts).updateOne(
    { _id: existing._id },
    { $set: { ...fields, updatedAt: now, updatedBy: actor.id } },
  );
  await audit("blog.update", { id: actor.id, email: actor.email }, {
    resourceType: "post",
    resourceId: existing._id,
    ip,
    metadata: { title: fields.title, slug: fields.slug, slugChanged: fields.slug !== existing.slug, status: existing.status },
  });
  return toDetail({ ...existing, ...fields, updatedAt: now, updatedBy: actor.id });
}

/* ------------------------------------------------------------------ */
/* Status transitions                                                  */
/* ------------------------------------------------------------------ */

function assertPublishable(doc: PostDoc) {
  if (!doc.title.trim()) throw new ValidationError("Add a title before publishing.");
  if (isEmptyDoc(doc.content)) throw new ValidationError("Add some content before publishing.");
}

export async function transitionPost(
  id: string,
  action: PostStatusAction,
  options: { scheduledAt?: string },
  actor: CurrentAdmin,
  ip: string | null,
): Promise<PostDetail> {
  const doc = await getPostDoc(id);
  const db = await getDb();
  const now = new Date();
  const $set: Partial<PostDoc> = { updatedAt: now, updatedBy: actor.id };
  let auditAction: "blog.publish" | "blog.schedule" | "blog.unpublish" | "blog.archive" | "blog.update";

  switch (action) {
    case "publish": {
      assertPublishable(doc);
      $set.status = "published";
      $set.publishedAt = doc.publishedAt && doc.publishedAt <= now ? doc.publishedAt : now;
      $set.scheduledAt = null;
      auditAction = "blog.publish";
      break;
    }
    case "schedule": {
      assertPublishable(doc);
      const when = options.scheduledAt ? new Date(options.scheduledAt) : null;
      if (!when || Number.isNaN(when.getTime())) throw new ValidationError("Choose a valid date and time.", { scheduledAt: "Invalid date." });
      if (when <= now) throw new ValidationError("Scheduled time must be in the future.", { scheduledAt: "Must be in the future." });
      $set.status = "scheduled";
      $set.scheduledAt = when;
      $set.publishedAt = null;
      auditAction = "blog.schedule";
      break;
    }
    case "unpublish": {
      if (doc.status !== "published" && doc.status !== "scheduled") throw new ValidationError("Only published or scheduled posts can be unpublished.");
      $set.status = "draft";
      $set.scheduledAt = null;
      auditAction = "blog.unpublish";
      break;
    }
    case "archive": {
      if (doc.status === "archived") throw new ValidationError("Post is already archived.");
      $set.status = "archived";
      $set.scheduledAt = null;
      auditAction = "blog.archive";
      break;
    }
    case "restore": {
      if (doc.status !== "archived") throw new ValidationError("Only archived posts can be restored.");
      $set.status = "draft";
      auditAction = "blog.update";
      break;
    }
  }

  await db.collection<PostDoc>(collections.blogPosts).updateOne({ _id: doc._id }, { $set });
  await audit(auditAction, { id: actor.id, email: actor.email }, {
    resourceType: "post",
    resourceId: doc._id,
    ip,
    metadata: { title: doc.title, slug: doc.slug, from: doc.status, to: $set.status, scheduledAt: $set.scheduledAt ?? undefined, action },
  });
  return toDetail({ ...doc, ...$set });
}

export async function deletePost(id: string, actor: CurrentAdmin, ip: string | null): Promise<void> {
  const doc = await getPostDoc(id);
  const db = await getDb();
  await db.collection(collections.blogPosts).deleteOne({ _id: doc._id });
  await audit("blog.delete", { id: actor.id, email: actor.email }, {
    resourceType: "post",
    resourceId: doc._id,
    ip,
    metadata: { title: doc.title, slug: doc.slug, status: doc.status },
  });
}

/** Authors available for the editor's author selector (active team). */
export async function listAuthors(): Promise<{ id: string; name: string }[]> {
  const db = await getDb();
  const admins = await db
    .collection<AdminDoc>(collections.admins)
    .find({ status: "active" })
    .project<Pick<AdminDoc, "_id" | "name">>({ name: 1 })
    .sort({ name: 1 })
    .toArray();
  return admins.map((a) => ({ id: a._id.toString(), name: a.name }));
}
