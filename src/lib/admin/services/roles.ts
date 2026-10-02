import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { audit } from "../audit";
import type { CurrentAdmin } from "../auth/current";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../auth/errors";
import { isPermission, type Permission } from "../permissions";
import type { AdminDoc, RoleDoc } from "../types";
import { ensureSystemRoles } from "../auth/bootstrap";

export interface RoleView {
  id: string;
  key: string;
  name: string;
  description: string;
  permissions: Permission[];
  isSystem: boolean;
  memberCount: number;
}

export async function listRoles(): Promise<RoleView[]> {
  await ensureSystemRoles();
  const db = await getDb();
  const roles = await db.collection<RoleDoc>(collections.roles).find({}).sort({ isSystem: -1, name: 1 }).toArray();
  const counts = await db
    .collection<AdminDoc>(collections.admins)
    .aggregate<{ _id: ObjectId; count: number }>([{ $group: { _id: "$roleId", count: { $sum: 1 } } }])
    .toArray();
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  const order = ["SUPER_ADMIN", "ADMIN", "MANAGER", "EDITOR"];
  return roles
    .sort((a, b) => {
      const ai = order.indexOf(a.key);
      const bi = order.indexOf(b.key);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      return a.name.localeCompare(b.name);
    })
    .map((r) => ({
      id: r._id.toString(),
      key: r.key,
      name: r.name,
      description: r.description,
      permissions: r.permissions,
      isSystem: r.isSystem,
      memberCount: countMap.get(r._id.toString()) ?? 0,
    }));
}

export async function getRole(id: string): Promise<RoleDoc> {
  if (!ObjectId.isValid(id)) throw new NotFoundError("Role not found.");
  const db = await getDb();
  const role = await db.collection<RoleDoc>(collections.roles).findOne({ _id: new ObjectId(id) });
  if (!role) throw new NotFoundError("Role not found.");
  return role;
}

function cleanPermissions(input: string[]): Permission[] {
  return Array.from(new Set(input.filter(isPermission)));
}

/** A role may only bundle permissions the creating/editing admin holds. */
function assertCanGrant(actor: CurrentAdmin, permissions: Permission[]) {
  if (actor.roleKey === "SUPER_ADMIN") return;
  for (const p of permissions) {
    if (!actor.permissions.has(p)) throw new ForbiddenError(`You cannot include the ${p} permission because you do not hold it.`);
  }
}

function slugKey(name: string): string {
  return name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

export async function createRole(
  input: { name: string; description: string; permissions: string[] },
  actor: CurrentAdmin,
): Promise<RoleView> {
  const db = await getDb();
  const key = slugKey(input.name);
  if (!key) throw new ValidationError("Role name must contain letters or numbers.");
  const permissions = cleanPermissions(input.permissions);
  assertCanGrant(actor, permissions);
  const now = new Date();
  const doc: Omit<RoleDoc, "_id"> = {
    key,
    name: input.name,
    description: input.description,
    permissions,
    isSystem: false,
    createdAt: now,
    updatedAt: now,
  };
  let insertedId: ObjectId;
  try {
    const result = await db.collection<Omit<RoleDoc, "_id">>(collections.roles).insertOne(doc);
    insertedId = result.insertedId;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new ConflictError("A role with a similar name already exists.");
    throw error;
  }
  await audit("role.create", { id: actor.id, email: actor.email }, {
    resourceType: "role",
    resourceId: insertedId,
    metadata: { name: input.name, permissions: doc.permissions },
  });
  return { id: insertedId.toString(), ...doc, memberCount: 0 };
}

export async function updateRole(
  id: string,
  input: { name?: string; description?: string; permissions?: string[] },
  actor: CurrentAdmin,
): Promise<void> {
  const role = await getRole(id);
  if (role.isSystem) throw new ValidationError("System roles cannot be edited. Create a custom role instead.");
  const db = await getDb();
  const $set: Partial<RoleDoc> = { updatedAt: new Date() };
  if (input.name !== undefined) $set.name = input.name;
  if (input.description !== undefined) $set.description = input.description;
  if (input.permissions !== undefined) {
    $set.permissions = cleanPermissions(input.permissions);
    assertCanGrant(actor, $set.permissions);
  }
  await db.collection<RoleDoc>(collections.roles).updateOne({ _id: role._id }, { $set });
  await audit("role.update", { id: actor.id, email: actor.email }, {
    resourceType: "role",
    resourceId: role._id,
    metadata: { changes: Object.keys($set).filter((k) => k !== "updatedAt"), permissions: $set.permissions },
  });
}

export async function deleteRole(id: string, actor: CurrentAdmin): Promise<void> {
  const role = await getRole(id);
  if (role.isSystem) throw new ValidationError("System roles cannot be deleted.");
  const db = await getDb();
  const inUse = await db.collection<AdminDoc>(collections.admins).countDocuments({ roleId: role._id });
  if (inUse > 0) throw new ConflictError(`This role is assigned to ${inUse} team member(s). Reassign them first.`);
  await db.collection(collections.roles).deleteOne({ _id: role._id });
  await audit("role.delete", { id: actor.id, email: actor.email }, {
    resourceType: "role",
    resourceId: role._id,
    metadata: { name: role.name },
  });
}
