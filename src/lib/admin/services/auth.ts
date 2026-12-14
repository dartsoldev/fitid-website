import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { emailTransport } from "@/lib/email";
import { absoluteUrl } from "@/config/site";
import { audit } from "../audit";
import type { CurrentAdmin } from "../auth/current";
import { HttpError, UnauthorizedError, ValidationError } from "../auth/errors";
import { hashPassword, validatePasswordStrength, verifyPassword } from "../auth/password";
import { enforceRateLimit, LOCKOUT, RATE_LIMITS, rateLimiter } from "../auth/rate-limit";
import { createSession, destroyAllSessionsFor, destroyCurrentSession } from "../auth/session";
import { generateToken, hashToken, RESET_TTL_MS } from "../auth/tokens";
import type { AdminDoc, InvitationDoc, PasswordResetDoc } from "../types";

interface RequestMeta {
  ip: string | null;
  userAgent: string | null;
}

const GENERIC_LOGIN_ERROR = "Incorrect email or password.";

export async function login(input: { email: string; password: string }, meta: RequestMeta): Promise<void> {
  await enforceRateLimit(`login:ip:${meta.ip ?? "unknown"}`, RATE_LIMITS.loginPerIp);
  await enforceRateLimit(`login:email:${input.email}`, RATE_LIMITS.loginPerEmail);

  const db = await getDb();
  const admins = db.collection<AdminDoc>(collections.admins);
  const admin = await admins.findOne({ email: input.email });
  const now = new Date();

  if (admin?.lockedUntil && admin.lockedUntil > now) {
    await audit("auth.login_failed", { id: admin._id, email: admin.email }, { ip: meta.ip, metadata: { reason: "locked" } });
    throw new HttpError(423, "This account is temporarily locked after repeated failed sign-ins. Try again later.");
  }

  const ok = await verifyPassword(input.password, admin?.passwordHash);

  if (!admin || !ok || admin.status !== "active") {
    if (admin) {
      const failures = admin.failedLoginCount + 1;
      const lock = failures >= LOCKOUT.maxFailures;
      await admins.updateOne(
        { _id: admin._id },
        {
          $set: {
            failedLoginCount: lock ? 0 : failures,
            lockedUntil: lock ? new Date(now.getTime() + LOCKOUT.durationMs) : null,
            updatedAt: now,
          },
        },
      );
      await audit("auth.login_failed", { id: admin._id, email: admin.email }, {
        ip: meta.ip,
        metadata: { reason: admin.status !== "active" ? `status:${admin.status}` : "bad_credentials", failures },
      });
      if (lock) await audit("auth.locked", { id: admin._id, email: admin.email }, { ip: meta.ip });
    } else {
      await audit("auth.login_failed", { id: null, email: input.email }, { ip: meta.ip, metadata: { reason: "unknown_email" } });
    }
    throw new UnauthorizedError(GENERIC_LOGIN_ERROR);
  }

  await admins.updateOne(
    { _id: admin._id },
    { $set: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: now, updatedAt: now } },
  );
  await rateLimiter.reset(`login:email:${input.email}`);
  await createSession(admin, meta);
  await audit("auth.login", { id: admin._id, email: admin.email }, { ip: meta.ip });
}

export async function logout(actor: CurrentAdmin | null, meta: RequestMeta): Promise<void> {
  await destroyCurrentSession();
  if (actor) await audit("auth.logout", { id: actor.id, email: actor.email }, { ip: meta.ip });
}

/**
 * Public "forgot password" entry point. Always responds identically so it
 * cannot be used to enumerate accounts. Delivery requires an email provider;
 * otherwise a Super Admin can generate a reset link from the Team page.
 */
export async function requestPasswordReset(email: string, meta: RequestMeta): Promise<void> {
  await enforceRateLimit(`reset:ip:${meta.ip ?? "unknown"}`, RATE_LIMITS.resetRequestPerIp);
  const db = await getDb();
  const admin = await db.collection<AdminDoc>(collections.admins).findOne({ email, status: "active" });
  if (!admin) return;
  const { url } = await issuePasswordReset(admin._id);
  await emailTransport.send({
    to: admin.email,
    subject: "Reset your Tryonclick admin password",
    text: `Use this link within one hour to set a new password: ${url}`,
  });
  await audit("auth.password_reset_requested", { id: admin._id, email: admin.email }, { ip: meta.ip });
}

/** Creates a single-use reset token. Only the hash is stored. */
export async function issuePasswordReset(adminId: ObjectId): Promise<{ token: string; url: string; expiresAt: Date }> {
  const db = await getDb();
  const resets = db.collection<Omit<PasswordResetDoc, "_id">>(collections.passwordResets);
  await resets.deleteMany({ adminId, usedAt: null });
  const token = generateToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_TTL_MS);
  await resets.insertOne({ adminId, tokenHash: hashToken(token), createdAt: now, expiresAt, usedAt: null });
  return { token, url: absoluteUrl(`/admin/reset/${token}`), expiresAt };
}

export async function resetPassword(input: { token: string; password: string }, meta: RequestMeta): Promise<void> {
  await enforceRateLimit(`token:ip:${meta.ip ?? "unknown"}`, RATE_LIMITS.tokenAttemptPerIp);
  const weak = validatePasswordStrength(input.password);
  if (weak) throw new ValidationError(weak, { password: weak });

  const db = await getDb();
  const resets = db.collection<PasswordResetDoc>(collections.passwordResets);
  const now = new Date();
  const reset = await resets.findOneAndUpdate(
    { tokenHash: hashToken(input.token), usedAt: null, expiresAt: { $gt: now } },
    { $set: { usedAt: now } },
  );
  if (!reset) throw new ValidationError("This reset link is invalid or has expired.");

  const admins = db.collection<AdminDoc>(collections.admins);
  const admin = await admins.findOne({ _id: reset.adminId });
  if (!admin || admin.status === "disabled") throw new ValidationError("This account cannot reset its password.");

  await admins.updateOne(
    { _id: admin._id },
    {
      $set: {
        passwordHash: await hashPassword(input.password),
        status: "active",
        failedLoginCount: 0,
        lockedUntil: null,
        updatedAt: now,
      },
    },
  );
  await destroyAllSessionsFor(admin._id);
  await audit("auth.password_reset", { id: admin._id, email: admin.email }, { ip: meta.ip });
}

export async function acceptInvitation(
  input: { token: string; password: string; name?: string },
  meta: RequestMeta,
): Promise<void> {
  await enforceRateLimit(`token:ip:${meta.ip ?? "unknown"}`, RATE_LIMITS.tokenAttemptPerIp);
  const weak = validatePasswordStrength(input.password);
  if (weak) throw new ValidationError(weak, { password: weak });

  const db = await getDb();
  const invitations = db.collection<InvitationDoc>(collections.invitations);
  const now = new Date();
  const invite = await invitations.findOneAndUpdate(
    { tokenHash: hashToken(input.token), usedAt: null, expiresAt: { $gt: now } },
    { $set: { usedAt: now } },
  );
  if (!invite) throw new ValidationError("This invitation link is invalid, already used, or has expired.");

  const admins = db.collection<AdminDoc>(collections.admins);
  const admin = await admins.findOne({ _id: invite.adminId });
  if (!admin || admin.status === "disabled") throw new ValidationError("This invitation is no longer valid.");

  await admins.updateOne(
    { _id: admin._id },
    {
      $set: {
        passwordHash: await hashPassword(input.password),
        name: input.name?.trim() || admin.name,
        status: "active",
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: now,
        updatedAt: now,
      },
    },
  );
  const updated = (await admins.findOne({ _id: admin._id })) as AdminDoc;
  await createSession(updated, meta);
  await audit("auth.invite_accepted", { id: admin._id, email: admin.email }, { ip: meta.ip });
}

/** Lightweight lookup for the invite/reset pages to show a friendly state. */
export async function peekToken(kind: "invite" | "reset", token: string): Promise<{ valid: boolean; email?: string }> {
  if (!token || token.length < 20) return { valid: false };
  const db = await getDb();
  const now = new Date();
  const col = kind === "invite" ? collections.invitations : collections.passwordResets;
  const doc = await db
    .collection<InvitationDoc | PasswordResetDoc>(col)
    .findOne({ tokenHash: hashToken(token), usedAt: null, expiresAt: { $gt: now } });
  if (!doc) return { valid: false };
  const admin = await db.collection<AdminDoc>(collections.admins).findOne({ _id: doc.adminId });
  if (!admin || admin.status === "disabled") return { valid: false };
  return { valid: true, email: admin.email };
}
