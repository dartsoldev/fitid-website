import "server-only";
import { ObjectId, type Filter } from "mongodb";
import { creditHistory, type CreditLedgerDoc, type CreditReason } from "@/lib/credits";
import { collections, getDb } from "@/lib/db/mongo";
import type { UserDoc } from "@/lib/users/session";

export interface CustomerView {
  id: string;
  name: string;
  email: string;
  status: "active" | "blocked";
  credits: number;
  /** Credits spent on try-ons, less the ones given back for failed pictures. */
  used: number;
  bought: number;
  /** Got the welcome credits when the account was made. */
  gotBonus: boolean;
  createdAt: string;
  lastLoginAt: string;
}

async function totals(ids: ObjectId[]): Promise<Map<string, { used: number; bought: number; gotBonus: boolean }>> {
  const rows = await (await getDb())
    .collection(collections.creditLedger)
    .aggregate<{ _id: { userId: ObjectId; reason: CreditReason }; total: number }>([
      { $match: { userId: { $in: ids }, reason: { $in: ["tryon", "refund_failed_tryon", "purchase", "signup_bonus"] } } },
      { $group: { _id: { userId: "$userId", reason: "$reason" }, total: { $sum: "$amount" } } },
    ])
    .toArray();
  const out = new Map<string, { used: number; bought: number; gotBonus: boolean }>();
  for (const row of rows) {
    const key = row._id.userId.toHexString();
    const entry = out.get(key) ?? { used: 0, bought: 0, gotBonus: false };
    if (row._id.reason === "purchase") entry.bought += row.total;
    else if (row._id.reason === "signup_bonus") entry.gotBonus = row.total > 0;
    else entry.used -= row.total;
    out.set(key, entry);
  }
  return out;
}

async function toViews(users: UserDoc[]): Promise<CustomerView[]> {
  const sums = await totals(users.map((u) => u._id));
  return users.map((u) => {
    const sum = sums.get(u._id.toHexString());
    return {
      id: u._id.toHexString(),
      name: u.name,
      email: u.email,
      status: u.status,
      credits: Math.max(0, u.credits ?? 0),
      used: Math.max(0, sum?.used ?? 0),
      bought: sum?.bought ?? 0,
      gotBonus: sum?.gotBonus ?? false,
      createdAt: u.createdAt.toISOString(),
      lastLoginAt: u.lastLoginAt.toISOString(),
    };
  });
}

/** Which customers the list shows. "low" uses the running-low number from Admin → Settings. */
export type CustomerShow = "all" | "low" | "none" | "blocked";
export const CUSTOMER_SHOW: { value: CustomerShow; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "low", label: "Running low" },
  { value: "none", label: "No credits left" },
  { value: "blocked", label: "Blocked" },
];

export function readShow(value: unknown): CustomerShow {
  return CUSTOMER_SHOW.some((option) => option.value === value) ? (value as CustomerShow) : "all";
}

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function customerFilter(query: { q: string; show?: CustomerShow; lowAt?: number }): Filter<UserDoc> {
  const parts: Filter<UserDoc>[] = [];
  if (query.q) {
    const rx = { $regex: escapeRegex(query.q), $options: "i" };
    parts.push({ $or: [{ email: rx }, { name: rx }] });
  }
  if (query.show === "low") parts.push({ credits: { $gt: 0, $lte: query.lowAt ?? 5 } });
  if (query.show === "none") parts.push({ $or: [{ credits: { $exists: false } }, { credits: { $lte: 0 } }] });
  if (query.show === "blocked") parts.push({ status: "blocked" });
  return parts.length === 0 ? {} : parts.length === 1 ? parts[0]! : { $and: parts };
}

export async function listCustomers(query: { q: string; page: number; pageSize: number; show?: CustomerShow; lowAt?: number }) {
  const col = (await getDb()).collection<UserDoc>(collections.users);
  const filter = customerFilter(query);
  const [total, users] = await Promise.all([
    col.countDocuments(filter),
    col.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.pageSize).limit(query.pageSize).toArray(),
  ]);
  return { items: await toViews(users), total, page: query.page, pageSize: query.pageSize, totalPages: Math.max(1, Math.ceil(total / query.pageSize)) };
}

/** Everyone matching the search, for the CSV download. Read in batches so a big list stays light. */
export async function exportCustomers(query: { q: string; show?: CustomerShow; lowAt?: number }, limit = 50_000): Promise<CustomerView[]> {
  const col = (await getDb()).collection<UserDoc>(collections.users);
  const users = await col.find(customerFilter(query)).sort({ createdAt: -1 }).limit(limit).toArray();
  const out: CustomerView[] = [];
  for (let i = 0; i < users.length; i += 1000) out.push(...(await toViews(users.slice(i, i + 1000))));
  return out;
}

export interface CreditEntryView {
  id: string;
  customerId: string;
  name: string;
  email: string;
  amount: number;
  reason: CreditReason;
  adminEmail: string | null;
  note: string | null;
  createdAt: string;
}

export const CREDIT_REASONS: CreditReason[] = ["signup_bonus", "tryon", "refund_failed_tryon", "purchase", "admin_adjust"];

export function readReason(value: unknown): CreditReason | "all" {
  return CREDIT_REASONS.includes(value as CreditReason) ? (value as CreditReason) : "all";
}

/** Every credit change across all customers, newest first, with who it belongs to. */
export async function listCreditEntries(query: { q: string; reason: CreditReason | "all"; page: number; pageSize: number }) {
  const db = await getDb();
  const filter: Filter<CreditLedgerDoc> = {};
  if (query.reason !== "all") filter.reason = query.reason;
  if (query.q) {
    const rx = { $regex: escapeRegex(query.q), $options: "i" };
    const ids = await db
      .collection<UserDoc>(collections.users)
      .find({ $or: [{ email: rx }, { name: rx }] }, { projection: { _id: 1 } })
      .limit(500)
      .toArray();
    filter.userId = { $in: ids.map((u) => u._id) };
  }
  const ledger = db.collection<CreditLedgerDoc>(collections.creditLedger);
  const [total, entries] = await Promise.all([
    ledger.countDocuments(filter),
    ledger.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.pageSize).limit(query.pageSize).toArray(),
  ]);
  return {
    items: await withOwners(entries),
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  };
}

async function withOwners(entries: CreditLedgerDoc[]): Promise<CreditEntryView[]> {
  const ids = [...new Set(entries.map((e) => e.userId.toHexString()))].map((id) => new ObjectId(id));
  const owners = new Map(
    (await (await getDb()).collection<UserDoc>(collections.users).find({ _id: { $in: ids } }, { projection: { name: 1, email: 1 } }).toArray()).map((u) => [
      u._id.toHexString(),
      u,
    ]),
  );
  return entries.map((e) => {
    const owner = owners.get(e.userId.toHexString());
    return {
      id: e._id.toHexString(),
      customerId: e.userId.toHexString(),
      name: owner?.name ?? "(deleted account)",
      email: owner?.email ?? "",
      amount: e.amount,
      reason: e.reason,
      adminEmail: e.adminEmail ?? null,
      note: e.note ?? null,
      createdAt: e.createdAt.toISOString(),
    };
  });
}

/** All matching credit changes, for the CSV download. */
export async function exportCreditEntries(query: { q: string; reason: CreditReason | "all" }, limit = 100_000): Promise<CreditEntryView[]> {
  const first = await listCreditEntries({ ...query, page: 1, pageSize: limit });
  return first.items;
}

export interface CustomerStats {
  total: number;
  today: number;
  week: number;
  /** Signed in during the last 7 days. */
  activeWeek: number;
  /** Accounts that got the welcome credits, and how many credits that was. */
  bonusAccounts: number;
  bonusCredits: number;
  /** Credits spent on try-ons (less refunds), all time and in the last 7 days. */
  creditsUsed: number;
  creditsUsedWeek: number;
}

/** The numbers at the top of the Customers page. Days are counted in UTC. */
export async function customerStats(now = new Date()): Promise<CustomerStats> {
  const db = await getDb();
  const users = db.collection<UserDoc>(collections.users);
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const [total, today, week, activeWeek, ledger] = await Promise.all([
    users.countDocuments(),
    users.countDocuments({ createdAt: { $gte: dayStart } }),
    users.countDocuments({ createdAt: { $gte: weekAgo } }),
    users.countDocuments({ lastLoginAt: { $gte: weekAgo } }),
    db
      .collection(collections.creditLedger)
      .aggregate<{ _id: CreditReason; total: number; count: number; week: number }>([
        { $match: { reason: { $in: ["signup_bonus", "tryon", "refund_failed_tryon"] } } },
        {
          $group: {
            _id: "$reason",
            total: { $sum: "$amount" },
            count: { $sum: 1 },
            week: { $sum: { $cond: [{ $gte: ["$createdAt", weekAgo] }, "$amount", 0] } },
          },
        },
      ])
      .toArray(),
  ]);
  const by = (reason: CreditReason) => ledger.find((row) => row._id === reason);
  const spent = (field: "total" | "week") => -((by("tryon")?.[field] ?? 0) + (by("refund_failed_tryon")?.[field] ?? 0));
  return {
    total,
    today,
    week,
    activeWeek,
    bonusAccounts: by("signup_bonus")?.count ?? 0,
    bonusCredits: by("signup_bonus")?.total ?? 0,
    creditsUsed: Math.max(0, spent("total")),
    creditsUsedWeek: Math.max(0, spent("week")),
  };
}

export async function getCustomer(id: string): Promise<CustomerView | null> {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const user = await (await getDb()).collection<UserDoc>(collections.users).findOne({ _id: new ObjectId(id) });
  return user ? (await toViews([user]))[0]! : null;
}

export async function customerHistory(id: string) {
  return (await creditHistory(new ObjectId(id), 50)).map((entry) => ({
    id: entry._id.toHexString(),
    amount: entry.amount,
    reason: entry.reason,
    adminEmail: entry.adminEmail ?? null,
    note: entry.note ?? null,
    createdAt: entry.createdAt.toISOString(),
  }));
}

/** Blocking also signs the customer out everywhere. */
export async function setCustomerBlocked(id: string, blocked: boolean): Promise<boolean> {
  if (!/^[a-f0-9]{24}$/.test(id)) return false;
  const db = await getDb();
  const _id = new ObjectId(id);
  const result = await db.collection<UserDoc>(collections.users).updateOne({ _id }, { $set: { status: blocked ? "blocked" : "active" } });
  if (blocked) await db.collection(collections.userSessions).deleteMany({ userId: _id });
  return result.matchedCount === 1;
}
