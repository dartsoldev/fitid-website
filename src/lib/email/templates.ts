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

/** Sent to the team inbox when someone signs in with Google for the first time. */
export function newSignupEmail(brand: EmailBrand, input: { name: string; email: string; bonus: number; total: number; adminUrl: string }): BuiltEmail {
  const rows: [string, string][] = [
    ["Name", input.name || "(no name)"],
    ["Email", input.email],
    ["Welcome credits", input.bonus > 0 ? `${input.bonus} given` : "None (this Google account had them before)"],
    ["Accounts so far", String(input.total)],
  ];
  const table = rows
    .map(([label, value]) => `<tr><td style="padding:4px 14px 4px 0;color:${MUTED};font-size:13px;white-space:nowrap;vertical-align:top;">${label}</td><td style="padding:4px 0;font-size:14px;">${escapeHtml(value)}</td></tr>`)
    .join("");
  return {
    subject: cleanSubject(`New sign-up: ${input.name || input.email}`),
    html: layout(brand, {
      preheader: `${input.email} signed in with Google.`,
      heading: "New sign-up",
      bodyHtml: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px 0;">${table}</table>`,
      button: { label: "See all customers", href: input.adminUrl },
    }),
    text: `New sign-up\n\n${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nSee all customers: ${input.adminUrl}${footerText(brand)}`,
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

/* ---------------------------------------------------------------- */
/* Account and payment emails                                       */
/* ---------------------------------------------------------------- */

const P = (html: string) => `<p style="margin:0 0 14px 0;">${html}</p>`;

/** A large number with a label under it, e.g. "10 free credits". */
function bigNumber(value: string, label: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 18px 0;"><tr><td align="center" style="padding:20px 16px;background:#EEF1FF;border-radius:12px;"><div style="font-size:38px;line-height:1.1;font-weight:800;color:${BLUE};">${escapeHtml(value)}</div><div style="margin-top:4px;font-size:14px;color:${INK};">${escapeHtml(label)}</div></td></tr></table>`;
}

function detailRows(rows: [string, string][]): string {
  const cells = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:14px;color:${MUTED};">${escapeHtml(label)}</td><td align="right" style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:14px;font-weight:600;color:${INK};">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;">${cells}</table>`;
}

/** First sign-in. `bonus` is 0 when this Google account already had its welcome credits. */
export function welcomeEmail(brand: EmailBrand, input: { name: string; bonus: number }): BuiltEmail {
  const hello = firstName(input.name) || "there";
  const steps = ["Add one photo of yourself, full length and in good light.", "Add a picture of the clothes you like.", "See it on you in under a minute."];
  const daily = "One credit makes one picture. If a picture fails, the credit comes back.";
  return {
    subject: cleanSubject(input.bonus > 0 ? `Welcome, ${hello}. ${input.bonus} free credits are in your account` : `Welcome back to ${brand.name}, ${hello}`),
    html: layout(brand, {
      preheader: input.bonus > 0 ? `${input.bonus} free try-on credits are ready to use.` : "Your account is ready.",
      heading: `Welcome, ${hello}.`,
      bodyHtml: `${P(`Your ${escapeHtml(brand.name)} account is ready. Now you can see clothes on yourself before you buy them.`)}
${input.bonus > 0 ? bigNumber(String(input.bonus), "free try-on credits in your account") : ""}
${P(escapeHtml(daily))}
<ol style="margin:0 0 16px 0;padding-left:20px;">${steps.map((s) => `<li style="margin:0 0 6px 0;">${escapeHtml(s)}</li>`).join("")}</ol>`,
      button: { label: "Try something on", href: `${brand.url}/try-on` },
    }),
    text: `Welcome, ${hello}.\n\nYour ${brand.name} account is ready.${input.bonus > 0 ? ` ${input.bonus} free try-on credits are in your account.` : ""}\n\n${daily}\n\n${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nTry something on: ${brand.url}/try-on${footerText(brand)}`,
  };
}

/** The balance reached zero. Only offers packs when buying is switched on. */
export function outOfCreditsEmail(brand: EmailBrand, input: { name: string; canBuy: boolean }): BuiltEmail {
  const hello = firstName(input.name) || "there";
  const free = input.canBuy ? "Thank you for trying clothes on with us." : "Thank you for trying clothes on with us. Credit packs are not on sale yet. If you would like more, just reply to this email.";
  const buy = "Want to keep going now? Pick a credit pack. Credits do not expire while your account is open.";
  return {
    subject: "You've used all your try-on credits",
    html: layout(brand, {
      preheader: input.canBuy ? "Add more to keep trying clothes on." : "Reply to this email if you would like more.",
      heading: `Hi ${hello}, your credits are used up.`,
      bodyHtml: `${bigNumber("0", "credits left")}${P(escapeHtml(free))}${input.canBuy ? P(escapeHtml(buy)) : ""}`,
      button: input.canBuy ? { label: "Get more credits", href: `${brand.url}/credits` } : { label: "Open my account", href: `${brand.url}/account` },
    }),
    text: `Hi ${hello}, your try-on credits are used up.\n\n${free}${input.canBuy ? `\n\n${buy}\n${brand.url}/credits` : ""}${footerText(brand)}`,
  };
}

/** A few credits left: a friendly nudge with the cheapest pack. Only sent while packs are on sale. */
export function lowCreditsEmail(brand: EmailBrand, input: { name: string; credits: number; cheapest: { name: string; credits: number; price: string } }): BuiltEmail {
  const hello = firstName(input.name) || "there";
  const left = `${input.credits} try-on ${input.credits === 1 ? "credit" : "credits"}`;
  const offer = `Want to keep trying clothes on? The ${input.cheapest.name} pack gives you ${input.cheapest.credits} credits for ${input.cheapest.price}. Credits do not expire while your account is open.`;
  return {
    subject: cleanSubject(`You have ${left} left`),
    html: layout(brand, {
      preheader: `Top up before you run out.`,
      heading: `Hi ${hello}, you're running low.`,
      bodyHtml: `${bigNumber(String(input.credits), input.credits === 1 ? "credit left" : "credits left")}${P(escapeHtml(offer))}`,
      button: { label: "Get more credits", href: `${brand.url}/credits` },
    }),
    text: `Hi ${hello}, you have ${left} left.\n\n${offer}\n${brand.url}/credits${footerText(brand)}`,
  };
}

export function purchaseReceiptEmail(
  brand: EmailBrand,
  input: { name: string; credits: number; amount: string; balance: number; date: string; reference: string },
): BuiltEmail {
  const hello = firstName(input.name) || "there";
  const rows: [string, string][] = [
    ["Item", `${input.credits} try-on credits`],
    ["Paid", input.amount],
    ["Date", input.date],
    ["Reference", input.reference],
    ["Credits you have now", String(input.balance)],
  ];
  const refund = "Changed your mind? You can ask for a full refund within 14 days if you have not used any credits from this pack.";
  return {
    subject: cleanSubject(`Your receipt: ${input.credits} ${brand.name} credits`),
    html: layout(brand, {
      preheader: `${input.credits} credits added. Paid ${input.amount}.`,
      heading: `Thank you, ${hello}.`,
      bodyHtml: `${P("Your payment went through and your credits are ready to use.")}${detailRows(rows)}
<p style="margin:0 0 14px 0;font-size:13px;color:${MUTED};">${escapeHtml(refund)} <a href="${escapeHtml(brand.url)}/refund-policy" style="color:${MUTED};">Refund policy</a></p>`,
      button: { label: "Use my credits", href: `${brand.url}/try-on` },
    }),
    text: `Thank you, ${hello}.\n\nYour payment went through and your credits are ready to use.\n\n${rows.map(([a, b]) => `${a}: ${b}`).join("\n")}\n\n${refund}\n${brand.url}/refund-policy${footerText(brand)}`,
  };
}

export type StorePlanNews = "started" | "payment_failed" | "ended";

/** To a store owner, when their monthly plan starts, a payment fails, or the plan ends. */
export function storePlanEmail(brand: EmailBrand, input: { name: string; storeName: string; planName: string; storeUrl: string; news: StorePlanNews }): BuiltEmail {
  const hello = firstName(input.name) || "there";
  const copy = {
    started: {
      subject: `${input.storeName} is on the ${input.planName} plan`,
      heading: `You're all set, ${hello}.`,
      body: `${input.storeName} is now on the ${input.planName} plan. You can change or cancel it at any time from your store page.`,
      label: "Open my store",
    },
    payment_failed: {
      subject: `Payment problem for ${input.storeName}`,
      heading: "We couldn't take your payment.",
      body: `The latest payment for ${input.storeName} (${input.planName} plan) did not go through. The plan is still on for now. Please update your card so shoppers can keep trying on your products.`,
      label: "Update my card",
    },
    ended: {
      subject: `The plan for ${input.storeName} has ended`,
      heading: "Your plan has ended.",
      body: `${input.storeName} is no longer on the ${input.planName} plan and will not be charged again. Your store and its settings are saved, and you can choose a plan again whenever you like.`,
      label: "Open my store",
    },
  }[input.news];
  return {
    subject: cleanSubject(copy.subject),
    html: layout(brand, {
      preheader: copy.body.slice(0, 110),
      heading: copy.heading,
      bodyHtml: P(escapeHtml(copy.body)),
      button: { label: copy.label, href: input.storeUrl },
    }),
    text: `${copy.heading}\n\n${copy.body}\n\n${copy.label}: ${input.storeUrl}${footerText(brand)}`,
  };
}

/** Confirms that an account was deleted, also a warning if someone else did it. */
export function accountDeletedEmail(brand: EmailBrand, input: { name: string }): BuiltEmail {
  const hello = firstName(input.name) || "there";
  const body = `Your ${brand.name} website account has been deleted, along with any credits left in it.`;
  const help = "If this wasn't you, reply to this email straight away.";
  return {
    subject: cleanSubject(`Your ${brand.name} account was deleted`),
    html: layout(brand, { preheader: body, heading: `Goodbye, ${hello}.`, bodyHtml: P(escapeHtml(body)) + P(escapeHtml(help)) }),
    text: `Goodbye, ${hello}.\n\n${body}\n\n${help}${footerText(brand)}`,
  };
}

/**
 * "Email me this look": the shopper asked for their try-on picture inside a store.
 * Sent by Tryonclick for the store, with the store's name first and an unsubscribe link.
 */
export function lookEmail(
  brand: EmailBrand,
  input: { storeName: string; imageUrl: string; productUrl: string | null; unsubscribeUrl: string },
): BuiltEmail {
  const store = escapeHtml(input.storeName);
  const image = `<p style="margin:0 0 18px 0;"><img src="${escapeHtml(input.imageUrl)}" alt="Your try-on picture" width="360" style="display:block;width:100%;max-width:360px;height:auto;border-radius:10px;border:1px solid ${LINE};"></p>`;
  const kept = "The picture stays available for 7 days, then it is deleted.";
  const why = `You asked for this picture on ${input.storeName}'s website.`;
  return {
    subject: cleanSubject(`Your look from ${input.storeName}`),
    html: layout(brand, {
      preheader: `Here is the picture you made on ${input.storeName}.`,
      heading: `Your look from ${store}`,
      bodyHtml: `${P("Here is the picture you made. Save it if you want to keep it.")}
${image}
${P(escapeHtml(kept))}
${P(`<span style="font-size:13px;color:${MUTED};">${escapeHtml(why)} <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:${MUTED};">Unsubscribe</a></span>`)}`,
      button: input.productUrl ? { label: "Back to the product", href: input.productUrl } : undefined,
    }),
    text: `Your look from ${input.storeName}\n\nHere is the picture you made: ${input.imageUrl}\n${kept}${input.productUrl ? `\n\nBack to the product: ${input.productUrl}` : ""}\n\n${why}\nUnsubscribe: ${input.unsubscribeUrl}${footerText(brand)}`,
  };
}

/** "Sign up with email": the 6-digit code. Nothing else in it, so it is quick to read on a phone. */
export function signInCodeEmail(brand: EmailBrand, input: { code: string; minutes: number }): BuiltEmail {
  const code = input.code.replace(/\D/g, "").slice(0, 6);
  const note = `It works for ${input.minutes} minutes. If you did not ask for it, you can ignore this email: nobody can sign in without the code.`;
  return {
    subject: cleanSubject(`${code} is your ${brand.name} code`),
    html: layout(brand, {
      preheader: `Your sign-in code is ${code}.`,
      heading: "Your sign-in code",
      bodyHtml: `${P(`Type this code on ${escapeHtml(brand.name)} to sign in.`)}
${bigNumber(code, "your code")}
${P(`<span style="font-size:13px;color:${MUTED};">${escapeHtml(note)}</span>`)}`,
    }),
    text: `Your ${brand.name} sign-in code is ${code}.\n\n${note}${footerText(brand)}`,
  };
}
