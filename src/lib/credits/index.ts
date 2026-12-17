import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";
import { logger } from "@/lib/logger";
import type { CreditReason } from "./rules";

export * from "./rules";

export interface CreditLedgerDoc {
  _id: ObjectId;
  userId: ObjectId;
  /** Positive adds credits, negative uses them. */
  amount: number;
  reason: CreditReason;
  /** Set for anything that must happen only once (a purchase, the signup bonus). */
  ref?: string;
  /** Try-on job id, for "try-on" and "refund" entries. */
  jobId?: string;
  /** "admin_adjust" only: who did it and why. Shown in the admin, never to the shopper. */
  adminEmail?: string;
  note?: string;
  createdAt: Date;
}

interface CreditHolder {
  _id: ObjectId;
  credits?: number;
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: number }).code === 11000;
}

export async function creditBalance(userId: ObjectId): Promise<number> {
  const db = await getDb();
  const user = await db.collection<CreditHolder>(collections.users).findOne({ _id: userId }, { projection: { credits: 1 } });
  return Math.max(0, user?.credits ?? 0);
}

/**
 * Add credits. With `ref`, it happens at most once: the ledger row is written first under a
 * unique ref, so a repeated webhook or a double click cannot add the same credits twice.
 * Returns false when this ref was already applied.
 */
export async function grantCredits(userId: ObjectId, amount: number, reason: CreditReason, ref?: string): Promise<boolean> {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error("grantCredits needs a positive whole number");
  const db = await getDb();
  try {
    await db
      .collection<Omit<CreditLedgerDoc, "_id">>(collections.creditLedger)
      .insertOne({ userId, amount, reason, ...(ref ? { ref } : {}), createdAt: new Date() });
  } catch (error) {
    if (ref && isDuplicateKey(error)) return false;
    throw error;
  }
  await db.collection<CreditHolder>(collections.users).updateOne({ _id: userId }, { $inc: { credits: amount } });
  return true;
}

/**
 * Use one credit, only if the balance allows. Returns the ledger entry's id (to link the
 * try-on job to it once it has one), or null when there was no credit to use.
 */
export async function spendCredit(userId: ObjectId): Promise<ObjectId | null> {
  const db = await getDb();
  const updated = await db
    .collection<CreditHolder>(collections.users)
    .updateOne({ _id: userId, credits: { $gt: 0 } }, { $inc: { credits: -1 } });
  if (updated.modifiedCount !== 1) return null;
  const entry = await db
    .collection<Omit<CreditLedgerDoc, "_id">>(collections.creditLedger)
    .insertOne({ userId, amount: -1, reason: "tryon", createdAt: new Date() });
  return entry.insertedId;
}

/** Record which try-on job a spent credit paid for, so a later failure can give it back. */
export async function linkCreditToJob(entryId: ObjectId, jobId: string): Promise<void> {
  const db = await getDb();
  await db.collection<CreditLedgerDoc>(collections.creditLedger).updateOne({ _id: entryId }, { $set: { jobId } });
}

/** Give a credit back to whoever paid for this job. Safe to call many times: only once per job. */
export async function refundCreditForJob(jobId: string): Promise<void> {
  try {
    const db = await getDb();
    const paid = await db.collection<CreditLedgerDoc>(collections.creditLedger).findOne({ jobId, reason: "tryon" });
    if (paid) await grantCredits(paid.userId, 1, "refund_failed_tryon", `refund:${jobId}`);
  } catch (error) {
    logger.error("credit_refund_failed", { jobId, error });
  }
}

/** Give a credit back when the try-on never started (no job id yet). */
export async function refundCreditEntry(entryId: ObjectId, userId: ObjectId): Promise<void> {
  try {
    await grantCredits(userId, 1, "refund_failed_tryon", `refund:entry:${entryId.toHexString()}`);
  } catch (error) {
    logger.error("credit_refund_failed", { entryId: entryId.toHexString(), error });
  }
}

/**
 * An admin gives (positive) or removes (negative) credits. `ref` comes from the form, so a
 * double click applies once. Removing more than the balance changes nothing.
 */
export async function adjustCredits(input: {
  userId: ObjectId;
  amount: number;
  ref: string;
  adminEmail: string;
  note: string;
}): Promise<"applied" | "repeat" | "not_enough"> {
  if (!Number.isInteger(input.amount) || input.amount === 0) throw new Error("adjustCredits needs a whole number");
  const db = await getDb();
  const ledger = db.collection<Omit<CreditLedgerDoc, "_id">>(collections.creditLedger);
  let entryId: ObjectId;
  try {
    const entry = await ledger.insertOne({
      userId: input.userId,
      amount: input.amount,
      reason: "admin_adjust",
      ref: `admin:${input.ref}`,
      adminEmail: input.adminEmail,
      ...(input.note ? { note: input.note } : {}),
      createdAt: new Date(),
    });
    entryId = entry.insertedId;
  } catch (error) {
    if (isDuplicateKey(error)) return "repeat";
    throw error;
  }
  const updated = await db
    .collection<CreditHolder>(collections.users)
    .updateOne(input.amount < 0 ? { _id: input.userId, credits: { $gte: -input.amount } } : { _id: input.userId }, { $inc: { credits: input.amount } });
  if (updated.modifiedCount === 1) return "applied";
  await ledger.deleteOne({ _id: entryId });
  return "not_enough";
}

/** The latest entries for the account page. */
export async function creditHistory(userId: ObjectId, limit = 20): Promise<CreditLedgerDoc[]> {
  const db = await getDb();
  return db
    .collection<CreditLedgerDoc>(collections.creditLedger)
    .find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}
