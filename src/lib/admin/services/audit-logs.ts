import "server-only";
import type { Filter } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import type { AuditLogDoc } from "../types";

export interface AuditLogView {
  id: string;
  action: string;
  actorEmail: string | null;
  resourceType: string | null;
  resourceId: string | null;
  metadata: Record<string, unknown>;
  ip: string | null;
  createdAt: string;
}

export interface AuditListResult {
  items: AuditLogView[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  actions: string[];
}

export async function listAuditLogs(query: { action: string; actor: string; page: number; pageSize: number }): Promise<AuditListResult> {
  const db = await getDb();
  const col = db.collection<AuditLogDoc>(collections.auditLogs);
  const filter: Filter<AuditLogDoc> = {};
  if (query.action) filter.action = query.action;
  if (query.actor) {
    const escaped = query.actor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.actorEmail = { $regex: escaped, $options: "i" };
  }
  const [total, docs, actions] = await Promise.all([
    col.countDocuments(filter),
    col.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.pageSize).limit(query.pageSize).toArray(),
    col.distinct("action"),
  ]);
  return {
    items: docs.map((d) => ({
      id: d._id.toString(),
      action: d.action,
      actorEmail: d.actorEmail,
      resourceType: d.resourceType,
      resourceId: d.resourceId,
      metadata: d.metadata,
      ip: d.ip,
      createdAt: d.createdAt.toISOString(),
    })),
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    actions: actions.sort(),
  };
}
