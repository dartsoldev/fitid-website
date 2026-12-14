import "server-only";
import { ObjectId, type Filter } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import type { LeadDoc, LeadReply, LeadStatus } from "@/lib/repositories/leads";

export const LEAD_STATUSES: LeadStatus[] = ["new", "read", "replied", "archived"];

export interface LeadView {
  id: string;
  kind: "contact" | "waitlist";
  email: string;
  name: string | null;
  topic: string | null;
  message: string | null;
  audience: string | null;
  context: string | null;
  source: string | null;
  status: LeadStatus;
  replies: { body: string; adminEmail: string; sentAt: string; delivered: boolean }[];
  autoReplySent: boolean;
  teamAlertSent: boolean;
  createdAt: string;
}

function toView(doc: LeadDoc): LeadView {
  return {
    id: doc._id.toString(),
    kind: doc.kind,
    email: doc.email,
    name: doc.name ?? null,
    topic: doc.topic ?? null,
    message: doc.message ?? null,
    audience: doc.audience ?? null,
    context: doc.context ?? null,
    source: doc.source ?? null,
    status: doc.status,
    replies: (doc.replies ?? []).map((r) => ({ body: r.body, adminEmail: r.adminEmail, sentAt: r.sentAt.toISOString(), delivered: r.delivered })),
    autoReplySent: Boolean(doc.autoReplySent),
    teamAlertSent: Boolean(doc.teamAlertSent),
    createdAt: doc.createdAt.toISOString(),
  };
}

function searchFilter(q: string): Filter<LeadDoc> {
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rx = { $regex: escaped, $options: "i" };
  return { $or: [{ email: rx }, { name: rx }, { message: rx }, { context: rx }] };
}

export interface LeadListResult {
  items: LeadView[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  counts: Record<LeadStatus, number>;
}

export async function listLeads(query: { kind: "contact" | "waitlist"; status: string; q: string; page: number; pageSize: number }): Promise<LeadListResult> {
  const db = await getDb();
  const col = db.collection<LeadDoc>(collections.leads);
  const filter: Filter<LeadDoc> = { kind: query.kind };
  if (LEAD_STATUSES.includes(query.status as LeadStatus)) filter.status = query.status as LeadStatus;
  else if (query.kind === "contact") filter.status = { $ne: "archived" };
  if (query.q) Object.assign(filter, searchFilter(query.q));

  const [total, docs, grouped] = await Promise.all([
    col.countDocuments(filter),
    col.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.pageSize).limit(query.pageSize).toArray(),
    col.aggregate<{ _id: LeadStatus; n: number }>([{ $match: { kind: query.kind } }, { $group: { _id: "$status", n: { $sum: 1 } } }]).toArray(),
  ]);
  const counts: Record<LeadStatus, number> = { new: 0, read: 0, replied: 0, archived: 0 };
  for (const row of grouped) if (row._id in counts) counts[row._id] = row.n;
  return { items: docs.map(toView), total, page: query.page, pageSize: query.pageSize, totalPages: Math.max(1, Math.ceil(total / query.pageSize)), counts };
}

export async function getLead(id: string): Promise<LeadView | null> {
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  const doc = await db.collection<LeadDoc>(collections.leads).findOne({ _id: new ObjectId(id) });
  return doc ? toView(doc) : null;
}

export async function setLeadStatus(id: string, status: LeadStatus, onlyIfStatus?: LeadStatus): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  const db = await getDb();
  const filter: Filter<LeadDoc> = { _id: new ObjectId(id) };
  if (onlyIfStatus) filter.status = onlyIfStatus;
  const result = await db.collection<LeadDoc>(collections.leads).updateOne(filter, { $set: { status, updatedAt: new Date() } });
  return result.matchedCount === 1;
}

export async function addLeadReply(id: string, reply: LeadReply): Promise<void> {
  const db = await getDb();
  await db.collection<LeadDoc>(collections.leads).updateOne(
    { _id: new ObjectId(id) },
    { $push: { replies: reply }, $set: { updatedAt: new Date(), ...(reply.delivered ? { status: "replied" as const } : {}) } },
  );
}

export async function deleteLead(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  const db = await getDb();
  const result = await db.collection<LeadDoc>(collections.leads).deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount === 1;
}

/** Every subscriber, newest first, for the CSV download. */
export async function allSubscribers(limit = 20_000): Promise<LeadView[]> {
  const db = await getDb();
  const docs = await db.collection<LeadDoc>(collections.leads).find({ kind: "waitlist" }).sort({ createdAt: -1 }).limit(limit).toArray();
  return docs.map(toView);
}

/** Spreadsheet-safe CSV cell: quoted, and never starting with a formula character. */
export function csvCell(value: string | null | undefined): string {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}
