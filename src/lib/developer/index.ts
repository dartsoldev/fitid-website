import "server-only";
import { after, NextResponse, type NextRequest } from "next/server";
import { ObjectId } from "mongodb";
import { HttpError, RateLimitError, ValidationError } from "@/lib/admin/auth/errors";
import { localRateLimiter, rateLimiter } from "@/lib/admin/auth/rate-limit";
import { linkCreditToJob, refundCreditEntry, refundCreditForJob, spendCredit } from "@/lib/credits";
import { collections, getDb } from "@/lib/db/mongo";
import { emailLowCredits, emailOutOfCredits } from "@/lib/email/customer";
import { logger } from "@/lib/logger";
import { TRYON_STEPS } from "@/lib/tryon/config";
import { clientIp, modelFetch, toGarmentUrl, toModelImage, TRYON_LIMITS } from "@/lib/tryon/server";
import { ALL_SCOPE, recordTryOn } from "@/lib/usage";
import type { UserDoc } from "@/lib/users/session";
import {
  API_LIMITS,
  decodeDataUrl,
  hashApiKey,
  keyHint,
  looksLikeApiJob,
  newApiKey,
  newJobId,
  readBearer,
  TEST_PICTURE_MS,
  type KeyMode,
} from "./rules";

export * from "./rules";

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

interface ApiKeyDoc {
  _id: ObjectId;
  ownerId: ObjectId;
  name: string;
  mode: KeyMode;
  /** The key itself is shown once and never stored. */
  hash: string;
  hint: string;
  createdAt: Date;
  lastUsedAt?: Date;
}

/** What the dashboard is allowed to see. */
export interface PublicApiKey {
  id: string;
  name: string;
  mode: KeyMode;
  hint: string;
  createdAt: string;
  lastUsedAt: string | null;
}

/** One picture started through the API. Removed on `expiresAt`. No photo is kept here. */
interface ApiJobDoc {
  _id: string;
  ownerId: ObjectId;
  mode: KeyMode;
  /** The AI server's job; missing for test pictures and while a real one is being started. */
  modelJobId?: string;
  testResult?: "completed" | "failed";
  status: "processing" | "completed" | "failed";
  error?: string;
  createdAt: Date;
  expiresAt: Date;
}

/** Usage counter for pictures an account made through the API. */
export const apiScope = (userId: string) => `api:${userId}`;

const keysCollection = async () => (await getDb()).collection<ApiKeyDoc>(collections.apiKeys);
const jobsCollection = async () => (await getDb()).collection<ApiJobDoc>(collections.apiJobs);

/* ---------- keys (dashboard) ---------- */

function toPublicKey(doc: ApiKeyDoc): PublicApiKey {
  return {
    id: doc._id.toHexString(),
    name: doc.name,
    mode: doc.mode,
    hint: doc.hint,
    createdAt: doc.createdAt.toISOString(),
    lastUsedAt: doc.lastUsedAt?.toISOString() ?? null,
  };
}

export async function listApiKeys(ownerId: ObjectId): Promise<PublicApiKey[]> {
  return (await (await keysCollection()).find({ ownerId }).sort({ createdAt: 1 }).toArray()).map(toPublicKey);
}

/** Make a key. `secret` is returned this one time only. */
export async function createApiKey(ownerId: ObjectId, input: { name: unknown; mode: unknown }): Promise<{ key: PublicApiKey; secret: string }> {
  const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
  if (!name) throw new ValidationError("Give the key a name, for example the project it is for.");
  if (name.length > API_LIMITS.nameMax) throw new ValidationError(`Keep the name under ${API_LIMITS.nameMax} characters.`);
  if (input.mode !== "test" && input.mode !== "live") throw new ValidationError("Choose a test key or a live key.");
  const col = await keysCollection();
  if ((await col.countDocuments({ ownerId })) >= API_LIMITS.keysPerUser) {
    throw new ValidationError(`You can have up to ${API_LIMITS.keysPerUser} keys. Delete one you no longer use first.`);
  }
  const secret = newApiKey(input.mode);
  const doc: Omit<ApiKeyDoc, "_id"> = { ownerId, name, mode: input.mode, hash: hashApiKey(secret), hint: keyHint(secret), createdAt: new Date() };
  const result = await col.insertOne(doc as ApiKeyDoc);
  return { key: toPublicKey({ ...doc, _id: result.insertedId }), secret };
}

/** Delete a key. It stops working at once. */
export async function deleteApiKey(ownerId: ObjectId, id: string): Promise<void> {
  const result = /^[a-f0-9]{24}$/.test(id) ? await (await keysCollection()).deleteOne({ _id: new ObjectId(id), ownerId }) : null;
  if (!result?.deletedCount) throw new HttpError(404, "Key not found.");
}

/* ---------- requests ---------- */

export interface ApiCaller {
  user: UserDoc;
  mode: KeyMode;
  keyName: string;
}

const coded = (status: number, code: string, message: string) => new HttpError(status, message, { code });

/** Who is calling, from the key in the Authorization header. */
export async function requireApiKey(request: NextRequest): Promise<ApiCaller> {
  const ip = await localRateLimiter.hit(`api:ip:${clientIp(request)}`, API_LIMITS.requestsPerMinute * 2, MINUTE_MS);
  if (!ip.ok) throw new RateLimitError(ip.retryAfterSeconds);
  const invalid = coded(401, "invalid_key", 'Send your key in this header: "Authorization: Bearer tc_...". Make a key at /dashboard/developers.');
  const secret = readBearer(request.headers.get("authorization"));
  if (!secret) throw invalid;
  const keys = await keysCollection();
  const key = await keys.findOne({ hash: hashApiKey(secret) });
  const user = key ? await (await getDb()).collection<UserDoc>(collections.users).findOne({ _id: key.ownerId }) : null;
  if (!key || !user || user.status !== "active") throw invalid;
  const mine = await localRateLimiter.hit(`api:user:${user._id.toHexString()}`, API_LIMITS.requestsPerMinute, MINUTE_MS);
  if (!mine.ok) throw new RateLimitError(mine.retryAfterSeconds);
  if (!key.lastUsedAt || Date.now() - key.lastUsedAt.getTime() > MINUTE_MS) {
    after(() => keys.updateOne({ _id: key._id }, { $set: { lastUsedAt: new Date() } }).catch(() => undefined));
  }
  return { user, mode: key.mode, keyName: key.name };
}

/** An image given as an uploaded file, a "data:image/..." value or a public https link. */
export async function readApiImage(value: unknown, field: "person_image" | "garment_image"): Promise<string> {
  if (value instanceof File) return toModelImage(value, `"${field}"`);
  if (typeof value === "string" && value.startsWith("data:")) {
    const bytes = decodeDataUrl(value);
    if (bytes) return toModelImage(new File([new Uint8Array(bytes)], "image"), `"${field}"`);
  } else if (typeof value === "string" && value) {
    try {
      return toGarmentUrl(value);
    } catch {
      // Explained below, in words that fit the API.
    }
  }
  throw new ValidationError(`"${field}" must be an image file, a "data:image/...;base64,..." value or a public https link.`);
}

export interface PublicApiJob {
  id: string;
  status: "processing" | "completed" | "failed";
  mode: KeyMode;
  created_at: string;
  expires_at: string;
  image_url: string | null;
  error: string | null;
}

function toPublicJob(job: ApiJobDoc, origin: string): PublicApiJob {
  return {
    id: job._id,
    status: job.status,
    mode: job.mode,
    created_at: job.createdAt.toISOString(),
    expires_at: job.expiresAt.toISOString(),
    image_url: job.status === "completed" ? `${origin}/api/v1/tryons/${job._id}/image` : null,
    error: job.error ?? null,
  };
}

export interface StartInput {
  person: string;
  garment: string;
  category: string;
  photoType: string;
  idempotencyKey: string | null;
  testResult: "completed" | "failed";
}

/** Start a picture, or find the one an earlier request with the same Idempotency-Key started. */
export async function startApiTryOn(caller: ApiCaller, input: StartInput, origin: string): Promise<{ job: PublicApiJob; repeated: boolean }> {
  const { user, mode } = caller;
  const ownerId = user._id;
  const jobs = await jobsCollection();
  const now = new Date();
  const job: ApiJobDoc = {
    _id: newJobId(ownerId.toHexString(), mode, input.idempotencyKey),
    ownerId,
    mode,
    ...(mode === "test" ? { testResult: input.testResult } : {}),
    status: "processing",
    createdAt: now,
    expiresAt: new Date(now.getTime() + API_LIMITS.resultDays * DAY_MS),
  };

  if (input.idempotencyKey) {
    const earlier = await jobs.findOne({ _id: job._id });
    if (earlier) return { job: toPublicJob(earlier, origin), repeated: true };
  }
  const pace = await rateLimiter.hit(`api:start:${ownerId.toHexString()}`, API_LIMITS.startsPerMinute, MINUTE_MS);
  if (!pace.ok) throw new RateLimitError(pace.retryAfterSeconds);

  try {
    await jobs.insertOne(job);
  } catch (error) {
    // Two copies of one request at the same moment: the first one wins, and only it is charged.
    const winner = (error as { code?: number }).code === 11000 ? await jobs.findOne({ _id: job._id }) : null;
    if (winner) return { job: toPublicJob(winner, origin), repeated: true };
    throw error;
  }
  if (mode === "test") return { job: toPublicJob(job, origin), repeated: false };

  let entryId: ObjectId | null = null;
  let modelJobId: string;
  try {
    entryId = await spendCredit(ownerId);
    if (!entryId) throw coded(402, "no_credits", "This account has no credits left. Add more at /credits, or use a test key.");
    const everyone = await rateLimiter.hit("tryon:global", TRYON_LIMITS.global.limit, TRYON_LIMITS.global.windowMs);
    if (!everyone.ok) {
      logger.security("tryon_global_limit", { via: "api" });
      throw coded(429, "daily_cap", "Tryonclick has made as many pictures as it can for today. Please try again tomorrow.");
    }
    const response = await modelFetch("/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        person_image: input.person,
        garment_image: input.garment,
        category: input.category,
        garment_photo_type: input.photoType,
        num_timesteps: TRYON_STEPS,
      }),
    });
    const data = response.ok ? ((await response.json().catch(() => ({}))) as { id?: unknown }) : {};
    if (typeof data.id !== "string") {
      logger.error("api_tryon_submit_failed", { status: response.status });
      throw new HttpError(502, "The AI server could not start this picture. Please try again.");
    }
    modelJobId = data.id;
  } catch (error) {
    // Nothing was started: give the credit back, and forget the job so the same request can be retried.
    if (entryId) await refundCreditEntry(entryId, ownerId);
    await jobs.deleteOne({ _id: job._id }).catch(() => undefined);
    throw error;
  }
  await Promise.all([jobs.updateOne({ _id: job._id }, { $set: { modelJobId } }), linkCreditToJob(entryId, modelJobId)]);
  if ((user.credits ?? 0) <= 1) emailOutOfCredits(ownerId);
  else emailLowCredits(ownerId);
  after(() => recordTryOn([ALL_SCOPE, apiScope(ownerId.toHexString())]));
  return { job: toPublicJob(job, origin), repeated: false };
}

const FAILURES: Record<string, string> = {
  invalid_image: "The AI could not use one of the images. Check that any links open, and use a clear photo of one person.",
  expired: "This picture has expired. Please make it again.",
};

/** A picture that belongs to the caller, brought up to date. Other people's pictures look like they do not exist. */
async function currentJob(caller: ApiCaller, id: string): Promise<ApiJobDoc> {
  const jobs = await jobsCollection();
  const job = looksLikeApiJob(id) ? await jobs.findOne({ _id: id, ownerId: caller.user._id, mode: caller.mode }) : null;
  if (!job || job.expiresAt <= new Date()) throw coded(404, "not_found", "Picture not found. Use the same kind of key (test or live) that made it.");
  if (job.status !== "processing") return job;

  const age = Date.now() - job.createdAt.getTime();
  let set: Partial<ApiJobDoc> | null = null;
  if (job.mode === "test") {
    if (age >= TEST_PICTURE_MS) set = job.testResult === "failed" ? { status: "failed", error: "This is a test failure." } : { status: "completed" };
  } else if (!job.modelJobId) {
    // Starting takes seconds. If it never finished, the server stopped half way.
    if (age > 3 * MINUTE_MS) set = { status: "failed", error: "This picture could not be started. Please try again." };
  } else {
    const response = await modelFetch(`/status/${job.modelJobId}`, { timeoutMs: 30_000 });
    if (!response.ok) throw new HttpError(502, "The AI server did not answer. Please check again in a moment.");
    const data = (await response.json()) as { status?: string; error_code?: string };
    if (data.status === "completed") set = { status: "completed" };
    if (data.status === "failed") {
      if (data.error_code !== "expired") await refundCreditForJob(job.modelJobId);
      set = { status: "failed", error: FAILURES[data.error_code ?? ""] ?? "The picture could not be made. Please try different images." };
    }
  }
  if (!set) return job;
  await jobs.updateOne({ _id: job._id }, { $set: set });
  return { ...job, ...set };
}

export async function getApiTryOn(caller: ApiCaller, id: string, origin: string): Promise<PublicApiJob> {
  return toPublicJob(await currentJob(caller, id), origin);
}

/** The finished picture: the AI server's reply to stream, or "sample" for a test picture. */
export async function getApiImage(caller: ApiCaller, id: string): Promise<Response | "sample"> {
  const job = await currentJob(caller, id);
  if (job.status !== "completed") throw coded(409, "not_ready", "This picture is not ready. Check its status first.");
  if (job.mode === "test") return "sample";
  const response = await modelFetch(`/result/${job.modelJobId}`, { timeoutMs: 30_000 });
  if (!response.ok || !response.body) throw coded(404, "not_found", "Picture not found.");
  return response;
}

/* ---------- replies ---------- */

const CODES: Record<number, string> = { 400: "invalid_request", 401: "invalid_key", 404: "not_found", 429: "too_many_requests" };

export function apiJson<T>(data: T, status = 200, headers: Record<string, string> = {}): NextResponse {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store", ...headers } });
}

/** Every error has the same shape: { error: { code, message } }. */
export function apiError(error: unknown, request: NextRequest): NextResponse {
  if (error instanceof HttpError) {
    const given = (error.details as { code?: unknown } | undefined)?.code;
    const code = typeof given === "string" ? given : (CODES[error.status] ?? "server_error");
    const wait = error instanceof RateLimitError ? { "Retry-After": String(error.retryAfterSeconds) } : undefined;
    const message = error instanceof RateLimitError ? "Too many requests. Wait the number of seconds in the Retry-After header." : error.message;
    return apiJson({ error: { code, message } }, error.status, wait);
  }
  logger.error("api_unhandled", { path: request.nextUrl.pathname, error });
  return apiJson({ error: { code: "server_error", message: "Something went wrong on our side. Please try again." } }, 500);
}
