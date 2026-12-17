import "server-only";
import { getDb } from "@/lib/db/mongo";
import { DEFAULT_EMAIL_AUTOMATION, LOW_CREDITS_MAX, type EmailAutomation } from "./automation-rules";

/** Kept in the small site_meta collection, next to the index marker. */
const META = "site_meta";
const ID = "email_automation";

interface AutomationDoc extends EmailAutomation {
  _id: string;
  updatedAt: Date;
  updatedBy: string;
}

// Read on every paid try-on, so it is kept for a minute instead of read each time.
let cached: { at: number; value: EmailAutomation } | null = null;
const CACHE_MS = 60_000;

export async function getEmailAutomation(): Promise<EmailAutomation & { updatedAt?: string; updatedBy?: string }> {
  const doc = await (await getDb()).collection<AutomationDoc>(META).findOne({ _id: ID });
  if (!doc) return { ...DEFAULT_EMAIL_AUTOMATION };
  return {
    lowCreditsOn: doc.lowCreditsOn !== false,
    lowCreditsAt: Math.min(LOW_CREDITS_MAX, Math.max(1, Math.round(doc.lowCreditsAt || DEFAULT_EMAIL_AUTOMATION.lowCreditsAt))),
    updatedAt: doc.updatedAt?.toISOString(),
    updatedBy: doc.updatedBy,
  };
}

export async function emailAutomationCached(now = Date.now()): Promise<EmailAutomation> {
  if (cached && now - cached.at < CACHE_MS) return cached.value;
  const { lowCreditsOn, lowCreditsAt } = await getEmailAutomation();
  cached = { at: now, value: { lowCreditsOn, lowCreditsAt } };
  return cached.value;
}

export async function saveEmailAutomation(value: EmailAutomation, adminEmail: string): Promise<void> {
  await (await getDb())
    .collection<AutomationDoc>(META)
    .updateOne({ _id: ID }, { $set: { ...value, updatedAt: new Date(), updatedBy: adminEmail } }, { upsert: true });
  cached = null;
}
