import { NextResponse } from "next/server";
import { audit } from "@/lib/admin/audit";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { allSubscribers, csvCell } from "@/lib/admin/services/leads";

export const runtime = "nodejs";

/** Download every subscriber as a CSV file. Admins with inbox.manage only. */
export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!hasPermission(admin, "inbox.manage")) return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  const rows = await allSubscribers();
  const lines = [
    ["email", "who", "page", "note", "date"].join(","),
    ...rows.map((r) => [r.email, r.audience, r.source, r.context, r.createdAt].map(csvCell).join(",")),
  ];
  await audit("inbox.export", { id: admin.id, email: admin.email }, { resourceType: "subscribers", metadata: { count: rows.length } });
  return new NextResponse(`﻿${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tryonclick-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
