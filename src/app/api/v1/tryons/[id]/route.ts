import type { NextRequest } from "next/server";
import { apiError, apiJson, getApiTryOn, requireApiKey } from "@/lib/developer";

export const runtime = "nodejs";

/** GET /api/v1/tryons/{id}: is the picture ready? */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const caller = await requireApiKey(request);
    return apiJson(await getApiTryOn(caller, (await context.params).id, request.nextUrl.origin));
  } catch (error) {
    return apiError(error, request);
  }
}
