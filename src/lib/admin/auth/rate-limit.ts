import "server-only";
import type { UpdateFilter } from "mongodb";
import { RateLimitError } from "./errors";

/**
 * Rate limiting architecture.
 *
 * `RateLimiter` is the contract. Two implementations:
 *  - MemoryRateLimiter: per-process, used in development.
 *  - MongoRateLimiter: shared sliding window in the `rate_limits` collection,
 *    used automatically in production so limits hold across instances.
 * Swap in Redis/Upstash by implementing the same interface if traffic grows.
 */
export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  hit(key: string, limit: number, windowMs: number): Promise<RateLimitResult>;
  reset(key: string): Promise<void>;
}

class MemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, number[]>();
  private lastSweep = Date.now();

  async hit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    this.sweep(now, windowMs);
    const stamps = (this.buckets.get(key) ?? []).filter((t) => now - t < windowMs);
    if (stamps.length >= limit) {
      this.buckets.set(key, stamps);
      return { ok: false, remaining: 0, retryAfterSeconds: Math.max(1, Math.ceil((stamps[0] + windowMs - now) / 1000)) };
    }
    stamps.push(now);
    this.buckets.set(key, stamps);
    return { ok: true, remaining: limit - stamps.length, retryAfterSeconds: 0 };
  }

  async reset(key: string): Promise<void> {
    this.buckets.delete(key);
  }

  private sweep(now: number, windowMs: number) {
    if (now - this.lastSweep < 60_000) return;
    this.lastSweep = now;
    for (const [key, stamps] of this.buckets) {
      const live = stamps.filter((t) => now - t < windowMs);
      if (live.length === 0) this.buckets.delete(key);
      else this.buckets.set(key, live);
    }
  }
}

interface RateLimitDoc {
  _id: string;
  stamps: Date[];
  updatedAt: Date;
}

/** Shared sliding window backed by MongoDB (one document per key). */
class MongoRateLimiter implements RateLimiter {
  private indexEnsured = false;

  private async collection() {
    const { getDb } = await import("@/lib/db/mongo");
    const col = (await getDb()).collection<RateLimitDoc>("rate_limits");
    if (!this.indexEnsured) {
      this.indexEnsured = true;
      await col.createIndex({ updatedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 }).catch(() => undefined);
    }
    return col;
  }

  async hit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
    const col = await this.collection();
    const now = new Date();
    const windowStart = new Date(now.getTime() - windowMs);
    // Drop stale stamps, then read the live count.
    const prune = { $pull: { stamps: { $lt: windowStart } }, $set: { updatedAt: now } } as UpdateFilter<RateLimitDoc>;
    await col.updateOne({ _id: key }, prune, { upsert: true });
    const current = await col.findOne({ _id: key }, { projection: { stamps: 1 } });
    const stamps = current?.stamps ?? [];
    if (stamps.length >= limit) {
      const oldest = stamps[0]?.getTime() ?? now.getTime();
      return { ok: false, remaining: 0, retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now.getTime()) / 1000)) };
    }
    await col.updateOne({ _id: key }, { $push: { stamps: now }, $set: { updatedAt: now } });
    return { ok: true, remaining: limit - stamps.length - 1, retryAfterSeconds: 0 };
  }

  async reset(key: string): Promise<void> {
    const col = await this.collection();
    await col.deleteOne({ _id: key });
  }
}

function createLimiter(): RateLimiter {
  const shared = process.env.RATE_LIMIT_STORE === "mongo" || (process.env.NODE_ENV === "production" && Boolean(process.env.MONGODB_URI));
  return shared ? new MongoRateLimiter() : new MemoryRateLimiter();
}

const globalRef = globalThis as unknown as { __fitidRateLimiter?: RateLimiter };
export const rateLimiter: RateLimiter = (globalRef.__fitidRateLimiter ??= createLimiter());

/** Policies applied to sensitive endpoints. */
export const RATE_LIMITS = {
  loginPerIp: { limit: 20, windowMs: 15 * 60 * 1000 },
  loginPerEmail: { limit: 8, windowMs: 15 * 60 * 1000 },
  resetRequestPerIp: { limit: 5, windowMs: 60 * 60 * 1000 },
  tokenAttemptPerIp: { limit: 10, windowMs: 15 * 60 * 1000 },
  adminMutationPerIp: { limit: 240, windowMs: 60 * 1000 },
  uploadPerIp: { limit: 40, windowMs: 10 * 60 * 1000 },
  publicFormPerIp: { limit: 6, windowMs: 10 * 60 * 1000 },
} as const;

export async function enforceRateLimit(key: string, policy: { limit: number; windowMs: number }): Promise<void> {
  const result = await rateLimiter.hit(key, policy.limit, policy.windowMs);
  if (!result.ok) throw new RateLimitError(result.retryAfterSeconds);
}

/** Account lockout after repeated failed logins (persisted on the admin doc). */
export const LOCKOUT = { maxFailures: 5, durationMs: 15 * 60 * 1000 } as const;
