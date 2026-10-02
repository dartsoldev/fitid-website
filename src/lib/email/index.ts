import "server-only";
import { logger } from "@/lib/logger";

/**
 * Email transport abstraction.
 *
 * No provider is wired yet: the console transport logs a redacted line and
 * the admin UI shows invitation/reset links to the inviting admin so the flow
 * works end-to-end. Plug in Resend/SES/Postmark by implementing `EmailTransport`.
 */
export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface EmailTransport {
  readonly name: string;
  /** Returns true when the message was actually delivered by a provider. */
  send(message: EmailMessage): Promise<boolean>;
}

class ConsoleTransport implements EmailTransport {
  readonly name = "console";
  async send(message: EmailMessage): Promise<boolean> {
    // Link/token bodies are intentionally not logged.
    logger.info("email_not_delivered", { transport: "console", to: message.to, subject: message.subject });
    return false;
  }
}

const globalRef = globalThis as unknown as { __fitidEmail?: EmailTransport };
export const emailTransport: EmailTransport = (globalRef.__fitidEmail ??= new ConsoleTransport());

export function isEmailDeliveryConfigured(): boolean {
  return emailTransport.name !== "console";
}
