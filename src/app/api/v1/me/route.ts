import type { NextRequest } from "next/server";
import { apiError, apiJson, requireApiKey } from "@/lib/developer";

export const runtime = "nodejs";

/** GET /api/v1/me: check a key and see the credits left. */
export async function GET(request: NextRequest) {
  try {
    const { user, mode, keyName } = await requireApiKey(request);
    return apiJson({ key_name: keyName, mode, credits: Math.max(0, user.credits ?? 0) });
  } catch (error) {
    return apiError(error, request);
  }
}
