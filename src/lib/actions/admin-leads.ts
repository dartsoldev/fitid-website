"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { audit } from "@/lib/admin/audit";
import { requirePermission } from "@/lib/admin/auth/current";
import { addLeadReply, deleteLead, getLead, LEAD_STATUSES, setLeadStatus } from "@/lib/admin/services/leads";
import { emailBrand, emailConfigured, sendEmail } from "@/lib/email/mailer";
import { teamReplyEmail } from "@/lib/email/templates";
import type { LeadStatus } from "@/lib/repositories/leads";

/**
 * Admin actions for the Inbox and Subscribers pages. Every action checks the
 * signed-in admin's permission on the server; hiding a button is not security.
 */

const replySchema = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/),
  subject: z.string().trim().max(150).optional(),
  body: z.string().trim().min(2, "Write a reply first.").max(8000),
});

export async function replyToMessage(formData: FormData): Promise<void> {
  const admin = await requirePermission("inbox.manage");
  const parsed = replySchema.safeParse({ id: formData.get("id"), subject: formData.get("subject") || undefined, body: formData.get("body") });
  if (!parsed.success) redirect(`/admin/inbox/${String(formData.get("id") ?? "")}?notice=empty`);

  const lead = await getLead(parsed.data.id);
  if (!lead || lead.kind !== "contact") redirect("/admin/inbox?notice=missing");
  if (!emailConfigured()) redirect(`/admin/inbox/${lead.id}?notice=no_email`);

  const result = await sendEmail({
    to: lead.email,
    purpose: "team_reply",
    email: teamReplyEmail(emailBrand(), { name: lead.name ?? "", reply: parsed.data.body, originalMessage: lead.message ?? "", subject: parsed.data.subject }),
  });
  await addLeadReply(lead.id, { body: parsed.data.body, adminEmail: admin.email, sentAt: new Date(), delivered: result.sent });
  await audit("inbox.reply", { id: admin.id, email: admin.email }, { resourceType: "lead", resourceId: lead.id, metadata: { delivered: result.sent } });
  revalidatePath("/admin/inbox");
  redirect(`/admin/inbox/${lead.id}?notice=${result.sent ? "sent" : "failed"}`);
}

export async function changeMessageStatus(formData: FormData): Promise<void> {
  const admin = await requirePermission("inbox.manage");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as LeadStatus;
  if (!LEAD_STATUSES.includes(status)) redirect("/admin/inbox");
  if (await setLeadStatus(id, status)) {
    await audit("inbox.status", { id: admin.id, email: admin.email }, { resourceType: "lead", resourceId: id, metadata: { status } });
  }
  revalidatePath("/admin/inbox");
  redirect(status === "archived" ? "/admin/inbox?notice=archived" : `/admin/inbox/${id}`);
}

export async function removeLead(formData: FormData): Promise<void> {
  const admin = await requirePermission("inbox.manage");
  const id = String(formData.get("id") ?? "");
  const back = formData.get("back") === "subscribers" ? "/admin/subscribers" : "/admin/inbox";
  if (await deleteLead(id)) {
    await audit("inbox.delete", { id: admin.id, email: admin.email }, { resourceType: "lead", resourceId: id });
  }
  revalidatePath(back);
  redirect(`${back}?notice=deleted`);
}
