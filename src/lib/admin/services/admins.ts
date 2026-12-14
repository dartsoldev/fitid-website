import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { emailTransport, isEmailDeliveryConfigured } from "@/lib/email";
import { absoluteUrl } from "@/config/site";
import { audit } from "../audit";
import type { CurrentAdmin } from "../auth/current";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../auth/errors";
import { destroyAllSessionsFor } from "../auth/session";
import { generateToken, hashToken, INVITE_TTL_MS } from "../auth/tokens";
import { isPermission, type Permission } from "../permissions";
import type { AdminDoc, AdminStatus, InvitationDoc, RoleDoc } from "../types";
import { issuePasswordReset } from "./auth";
import { getRole } from "./roles";

export interface AdminView {
  id: string;
  name: string;
  email: string;
  roleId: string;
  roleKey: string;
  roleName: string;
  grants: Permission[];
  denials: Permission[];
  status: AdminStatus;
  lastLoginAt: string | null;
  createdAt: string;
  isSelf: boolean;
}

function toView(admin: AdminDoc, roles: Map<string, RoleDoc>, actor: CurrentAdmin): AdminView {
  const role = roles.get(admin.roleId.toString());
  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    roleId: admin.roleId.toString(),
    roleKey: admin.roleKey,
    roleName: role?.name ?? admin.roleKey,
    grants: admin.grants,
    denials: admin.denials,
    status: admin.status,
    lastLoginAt: admin.lastLoginAt?.toISOString() ?? null,
    createdAt: admin.createdAt.toISOString(),
    isSelf: admin._id.equals(actor.id),
  };
}

export async function listAdmins(actor: CurrentAdmin): Promise<AdminView[]> {
  const db = await getDb();
  const [admins, roles] = await Promise.all([
    db.collection<AdminDoc>(collections.admins).find({}).sort({ createdAt: 1 }).toArray(),
    db.collection<RoleDoc>(collections.roles).find({}).toArray(),
  ]);
  const roleMap = new Map(roles.map((r) => [r._id.toString(), r]));
  return admins.map((a) => toView(a, roleMap, actor));
}

async function getAdminDoc(id: string): Promise<AdminDoc> {
  if (!ObjectId.isValid(id)) throw new NotFoundError("Team member not found.");
  const db = await getDb();
  const admin = await db.collection<AdminDoc>(collections.admins).findOne({ _id: new ObjectId(id) });
  if (!admin) throw new NotFoundError("Team member not found.");
  return admin;
}

function cleanPermissions(input: string[] | undefined): Permission[] {
  return Array.from(new Set((input ?? []).filter(isPermission)));
}

/** Nobody can hand out a permission they do not hold themselves (Super Admins hold all). */
function assertCanGrant(actor: CurrentAdmin, permissions: Permission[], roleKey?: string, rolePermissions?: Permission[]) {
  if (actor.roleKey === "SUPER_ADMIN") return;
  const wanted = new Set<Permission>([...permissions, ...(rolePermissions ?? [])]);
  for (const p of wanted) {
    if (!actor.permissions.has(p)) {
      throw new ForbiddenError(`You cannot assign the ${p} permission because you do not hold it${roleKey ? ` (role ${roleKey})` : ""}.`);
    }
  }
}

/** Only a SUPER_ADMIN may grant SUPER_ADMIN or touch another SUPER_ADMIN. */
function assertCanTouch(actor: CurrentAdmin, target: AdminDoc | null, targetRoleKey?: string) {
  if (actor.roleKey === "SUPER_ADMIN") return;
  if (target?.roleKey === "SUPER_ADMIN" || targetRoleKey === "SUPER_ADMIN") {
    throw new ForbiddenError("Only a Super Admin can manage Super Admin accounts.");
  }
}

async function assertNotLastSuperAdmin(target: AdminDoc): Promise<void> {
  if (target.roleKey !== "SUPER_ADMIN" || target.status !== "active") return;
  const db = await getDb();
  const others = await db
    .collection<AdminDoc>(collections.admins)
    .countDocuments({ roleKey: "SUPER_ADMIN", status: "active", _id: { $ne: target._id } });
  if (others === 0) throw new ValidationError("There must always be at least one active Super Admin.");
}

async function createInvitationToken(adminId: ObjectId, createdBy: ObjectId): Promise<{ url: string; expiresAt: Date }> {
  const db = await getDb();
  const invitations = db.collection<Omit<InvitationDoc, "_id">>(collections.invitations);
  await invitations.deleteMany({ adminId, usedAt: null });
  const token = generateToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + INVITE_TTL_MS);
  await invitations.insertOne({ adminId, tokenHash: hashToken(token), createdBy, createdAt: now, expiresAt, usedAt: null });
  return { url: absoluteUrl(`/admin/invite/${token}`), expiresAt };
}

export interface InviteResult {
  admin: AdminView;
  /** Shown once to the inviting admin. Null when an email provider delivered it. */
  inviteUrl: string | null;
  expiresAt: string;
  delivered: boolean;
}

export async function inviteAdmin(
  input: { name: string; email: string; roleId: string; grants: string[]; denials: string[] },
  actor: CurrentAdmin,
  ip: string | null,
): Promise<InviteResult> {
  const role = await getRole(input.roleId);
  assertCanTouch(actor, null, role.key);
  assertCanGrant(actor, cleanPermissions(input.grants), role.key, role.permissions);
  const db = await getDb();
  const admins = db.collection<AdminDoc>(collections.admins);
  const now = new Date();
  const doc: Omit<AdminDoc, "_id"> = {
    name: input.name,
    email: input.email,
    passwordHash: null,
    roleId: role._id,
    roleKey: role.key,
    grants: cleanPermissions(input.grants),
    denials: cleanPermissions(input.denials),
    status: "invited",
    failedLoginCount: 0,
    lockedUntil: null,
    lastLoginAt: null,
    invitedBy: actor.id,
    createdAt: now,
    updatedAt: now,
  };
  let id: ObjectId;
  try {
    id = (await admins.insertOne(doc as AdminDoc)).insertedId;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new ConflictError("A team member with that email already exists.");
    throw error;
  }
  const { url, expiresAt } = await createInvitationToken(id, actor.id);
  const delivered = await emailTransport.send({
    to: input.email,
    subject: "You've been invited to the Tryonclick admin",
    text: `${actor.name} invited you to the Tryonclick admin as ${role.name}. Set your password within 72 hours: ${url}`,
  });
  await audit("team.invite", { id: actor.id, email: actor.email }, {
    resourceType: "admin",
    resourceId: id,
    ip,
    metadata: { email: input.email, role: role.key, grants: doc.grants, denials: doc.denials, delivered },
  });
  const created = (await admins.findOne({ _id: id })) as AdminDoc;
  const roles = new Map([[role._id.toString(), role]]);
  return {
    admin: toView(created, roles, actor),
    inviteUrl: delivered ? null : url,
    expiresAt: expiresAt.toISOString(),
    delivered,
  };
}

export async function reinviteAdmin(id: string, actor: CurrentAdmin, ip: string | null): Promise<InviteResult> {
  const admin = await getAdminDoc(id);
  assertCanTouch(actor, admin);
  if (admin.status !== "invited") throw new ValidationError("Only pending invitations can be re-sent.");
  const { url, expiresAt } = await createInvitationToken(admin._id, actor.id);
  const delivered = await emailTransport.send({
    to: admin.email,
    subject: "Your Tryonclick admin invitation",
    text: `Set your password within 72 hours: ${url}`,
  });
  await audit("team.reinvite", { id: actor.id, email: actor.email }, {
    resourceType: "admin",
    resourceId: admin._id,
    ip,
    metadata: { email: admin.email, delivered },
  });
  const role = await getRole(admin.roleId.toString());
  return {
    admin: toView(admin, new Map([[role._id.toString(), role]]), actor),
    inviteUrl: delivered ? null : url,
    expiresAt: expiresAt.toISOString(),
    delivered,
  };
}

export async function updateAdmin(
  id: string,
  input: { name?: string; roleId?: string; grants?: string[]; denials?: string[] },
  actor: CurrentAdmin,
  ip: string | null,
): Promise<void> {
  const admin = await getAdminDoc(id);
  assertCanTouch(actor, admin);
  const db = await getDb();
  const $set: Partial<AdminDoc> = { updatedAt: new Date() };
  const changes: Record<string, unknown> = {};

  if (input.name !== undefined && input.name !== admin.name) {
    $set.name = input.name;
    changes.name = input.name;
  }
  if (input.roleId !== undefined && input.roleId !== admin.roleId.toString()) {
    if (admin._id.equals(actor.id)) throw new ValidationError("You cannot change your own role.");
    const role = await getRole(input.roleId);
    assertCanTouch(actor, null, role.key);
    assertCanGrant(actor, [], role.key, role.permissions);
    if (admin.roleKey === "SUPER_ADMIN") await assertNotLastSuperAdmin(admin);
    $set.roleId = role._id;
    $set.roleKey = role.key;
    changes.role = role.key;
  }
  if (input.grants !== undefined) {
    $set.grants = cleanPermissions(input.grants);
    assertCanGrant(actor, $set.grants);
    changes.grants = $set.grants;
  }
  if (input.denials !== undefined) {
    $set.denials = cleanPermissions(input.denials);
    changes.denials = $set.denials;
  }
  if ((changes.grants || changes.denials) && admin._id.equals(actor.id)) {
    throw new ValidationError("You cannot change your own permissions.");
  }

  await db.collection<AdminDoc>(collections.admins).updateOne({ _id: admin._id }, { $set });
  const permissionChange = "role" in changes || "grants" in changes || "denials" in changes;
  await audit(permissionChange ? "team.permissions_changed" : "team.update", { id: actor.id, email: actor.email }, {
    resourceType: "admin",
    resourceId: admin._id,
    ip,
    metadata: { email: admin.email, ...changes },
  });
}

export async function setAdminStatus(
  id: string,
  status: "active" | "disabled",
  actor: CurrentAdmin,
  ip: string | null,
): Promise<void> {
  const admin = await getAdminDoc(id);
  assertCanTouch(actor, admin);
  if (admin._id.equals(actor.id)) throw new ValidationError("You cannot change your own account status.");
  if (status === "disabled") await assertNotLastSuperAdmin(admin);
  if (status === "active" && admin.passwordHash === null) {
    throw new ValidationError("This member has not accepted their invitation yet. Re-send the invite instead.");
  }
  const db = await getDb();
  await db
    .collection<AdminDoc>(collections.admins)
    .updateOne({ _id: admin._id }, { $set: { status, failedLoginCount: 0, lockedUntil: null, updatedAt: new Date() } });
  if (status === "disabled") await destroyAllSessionsFor(admin._id);
  await audit(status === "disabled" ? "team.disabled" : "team.enabled", { id: actor.id, email: actor.email }, {
    resourceType: "admin",
    resourceId: admin._id,
    ip,
    metadata: { email: admin.email },
  });
}

/** Revoke access entirely: sessions, invitations and the account are removed. */
export async function revokeAdmin(id: string, actor: CurrentAdmin, ip: string | null): Promise<void> {
  const admin = await getAdminDoc(id);
  assertCanTouch(actor, admin);
  if (admin._id.equals(actor.id)) throw new ValidationError("You cannot revoke your own access.");
  await assertNotLastSuperAdmin(admin);
  const db = await getDb();
  await destroyAllSessionsFor(admin._id);
  await Promise.all([
    db.collection(collections.invitations).deleteMany({ adminId: admin._id }),
    db.collection(collections.passwordResets).deleteMany({ adminId: admin._id }),
    db.collection(collections.blogPosts).updateMany({ authorId: admin._id }, { $set: { authorId: null } }),
    db.collection(collections.admins).deleteOne({ _id: admin._id }),
  ]);
  await audit("team.revoked", { id: actor.id, email: actor.email }, {
    resourceType: "admin",
    resourceId: admin._id,
    ip,
    metadata: { email: admin.email, role: admin.roleKey },
  });
}

/** Admin-initiated reset link (for teams without email delivery). Shown once. */
export async function createResetLink(
  id: string,
  actor: CurrentAdmin,
  ip: string | null,
): Promise<{ url: string | null; expiresAt: string; delivered: boolean }> {
  const admin = await getAdminDoc(id);
  assertCanTouch(actor, admin);
  if (admin.status !== "active") throw new ValidationError("Reset links are only for active accounts.");
  const { url, expiresAt } = await issuePasswordReset(admin._id);
  const delivered = isEmailDeliveryConfigured()
    ? await emailTransport.send({ to: admin.email, subject: "Reset your Tryonclick admin password", text: `Set a new password within one hour: ${url}` })
    : false;
  await audit("auth.password_reset_requested", { id: actor.id, email: actor.email }, {
    resourceType: "admin",
    resourceId: admin._id,
    ip,
    metadata: { email: admin.email, initiatedBy: "team", delivered },
  });
  return { url: delivered ? null : url, expiresAt: expiresAt.toISOString(), delivered };
}
