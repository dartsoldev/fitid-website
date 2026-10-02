import "server-only";
import { cache } from "react";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { ForbiddenError, UnauthorizedError } from "./errors";
import { readSessionCookie, validateSessionToken } from "./session";
import { resolvePermissions, type Permission } from "../permissions";
import type { RoleDoc } from "../types";

/**
 * Centralized authorization utilities.
 *
 * `getCurrentAdmin` is request-cached, so layouts, pages, route handlers and
 * server actions can all call it freely. Every sensitive operation must go
 * through `requirePermission` — never rely on the UI hiding a button.
 */
export interface CurrentAdmin {
  id: ObjectId;
  name: string;
  email: string;
  roleKey: string;
  roleName: string;
  permissions: Set<Permission>;
}

export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const token = await readSessionCookie();
  const valid = await validateSessionToken(token);
  if (!valid) return null;
  const { admin } = valid;
  const db = await getDb();
  const role = await db.collection<RoleDoc>(collections.roles).findOne({ _id: admin.roleId });
  const permissions = resolvePermissions({
    roleKey: admin.roleKey,
    rolePermissions: role?.permissions ?? [],
    grants: admin.grants,
    denials: admin.denials,
  });
  return {
    id: admin._id,
    name: admin.name,
    email: admin.email,
    roleKey: admin.roleKey,
    roleName: role?.name ?? admin.roleKey,
    permissions,
  };
});

export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new UnauthorizedError();
  return admin;
}

export function hasPermission(admin: CurrentAdmin | null, permission: Permission): boolean {
  return Boolean(admin?.permissions.has(permission));
}

export function hasAnyPermission(admin: CurrentAdmin | null, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(admin, p));
}

/** Throws 401 when signed out, 403 when signed in without the permission. */
export async function requirePermission(permission: Permission): Promise<CurrentAdmin> {
  const admin = await requireAdmin();
  if (!admin.permissions.has(permission)) {
    throw new ForbiddenError(`Missing permission: ${permission}`);
  }
  return admin;
}

export async function requireAnyPermission(permissions: Permission[]): Promise<CurrentAdmin> {
  const admin = await requireAdmin();
  if (!hasAnyPermission(admin, permissions)) {
    throw new ForbiddenError(`Missing permission: one of ${permissions.join(", ")}`);
  }
  return admin;
}

/** Plain-object version for passing to client components. */
export function serializeAdmin(admin: CurrentAdmin) {
  return {
    id: admin.id.toString(),
    name: admin.name,
    email: admin.email,
    roleKey: admin.roleKey,
    roleName: admin.roleName,
    permissions: Array.from(admin.permissions),
  };
}

export type SerializedAdmin = ReturnType<typeof serializeAdmin>;
