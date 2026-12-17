import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { assertJobId, modelFetch, tryOnError } from "@/lib/tryon/server";
import { addWatermark, needsWatermark } from "@/lib/tryon/watermark";

export const runtime = "nodejs";

/** The generated image for a completed try-on. Free pictures made without an account get the tryonclick.com badge. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const id = assertJobId((await context.params).id);
    const [response, watermark] = await Promise.all([modelFetch(`/result/${id}`, { timeoutMs: 30_000 }), needsWatermark(id)]);
    if (!response.ok || !response.body) throw new HttpError(404, "Image not found.");
    const body = watermark ? new Uint8Array(await addWatermark(Buffer.from(await response.arrayBuffer()))) : response.body;
    return new Response(body, {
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
