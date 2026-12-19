import "server-only";
import sharp from "sharp";
import { collections, getDb } from "@/lib/db/mongo";
import { WATERMARK_PNG_BASE64 } from "./watermark-image";

/**
 * Free try-ons made without an account carry a small "tryonclick.com" badge in the
 * corner. Pictures paid with a credit (including the 10 free sign-in credits), made
 * through a store's key, or through the developer API stay clean.
 *
 * The badge is added on our server when the picture is sent, so it cannot be skipped
 * in the browser. A note is kept for each free picture, for as long as the picture lives.
 */
const KEEP_MS = 8 * 24 * 60 * 60 * 1000; // pictures are removed within 7 days

interface MarkDoc {
  _id: string;
  createdAt: Date;
  expiresAt: Date;
}

export async function markFreeTryOn(jobId: string): Promise<void> {
  const now = new Date();
  await (await getDb())
    .collection<MarkDoc>(collections.tryonMarks)
    .updateOne({ _id: jobId }, { $setOnInsert: { createdAt: now, expiresAt: new Date(now.getTime() + KEEP_MS) } }, { upsert: true });
}

export async function needsWatermark(jobId: string): Promise<boolean> {
  return (await (await getDb()).collection<MarkDoc>(collections.tryonMarks).countDocuments({ _id: jobId }, { limit: 1 })) > 0;
}

/** Small enough for slow connections, and still clean on faces, prints and fabric. */
const OUTPUT = { quality: 84, mozjpeg: true } as const;

/** The same picture in a smaller file. If that fails, the original is better than nothing. */
export async function lighter(image: Buffer): Promise<Buffer> {
  return sharp(image).jpeg(OUTPUT).toBuffer().catch(() => image);
}

let badge: Buffer | null = null;

/** The picture with the badge in the bottom-right corner, about a third of its width. */
export async function addWatermark(image: Buffer): Promise<Buffer> {
  badge ??= Buffer.from(WATERMARK_PNG_BASE64, "base64");
  const picture = sharp(image).rotate();
  const { width = 768, height = 1024 } = await picture.metadata();
  const badgeWidth = Math.max(140, Math.round(width * 0.36));
  const sized = await sharp(badge).resize({ width: badgeWidth }).toBuffer();
  const badgeHeight = Math.round((badgeWidth * 120) / 620);
  const margin = Math.round(width * 0.03);
  return picture
    .composite([{ input: sized, left: Math.max(0, width - badgeWidth - margin), top: Math.max(0, height - badgeHeight - margin) }])
    .jpeg(OUTPUT)
    .toBuffer();
}
