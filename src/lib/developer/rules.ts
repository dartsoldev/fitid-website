/**
 * Developer API: the parts with no database or network, shared by the server, the pages and the tests.
 *
 * A key is a secret (unlike a store key): it belongs on the developer's own server, never in a web page.
 *   tc_test_...  free, returns a sample picture, never uses a credit or the AI server
 *   tc_live_...  makes real pictures, one credit each, given back if the picture fails
 */
import { createHash, randomBytes } from "node:crypto";
import { estimateBody, heightInRange, HEIGHT_CM, recommendSizes, WEIGHT_KG, weightInRange, type QuickCategory, type SizeAnswers } from "@/lib/size/quick-size";
import { recommendFromStoreChart, sanitizeStoreChart } from "@/lib/size/store-chart";

export type KeyMode = "test" | "live";

export const API_LIMITS = {
  keysPerUser: 5,
  nameMax: 40,
  /** Pictures one account may start in a minute. */
  startsPerMinute: 10,
  /** Requests of any kind one account may make in a minute. */
  requestsPerMinute: 300,
  /** Pictures can be fetched for this long. The AI server itself forgets them after 7 days. */
  resultDays: 6,
} as const;

/** How long a test picture pretends to take. */
export const TEST_PICTURE_MS = 3_000;

const KEY = /^tc_(test|live)_[A-Za-z0-9_-]{32}$/;

export function newApiKey(mode: KeyMode): string {
  return `tc_${mode}_${randomBytes(24).toString("base64url")}`;
}

/** Only this is stored, so a stolen database does not reveal anyone's key. */
export function hashApiKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

/** The start of a key, enough to recognise it in a list. */
export function keyHint(key: string): string {
  return `${key.slice(0, 12)}…`;
}

/** The key in an "Authorization: Bearer ..." header, or null. */
export function readBearer(header: string | null): string | null {
  const match = /^Bearer\s+(\S+)$/i.exec(header?.trim() ?? "");
  return match && KEY.test(match[1]!) ? match[1]! : null;
}

const JOB = /^tryon_[A-Za-z0-9_-]{24}$/;

export function looksLikeApiJob(id: string): boolean {
  return JOB.test(id);
}

/**
 * The id of a new picture. With an Idempotency-Key the id is worked out from it, so sending the
 * same request twice (a retry after a lost reply) finds the first picture and is not charged again.
 */
export function newJobId(ownerId: string, mode: KeyMode, idempotencyKey: string | null): string {
  if (!idempotencyKey) return `tryon_${randomBytes(18).toString("base64url")}`;
  const code = createHash("sha256").update(JSON.stringify([ownerId, mode, idempotencyKey])).digest("base64url");
  return `tryon_${code.slice(0, 24)}`;
}

/** null when there is none; false when it is not usable. */
export function readIdempotencyKey(header: string | null): string | null | false {
  if (header === null) return null;
  return /^[\x21-\x7e]{1,100}$/.test(header) ? header : false;
}

/** The bytes of a "data:image/...;base64,..." value, or null. */
export function decodeDataUrl(value: string): Buffer | null {
  const comma = value.indexOf(",");
  if (comma < 0 || !/^data:image\/[a-z0-9.+-]{1,40};base64$/i.test(value.slice(0, comma))) return null;
  const bytes = Buffer.from(value.slice(comma + 1), "base64");
  return bytes.length ? bytes : null;
}

/* ---------- size ---------- */

export interface ApiSize {
  category: QuickCategory;
  size: string;
  between: { snugger: string; looser: string } | null;
  reason: string;
  /** "yours" when the size came from the chart in the request. */
  chart: "yours" | "generic";
  estimated_body_cm: { chest: number; waist: number; hips: number };
}

/** Answer a size request, or say in plain words what is wrong with it. */
export function sizeFromRequest(body: Record<string, unknown>): { ok: true; size: ApiSize } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error });
  const { sex, fit = "regular", height_cm: heightCm, weight_kg: weightKg, category, size_chart: rawChart } = body;
  if (sex !== "female" && sex !== "male") return fail('"sex" must be "female" or "male" (it picks the body formula).');
  if (typeof heightCm !== "number" || !heightInRange(heightCm)) return fail(`"height_cm" must be a number from ${HEIGHT_CM.min} to ${HEIGHT_CM.max}.`);
  if (typeof weightKg !== "number" || !weightInRange(weightKg)) return fail(`"weight_kg" must be a number from ${WEIGHT_KG.min} to ${WEIGHT_KG.max}.`);
  if (fit !== "snug" && fit !== "regular" && fit !== "relaxed") return fail('"fit" must be "snug", "regular" or "relaxed".');
  if (category !== "tops" && category !== "bottoms" && category !== "dresses") return fail('"category" must be "tops", "bottoms" or "dresses".');

  const answers: SizeAnswers = { sex, heightCm, weightKg, fit };
  let result;
  if (rawChart !== undefined) {
    const usable = rawChart !== null && typeof rawChart === "object" && !Array.isArray(rawChart);
    const chart = usable ? sanitizeStoreChart({ ...rawChart, type: category }) : null;
    result = chart ? recommendFromStoreChart(chart, answers) : null;
    if (!result) {
      return fail('"size_chart" could not be used. Give at least two sizes, small to large, each with chest, waist or hips as [min, max] in centimetres.');
    }
  } else {
    result = recommendSizes(answers).find((r) => r.category === category);
    if (!result) return fail('There is no general chart for men\'s dresses. Send your own "size_chart".');
  }
  const estimate = estimateBody(answers);
  return {
    ok: true,
    size: {
      category,
      size: result.size,
      between: result.between,
      reason: result.reason,
      chart: rawChart === undefined ? "generic" : "yours",
      estimated_body_cm: { chest: estimate.chestCm, waist: estimate.waistCm, hips: estimate.hipsCm },
    },
  };
}
