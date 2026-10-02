import "server-only";
import { randomBytes } from "node:crypto";
import { ObjectId, type Filter } from "mongodb";
import sharp from "sharp";
import { collections, getDb } from "@/lib/db/mongo";
import { getStorage } from "@/lib/storage";
import { audit } from "../audit";
import type { CurrentAdmin } from "../auth/current";
import { NotFoundError, ValidationError } from "../auth/errors";
import type { MediaDoc } from "../types";

export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;
const MAX_DIMENSION = 2400;

/** Allowed types, keyed by the MIME type detected from file bytes (not the filename). */
const ALLOWED: Record<string, { ext: string; sniff: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", sniff: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", sniff: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/webp": { ext: "webp", sniff: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
};
const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);

export interface MediaView {
  id: string;
  url: string;
  title: string;
  alt: string;
  originalName: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  createdAt: string;
}

export function toMediaView(doc: MediaDoc): MediaView {
  return {
    id: doc._id.toString(),
    url: doc.url,
    title: doc.title,
    alt: doc.alt,
    originalName: doc.originalName,
    mimeType: doc.mimeType,
    size: doc.size,
    width: doc.width,
    height: doc.height,
    createdAt: doc.createdAt.toISOString(),
  };
}

function detectType(buffer: Buffer): { mimeType: string; ext: string } {
  for (const [mimeType, def] of Object.entries(ALLOWED)) {
    if (def.sniff(buffer)) return { mimeType, ext: def.ext };
  }
  throw new ValidationError("Unsupported file type. Upload a JPEG, PNG or WebP image.");
}

function safeDisplayName(name: string): string {
  return name.replace(/[^\w.\- ]+/g, "").trim().slice(0, 120) || "upload";
}

export async function uploadMedia(
  file: { name: string; size: number; arrayBuffer(): Promise<ArrayBuffer> },
  meta: { title?: string; alt?: string },
  actor: CurrentAdmin,
  ip: string | null,
): Promise<MediaView> {
  if (file.size === 0) throw new ValidationError("The file is empty.");
  if (file.size > MEDIA_MAX_BYTES) throw new ValidationError(`Images must be ${MEDIA_MAX_BYTES / 1024 / 1024} MB or smaller.`);

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.has(ext)) throw new ValidationError("Unsupported file extension. Use .jpg, .png or .webp.");

  const original = Buffer.from(await file.arrayBuffer());
  const detected = detectType(original);

  // Optimize: auto-rotate, cap dimensions, strip metadata, re-encode.
  let pipeline = sharp(original, { failOn: "error", limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true });
  if (detected.mimeType === "image/jpeg") pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
  else if (detected.mimeType === "image/png") pipeline = pipeline.png({ compressionLevel: 9, palette: true });
  else pipeline = pipeline.webp({ quality: 82 });

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

  const now = new Date();
  const key = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomBytes(12).toString("hex")}.${detected.ext}`;
  const stored = await getStorage().put(key, data, detected.mimeType);

  const doc: Omit<MediaDoc, "_id"> = {
    storageKey: stored.key,
    url: stored.url,
    originalName: safeDisplayName(file.name),
    title: meta.title?.trim().slice(0, 200) || safeDisplayName(file.name).replace(/\.[^.]+$/, ""),
    alt: meta.alt?.trim().slice(0, 500) ?? "",
    mimeType: detected.mimeType,
    size: data.length,
    width: info.width ?? null,
    height: info.height ?? null,
    uploadedBy: actor.id,
    createdAt: now,
  };
  const db = await getDb();
  const id = (await db.collection<Omit<MediaDoc, "_id">>(collections.media).insertOne(doc)).insertedId;
  await audit("media.upload", { id: actor.id, email: actor.email }, {
    resourceType: "media",
    resourceId: id,
    ip,
    metadata: { key: stored.key, mimeType: doc.mimeType, size: doc.size, width: doc.width, height: doc.height },
  });
  return toMediaView({ ...doc, _id: id });
}

export interface MediaListResult {
  items: MediaView[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function listMedia(query: { q?: string; page?: number; pageSize?: number }): Promise<MediaListResult> {
  const db = await getDb();
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(12, query.pageSize ?? 24));
  const filter: Filter<MediaDoc> = {};
  if (query.q) {
    const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ title: { $regex: escaped, $options: "i" } }, { alt: { $regex: escaped, $options: "i" } }, { originalName: { $regex: escaped, $options: "i" } }];
  }
  const col = db.collection<MediaDoc>(collections.media);
  const [total, docs] = await Promise.all([
    col.countDocuments(filter),
    col.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).toArray(),
  ]);
  return { items: docs.map(toMediaView), total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

async function getMediaDoc(id: string): Promise<MediaDoc> {
  if (!ObjectId.isValid(id)) throw new NotFoundError("Media not found.");
  const db = await getDb();
  const doc = await db.collection<MediaDoc>(collections.media).findOne({ _id: new ObjectId(id) });
  if (!doc) throw new NotFoundError("Media not found.");
  return doc;
}

export async function updateMedia(id: string, input: { title?: string; alt?: string }, actor: CurrentAdmin): Promise<MediaView> {
  const doc = await getMediaDoc(id);
  const db = await getDb();
  const $set: Partial<MediaDoc> = {};
  if (input.title !== undefined) $set.title = input.title;
  if (input.alt !== undefined) $set.alt = input.alt;
  await db.collection<MediaDoc>(collections.media).updateOne({ _id: doc._id }, { $set });
  await audit("media.update", { id: actor.id, email: actor.email }, { resourceType: "media", resourceId: doc._id, metadata: { fields: Object.keys($set) } });
  return toMediaView({ ...doc, ...$set });
}

export async function deleteMedia(id: string, actor: CurrentAdmin): Promise<void> {
  const doc = await getMediaDoc(id);
  const db = await getDb();
  await getStorage().delete(doc.storageKey);
  await db.collection(collections.media).deleteOne({ _id: doc._id });
  await audit("media.delete", { id: actor.id, email: actor.email }, { resourceType: "media", resourceId: doc._id, metadata: { key: doc.storageKey } });
}
