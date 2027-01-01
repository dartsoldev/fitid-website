import { after, type NextRequest } from "next/server";
import { HttpError, ValidationError } from "@/lib/admin/auth/errors";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import type { ObjectId } from "mongodb";
import { blockedMessage, choosePayment, linkCreditToJob, refundCreditEntry, spendCredit } from "@/lib/credits";
import { emailLowCredits, emailOutOfCredits } from "@/lib/email/customer";
import { logger } from "@/lib/logger";
import { storeForTryOn } from "@/lib/stores";
import { cleanPage, cleanVisitor, recordStoreTryOn } from "@/lib/stores/sales";
import { TRYON_AUTO, TRYON_CATEGORIES, TRYON_PHOTO_TYPES, TRYON_STEPS } from "@/lib/tryon/config";
import { earlyVisitor, EARLY_STARTED_SCOPE, EARLY_USED_SCOPE, markBusy, returnEarly, startEarly, takeEarly } from "@/lib/tryon/early";
import { addFreeTry, freeTriesLeft, readFreeTries } from "@/lib/tryon/free-tries";
import { markFreeTryOn } from "@/lib/tryon/watermark";
import { ALL_SCOPE, recordTryOn, storeScope } from "@/lib/usage";
import { currentUser } from "@/lib/users/session";
import {
  assertSameSite,
  clientIp,
  FREE_TRY_COOKIE,
  FREE_TRY_COOKIE_OPTIONS,
  issueExtrasToken,
  modelFetch,
  readExtrasToken,
  toGarmentUrl,
  toModelImage,
  tryOnConfigured,
  tryOnError,
  tryOnJson,
  TRYON_EXTRAS,
  TRYON_LIMITS,
} from "@/lib/tryon/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const categories = new Set<string>([TRYON_AUTO, ...TRYON_CATEGORIES.map((c) => c.value)]);
const photoTypes = new Set<string>([TRYON_AUTO, ...TRYON_PHOTO_TYPES.map((c) => c.value)]);

/**
 * POST /api/tryon?warm=1: get ready before the shopper presses Generate.
 *
 * After a quiet time three things are cold: the AI server (30 s or more), this function, and its
 * database connection (several seconds). The call goes through this same route on purpose, so it is
 * this function that warms up, not another one. Waking the GPU costs money, so it is limited per
 * visitor and per day. It is only a head start: if it fails, the try-on itself still works.
 */
async function warmUp(request: NextRequest) {
  if (!tryOnConfigured()) return tryOnJson({ ok: false });
  const mine = await rateLimiter.hit(`tryon:warm:ip:${clientIp(request)}`, TRYON_LIMITS.warmPerIp.limit, TRYON_LIMITS.warmPerIp.windowMs);
  if (!mine.ok) return tryOnJson({ ok: false });
  const everyone = await rateLimiter.hit("tryon:warm:global", TRYON_LIMITS.warmGlobal.limit, TRYON_LIMITS.warmGlobal.windowMs);
  if (!everyone.ok) return tryOnJson({ ok: false });
  const response = await modelFetch("/warm", { method: "POST", timeoutMs: 10_000 }).catch(() => null);
  return tryOnJson({ ok: Boolean(response?.ok) });
}

interface ModelRequest {
  person: string;
  garment: string;
  category: string;
  photoType: string;
}

/** The two pictures and the options, checked and made ready for the model server. */
async function readModelRequest(form: FormData): Promise<ModelRequest> {
  const category = String(form.get("category") ?? TRYON_AUTO);
  const photoType = String(form.get("photoType") ?? TRYON_AUTO);
  if (!categories.has(category) || !photoTypes.has(photoType)) throw new ValidationError("Choose a garment type.");
  const [person, garment] = await Promise.all([
    toModelImage(form.get("person"), "your photo"),
    form.has("garmentUrl") ? toGarmentUrl(form.get("garmentUrl")) : toModelImage(form.get("garment"), "the garment photo"),
  ]);
  return { person, garment, category, photoType };
}

const askModel = ({ person, garment, category, photoType }: ModelRequest) =>
  modelFetch("/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ person_image: person, garment_image: garment, category, garment_photo_type: photoType, num_timesteps: TRYON_STEPS }),
  });

async function readForm(request: NextRequest): Promise<FormData> {
  try {
    return await request.formData();
  } catch {
    throw new ValidationError("Send the two images as a form upload.");
  }
}

/**
 * POST /api/tryon?early=check: may this visitor have a picture started before the click? -> { ok }
 * POST /api/tryon?early=start: start it (same form as a try-on) -> { ticket } or { ticket: null }
 *
 * Nothing is paid here and the picture cannot be seen. Pressing Generate sends the ticket to the
 * normal route below, which takes the free try or credit. A "no" is never an error: the shopper
 * simply gets a normal try-on.
 */
async function early(request: NextRequest, step: string | null) {
  const visitor = await earlyVisitor(request);
  if (step === "check") return tryOnJson({ ok: Boolean(visitor) });
  if (!visitor) return tryOnJson({ ticket: null });
  const input = await readModelRequest(await readForm(request));
  const ticket = await startEarly(visitor, async () => {
    const response = await askModel(input);
    const data = response.ok ? ((await response.json().catch(() => ({}))) as { id?: unknown }) : {};
    return typeof data.id === "string" ? data.id : null;
  });
  if (ticket) after(() => recordTryOn([EARLY_STARTED_SCOPE]));
  return tryOnJson({ ticket });
}

/**
 * Start a try-on. Body: multipart form with `person`, then either `garment` (an image file)
 * or `garmentUrl` (a public https link, used by the store widget), and optional
 * `category`, `photoType` (default "auto").
 *
 * With `extrasToken` (from an earlier reply) the request is one of the widget's background
 * "other colours" pictures: it does not use a free try, but only a few are allowed per token.
 *
 * With `earlyTicket` (and no pictures) the picture has already been started: see early() above.
 * It is paid for here like any other. Error code "early_gone" means: send the pictures instead.
 */
export async function POST(request: NextRequest) {
  // Handed in, but not paid for yet: if anything below refuses the try-on, the ticket is given back.
  let heldTicket: string | null = null;
  try {
    assertSameSite(request);
    if (request.nextUrl.searchParams.has("warm")) return await warmUp(request);
    if (request.nextUrl.searchParams.has("early")) return await early(request, request.nextUrl.searchParams.get("early"));

    const started = Date.now();
    const form = await readForm(request);
    let earlyJob: string | null = null;
    let input: ModelRequest | null = null;
    if (form.has("earlyTicket")) {
      // Early pictures are for our own pages only, never a store's or the "other colours".
      earlyJob = form.has("storeToken") || form.has("extrasToken") ? null : await takeEarly(form.get("earlyTicket"));
      if (!earlyJob) throw new HttpError(409, "Please try again.", { code: "early_gone" });
      heldTicket = String(form.get("earlyTicket"));
    } else {
      input = await readModelRequest(form);
    }

    const imagesReady = Date.now();

    // Count the attempt only once the input is valid, so a bad upload does not use up a free try.
    const ip = clientIp(request);
    const isExtra = form.has("extrasToken");
    let remaining: number | undefined;
    // A try-on paid with a credit: who paid, and the ledger entry to give back if it fails.
    let paidWith: { userId: ObjectId; entryId: ObjectId } | null = null;
    let creditsLeft: number | undefined;
    // This device is using one of its free try-ons now (the cookie's value after this one).
    let usesGuestTry = false;
    const freeUsed = readFreeTries(request.cookies.get(FREE_TRY_COOKIE)?.value);
    // Made through a store's key (the widget on a store's own website)?
    let storeId: string | null = null;
    if (!isExtra && form.has("storeToken")) {
      const check = await storeForTryOn(form.get("storeToken"));
      if (check && "blocked" in check) throw new HttpError(429, check.blocked, { code: "store_limit" });
      if (check) storeId = check.store._id.toHexString();
    }
    if (isExtra) {
      const tokenId = form.has("garmentUrl") ? readExtrasToken(form.get("extrasToken"), ip) : null;
      if (!tokenId) throw new HttpError(403, "This background try-on is not allowed.");
      const extras = await rateLimiter.hit(`tryon:extras:${tokenId}`, TRYON_EXTRAS.perTryOn, TRYON_EXTRAS.windowMs);
      if (!extras.ok) throw new HttpError(429, "No more background try-ons for this picture.");
    } else {
      let free = false;
      if (storeId) {
        const mine = await rateLimiter.hit(`tryon:store-ip:${ip}`, TRYON_LIMITS.storeShopper.limit, TRYON_LIMITS.storeShopper.windowMs);
        free = mine.ok;
        remaining = mine.remaining;
      } else if (freeTriesLeft(freeUsed) > 0) {
        const mine = await rateLimiter.hit(`tryon:guest-ip:${ip}`, TRYON_LIMITS.guestPerIp.limit, TRYON_LIMITS.guestPerIp.windowMs);
        free = usesGuestTry = mine.ok;
        if (free) remaining = freeTriesLeft(freeUsed) - 1;
      }
      if (!free) {
        // Free try-ons are used up: a signed-in shopper can pay with a credit.
        const user = await currentUser();
        const payment = choosePayment({ freeLeft: false, signedIn: Boolean(user), credits: user?.credits ?? 0 });
        const entryId = payment.kind === "credit" && user ? await spendCredit(user._id) : null;
        if (storeId && !entryId) {
          // Inside a shop's page a Tryonclick sign-in is not available, so do not ask for one.
          throw new HttpError(429, `You have used today's ${TRYON_LIMITS.storeShopper.limit} free try-ons in this store. Please come back tomorrow.`, { code: "store_shopper_limit" });
        }
        if (!entryId || !user) {
          const reason = payment.kind === "blocked" ? payment.reason : "no_credits";
          logger.security("tryon_ip_limit", { ip, reason });
          throw new HttpError(429, blockedMessage(reason), { code: reason });
        }
        paidWith = { userId: user._id, entryId };
        creditsLeft = Math.max(0, (user.credits ?? 0) - 1);
        remaining = 0;
      }
    }
    const everyone = await rateLimiter.hit("tryon:global", TRYON_LIMITS.global.limit, TRYON_LIMITS.global.windowMs);
    if (!everyone.ok) {
      logger.security("tryon_global_limit", {});
      if (paidWith) await refundCreditEntry(paidWith.entryId, paidWith.userId);
      throw new HttpError(429, "Tryonclick has made as many pictures as it can for today. Please try again tomorrow.", { code: "daily_cap" });
    }

    const allowed = Date.now();
    let jobId = earlyJob;
    if (input) {
      const response = await askModel(input);
      const data = response.ok ? ((await response.json().catch(() => ({}))) as { id?: unknown }) : {};
      if (!response.ok || typeof data.id !== "string") {
        if (paidWith) await refundCreditEntry(paidWith.entryId, paidWith.userId);
        if (!response.ok) {
          logger.error("tryon_submit_failed", { status: response.status });
          throw new HttpError(502, "The model server could not start this try-on. Please try again.");
        }
        throw new HttpError(502, "The model server sent an unexpected reply.");
      }
      jobId = data.id;
    }
    if (!jobId) throw new HttpError(502, "The model server sent an unexpected reply.");
    heldTicket = null; // paid for: it stays used
    if (paidWith) {
      await linkCreditToJob(paidWith.entryId, jobId);
      if (creditsLeft === 0) emailOutOfCredits(paidWith.userId);
      else emailLowCredits(paidWith.userId);
    }
    // Counted after the reply is sent, so the shopper does not wait for it.
    const scopes = storeId ? [ALL_SCOPE, storeScope(storeId)] : [ALL_SCOPE];
    // The store's "sales after a try-on": remember that this shopper tried this product.
    const storeVisitor = storeId ? cleanVisitor(form.get("storeVisitor")) : null;
    if (storeId && storeVisitor) {
      const tried = storeId;
      const page = cleanPage(form.get("storePage"));
      after(() => recordStoreTryOn(tried, storeVisitor, page).catch((error) => logger.error("store_tryon_record_failed", { error })));
    }
    after(() => Promise.all([recordTryOn(earlyJob ? [...scopes, EARLY_USED_SCOPE] : scopes), earlyJob ? null : markBusy().catch(() => undefined)]));
    // A free try-on by someone who is not signed in gets the tryonclick.com badge. Signed-in
    // shoppers, paid pictures and store shoppers get a clean picture.
    const watermark = usesGuestTry && !(await currentUser());
    if (watermark) await markFreeTryOn(jobId);
    const reply = tryOnJson(
      { id: jobId, remaining, credits: creditsLeft, usedCredit: Boolean(paidWith), watermark, extrasToken: isExtra ? undefined : issueExtrasToken(ip) },
      202,
    );
    if (usesGuestTry) reply.cookies.set(FREE_TRY_COOKIE, addFreeTry(freeUsed, jobId), FREE_TRY_COOKIE_OPTIONS);
    // Where the wait went, in milliseconds. Visible in the browser's network tab; holds nothing private.
    reply.headers.set("Server-Timing", `images;dur=${imagesReady - started}, limits;dur=${allowed - imagesReady}, model;dur=${Date.now() - allowed}`);
    return reply;
  } catch (error) {
    if (heldTicket) await returnEarly(heldTicket).catch(() => undefined);
    return tryOnError(error, request);
  }
}
