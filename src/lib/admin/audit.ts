import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { logger } from "@/lib/logger";
import type { AuditLogDoc } from "./types";

export type AuditAction =
  | "auth.login"
  | "auth.login_failed"
  | "auth.logout"
  | "auth.locked"
  | "auth.password_reset_requested"
  | "auth.password_reset"
  | "auth.invite_accepted"
  | "blog.create"
  | "blog.update"
  | "blog.publish"
  | "blog.schedule"
  | "blog.unpublish"
  | "blog.archive"
  | "blog.delete"
  | "category.create"
  | "category.update"
  | "category.delete"
  | "media.upload"
  | "media.update"
  | "media.delete"
  | "team.invite"
  | "team.reinvite"
  | "team.update"
  | "team.permissions_changed"
  | "team.disabled"
  | "team.enabled"
  | "team.revoked"
  | "role.create"
  | "role.update"
  | "role.delete"
  | "settings.update"
  | "customer.credits"
  | "customer.blocked"
  | "customer.unblocked"
  | "customer.export"
  | "credits.export"
  | "email_automation.update"
  | "inbox.reply"
  | "inbox.status"
  | "inbox.delete"
  | "inbox.export"
  | "system.bootstrap";

export interface AuditActor {
  id: ObjectId | null;
  email: string | null;
}

/** Keys that must never reach the audit log, whatever a caller passes. */
const REDACTED_KEYS = /password|token|secret|hash|cookie|authorization/i;

function scrub(metadata: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (REDACTED_KEYS.test(key)) continue;
    out[key] = value;
  }
  return out;
}

export async function audit(
  action: AuditAction,
  actor: AuditActor,
  options: {
    resourceType?: string;
    resourceId?: string | ObjectId;
    metadata?: Record<string, unknown>;
    ip?: string | null;
  } = {},
): Promise<void> {
  try {
    const db = await getDb();
    const doc: Omit<AuditLogDoc, "_id"> = {
      actorId: actor.id,
      actorEmail: actor.email,
      action,
      resourceType: options.resourceType ?? null,
      resourceId: options.resourceId ? String(options.resourceId) : null,
      metadata: scrub(options.metadata ?? {}),
      ip: options.ip ?? null,
      createdAt: new Date(),
    };
    await db.collection<Omit<AuditLogDoc, "_id">>(collections.auditLogs).insertOne(doc);
  } catch (error) {
    // Auditing must never break the primary action, but the failure is loud.
    logger.error("audit_write_failed", { action, error });
  }
}
