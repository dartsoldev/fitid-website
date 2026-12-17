"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "@/lib/admin/audit";
import { requirePermission } from "@/lib/admin/auth/current";
import { getCustomer, setCustomerBlocked } from "@/lib/admin/services/customers";
import { adjustCredits, parseAdjustAmount } from "@/lib/credits";

/** Admin actions for customers. Permission is checked on the server every time. */

export async function changeCustomerCredits(formData: FormData): Promise<void> {
  const admin = await requirePermission("customers.manage");
  const customer = await getCustomer(String(formData.get("id") ?? ""));
  if (!customer) redirect("/admin/customers?notice=missing");
  const page = `/admin/customers/${customer.id}`;
  const amount = parseAdjustAmount(formData.get("amount"));
  const ref = String(formData.get("ref") ?? "");
  const direction = formData.get("direction");
  if (!amount || !/^[a-f0-9-]{36}$/.test(ref) || (direction !== "add" && direction !== "remove")) redirect(`${page}?notice=amount`);

  const signed = direction === "remove" ? -amount : amount;
  const note = String(formData.get("note") ?? "").trim().slice(0, 200);
  const outcome = await adjustCredits({ userId: new ObjectId(customer.id), amount: signed, ref, adminEmail: admin.email, note });
  if (outcome === "applied") {
    await audit("customer.credits", { id: admin.id, email: admin.email }, { resourceType: "customer", resourceId: customer.id, metadata: { amount: signed, note } });
  }
  revalidatePath("/admin/customers");
  redirect(`${page}?notice=${outcome === "not_enough" ? "not_enough" : direction === "add" ? "added" : "removed"}`);
}

export async function changeCustomerBlock(formData: FormData): Promise<void> {
  const admin = await requirePermission("customers.manage");
  const id = String(formData.get("id") ?? "");
  const blocked = formData.get("blocked") === "yes";
  if (!(await setCustomerBlocked(id, blocked))) redirect("/admin/customers?notice=missing");
  await audit(blocked ? "customer.blocked" : "customer.unblocked", { id: admin.id, email: admin.email }, { resourceType: "customer", resourceId: id });
  revalidatePath("/admin/customers");
  redirect(`/admin/customers/${id}?notice=${blocked ? "blocked" : "unblocked"}`);
}
