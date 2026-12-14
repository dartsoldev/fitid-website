import "server-only";
import type { ObjectId } from "mongodb";
import { collections, getDb } from "@/lib/db/mongo";

/**
 * Everything people send us through the website: contact messages and
 * "keep me posted" signups. Stored in MongoDB and shown in /admin.
 */

export type WaitlistAudience = "shopper" | "merchant" | "developer";
export type ContactTopic = "general" | "business" | "developers" | "press" | "security";
export type LeadStatus = "new" | "read" | "replied" | "archived";

export interface WaitlistLead {
  kind: "waitlist";
  audience: WaitlistAudience;
  email: string;
  /** Free-text: store name, platform, company */
  context?: string;
  /** Which page/integration the signup came from */
  source: string;
  createdAt: Date;
}

export interface ContactLead {
  kind: "contact";
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
  createdAt: Date;
}

export type Lead = WaitlistLead | ContactLead;

export interface LeadReply {
  body: string;
  adminEmail: string;
  sentAt: Date;
  delivered: boolean;
}

export interface LeadDoc {
  _id: ObjectId;
  kind: Lead["kind"];
  email: string;
  name?: string;
  topic?: ContactTopic;
  message?: string;
  audience?: WaitlistAudience;
  context?: string;
  source?: string;
  status: LeadStatus;
  replies: LeadReply[];
  /** Whether the automatic emails went out when this arrived. */
  autoReplySent: boolean;
  teamAlertSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeadRepository {
  /** `isNew` is false when a subscriber signs up again with the same email. */
  save(lead: Lead): Promise<{ id: string; isNew: boolean }>;
  markEmails(id: string, sent: { autoReplySent?: boolean; teamAlertSent?: boolean }): Promise<void>;
}

class MongoLeadRepository implements LeadRepository {
  async save(lead: Lead): Promise<{ id: string; isNew: boolean }> {
    const db = await getDb();
    const col = db.collection<Omit<LeadDoc, "_id">>(collections.leads);
    const email = lead.email.trim().toLowerCase();

    if (lead.kind === "waitlist") {
      // One row per subscriber email, however many forms they fill in.
      const result = await col.findOneAndUpdate(
        { kind: "waitlist", email },
        {
          $set: { audience: lead.audience, source: lead.source, ...(lead.context ? { context: lead.context } : {}), updatedAt: lead.createdAt },
          $setOnInsert: { kind: "waitlist", email, status: "new", replies: [], autoReplySent: false, teamAlertSent: false, createdAt: lead.createdAt },
        },
        { upsert: true, returnDocument: "after", includeResultMetadata: true },
      );
      if (!result.value) throw new Error("subscriber upsert returned nothing");
      return { id: String(result.value._id), isNew: !result.lastErrorObject?.updatedExisting };
    }

    const inserted = await col.insertOne({
      kind: "contact",
      email,
      name: lead.name,
      topic: lead.topic,
      message: lead.message,
      status: "new",
      replies: [],
      autoReplySent: false,
      teamAlertSent: false,
      createdAt: lead.createdAt,
      updatedAt: lead.createdAt,
    });
    return { id: String(inserted.insertedId), isNew: true };
  }

  async markEmails(id: string, sent: { autoReplySent?: boolean; teamAlertSent?: boolean }): Promise<void> {
    const { ObjectId } = await import("mongodb");
    if (!ObjectId.isValid(id)) return;
    const db = await getDb();
    await db.collection<LeadDoc>(collections.leads).updateOne({ _id: new ObjectId(id) }, { $set: sent });
  }
}

export const leadRepository: LeadRepository = new MongoLeadRepository();
