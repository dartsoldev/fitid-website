import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { rateLimiter } from "@/lib/admin/auth/rate-limit";
import { collections, getDb } from "@/lib/db/mongo";
import { monthUsage, ALL_SCOPE } from "@/lib/usage";
import { currentUser } from "@/lib/users/session";
import { EARLY_QUIET_MS, EARLY_SLOT_MS, EARLY_USABLE_MS, earlyBudgetLeft } from "./early-rules";
import { freeTriesLeft, readFreeTries } from "./free-tries";
import { clientIp, FREE_TRY_COOKIE, tryOnConfigured } from "./server";

/**
 * Early pictures, server side (the rules are in ./early-rules.ts).
 *
 * The browser gets only a random ticket, never the picture's id, so an early picture cannot be
 * seen until the ticket is handed in with a normal try-on request. That request pays for it with
 * a free try or a credit exactly like any other. A ticket works once.
 *
 * Set TRYON_EARLY_OFF=1 to switch all of this off.
 */
export const EARLY_STARTED_SCOPE = "early";
export const EARLY_USED_SCOPE = "early_used";
const EARLY_PER_DAY = 60;
const BUSY = "busy";

interface SlotDoc {
  /** "v:<visitor>" for a visitor's one slot, or "busy" for the time of the last start. */
  _id: string;
  ticketHash?: string;
  jobId?: string | null;
  used?: boolean;
  usableUntil?: Date;
  expiresAt?: Date;
  at?: Date;
}

const slots = async () => (await getDb()).collection<SlotDoc>(collections.tryonEarly);
const hash = (ticket: string) => createHash("sha256").update(ticket).digest("hex");
const isDuplicate = (error: unknown) => (error as { code?: number } | null)?.code === 11000;

/** Who this is, without keeping their internet address: an account id, or a one-way code of the address. */
function visitorId(request: NextRequest, userId: string | null): string {
  if (userId) return `v:u:${userId}`;
  return `v:ip:${createHmac("sha256", `tryon-early:${process.env.TRYON_API_KEY ?? ""}`).update(clientIp(request)).digest("base64url")}`;
}

/** May this visitor have an early picture now? Changes nothing, so the page can ask before sending photos. */
export async function earlyVisitor(request: NextRequest): Promise<string | null> {
  if (process.env.TRYON_EARLY_OFF === "1" || !tryOnConfigured()) return null;
  const user = await currentUser();
  // Only for someone who could really have the picture when they press the button.
  const free = freeTriesLeft(readFreeTries(request.cookies.get(FREE_TRY_COOKIE)?.value)) > 0;
  if (!free && !(user && (user.credits ?? 0) > 0)) return null;

  const visitor = visitorId(request, user ? user._id.toHexString() : null);
  const now = new Date();
  const [unused, busy, tryOns, earlyStarted, earlyUsed] = await Promise.all([
    (await slots()).countDocuments({ _id: visitor, used: false, expiresAt: { $gt: now } }, { limit: 1 }),
    (await slots()).countDocuments({ _id: BUSY, at: { $gt: new Date(now.getTime() - EARLY_QUIET_MS) } }, { limit: 1 }),
    monthUsage(ALL_SCOPE),
    monthUsage(EARLY_STARTED_SCOPE),
    monthUsage(EARLY_USED_SCOPE),
  ]);
  return unused || busy || !earlyBudgetLeft({ tryOns, earlyStarted, earlyUsed }) ? null : visitor;
}

/** Note that the GPU has work, so no early picture is put in front of the next shopper. */
export async function markBusy(now = new Date()): Promise<void> {
  await (await slots()).updateOne({ _id: BUSY }, { $max: { at: now } }, { upsert: true });
}

/**
 * Start an early picture with `run`, which gives the picture's id. Returns the ticket, or null
 * when it may not start. Both limits are taken in one step each, so two tabs cannot both pass.
 */
export async function startEarly(visitor: string, run: () => Promise<string | null>): Promise<string | null> {
  const col = await slots();
  const now = new Date();
  const ticket = randomBytes(24).toString("base64url");
  try {
    await col.updateOne(
      { _id: visitor, $or: [{ used: true }, { expiresAt: { $lte: now } }] },
      {
        $set: {
          ticketHash: hash(ticket),
          jobId: null,
          used: false,
          usableUntil: new Date(now.getTime() + EARLY_USABLE_MS),
          expiresAt: new Date(now.getTime() + EARLY_SLOT_MS),
        },
      },
      { upsert: true },
    );
  } catch (error) {
    if (isDuplicate(error)) return null; // an unused early picture is still waiting
    throw error;
  }

  const giveBack = () => col.deleteOne({ _id: visitor, ticketHash: hash(ticket) }).then(() => null);
  try {
    await col.updateOne({ _id: BUSY, at: { $lte: new Date(now.getTime() - EARLY_QUIET_MS) } }, { $set: { at: now } }, { upsert: true });
  } catch (error) {
    if (isDuplicate(error)) return giveBack(); // someone else's picture has just started
    throw error;
  }
  if (!(await rateLimiter.hit("tryon:early:global", EARLY_PER_DAY, EARLY_SLOT_MS)).ok) return giveBack();

  const jobId = await run().catch(() => null);
  if (!jobId) return giveBack();
  await col.updateOne({ _id: visitor, ticketHash: hash(ticket) }, { $set: { jobId } });
  return ticket;
}

/** Hand in a ticket. Returns the picture's id once; null when it was used, is too old or was never real. */
export async function takeEarly(ticket: unknown): Promise<string | null> {
  if (typeof ticket !== "string" || !/^[A-Za-z0-9_-]{32}$/.test(ticket)) return null;
  const slot = await (await slots()).findOneAndUpdate(
    { ticketHash: hash(ticket), used: false, jobId: { $type: "string" }, usableUntil: { $gt: new Date() } },
    { $set: { used: true } },
  );
  return slot?.jobId ?? null;
}

/** The try-on was refused after the ticket was handed in (no credits, for example): the ticket works again. */
export async function returnEarly(ticket: string): Promise<void> {
  await (await slots()).updateOne({ ticketHash: hash(ticket) }, { $set: { used: false } });
}
