import "server-only";
import { ObjectId } from "mongodb";
import { HttpError } from "@/lib/admin/auth/errors";
import { collections, getDb } from "@/lib/db/mongo";
import { emailBrand, sendEmail } from "@/lib/email/mailer";
import { lookEmail } from "@/lib/email/templates";
import { checkUnsubscribe, LEADS_PAGE_SIZE, marketingWording, searchPattern, unsubscribeSignature, type LeadRow } from "./leads-rules";

export * from "./leads-rules";

interface LeadDoc extends LeadRow {
  _id: ObjectId;
  storeId: ObjectId;
  updatedAt: Date;
  lookEmailsSent: number;
}

/** Same secret family as the store tokens: only the server knows it. */
function secret(): string {
  return process.env.TRYON_API_KEY?.trim() ?? "";
}

async function leads() {
  return (await getDb()).collection<LeadDoc>(collections.storeLeads);
}

/** At most this many look emails to one address from one store, so the box cannot be used to spam someone. */
const MAX_LOOK_EMAILS = 5;

/**
 * A shopper asked for their picture by email (and maybe agreed to the store's emails).
 * Saves the address for the store and sends the picture. A yes to marketing is kept until they
 * unsubscribe; leaving the box unticked later does not take an earlier yes away.
 */
export async function saveLeadAndSendLook(input: {
  storeId: ObjectId;
  storeName: string;
  email: string;
  marketing: boolean;
  productUrl: string | null;
  jobId: string;
}): Promise<{ sent: boolean }> {
  const col = await leads();
  const now = new Date();
  const existing = await col.findOne({ storeId: input.storeId, email: input.email });
  if (existing && existing.lookEmailsSent >= MAX_LOOK_EMAILS) throw new HttpError(429, "We have already sent several pictures to this address.");
  const consent = input.marketing ? { marketing: true, consentText: marketingWording(input.storeName), consentAt: now, unsubscribedAt: null } : {};
  const result = await col.findOneAndUpdate(
    { storeId: input.storeId, email: input.email },
    {
      $set: { updatedAt: now, ...(input.productUrl ? { productUrl: input.productUrl } : {}), ...consent },
      $setOnInsert: {
        createdAt: now,
        ...(input.marketing ? {} : { marketing: false, consentText: null, consentAt: null, unsubscribedAt: null }),
        ...(input.productUrl ? {} : { productUrl: null }),
      },
      $inc: { lookEmailsSent: 1 },
    },
    { upsert: true, returnDocument: "after" },
  );
  if (!result) throw new HttpError(500, "Could not save your email.");
  const brand = emailBrand();
  const leadId = result._id.toHexString();
  const sent = await sendEmail({
    to: input.email,
    purpose: "store_look",
    email: lookEmail(brand, {
      storeName: input.storeName,
      imageUrl: `${brand.url}/api/tryon/${input.jobId}/image`,
      productUrl: input.productUrl,
      unsubscribeUrl: `${brand.url}/unsubscribe?l=${leadId}&s=${unsubscribeSignature(leadId, secret())}`,
    }),
  });
  return { sent: sent.sent };
}

/** The unsubscribe page: stop marketing for this address. Returns the store's name to show. */
export async function unsubscribeLead(leadId: unknown, sig: unknown): Promise<{ storeName: string } | null> {
  const id = checkUnsubscribe(leadId, sig, secret());
  if (!id) return null;
  const col = await leads();
  const lead = await col.findOne({ _id: new ObjectId(id) });
  if (!lead) return null;
  if (!lead.unsubscribedAt) await col.updateOne({ _id: lead._id }, { $set: { unsubscribedAt: new Date(), marketing: false, updatedAt: new Date() } });
  const store = await (await getDb()).collection<{ name: string }>(collections.stores).findOne({ _id: lead.storeId }, { projection: { name: 1 } });
  return { storeName: store?.name ?? "the store" };
}

/** Was this unsubscribe link already used? (The page asks before changing anything.) */
export async function leadForUnsubscribe(leadId: unknown, sig: unknown): Promise<{ storeName: string; done: boolean } | null> {
  const id = checkUnsubscribe(leadId, sig, secret());
  if (!id) return null;
  const lead = await (await leads()).findOne({ _id: new ObjectId(id) });
  if (!lead) return null;
  const store = await (await getDb()).collection<{ name: string }>(collections.stores).findOne({ _id: lead.storeId }, { projection: { name: 1 } });
  return { storeName: store?.name ?? "the store", done: Boolean(lead.unsubscribedAt) };
}

export interface PublicLead {
  id: string;
  email: string;
  marketing: boolean;
  unsubscribed: boolean;
  productUrl: string | null;
  createdAt: string;
}

function toPublic(lead: LeadDoc): PublicLead {
  return {
    id: lead._id.toHexString(),
    email: lead.email,
    marketing: lead.marketing && !lead.unsubscribedAt,
    unsubscribed: Boolean(lead.unsubscribedAt),
    productUrl: lead.productUrl,
    createdAt: lead.createdAt.toISOString(),
  };
}

/** The dashboard list: newest first, optionally only addresses containing `query`. */
export async function listLeads(storeId: ObjectId, query?: unknown): Promise<{ leads: PublicLead[]; total: number; marketing: number }> {
  const col = await leads();
  const pattern = searchPattern(query);
  const filter = { storeId, ...(pattern ? { email: pattern } : {}) };
  const [rows, total, marketing] = await Promise.all([
    col.find(filter).sort({ createdAt: -1 }).limit(LEADS_PAGE_SIZE).toArray(),
    col.countDocuments({ storeId }),
    col.countDocuments({ storeId, marketing: true, unsubscribedAt: null }),
  ]);
  return { leads: rows.map(toPublic), total, marketing };
}

/** Every address, for the CSV download. */
export async function allLeads(storeId: ObjectId): Promise<LeadRow[]> {
  return (await leads()).find({ storeId }).sort({ createdAt: -1 }).limit(50_000).toArray();
}

export async function deleteLead(storeId: ObjectId, leadId: string): Promise<void> {
  if (!/^[a-f0-9]{24}$/.test(leadId)) throw new HttpError(404, "Email not found.");
  const result = await (await leads()).deleteOne({ _id: new ObjectId(leadId), storeId });
  if (!result.deletedCount) throw new HttpError(404, "Email not found.");
}

export async function deleteStoreLeads(storeId: ObjectId): Promise<void> {
  await (await leads()).deleteMany({ storeId });
}
