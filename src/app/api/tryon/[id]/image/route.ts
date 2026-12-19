import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/admin/auth/errors";
import { assertJobId, modelFetch, tryOnError } from "@/lib/tryon/server";
import { addWatermark, lighter, needsWatermark } from "@/lib/tryon/watermark";

export const runtime = "nodejs";

/** The generated image for a completed try-on. Free pictures made without an account get the tryonclick.com badge. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const id = assertJobId((await context.params).id);
    const [response, watermark] = await Promise.all([modelFetch(`/result/${id}`, { timeoutMs: 30_000 }), needsWatermark(id)]);
    if (!response.ok) throw new HttpError(404, "Image not found.");
    const original = Buffer.from(await response.arrayBuffer());
    const image = watermark ? await addWatermark(original) : await lighter(original);
    return new Response(new Uint8Array(image), {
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
