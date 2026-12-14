import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { formatAddress, siteConfig } from "@/config/site";
import { logger } from "@/lib/logger";
import type { BuiltEmail, EmailBrand } from "./templates";

/**
 * Outgoing email over SMTP (your own mailbox, e.g. Hostinger).
 *
 * Settings live in server-only environment variables. When they are missing
 * nothing is sent and nothing breaks: forms still save to the database.
 */

interface SmtpSettings {
  host: string;
  port: number;
  user: string;
  password: string;
  from: string;
}

function settings(): SmtpSettings | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;
  if (!host || !user || !password) return null;
  const port = Number(process.env.SMTP_PORT) || 465;
  const from = process.env.EMAIL_FROM?.trim() || `${siteConfig.name} <${user}>`;
  return { host, port, user, password, from };
}

export function emailConfigured(): boolean {
  return settings() !== null;
}

/** Where "new message" alerts go. */
export function teamInbox(): string {
  return process.env.EMAIL_NOTIFY_TO?.trim() || siteConfig.contact.general;
}

export function emailBrand(): EmailBrand {
  return {
    name: siteConfig.name,
    url: siteConfig.url,
    company: siteConfig.legal.entityName,
    address: formatAddress(),
    supportEmail: siteConfig.contact.security,
  };
}

let cached: { key: string; transport: Transporter } | null = null;

function transport(config: SmtpSettings): Transporter {
  const key = `${config.host}:${config.port}:${config.user}`;
  if (cached?.key !== key) {
    cached = {
      key,
      transport: nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.port === 465,
        auth: { user: config.user, pass: config.password },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      }),
    };
  }
  return cached.transport;
}

export interface SendResult {
  sent: boolean;
  /** Why it was not sent: "not_configured" or "failed". */
  reason?: "not_configured" | "failed";
}

/** Send one email. Never throws: the caller decides what a failure means. */
export async function sendEmail(input: { to: string; email: BuiltEmail; replyTo?: string; purpose: string }): Promise<SendResult> {
  const config = settings();
  if (!config) return { sent: false, reason: "not_configured" };
  try {
    await transport(config).sendMail({
      from: config.from,
      to: input.to,
      replyTo: input.replyTo,
      subject: input.email.subject,
      html: input.email.html,
      text: input.email.text,
    });
    logger.info("email_sent", { purpose: input.purpose });
    return { sent: true };
  } catch (error) {
    logger.error("email_send_failed", { purpose: input.purpose, error });
    return { sent: false, reason: "failed" };
  }
}
