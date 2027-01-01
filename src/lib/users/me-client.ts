/** Who is signed in, asked once per page load and shared by everything in the browser that needs it. */
export interface Me {
  user: { name: string; email: string; credits: number } | null;
  signInAvailable: boolean;
  /** Which ways to sign in are switched on. */
  google?: boolean;
  email?: boolean;
}

let request: Promise<Me | null> | undefined;

export function fetchMe(): Promise<Me | null> {
  // Signing in and out are full page loads, so one answer stays right. A failure is asked again.
  request ??= fetch("/api/auth/me", { cache: "no-store" })
    .then((response) => (response.ok ? (response.json() as Promise<Me>) : null))
    .catch(() => null)
    .then((me) => {
      if (!me) request = undefined;
      return me;
    });
  return request;
}
