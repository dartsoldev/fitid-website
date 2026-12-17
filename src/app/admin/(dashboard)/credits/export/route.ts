import { NextResponse, type NextRequest } from "next/server";
import { audit } from "@/lib/admin/audit";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { csvFileName, toCsv } from "@/lib/admin/csv";
import { exportCreditEntries, readReason } from "@/lib/admin/services/customers";
import { creditReasonLabels } from "@/lib/credits/rules";

/** Every credit change as a CSV file, with the same search and filter as the Credits page. */
export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "customers.view")) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const params = request.nextUrl.searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, 120);
  const reason = readReason(params.get("reason"));
  const entries = await exportCreditEntries({ q, reason });

  await audit("credits.export", { id: admin!.id, email: admin!.email }, { resourceType: "credit_ledger", metadata: { q, reason, rows: entries.length } });

  const csv = toCsv(
    ["When (UTC)", "Name", "Email", "What", "Credits", "Changed by", "Note"],
    entries.map((e) => [e.createdAt, e.name, e.email, e.reason === "admin_adjust" ? "Changed by your team" : creditReasonLabels[e.reason], e.amount, e.adminEmail ?? "", e.note ?? ""]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${csvFileName("credit-history")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
