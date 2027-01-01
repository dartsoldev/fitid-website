import "server-only";
import { createHash } from "node:crypto";
import { MongoClient, type CreateIndexesOptions, type Db, type IndexSpecification } from "mongodb";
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
  // Not awaited: it must not hold up the first visitor. Errors are logged inside.
  void ensureIndexes(client.db(DB_NAME));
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
  // "Sales after a try-on": a random id per shopper per store, and the orders stores report.
  storeVisitors: "store_visitors",
  storeOrders: "store_orders",
  // Shopper emails a store collected with "Email me this look" (and their marketing consent).
  storeLeads: "store_leads",
  billingEvents: "billing_events",
  apiKeys: "api_keys",
  apiJobs: "api_jobs",
  // Free try-ons made without an account: their pictures get the tryonclick.com badge.
  tryonMarks: "tryon_marks",
  // Pictures started before the click, one slot per visitor (lib/tryon/early.ts).
  tryonEarly: "tryon_early",
} as const;

/** Every index the site needs. Change this list freely: the new version is built once, by itself. */
const INDEXES: [collection: string, keys: IndexSpecification, options?: CreateIndexesOptions][] = [
  [collections.admins, { email: 1 }, { unique: true }],
  [collections.roles, { key: 1 }, { unique: true }],
  [collections.sessions, { tokenHash: 1 }, { unique: true }],
  [collections.sessions, { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  [collections.invitations, { tokenHash: 1 }, { unique: true }],
  [collections.invitations, { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  [collections.passwordResets, { tokenHash: 1 }, { unique: true }],
  [collections.passwordResets, { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  [collections.blogPosts, { slug: 1 }, { unique: true }],
  [collections.blogPosts, { status: 1, publishedAt: -1 }],
  [collections.blogPosts, { status: 1, scheduledAt: 1 }],
  [collections.blogPosts, { title: "text", excerpt: "text" }],
  [collections.blogCategories, { slug: 1 }, { unique: true }],
  [collections.blogTags, { slug: 1 }, { unique: true }],
  [collections.media, { createdAt: -1 }],
  [collections.auditLogs, { createdAt: -1 }],
  [collections.auditLogs, { actorId: 1, createdAt: -1 }],
  [collections.leads, { kind: 1, status: 1, createdAt: -1 }],
  [collections.leads, { kind: 1, email: 1 }],
  [collections.users, { googleSub: 1 }, { unique: true, partialFilterExpression: { googleSub: { $type: "string" } } }],
  [collections.users, { email: 1 }],
  [collections.userSessions, { tokenHash: 1 }, { unique: true }],
  [collections.userSessions, { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  [collections.creditLedger, { userId: 1, createdAt: -1 }],
  [collections.creditLedger, { ref: 1 }, { unique: true, partialFilterExpression: { ref: { $type: "string" } } }],
  [collections.stores, { ownerId: 1, createdAt: -1 }],
  [collections.stores, { key: 1 }, { unique: true }],
  [collections.stores, { stripeSubscriptionId: 1 }, { sparse: true }],
  [collections.stores, { shopifyShop: 1 }, { unique: true, partialFilterExpression: { shopifyShop: { $type: "string" } } }],
  [collections.usageDaily, { scope: 1, day: 1 }, { unique: true }],
  [collections.storeVisitors, { storeId: 1, visitor: 1 }, { unique: true }],
  [collections.storeVisitors, { storeId: 1, lastSeen: -1 }],
  // A shopper not seen for 90 days is forgotten; orders are kept for 13 months.
  [collections.storeVisitors, { lastSeen: 1 }, { expireAfterSeconds: 90 * 86_400 }],
  [collections.storeOrders, { storeId: 1, orderId: 1 }, { unique: true }],
  [collections.storeOrders, { storeId: 1, at: -1 }],
  [collections.storeOrders, { at: 1 }, { expireAfterSeconds: 395 * 86_400 }],
  [collections.storeLeads, { storeId: 1, email: 1 }, { unique: true }],
  [collections.storeLeads, { storeId: 1, createdAt: -1 }],
  [collections.billingEvents, { eventId: 1 }, { unique: true }],
  [collections.apiKeys, { hash: 1 }, { unique: true }],
  [collections.apiKeys, { ownerId: 1, createdAt: 1 }],
  [collections.apiJobs, { ownerId: 1 }],
  [collections.apiJobs, { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  [collections.tryonMarks, { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  [collections.tryonEarly, { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  [collections.tryonEarly, { ticketHash: 1 }, { unique: true, partialFilterExpression: { ticketHash: { $type: "string" } } }],
];

interface IndexMarker {
  _id: string;
  version: string;
}

/**
 * Build the indexes, but only when the list above has changed since they were last built.
 *
 * Every fresh server used to send all of these (more than 30 calls to a far-away database), which
 * made the first visitor after a quiet time wait. Now it is one small lookup.
 */
async function ensureIndexes(db: Db): Promise<void> {
  try {
    const version = createHash("sha256").update(JSON.stringify(INDEXES)).digest("hex").slice(0, 16);
    const markers = db.collection<IndexMarker>("site_meta");
    if ((await markers.findOne({ _id: "indexes" }))?.version === version) return;
    // allSettled: one index that cannot be built (for example because of old data) is logged,
    // and must never stop the whole site from reaching the database.
    const results = await Promise.allSettled(INDEXES.map(([name, keys, options]) => db.collection(name).createIndex(keys, options)));
    results.forEach((result, index) => {
      if (result.status === "rejected") logger.error("db_index_failed", { collection: INDEXES[index]![0], error: result.reason });
    });
    // After a failure there is no marker, so the next server tries again.
    if (results.every((result) => result.status === "fulfilled")) {
      await markers.updateOne({ _id: "indexes" }, { $set: { version } }, { upsert: true });
    }
  } catch (error) {
    logger.error("db_index_failed", { error });
  }
}
