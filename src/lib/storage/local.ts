import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import type { StorageProvider, StoredObject } from "./index";

/**
 * Local disk storage for development and single-server deployments.
 * Files are served by app/uploads/[...path]/route.ts, which resolves keys
 * against the same root and refuses anything outside it.
 */
export class LocalDiskStorage implements StorageProvider {
  readonly driver = "local" as const;
  readonly root: string;

  constructor(dir: string) {
    // turbopackIgnore: the upload root is runtime configuration, not a bundle asset.
    this.root = path.resolve(/* turbopackIgnore: true */ process.cwd(), dir);
  }

  private resolve(key: string): string {
    const target = path.resolve(this.root, key);
    if (!target.startsWith(this.root + path.sep)) throw new Error("Invalid storage key.");
    return target;
  }

  async put(key: string, body: Buffer, _contentType: string): Promise<StoredObject> {
    void _contentType;
    const target = this.resolve(key);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, body, { flag: "wx" });
    return { key, url: this.publicUrl(key) };
  }

  async delete(key: string): Promise<void> {
    try {
      await fs.unlink(this.resolve(key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  publicUrl(key: string): string {
    return `/uploads/${key.split("/").map(encodeURIComponent).join("/")}`;
  }

  /** Used by the uploads route handler. */
  async read(key: string): Promise<Buffer | null> {
    try {
      return await fs.readFile(this.resolve(key));
    } catch {
      return null;
    }
  }
}
