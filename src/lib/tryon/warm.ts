"use client";

const AGAIN_AFTER_MS = 90_000;
let lastCall = 0;

/** Wake the AI server as soon as a shopper shows they want a try-on. Safe to call often; never shows an error. */
export function warmUpTryOn(): void {
  const now = Date.now();
  if (lastCall && now - lastCall < AGAIN_AFTER_MS) return;
  lastCall = now;
  void fetch("/api/tryon?warm=1", { method: "POST", keepalive: true }).catch(() => undefined);
}
