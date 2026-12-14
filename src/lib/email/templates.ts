/**
 * HTML emails. Pure functions (no server-only imports) so they can be unit tested.
 *
 * Built the way email clients need: tables, inline styles, no external images
 * or fonts, and a plain-text version of every message.
 */

export interface EmailBrand {
  name: string;
  url: string;
  company: string;
  address: string;
  supportEmail: string;
}

export interface BuiltEmail {
  subject: string;
  html: string;
  text: string;
}

const BLUE = "#243DFF";
const INK = "#111827";
const MUTED = "#6B7280";
const LINE = "#E5E7EB";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** User text as safe HTML paragraphs, keeping their line breaks. */
export function textToHtml(value: string): string {
  return value
    .trim()
    .split(/\n{2,}/)
    .map((block) => `<p style="margin:0 0 14px 0;">${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** Subjects must be one line: strip anything that could inject a header. */
export function cleanSubject(value: string): string {
  return value.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim().slice(0, 150);
}

function layout(brand: EmailBrand, input: { preheader: string; heading: string; bodyHtml: string; button?: { label: string; href: string } }): string {
  const button = input.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0 6px 0;"><tr><td style="border-radius:8px;background:${BLUE};">
<a href="${escapeHtml(input.button.href)}" style="display:inline-block;padding:13px 24px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">${escapeHtml(input.button.label)}</a>
</td></tr></table>`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(input.heading)}</title>
</head>
<body style="margin:0;padding:0;background:#F3F4F6;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(input.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F3F4F6;">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border:1px solid ${LINE};border-radius:14px;">
<tr><td style="padding:22px 28px;border-bottom:1px solid ${LINE};">
<a href="${escapeHtml(brand.url)}" style="font-family:${FONT};font-size:22px;font-weight:800;letter-spacing:-0.3px;color:${INK};text-decoration:none;">Try<span style="color:${BLUE};">on</span>click</a>
</td></tr>
<tr><td style="padding:28px;font-family:${FONT};font-size:15px;line-height:1.6;color:${INK};">
<h1 style="margin:0 0 16px 0;font-size:21px;line-height:1.3;font-weight:700;color:${INK};">${escapeHtml(input.heading)}</h1>
${input.bodyHtml}
${button}
</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid ${LINE};font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED};">
${escapeHtml(brand.name)} is a product of ${escapeHtml(brand.company)}<br>
${escapeHtml(brand.address)}<br>
<a href="mailto:${escapeHtml(brand.supportEmail)}" style="color:${MUTED};">${escapeHtml(brand.supportEmail)}</a> · <a href="${escapeHtml(brand.url)}" style="color:${MUTED};">${escapeHtml(brand.url.replace(/^https?:\/\//, ""))}</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function footerText(brand: EmailBrand): string {
  return `\n\n--\n${brand.name}, a product of ${brand.company}\n${brand.address}\n${brand.supportEmail} · ${brand.url}`;
}

function quoteBox(html: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px 0;"><tr><td style="padding:14px 16px;background:#F9FAFB;border-left:3px solid ${BLUE};border-radius:6px;font-size:14px;color:${INK};">${html}</td></tr></table>`;
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

/** Sent to the person who filled in the contact form. */
export function contactReceivedEmail(brand: EmailBrand, input: { name: string; message: string }): BuiltEmail {
  const hello = firstName(input.name) || "there";
  return {
    subject: `We got your message | ${brand.name}`,
    html: layout(brand, {
      preheader: "Thanks for writing. A person on our team will reply soon.",
      heading: `Thanks, ${hello}. We got your message.`,
      bodyHtml: `<p style="margin:0 0 14px 0;">A person on our team will read it and reply, usually within a few business days.</p>
<p style="margin:0 0 6px 0;color:${MUTED};font-size:13px;">Here is a copy of what you sent:</p>
${quoteBox(textToHtml(input.message))}
<p style="margin:0 0 14px 0;">Need to add something? Just reply to this email.</p>`,
      button: { label: "Try it on yourself", href: `${brand.url}/try-on` },
    }),
    text: `Thanks, ${hello}. We got your message.\n\nA person on our team will read it and reply, usually within a few business days.\n\nYour message:\n${input.message.trim()}\n\nNeed to add something? Just reply to this email.${footerText(brand)}`,
  };
}

/** Sent to someone who joined the list. */
export function subscriberWelcomeEmail(brand: EmailBrand): BuiltEmail {
  return {
    subject: `You're on the list | ${brand.name}`,
    html: layout(brand, {
      preheader: "We'll email you when there is news. No spam.",
      heading: "You're on the list.",
      bodyHtml: `<p style="margin:0 0 14px 0;">Thanks for your interest in ${escapeHtml(brand.name)}. We will email you when there is real news, such as a launch or a new feature.</p>
<p style="margin:0 0 14px 0;">We don't send spam and we never sell your email address. If you didn't sign up, or want to be removed, reply to this email and we'll take you off the list.</p>`,
      button: { label: "See it on you", href: `${brand.url}/try-on` },
    }),
    text: `You're on the list.\n\nThanks for your interest in ${brand.name}. We will email you when there is real news, such as a launch or a new feature.\n\nWe don't send spam and we never sell your email address. If you didn't sign up, or want to be removed, reply to this email and we'll take you off the list.\n\nTry it: ${brand.url}/try-on${footerText(brand)}`,
  };
}

/** Sent to the team inbox when something new arrives. */
export function teamAlertEmail(
  brand: EmailBrand,
  input: { kind: "contact" | "waitlist"; email: string; name?: string; topic?: string; message?: string; audience?: string; source?: string; context?: string; adminUrl: string },
): BuiltEmail {
  const rows: [string, string | undefined][] =
    input.kind === "contact"
      ? [["From", input.name], ["Email", input.email], ["Topic", input.topic]]
      : [["Email", input.email], ["Who", input.audience], ["Page", input.source], ["Note", input.context]];
  const table = rows
    .filter((row): row is [string, string] => Boolean(row[1]))
    .map(([label, value]) => `<tr><td style="padding:4px 14px 4px 0;color:${MUTED};font-size:13px;white-space:nowrap;vertical-align:top;">${label}</td><td style="padding:4px 0;font-size:14px;">${escapeHtml(value)}</td></tr>`)
    .join("");
  const heading = input.kind === "contact" ? "New contact message" : "New subscriber";
  const lines = rows.filter((row) => row[1]).map(([label, value]) => `${label}: ${value}`);
  return {
    subject: cleanSubject(input.kind === "contact" ? `New message from ${input.name ?? input.email}` : `New subscriber: ${input.email}`),
    html: layout(brand, {
      preheader: input.kind === "contact" ? (input.message ?? "").slice(0, 110) : `${input.email} joined the list.`,
      heading,
      bodyHtml: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px 0;">${table}</table>
${input.message ? quoteBox(textToHtml(input.message)) : ""}
<p style="margin:0 0 14px 0;color:${MUTED};font-size:13px;">Reply to this email to answer the customer directly, or open it in the admin.</p>`,
      button: { label: "Open in admin", href: input.adminUrl },
    }),
    text: `${heading}\n\n${lines.join("\n")}${input.message ? `\n\n${input.message.trim()}` : ""}\n\nOpen in admin: ${input.adminUrl}${footerText(brand)}`,
  };
}

/** A reply written by the team in the admin inbox. */
export function teamReplyEmail(brand: EmailBrand, input: { name: string; reply: string; originalMessage: string; subject?: string }): BuiltEmail {
  const hello = firstName(input.name) || "there";
  return {
    subject: cleanSubject(input.subject?.trim() || `Re: your message to ${brand.name}`),
    html: layout(brand, {
      preheader: input.reply.trim().slice(0, 110),
      heading: `Hi ${hello},`,
      bodyHtml: `${textToHtml(input.reply)}
<p style="margin:18px 0 6px 0;color:${MUTED};font-size:13px;">Your original message:</p>
${quoteBox(textToHtml(input.originalMessage))}
<p style="margin:0;color:${MUTED};font-size:13px;">You can reply to this email if you have more questions.</p>`,
    }),
    text: `Hi ${hello},\n\n${input.reply.trim()}\n\n> ${input.originalMessage.trim().replace(/\n/g, "\n> ")}${footerText(brand)}`,
  };
}
