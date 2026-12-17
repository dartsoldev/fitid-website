"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "@/lib/admin/audit";
import { requirePermission } from "@/lib/admin/auth/current";
import { saveEmailAutomation } from "@/lib/email/automation";
import { parseLowCreditsAt } from "@/lib/email/automation-rules";

/** Admin → Settings → Customer emails. */
export async function saveCustomerEmails(formData: FormData): Promise<void> {
  const admin = await requirePermission("settings.manage");
  const lowCreditsAt = parseLowCreditsAt(formData.get("lowCreditsAt"));
  if (!lowCreditsAt) redirect("/admin/settings?emails=bad_number#customer-emails");
  const value = { lowCreditsOn: formData.get("lowCreditsOn") === "on", lowCreditsAt };
  await saveEmailAutomation(value, admin.email);
  await audit("email_automation.update", { id: admin.id, email: admin.email }, { resourceType: "email_automation", metadata: value });
  revalidatePath("/admin/settings");
  redirect("/admin/settings?emails=saved#customer-emails");
}
