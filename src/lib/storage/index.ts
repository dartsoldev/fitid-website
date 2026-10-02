import "server-only";
import { LocalDiskStorage } from "./local";
import { S3CompatibleStorage } from "./s3";

/**
 * Object storage abstraction for uploaded media.
 *
 * STORAGE_DRIVER=local (default) writes under UPLOAD_DIR and serves files
 * through /uploads/[...path]. STORAGE_DRIVER=s3 targets any S3-compatible
 * bucket (AWS S3, Cloudflare R2, MinIO) using a built-in SigV4 signer.
 */
export interface StoredObject {
  key: string;
  url: string;
}

export interface StorageProvider {
  readonly driver: "local" | "s3";
  put(key: string, body: Buffer, contentType: string): Promise<StoredObject>;
  delete(key: string): Promise<void>;
  publicUrl(key: string): string;
}

const globalRef = globalThis as unknown as { __fitidStorage?: StorageProvider };

function createStorage(): StorageProvider {
  const driver = (process.env.STORAGE_DRIVER ?? "local").toLowerCase();
  if (driver === "s3") {
    return new S3CompatibleStorage({
      endpoint: required("S3_ENDPOINT"),
      region: process.env.S3_REGION ?? "auto",
      bucket: required("S3_BUCKET"),
      accessKeyId: required("S3_ACCESS_KEY_ID"),
      secretAccessKey: required("S3_SECRET_ACCESS_KEY"),
      publicBaseUrl: required("S3_PUBLIC_BASE_URL"),
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
    });
  }
  return new LocalDiskStorage(process.env.UPLOAD_DIR ?? ".data/uploads");
}

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required when STORAGE_DRIVER=s3`);
  return value;
}

export function getStorage(): StorageProvider {
  return (globalRef.__fitidStorage ??= createStorage());
}
