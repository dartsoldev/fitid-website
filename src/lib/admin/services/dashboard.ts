import "server-only";
import { collections, getDb } from "@/lib/db/mongo";
import type { AdminDoc, AuditLogDoc, PostDoc } from "../types";
import { promoteDuePosts } from "./posts";

export interface DashboardData {
  counts: { published: number; drafts: number; scheduled: number; team: number };
  recentActivity: {
    id: string;
    action: string;
    actorEmail: string | null;
    resourceType: string | null;
    resourceId: string | null;
    summary: string;
    createdAt: string;
  }[];
  recentPosts: { id: string; title: string; status: PostDoc["status"]; updatedAt: string }[];
}

function summarize(log: AuditLogDoc): string {
  const title = typeof log.metadata.title === "string" ? log.metadata.title : undefined;
  const email = typeof log.metadata.email === "string" ? log.metadata.email : undefined;
  switch (log.action) {
    case "auth.login":
      return "Signed in";
    case "auth.login_failed":
      return "Failed sign-in attempt";
    case "auth.logout":
      return "Signed out";
    case "blog.create":
      return `Created “${title ?? "post"}”`;
    case "blog.update":
      return `Updated “${title ?? "post"}”`;
    case "blog.publish":
      return `Published “${title ?? "post"}”`;
    case "blog.schedule":
      return `Scheduled “${title ?? "post"}”`;
    case "blog.unpublish":
      return `Unpublished “${title ?? "post"}”`;
    case "blog.archive":
      return `Archived “${title ?? "post"}”`;
    case "blog.delete":
      return `Deleted “${title ?? "post"}”`;
    case "team.invite":
      return `Invited ${email ?? "a team member"}`;
    case "team.permissions_changed":
      return `Changed permissions for ${email ?? "a team member"}`;
    case "team.disabled":
      return `Deactivated ${email ?? "a team member"}`;
    case "team.revoked":
      return `Revoked ${email ?? "a team member"}`;
    case "media.upload":
      return "Uploaded an image";
    case "settings.update":
      return "Updated SEO settings";
    case "system.bootstrap":
      return "Super admin bootstrapped";
    default:
      return log.action.replace(/[._]/g, " ");
  }
}

export async function getDashboardData(): Promise<DashboardData> {
  await promoteDuePosts();
  const db = await getDb();
  const posts = db.collection<PostDoc>(collections.blogPosts);
  const [published, drafts, scheduled, team, logs, recent] = await Promise.all([
    posts.countDocuments({ status: "published" }),
    posts.countDocuments({ status: "draft" }),
    posts.countDocuments({ status: "scheduled" }),
    db.collection<AdminDoc>(collections.admins).countDocuments({ status: { $in: ["active", "invited"] } }),
    db.collection<AuditLogDoc>(collections.auditLogs).find({}).sort({ createdAt: -1 }).limit(12).toArray(),
    posts.find({}).sort({ updatedAt: -1 }).limit(6).project<Pick<PostDoc, "_id" | "title" | "status" | "updatedAt">>({ title: 1, status: 1, updatedAt: 1 }).toArray(),
  ]);
  return {
    counts: { published, drafts, scheduled, team },
    recentActivity: logs.map((log) => ({
      id: log._id.toString(),
      action: log.action,
      actorEmail: log.actorEmail,
      resourceType: log.resourceType,
      resourceId: log.resourceId,
      summary: summarize(log),
      createdAt: log.createdAt.toISOString(),
    })),
    recentPosts: recent.map((p) => ({ id: p._id.toString(), title: p.title, status: p.status, updatedAt: p.updatedAt.toISOString() })),
  };
}
