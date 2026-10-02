import "server-only";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import type { AdminDoc, SessionDoc } from "../types";
import { generateToken, hashToken, SESSION_ABSOLUTE_MS, SESSION_IDLE_MS } from "./tokens";

export const SESSION_COOKIE = "fitid_admin_session";

const TOUCH_INTERVAL_MS = 5 * 60 * 1000;

function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires,
  };
}

export async function createSession(
  admin: AdminDoc,
  meta: { ip: string | null; userAgent: string | null },
): Promise<void> {
  const db = await getDb();
  const token = generateToken();
  const now = new Date();
  const doc: Omit<SessionDoc, "_id"> = {
    tokenHash: hashToken(token),
    adminId: admin._id,
    createdAt: now,
    lastSeenAt: now,
    expiresAt: new Date(now.getTime() + SESSION_IDLE_MS),
    absoluteExpiresAt: new Date(now.getTime() + SESSION_ABSOLUTE_MS),
    ip: meta.ip,
    userAgent: meta.userAgent?.slice(0, 300) ?? null,
  };
  await db.collection<Omit<SessionDoc, "_id">>(collections.sessions).insertOne(doc);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, cookieOptions(doc.absoluteExpiresAt));
}

export interface ValidSession {
  session: SessionDoc;
  admin: AdminDoc;
}

/** Validates the cookie token against the store; extends idle expiry. */
export async function validateSessionToken(token: string | undefined): Promise<ValidSession | null> {
  if (!token || token.length < 20) return null;
  const db = await getDb();
  const now = new Date();
  const session = await db.collection<SessionDoc>(collections.sessions).findOne({ tokenHash: hashToken(token) });
  if (!session) return null;
  if (session.expiresAt <= now || session.absoluteExpiresAt <= now) {
    await db.collection(collections.sessions).deleteOne({ _id: session._id });
    return null;
  }
  const admin = await db.collection<AdminDoc>(collections.admins).findOne({ _id: session.adminId });
  if (!admin || admin.status !== "active") {
    await db.collection(collections.sessions).deleteOne({ _id: session._id });
    return null;
  }
  if (now.getTime() - session.lastSeenAt.getTime() > TOUCH_INTERVAL_MS) {
    const expiresAt = new Date(Math.min(now.getTime() + SESSION_IDLE_MS, session.absoluteExpiresAt.getTime()));
    await db.collection<SessionDoc>(collections.sessions).updateOne(
      { _id: session._id },
      { $set: { lastSeenAt: now, expiresAt } },
    );
  }
  return { session, admin };
}

export async function readSessionCookie(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value;
}

export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.collection(collections.sessions).deleteOne({ tokenHash: hashToken(token) });
  }
  store.set(SESSION_COOKIE, "", { ...cookieOptions(new Date(0)), maxAge: 0 });
}

/** Used when an account is disabled, revoked or its password changes. */
export async function destroyAllSessionsFor(adminId: ObjectId): Promise<number> {
  const db = await getDb();
  const result = await db.collection(collections.sessions).deleteMany({ adminId });
  return result.deletedCount;
}
