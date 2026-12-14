import type { NextRequest } from "next/server";
import { assertSameSite, tryOnError, tryOnJson } from "@/lib/tryon/server";
import { signOutCurrentUser } from "@/lib/users/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    assertSameSite(request);
    await signOutCurrentUser();
    return tryOnJson({ ok: true });
  } catch (error) {
    return tryOnError(error, request);
  }
}
