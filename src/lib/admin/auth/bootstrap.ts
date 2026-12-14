import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { logger } from "@/lib/logger";
import { audit } from "../audit";
import { SYSTEM_ROLES } from "../permissions";
import type { AdminDoc, RoleDoc, SeoSettingsDoc } from "../types";
import { hashPassword, validatePasswordStrength } from "./password";

/**
 * One-time initialization.
 *
 * - System roles are upserted so their permission sets track the code.
 * - The first SUPER_ADMIN is created from ADMIN_BOOTSTRAP_EMAIL /
 *   ADMIN_BOOTSTRAP_PASSWORD only while the admins collection is empty.
 *   There is no public signup route, ever.
 */
let rolesEnsured = false;

export async function ensureSystemRoles(): Promise<Map<string, RoleDoc>> {
  const db = await getDb();
  const roles = db.collection<RoleDoc>(collections.roles);
  if (!rolesEnsured) {
    const now = new Date();
    for (const def of SYSTEM_ROLES) {
      await roles.updateOne(
        { key: def.key },
        {
          $set: { name: def.name, description: def.description, permissions: def.permissions, isSystem: true, updatedAt: now },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true },
      );
    }
    rolesEnsured = true;
  }
  const all = await roles.find({}).toArray();
  return new Map(all.map((r) => [r.key, r]));
}

export async function ensureSeoSettings(): Promise<SeoSettingsDoc> {
  const db = await getDb();
  const col = db.collection<SeoSettingsDoc>(collections.seoSettings);
  const existing = await col.findOne({ _id: "default" });
  if (existing) return existing;
  const doc: SeoSettingsDoc = {
    _id: "default",
    blogTitleSuffix: "Tryonclick Blog",
    blogDefaultDescription:
      "Practical guides on fit, sizing and virtual try-on from Tryonclick.",
    defaultOgImage: "",
    twitterHandle: "",
    updatedAt: new Date(),
    updatedBy: null,
  };
  await col.insertOne(doc);
  return doc;
}

export type BootstrapResult =
  | { status: "exists" }
  | { status: "created"; email: string }
  | { status: "not-configured" }
  | { status: "invalid"; reason: string };

export async function ensureBootstrapAdmin(): Promise<BootstrapResult> {
  const db = await getDb();
  const admins = db.collection<AdminDoc>(collections.admins);
  const roles = await ensureSystemRoles();
  await ensureSeoSettings();

  const count = await admins.estimatedDocumentCount();
  if (count > 0) return { status: "exists" };

  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  const name = process.env.ADMIN_BOOTSTRAP_NAME?.trim() || "Super Admin";
  if (!email || !password) return { status: "not-configured" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "invalid", reason: "ADMIN_BOOTSTRAP_EMAIL is not a valid email." };
  const weak = validatePasswordStrength(password);
  if (weak) return { status: "invalid", reason: `ADMIN_BOOTSTRAP_PASSWORD rejected: ${weak}` };

  const superRole = roles.get("SUPER_ADMIN");
  if (!superRole) throw new Error("SUPER_ADMIN role missing after ensureSystemRoles()");

  const now = new Date();
  const doc: Omit<AdminDoc, "_id"> = {
    name,
    email,
    passwordHash: await hashPassword(password),
    roleId: superRole._id,
    roleKey: "SUPER_ADMIN",
    grants: [],
    denials: [],
    status: "active",
    failedLoginCount: 0,
    lockedUntil: null,
    lastLoginAt: null,
    invitedBy: null,
    createdAt: now,
    updatedAt: now,
  };
  try {
    const result = await admins.insertOne(doc as AdminDoc);
    await audit("system.bootstrap", { id: result.insertedId as ObjectId, email }, {
      resourceType: "admin",
      resourceId: result.insertedId,
      metadata: { source: "environment" },
    });
    logger.security("bootstrap_admin_created", { email, note: "Remove ADMIN_BOOTSTRAP_* from the environment." });
    return { status: "created", email };
  } catch (error) {
    // Race with a concurrent bootstrap: the unique index wins.
    if ((error as { code?: number }).code === 11000) return { status: "exists" };
    throw error;
  }
}
