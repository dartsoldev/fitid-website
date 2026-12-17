import { NextResponse, type NextRequest } from "next/server";
import { audit } from "@/lib/admin/audit";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { csvFileName, toCsv } from "@/lib/admin/csv";
import { exportCustomers, readShow } from "@/lib/admin/services/customers";
import { emailAutomationCached } from "@/lib/email/automation";

/** The Customers list as a CSV file, with the same search and filter as the page. */
export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "customers.view")) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const params = request.nextUrl.searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, 120);
  const show = readShow(params.get("show"));
  const { lowCreditsAt } = await emailAutomationCached();
  const customers = await exportCustomers({ q, show, lowAt: lowCreditsAt });

  // Personal data leaves the system: keep a record of who downloaded what.
  await audit("customer.export", { id: admin!.id, email: admin!.email }, { resourceType: "customer", metadata: { q, show, rows: customers.length } });

  const csv = toCsv(
    ["Name", "Email", "Status", "Got welcome credits", "Credits left", "Credits used", "Credits bought", "Joined (UTC)", "Last sign-in (UTC)"],
    customers.map((c) => [c.name, c.email, c.status, c.gotBonus ? "yes" : "no", c.credits, c.used, c.bought, c.createdAt, c.lastLoginAt]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${csvFileName("customers")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
