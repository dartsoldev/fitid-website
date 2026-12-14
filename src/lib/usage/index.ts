import "server-only";
import { collections, getDb } from "@/lib/db/mongo";
import { logger } from "@/lib/logger";
import { dayOf } from "@/lib/stores/rules";

/**
 * Daily try-on counts, for the store dashboard and the admin usage page.
 * scope "all" counts every started try-on; "store:<id>" counts those made through a store key.
 */
interface UsageDoc {
  scope: string;
  day: string;
  tryOns: number;
}

export const ALL_SCOPE = "all";
export const storeScope = (storeId: string) => `store:${storeId}`;

/** Count one started try-on. Never throws: a missed count must not stop a try-on. */
export async function recordTryOn(scopes: string[], now = new Date()): Promise<void> {
  try {
    const db = await getDb();
    const day = dayOf(now);
    await Promise.all(
      scopes.map((scope) =>
        db.collection<UsageDoc>(collections.usageDaily).updateOne({ scope, day }, { $inc: { tryOns: 1 } }, { upsert: true }),
      ),
    );
  } catch (error) {
    logger.error("usage_record_failed", { error });
  }
}

/** One entry per day for the last `days` days (oldest first), with 0 for days without use. */
export async function dailyUsage(scope: string, days: number, now = new Date()): Promise<{ day: string; tryOns: number }[]> {
  const db = await getDb();
  const list: string[] = [];
  for (let i = days - 1; i >= 0; i--) list.push(dayOf(new Date(now.getTime() - i * 86_400_000)));
  const docs = await db.collection<UsageDoc>(collections.usageDaily).find({ scope, day: { $in: list } }).toArray();
  const byDay = new Map(docs.map((doc) => [doc.day, doc.tryOns]));
  return list.map((day) => ({ day, tryOns: byDay.get(day) ?? 0 }));
}

/** Try-ons in the calendar month (UTC) that `now` falls in. */
export async function monthUsage(scope: string, now = new Date()): Promise<number> {
  const db = await getDb();
  const month = now.toISOString().slice(0, 7);
  const docs = await db
    .collection<UsageDoc>(collections.usageDaily)
    .find({ scope, day: { $gte: `${month}-01`, $lte: `${month}-31` } })
    .toArray();
  return docs.reduce((sum, doc) => sum + doc.tryOns, 0);
}

/** The busiest stores today, for the admin page. */
export async function topStoresToday(limit = 10, now = new Date()): Promise<{ storeId: string; tryOns: number }[]> {
  const db = await getDb();
  const docs = await db
    .collection<UsageDoc>(collections.usageDaily)
    .find({ day: dayOf(now), scope: { $regex: /^store:/ } })
    .sort({ tryOns: -1 })
    .limit(limit)
    .toArray();
  return docs.map((doc) => ({ storeId: doc.scope.slice("store:".length), tryOns: doc.tryOns }));
}
