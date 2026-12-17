import type { NextRequest } from "next/server";
import { apiError, getApiImage, requireApiKey } from "@/lib/developer";

export const runtime = "nodejs";

/** GET /api/v1/tryons/{id}/image: the finished JPEG. A test picture sends you to a sample image. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const caller = await requireApiKey(request);
    const image = await getApiImage(caller, (await context.params).id);
    const headers = { "Cache-Control": "private, no-store" };
    if (image === "sample") return new Response(null, { status: 302, headers: { ...headers, Location: "/demo-store/tee-sage.jpg" } });
    return new Response(image.body, { headers: { ...headers, "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    return apiError(error, request);
  }
}
