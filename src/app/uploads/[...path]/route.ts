import { NextResponse, type NextRequest } from "next/server";
import { getStorage } from "@/lib/storage";
import { LocalDiskStorage } from "@/lib/storage/local";

/**
 * Serves locally stored media (STORAGE_DRIVER=local). Keys are validated by
 * the storage provider, which refuses any path outside the upload root.
 * With S3/R2 storage, media URLs point at the bucket and this route is unused.
 */
const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(_request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const storage = getStorage();
  if (!(storage instanceof LocalDiskStorage)) return new NextResponse("Not found", { status: 404 });

  const { path } = await context.params;
  const key = path.map((segment) => decodeURIComponent(segment)).join("/");
  if (!/^\d{4}\/\d{2}\/[a-f0-9]{24}\.(jpg|jpeg|png|webp)$/.test(key)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const body = await storage.read(key);
  if (!body) return new NextResponse("Not found", { status: 404 });

  const ext = key.split(".").pop()!;
  return new NextResponse(new Uint8Array(body), {
    status: 200,
    headers: {
      "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
      "Content-Length": String(body.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
