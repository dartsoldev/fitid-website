import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { assertJobId, modelFetch, tryOnError } from "@/lib/tryon/server";

export const runtime = "nodejs";

/** Stream the generated image for a completed try-on. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const id = assertJobId((await context.params).id);
    const response = await modelFetch(`/result/${id}`, { timeoutMs: 30_000 });
    if (!response.ok || !response.body) throw new HttpError(404, "Image not found.");
    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, max-age=600",
        "Content-Disposition": 'inline; filename="tryonclick-try-on.jpg"',
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return tryOnError(error, request);
  }
}
