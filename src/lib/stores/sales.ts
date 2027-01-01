import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { looksLikeStoreKey, originMatchesDomains } from "./rules";
import { attributeOrder, MAX_PAGES, SALES_WINDOW_DAYS, type SalesNumbers } from "./sales-rules";

export * from "./sales-rules";

/** One shopper at one store: seen when, and what they tried on. */
interface VisitorDoc {
  storeId: ObjectId;
  visitor: string;
  firstSeen: Date;
  lastSeen: Date;
  triedAt?: Date;
  triedPages?: string[];
}

interface OrderDoc {
  storeId: ObjectId;
  orderId: string;
  visitor: string | null;
  totalCents: number;
  currency: string;
  products: string[];
  afterTryOn: boolean;
  triedProduct: boolean;
  at: Date;
}

async function visitors() {
  return (await getDb()).collection<VisitorDoc>(collections.storeVisitors);
}

async function orders() {
  return (await getDb()).collection<OrderDoc>(collections.storeOrders);
}

/**
 * The store behind a key, if the message really comes from one of its own web addresses.
 * Visits and orders are reported by the shopper's browser, so this is the check that they are
 * reported from the store's website and not from anywhere else.
 */
export async function storeForEvent(key: unknown, origin: string | null): Promise<ObjectId | null> {
  if (!looksLikeStoreKey(key) || !origin) return null;
  const store = await (await getDb()).collection<{ _id: ObjectId; domains: string[]; status: string }>(collections.stores).findOne({ key }, { projection: { domains: 1, status: 1 } });
  if (!store || store.status !== "active" || !originMatchesDomains(origin, store.domains)) return null;
  return store._id;
}

export async function recordVisit(storeId: ObjectId, visitor: string, now = new Date()): Promise<void> {
  await (await visitors()).updateOne({ storeId, visitor }, { $set: { lastSeen: now }, $setOnInsert: { firstSeen: now } }, { upsert: true });
}

/** Called by the try-on server after a store try-on started (so it cannot be faked from the page). */
export async function recordStoreTryOn(storeId: string, visitor: string, page: string | null, now = new Date()): Promise<void> {
  if (!/^[a-f0-9]{24}$/.test(storeId)) return;
  const id = new ObjectId(storeId);
  const col = await visitors();
  await col.updateOne({ storeId: id, visitor }, { $set: { lastSeen: now, triedAt: now }, $setOnInsert: { firstSeen: now } }, { upsert: true });
  if (page) {
    // Newest last, no repeats, at most MAX_PAGES.
    await col.updateOne({ storeId: id, visitor }, { $pull: { triedPages: page } });
    await col.updateOne({ storeId: id, visitor }, { $push: { triedPages: { $each: [page], $slice: -MAX_PAGES } } });
  }
}

/** The thank-you page reported an order. The same order number is only counted once. */
export async function recordOrder(
  storeId: ObjectId,
  input: { orderId: string; visitor: string | null; totalCents: number; currency: string; products: string[] },
  now = new Date(),
): Promise<"saved" | "duplicate"> {
  const memory = input.visitor ? await (await visitors()).findOne({ storeId, visitor: input.visitor }) : null;
  const credit = attributeOrder(memory, now, input.products);
  try {
    await (await orders()).insertOne({ storeId, ...input, ...credit, at: now });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return "duplicate";
    throw error;
  }
  if (input.visitor) await recordVisit(storeId, input.visitor, now);
  return "saved";
}

/** The dashboard's numbers for the last SALES_WINDOW_DAYS days. */
export async function salesNumbers(storeId: ObjectId, now = new Date()): Promise<SalesNumbers> {
  const since = new Date(now.getTime() - SALES_WINDOW_DAYS * 86_400_000);
  const [visitorCol, orderCol] = await Promise.all([visitors(), orders()]);
  const [seen, tried, summary, revenue] = await Promise.all([
    visitorCol.countDocuments({ storeId, lastSeen: { $gte: since } }),
    visitorCol.countDocuments({ storeId, triedAt: { $gte: since } }),
    orderCol
      .aggregate<{ orders: number; after: number; triedProduct: number; buyersAfter: (string | null)[]; buyersWithout: (string | null)[] }>([
        { $match: { storeId, at: { $gte: since } } },
        {
          $group: {
            _id: null,
            orders: { $sum: 1 },
            after: { $sum: { $cond: ["$afterTryOn", 1, 0] } },
            triedProduct: { $sum: { $cond: ["$triedProduct", 1, 0] } },
            buyersAfter: { $addToSet: { $cond: ["$afterTryOn", "$visitor", null] } },
            buyersWithout: { $addToSet: { $cond: ["$afterTryOn", null, "$visitor"] } },
          },
        },
      ])
      .toArray(),
    orderCol
      .aggregate<{ _id: string; cents: number }>([
        { $match: { storeId, at: { $gte: since }, afterTryOn: true } },
        { $group: { _id: "$currency", cents: { $sum: "$totalCents" } } },
        { $sort: { cents: -1 } },
      ])
      .toArray(),
  ]);
  const totals = summary[0];
  const count = (list: (string | null)[] | undefined) => (list ?? []).filter(Boolean).length;
  return {
    visitors: seen,
    triedVisitors: tried,
    orders: totals?.orders ?? 0,
    ordersAfterTryOn: totals?.after ?? 0,
    ordersWithTriedProduct: totals?.triedProduct ?? 0,
    buyersAfterTryOn: count(totals?.buyersAfter),
    buyersWithoutTryOn: count(totals?.buyersWithout),
    revenueAfterTryOn: revenue.map((row) => ({ currency: row._id, cents: row.cents })),
  };
}

/** When a store is deleted (Shopify's shop/redact), its shopper and order records go too. */
export async function deleteStoreSales(storeId: ObjectId): Promise<void> {
  await Promise.all([(await visitors()).deleteMany({ storeId }), (await orders()).deleteMany({ storeId })]);
}
