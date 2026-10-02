import { logger } from "@/lib/logger";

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
    // Development placeholder: records that a lead arrived, never its contents.
    logger.info("lead_received", { id, kind: lead.kind });
    return { id };
  }
}

export const leadRepository: LeadRepository = new LoggingLeadRepository();
