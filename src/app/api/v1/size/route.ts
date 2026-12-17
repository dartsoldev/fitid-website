import type { NextRequest } from "next/server";
import { ValidationError } from "@/lib/admin/auth/errors";
import { apiError, apiJson, requireApiKey, sizeFromRequest } from "@/lib/developer";
import { readSmallJson } from "@/lib/site-api";

export const runtime = "nodejs";

/** POST /api/v1/size: a size from height and weight. Free, and nothing about the person is stored. */
export async function POST(request: NextRequest) {
  try {
    await requireApiKey(request);
    const result = sizeFromRequest(await readSmallJson(request, 8_000));
    if (!result.ok) throw new ValidationError(result.error);
    return apiJson(result.size);
  } catch (error) {
    return apiError(error, request);
  }
}
