import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { slugify } from "@/lib/utils";
import { audit } from "../audit";
import type { CurrentAdmin } from "../auth/current";
import { ConflictError, NotFoundError, ValidationError } from "../auth/errors";
import type { CategoryDoc, PostDoc, TagDoc } from "../types";

export interface CategoryView {
  id: string;
  name: string;
  slug: string;
  description: string;
  postCount: number;
}

export async function listCategories(): Promise<CategoryView[]> {
  const db = await getDb();
  const [categories, counts] = await Promise.all([
    db.collection<CategoryDoc>(collections.blogCategories).find({}).sort({ name: 1 }).toArray(),
    db
      .collection<PostDoc>(collections.blogPosts)
      .aggregate<{ _id: ObjectId | null; count: number }>([{ $group: { _id: "$categoryId", count: { $sum: 1 } } }])
      .toArray(),
  ]);
  const countMap = new Map(counts.map((c) => [c._id?.toString() ?? "", c.count]));
  return categories.map((c) => ({
    id: c._id.toString(),
    name: c.name,
    slug: c.slug,
    description: c.description,
    postCount: countMap.get(c._id.toString()) ?? 0,
  }));
}

export async function createCategory(
  input: { name: string; slug?: string; description: string },
  actor: CurrentAdmin,
): Promise<CategoryView> {
  const db = await getDb();
  const slug = input.slug || slugify(input.name);
  if (!slug) throw new ValidationError("Category name must contain letters or numbers.");
  const now = new Date();
  const doc: Omit<CategoryDoc, "_id"> = { name: input.name, slug, description: input.description, createdAt: now, updatedAt: now };
  let id: ObjectId;
  try {
    id = (await db.collection<Omit<CategoryDoc, "_id">>(collections.blogCategories).insertOne(doc)).insertedId;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new ConflictError("A category with that slug already exists.");
    throw error;
  }
  await audit("category.create", { id: actor.id, email: actor.email }, {
    resourceType: "category",
    resourceId: id,
    metadata: { name: input.name, slug },
  });
  return { id: id.toString(), name: doc.name, slug: doc.slug, description: doc.description, postCount: 0 };
}

export async function updateCategory(
  id: string,
  input: { name?: string; slug?: string; description?: string },
  actor: CurrentAdmin,
): Promise<void> {
  if (!ObjectId.isValid(id)) throw new NotFoundError("Category not found.");
  const db = await getDb();
  const col = db.collection<CategoryDoc>(collections.blogCategories);
  const existing = await col.findOne({ _id: new ObjectId(id) });
  if (!existing) throw new NotFoundError("Category not found.");
  const $set: Partial<CategoryDoc> = { updatedAt: new Date() };
  if (input.name !== undefined) $set.name = input.name;
  if (input.slug !== undefined && input.slug !== "") $set.slug = input.slug;
  if (input.description !== undefined) $set.description = input.description;
  try {
    await col.updateOne({ _id: existing._id }, { $set });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new ConflictError("A category with that slug already exists.");
    throw error;
  }
  await audit("category.update", { id: actor.id, email: actor.email }, {
    resourceType: "category",
    resourceId: existing._id,
    metadata: { changes: Object.keys($set).filter((k) => k !== "updatedAt") },
  });
}

export async function deleteCategory(id: string, actor: CurrentAdmin): Promise<void> {
  if (!ObjectId.isValid(id)) throw new NotFoundError("Category not found.");
  const db = await getDb();
  const _id = new ObjectId(id);
  const existing = await db.collection<CategoryDoc>(collections.blogCategories).findOne({ _id });
  if (!existing) throw new NotFoundError("Category not found.");
  const inUse = await db.collection<PostDoc>(collections.blogPosts).countDocuments({ categoryId: _id });
  if (inUse > 0) throw new ConflictError(`${inUse} post(s) use this category. Reassign them first.`);
  await db.collection(collections.blogCategories).deleteOne({ _id });
  await audit("category.delete", { id: actor.id, email: actor.email }, {
    resourceType: "category",
    resourceId: _id,
    metadata: { name: existing.name },
  });
}

/** Tags are free-form on posts; this keeps a catalogue for suggestions. */
export async function upsertTags(names: string[]): Promise<string[]> {
  const db = await getDb();
  const col = db.collection<TagDoc>(collections.blogTags);
  const slugs: string[] = [];
  for (const raw of names) {
    const name = raw.trim();
    const slug = slugify(name);
    if (!slug || slugs.includes(slug)) continue;
    slugs.push(slug);
    await col.updateOne({ slug }, { $setOnInsert: { name, slug, createdAt: new Date() } }, { upsert: true });
  }
  return slugs;
}

export async function listTags(): Promise<{ name: string; slug: string }[]> {
  const db = await getDb();
  const tags = await db.collection<TagDoc>(collections.blogTags).find({}).sort({ name: 1 }).limit(200).toArray();
  return tags.map((t) => ({ name: t.name, slug: t.slug }));
}
