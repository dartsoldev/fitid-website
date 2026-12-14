import "server-only";
import { createHash, createHmac } from "node:crypto";
import type { StorageProvider, StoredObject } from "./index";

/**
 * Minimal S3-compatible client (PUT/DELETE object) with AWS Signature V4.
 * Works with AWS S3, Cloudflare R2 and MinIO without pulling in the AWS SDK.
 */
export interface S3Config {
  endpoint: string; // e.g. https://<account>.r2.cloudflarestorage.com or https://s3.eu-west-1.amazonaws.com
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string; // e.g. https://media.tryonclick.com
  forcePathStyle: boolean;
}

const EMPTY_HASH = createHash("sha256").update("").digest("hex");

function sha256Hex(data: Buffer | string): string {
  return createHash("sha256").update(data).digest("hex");
}

function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

function encodePath(key: string): string {
  return key
    .split("/")
    .map((segment) => encodeURIComponent(segment).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`))
    .join("/");
}

export class S3CompatibleStorage implements StorageProvider {
  readonly driver = "s3" as const;

  constructor(private readonly config: S3Config) {}

  private objectUrl(key: string): URL {
    const base = new URL(this.config.endpoint);
    if (this.config.forcePathStyle) {
      base.pathname = `/${this.config.bucket}/${encodePath(key)}`;
    } else {
      base.hostname = `${this.config.bucket}.${base.hostname}`;
      base.pathname = `/${encodePath(key)}`;
    }
    return base;
  }

  private async request(method: "PUT" | "DELETE", key: string, body?: Buffer, contentType?: string): Promise<void> {
    const url = this.objectUrl(key);
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ""); // YYYYMMDDTHHMMSSZ
    const dateStamp = amzDate.slice(0, 8);
    const payloadHash = body ? sha256Hex(body) : EMPTY_HASH;

    const headers: Record<string, string> = {
      host: url.host,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    };
    if (contentType) headers["content-type"] = contentType;

    const signedHeaderNames = Object.keys(headers).sort();
    const canonicalHeaders = signedHeaderNames.map((h) => `${h}:${headers[h].trim()}\n`).join("");
    const signedHeaders = signedHeaderNames.join(";");
    const canonicalRequest = [method, url.pathname, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");

    const scope = `${dateStamp}/${this.config.region}/s3/aws4_request`;
    const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256Hex(canonicalRequest)].join("\n");
    const kDate = hmac(`AWS4${this.config.secretAccessKey}`, dateStamp);
    const kRegion = hmac(kDate, this.config.region);
    const kService = hmac(kRegion, "s3");
    const kSigning = hmac(kService, "aws4_request");
    const signature = createHmac("sha256", kSigning).update(stringToSign).digest("hex");

    const authorization = `AWS4-HMAC-SHA256 Credential=${this.config.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

    const response = await fetch(url, {
      method,
      headers: { ...headers, authorization },
      body: body ? new Uint8Array(body) : undefined,
    });
    if (!response.ok && !(method === "DELETE" && response.status === 404)) {
      const text = await response.text().catch(() => "");
      throw new Error(`S3 ${method} failed (${response.status}): ${text.slice(0, 200)}`);
    }
  }

  async put(key: string, body: Buffer, contentType: string): Promise<StoredObject> {
    await this.request("PUT", key, body, contentType);
    return { key, url: this.publicUrl(key) };
  }

  async delete(key: string): Promise<void> {
    await this.request("DELETE", key);
  }

  publicUrl(key: string): string {
    return `${this.config.publicBaseUrl.replace(/\/+$/, "")}/${encodePath(key)}`;
  }
}
