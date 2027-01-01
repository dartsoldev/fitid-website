import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/site-api";
import { getOwnedStore } from "@/lib/stores";
import { allLeads, leadsCsv } from "@/lib/stores/leads";
import { tryOnError } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** The store's shopper emails as a CSV file (owner only). */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const store = await getOwnedStore(user._id, (await context.params).id);
    const csv = leadsCsv(await allLeads(store._id));
    const day = new Date().toISOString().slice(0, 10);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tryonclick-shopper-emails-${day}.csv"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return tryOnError(error, request);
  }
}
