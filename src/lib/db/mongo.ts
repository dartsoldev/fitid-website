import "server-only";
import { MongoClient, type Db } from "mongodb";
import path from "node:path";
import fs from "node:fs";
import { logger } from "@/lib/logger";

/**
 * MongoDB connection singleton.
 *
 * - Production: MONGODB_URI is required.
 * - Development/test without MONGODB_URI: starts an embedded MongoDB
 *   (mongodb-memory-server) with an on-disk data path so content survives
 *   restarts. This keeps `npm run dev` zero-config.
 *
 * All data access goes through `getDb()`; nothing else imports the driver.
 */

const DB_NAME = process.env.MONGODB_DB?.trim() || "fitid";
const EMBEDDED_PORT = 27117;

async function isReachable(uri: string): Promise<boolean> {
  const probe = new MongoClient(uri, { serverSelectionTimeoutMS: 800, connectTimeoutMS: 800 });
  try {
    await probe.connect();
    await probe.db("admin").command({ ping: 1 });
    return true;
  } catch {
    return false;
  } finally {
    await probe.close().catch(() => undefined);
  }
}

interface GlobalMongo {
  clientPromise?: Promise<MongoClient>;
  memoryServerUri?: Promise<string>;
}

const globalMongo = globalThis as unknown as { __fitidMongo?: GlobalMongo };
const state: GlobalMongo = (globalMongo.__fitidMongo ??= {});

async function resolveUri(): Promise<string> {
  const configured = process.env.MONGODB_URI?.trim();
  if (configured) return configured;

  if (process.env.NODE_ENV === "production") {
    throw new Error("MONGODB_URI is required in production.");
  }

  // Embedded MongoDB for local development (persisted under .data/mongo).
  // If another local process (e.g. `next dev` while running a seed script)
  // already started it, reuse that instance instead of starting a second one.
  state.memoryServerUri ??= (async () => {
    const localUri = `mongodb://127.0.0.1:${EMBEDDED_PORT}/`;
    if (await isReachable(localUri)) {
      logger.info("db_embedded_reused", { uri: localUri });
      return localUri;
    }
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    // turbopackIgnore: runtime data directory, never a bundle asset.
    const dbPath = path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "mongo");
    fs.mkdirSync(dbPath, { recursive: true });
    const server = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: "wiredTiger", port: EMBEDDED_PORT },
    });
    logger.info("db_embedded_started", { uri: server.getUri(), dbPath });
    return server.getUri();
  })();
  return state.memoryServerUri;
}

async function createClient(): Promise<MongoClient> {
  const uri = await resolveUri();
  const client = new MongoClient(uri, { maxPoolSize: 10 });
  await client.connect();
  // Later, not now: about 30 index checks would compete with the first visitor's own requests
  // on a fresh server. The indexes already exist on the live database; failures are logged inside.
  setTimeout(() => void ensureIndexes(client.db(DB_NAME)), 10_000).unref();
  return client;
}

export async function getClient(): Promise<MongoClient> {
  state.clientPromise ??= createClient().catch((error) => {
    state.clientPromise = undefined;
    throw error;
  });
  return state.clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  return client.db(DB_NAME);
}

/** Collection names — single source of truth. */
export const collections = {
  admins: "admins",
  roles: "roles",
  sessions: "admin_sessions",
  invitations: "admin_invitations",
  passwordResets: "admin_password_resets",
  blogPosts: "blog_posts",
  blogCategories: "blog_categories",
  blogTags: "blog_tags",
  media: "media",
  auditLogs: "audit_logs",
  seoSettings: "seo_settings",
  // Website shopper accounts. Not "users": that collection belongs to the mobile app's backend
  // (same database, different fields), so the website keeps its own.
  users: "site_users",
  leads: "leads",
  userSessions: "site_user_sessions",
  creditLedger: "credit_ledger",
  stores: "stores",
  usageDaily: "usage_daily",
  billingEvents: "billing_events",
} as const;

let indexesEnsured = false;

async function ensureIndexes(db: Db): Promise<void> {
  if (indexesEnsured) return;
  indexesEnsured = true;
  // allSettled: one index that cannot be built (for example because of old data) is logged,
  // and must never stop the whole site from reaching the database.
  const results = await Promise.allSettled([
    db.collection(collections.admins).createIndex({ email: 1 }, { unique: true }),
    db.collection(collections.roles).createIndex({ key: 1 }, { unique: true }),
    db.collection(collections.sessions).createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection(collections.sessions).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection(collections.invitations).createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection(collections.invitations).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection(collections.passwordResets).createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection(collections.passwordResets).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection(collections.blogPosts).createIndex({ slug: 1 }, { unique: true }),
    db.collection(collections.blogPosts).createIndex({ status: 1, publishedAt: -1 }),
    db.collection(collections.blogPosts).createIndex({ status: 1, scheduledAt: 1 }),
    db.collection(collections.blogPosts).createIndex({ title: "text", excerpt: "text" }),
    db.collection(collections.blogCategories).createIndex({ slug: 1 }, { unique: true }),
    db.collection(collections.blogTags).createIndex({ slug: 1 }, { unique: true }),
    db.collection(collections.media).createIndex({ createdAt: -1 }),
    db.collection(collections.auditLogs).createIndex({ createdAt: -1 }),
    db.collection(collections.auditLogs).createIndex({ actorId: 1, createdAt: -1 }),
    db.collection(collections.leads).createIndex({ kind: 1, status: 1, createdAt: -1 }),
    db.collection(collections.leads).createIndex({ kind: 1, email: 1 }),
    db.collection(collections.users).createIndex(
      { googleSub: 1 },
      { unique: true, partialFilterExpression: { googleSub: { $type: "string" } } },
    ),
    db.collection(collections.users).createIndex({ email: 1 }),
    db.collection(collections.userSessions).createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection(collections.userSessions).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection(collections.creditLedger).createIndex({ userId: 1, createdAt: -1 }),
    db.collection(collections.creditLedger).createIndex({ ref: 1 }, { unique: true, partialFilterExpression: { ref: { $type: "string" } } }),
    db.collection(collections.stores).createIndex({ ownerId: 1, createdAt: -1 }),
    db.collection(collections.stores).createIndex({ key: 1 }, { unique: true }),
    db.collection(collections.stores).createIndex({ stripeSubscriptionId: 1 }, { sparse: true }),
    db.collection(collections.usageDaily).createIndex({ scope: 1, day: 1 }, { unique: true }),
    db.collection(collections.billingEvents).createIndex({ eventId: 1 }, { unique: true }),
  ]);
  results.forEach((result, index) => {
    if (result.status === "rejected") logger.error("db_index_failed", { index, error: result.reason });
  });
}
