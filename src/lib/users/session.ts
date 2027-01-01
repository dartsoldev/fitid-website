import "server-only";
import { cookies } from "next/headers";
import type { ObjectId } from "mongodb";
import { generateToken, hashToken } from "@/lib/admin/auth/tokens";
import { collections, getDb } from "@/lib/db/mongo";
import type { GoogleProfile } from "./google";

/**
 * Shopper accounts and their sessions.
 *
 * Completely separate from the admin area: different collections, a different
 * cookie, and no admin permission is ever derived from a shopper account.
 */

export const USER_SESSION_COOKIE = "tryonclick_session";
export const OAUTH_ATTEMPT_COOKIE = "tryonclick_oauth";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

export interface UserDoc {
  _id: ObjectId;
  /** Set for accounts that signed in with Google. Missing for email-only accounts. */
  googleSub?: string;
  email: string;
  name: string;
  status: "active" | "blocked";
  createdAt: Date;
  lastLoginAt: Date;
  /** Try-on credits (welcome bonus and bought). Missing means 0. */
  credits?: number;
}

interface UserSessionDoc {
  _id: ObjectId;
  tokenHash: string;
  userId: ObjectId;
  createdAt: Date;
  expiresAt: Date;
}

/** What the browser is allowed to know about the signed-in person. */
export interface PublicUser {
  name: string;
  email: string;
  memberSince: string;
  credits: number;
}

export function toPublicUser(user: UserDoc): PublicUser {
  return { name: user.name, email: user.email, memberSince: user.createdAt.toISOString(), credits: Math.max(0, user.credits ?? 0) };
}

export function googleSignInConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());
}

export function googleCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

function cookieOptions(expires: Date) {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", expires };
}

/** Create the account on first sign-in, or refresh name/email on later ones. */
export async function upsertGoogleUser(profile: GoogleProfile): Promise<{ user: UserDoc; isNew: boolean }> {
  const db = await getDb();
  const users = db.collection<Omit<UserDoc, "_id">>(collections.users);
  const now = new Date();
  // Someone who first signed up with a code to this email is the same person: Google has checked the address.
  const linked = await users.findOneAndUpdate(
    { email: profile.email, googleSub: { $exists: false } },
    { $set: { googleSub: profile.sub, name: profile.name, lastLoginAt: now } },
    { returnDocument: "after" },
  );
  if (linked) return { user: linked as UserDoc, isNew: false };
  const result = await users.findOneAndUpdate(
    { googleSub: profile.sub },
    {
      $set: { email: profile.email, name: profile.name, lastLoginAt: now },
      $setOnInsert: { googleSub: profile.sub, status: "active" as const, createdAt: now, credits: 0 },
    },
    { upsert: true, returnDocument: "after", includeResultMetadata: true },
  );
  if (!result.value) throw new Error("user upsert returned nothing");
  return { user: result.value as UserDoc, isNew: !result.lastErrorObject?.updatedExisting };
}

/**
 * "Sign up with email", after the code was checked: the account with this address
 * (made with Google or with a code), or a new one.
 */
export async function findOrCreateEmailUser(email: string): Promise<{ user: UserDoc; isNew: boolean }> {
  const db = await getDb();
  const users = db.collection<Omit<UserDoc, "_id">>(collections.users);
  const now = new Date();
  const result = await users.findOneAndUpdate(
    { email },
    {
      $set: { lastLoginAt: now },
      $setOnInsert: { email, name: email.split("@")[0]!.slice(0, 80), status: "active" as const, createdAt: now, credits: 0 },
    },
    { sort: { createdAt: 1 }, upsert: true, returnDocument: "after", includeResultMetadata: true },
  );
  if (!result.value) throw new Error("user upsert returned nothing");
  return { user: result.value as UserDoc, isNew: !result.lastErrorObject?.updatedExisting };
}

export async function createUserSession(user: UserDoc): Promise<void> {
  const db = await getDb();
  const token = generateToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_MS);
  await db
    .collection<Omit<UserSessionDoc, "_id">>(collections.userSessions)
    .insertOne({ tokenHash: hashToken(token), userId: user._id, createdAt: now, expiresAt });
  (await cookies()).set(USER_SESSION_COOKIE, token, cookieOptions(expiresAt));
}

/** The signed-in shopper, or null. Always checked against the database. */
export async function currentUser(): Promise<UserDoc | null> {
  const token = (await cookies()).get(USER_SESSION_COOKIE)?.value;
  if (!token || token.length < 20) return null;
  const db = await getDb();
  const session = await db.collection<UserSessionDoc>(collections.userSessions).findOne({ tokenHash: hashToken(token) });
  if (!session || session.expiresAt <= new Date()) return null;
  const user = await db.collection<UserDoc>(collections.users).findOne({ _id: session.userId });
  return user && user.status === "active" ? user : null;
}

export async function signOutCurrentUser(): Promise<void> {
  const store = await cookies();
  const token = store.get(USER_SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.collection(collections.userSessions).deleteOne({ tokenHash: hashToken(token) });
  }
  store.set(USER_SESSION_COOKIE, "", { ...cookieOptions(new Date(0)), maxAge: 0 });
}

/** Permanently remove the account and every session it has. */
export async function deleteUserAccount(user: UserDoc): Promise<void> {
  const db = await getDb();
  await db.collection(collections.userSessions).deleteMany({ userId: user._id });
  await db.collection(collections.apiKeys).deleteMany({ ownerId: user._id });
  await db.collection(collections.apiJobs).deleteMany({ ownerId: user._id });
  // The welcome-bonus row stays: it holds only a one-way code of the Google account, and
  // stops the same Google account from getting the bonus again by deleting and re-joining.
  await db.collection(collections.creditLedger).deleteMany({ userId: user._id, reason: { $ne: "signup_bonus" } });
  await db.collection(collections.users).deleteOne({ _id: user._id });
  (await cookies()).set(USER_SESSION_COOKIE, "", { ...cookieOptions(new Date(0)), maxAge: 0 });
}
