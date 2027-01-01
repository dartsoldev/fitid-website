import "server-only";
import { randomBytes } from "node:crypto";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { HttpError } from "@/lib/admin/auth/errors";
import { getDb } from "@/lib/db/mongo";
import { emailBrand, emailConfigured, sendEmail } from "@/lib/email/mailer";
import { signInCodeEmail } from "@/lib/email/templates";
import { logger } from "@/lib/logger";
import {
  EMAIL_CODE_MAX_ATTEMPTS,
  EMAIL_CODE_RESEND_MS,
  EMAIL_CODE_TTL_MS,
  hashEmailCode,
  newEmailCode,
  sameHash,
} from "./email-code-rules";

/**
 * "Sign up with email": a 6-digit code sent to the address, typed back on the site.
 * One live code per address. Only a salted hash of the code is kept, and it expires by itself.
 */

const COLLECTION = "site_email_codes";

interface EmailCodeDoc {
  email: string;
  codeHash: string;
  salt: string;
  attempts: number;
  createdAt: Date;
  expiresAt: Date;
}

let indexes: Promise<unknown> | null = null;

async function codes() {
  const db = await getDb();
  const collection = db.collection<EmailCodeDoc>(COLLECTION);
  indexes ??= Promise.all([
    collection.createIndex({ email: 1 }, { unique: true }),
    collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]).catch((error) => {
    indexes = null;
    throw error;
  });
  await indexes;
  return collection;
}

export function emailSignInConfigured(): boolean {
  return emailConfigured();
}

/** Send a new code. Limited per address and per visitor, so nobody can flood someone's inbox. */
export async function sendSignInCode(email: string, ip: string): Promise<void> {
  if (!emailSignInConfigured()) throw new HttpError(503, "Email sign-in is not switched on yet. Please use Google for now.");
  const perIp = await rateLimiter.hit(`auth:email:send:ip:${ip}`, 10, 15 * 60 * 1000);
  const perEmail = await rateLimiter.hit(`auth:email:send:to:${email}`, 5, 60 * 60 * 1000);
  if (!perIp.ok || !perEmail.ok) throw new HttpError(429, "Too many codes asked for. Please wait a few minutes and try again.");

  const collection = await codes();
  const existing = await collection.findOne({ email });
  if (existing && Date.now() - existing.createdAt.getTime() < EMAIL_CODE_RESEND_MS) {
    throw new HttpError(429, "We just sent you a code. Please wait a few seconds before asking for another.");
  }

  const code = newEmailCode();
  const salt = randomBytes(16).toString("hex");
  const now = new Date();
  await collection.updateOne(
    { email },
    { $set: { codeHash: hashEmailCode(email, code, salt), salt, attempts: 0, createdAt: now, expiresAt: new Date(now.getTime() + EMAIL_CODE_TTL_MS) } },
    { upsert: true },
  );
  const result = await sendEmail({ to: email, purpose: "sign_in_code", email: signInCodeEmail(emailBrand(), { code, minutes: EMAIL_CODE_TTL_MS / 60_000 }) });
  if (!result.sent) {
    await collection.deleteOne({ email });
    throw new HttpError(502, "We could not send the email. Please check the address, or use Google to sign in.");
  }
}

/** True when the code is right. Each wrong guess counts, and the code is used up on success. */
export async function checkSignInCode(email: string, code: string, ip: string): Promise<boolean> {
  const limit = await rateLimiter.hit(`auth:email:check:ip:${ip}`, 30, 15 * 60 * 1000);
  if (!limit.ok) throw new HttpError(429, "Too many tries. Please wait a few minutes and try again.");

  const collection = await codes();
  const doc = await collection.findOne({ email });
  if (!doc || doc.expiresAt <= new Date()) throw new HttpError(400, "This code has run out. Please ask for a new one.", { code: "expired" });
  if (doc.attempts >= EMAIL_CODE_MAX_ATTEMPTS) throw new HttpError(400, "Too many wrong codes. Please ask for a new one.", { code: "expired" });

  // Count the try before checking, so parallel guesses cannot get round the limit.
  const counted = await collection.findOneAndUpdate(
    { email, codeHash: doc.codeHash, attempts: { $lt: EMAIL_CODE_MAX_ATTEMPTS } },
    { $inc: { attempts: 1 } },
  );
  if (!counted) throw new HttpError(400, "Too many wrong codes. Please ask for a new one.", { code: "expired" });

  if (!sameHash(hashEmailCode(email, code, doc.salt), doc.codeHash)) {
    logger.info("email_code_wrong", { attempts: counted.attempts + 1 });
    return false;
  }
  await collection.deleteOne({ email, codeHash: doc.codeHash });
  return true;
}
