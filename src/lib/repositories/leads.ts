/**
 * Lead capture boundary (contact messages + waitlist signups).
 *
 * PART 1 ships a no-persistence implementation that logs server-side so
 * forms are fully wired and validated. PART 2 replaces `leadRepository`
 * with a MongoDB implementation of the same interface.
 */

export type WaitlistAudience = "shopper" | "merchant" | "developer";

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
  topic: "general" | "business" | "developers" | "press" | "security";
  message: string;
  createdAt: Date;
}

export type Lead = WaitlistLead | ContactLead;

export interface LeadRepository {
  save(lead: Lead): Promise<{ id: string }>;
}

class LoggingLeadRepository implements LeadRepository {
  async save(lead: Lead): Promise<{ id: string }> {
    const id = `local_${Date.now().toString(36)}`;
    // Never log the message body or full email in production once a real
    // store is attached; this is a development placeholder only.
    if (process.env.NODE_ENV !== "production") {
      console.info("[leads] received", { id, kind: lead.kind, createdAt: lead.createdAt.toISOString() });
    }
    return { id };
  }
}

export const leadRepository: LeadRepository = new LoggingLeadRepository();
