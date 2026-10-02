/**
 * Browser-side helper for /api/admin calls. Same-origin cookies carry the
 * session; the Origin header satisfies the server's CSRF check.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly details?: Record<string, string>;
  constructor(status: number, message: string, details?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Pass FormData for uploads; JSON otherwise. */
  formData?: FormData;
}

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, formData } = options;
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: formData ? undefined : body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const payload = (data ?? {}) as { error?: string; details?: Record<string, string> };
    if (response.status === 401 && typeof window !== "undefined" && !window.location.pathname.startsWith("/admin/login")) {
      // Full navigation on purpose: the session is gone, so client state must be discarded.
      window.location.href = new URL(`/admin/login?next=${encodeURIComponent(window.location.pathname)}`, window.location.origin).toString();
    }
    throw new ApiError(response.status, payload.error ?? `Request failed (${response.status}).`, payload.details);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}
