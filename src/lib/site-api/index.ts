import "server-only";
import type { NextRequest } from "next/server";
import { HttpError, ValidationError } from "@/lib/admin/auth/errors";
import { currentUser, type UserDoc } from "@/lib/users/session";

/** The signed-in shopper or store owner, or a 401. */
export async function requireUser(): Promise<UserDoc> {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Please sign in first.");
  return user;
}

/** A small JSON body (store forms are tiny), or a clear error. */
export async function readSmallJson(request: NextRequest, maxBytes = 4_000): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > maxBytes) throw new ValidationError("That request is too large.");
  try {
    const value = JSON.parse(text || "{}") as unknown;
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value as Record<string, unknown>;
  } catch {
    throw new ValidationError("That request could not be read.");
  }
}
