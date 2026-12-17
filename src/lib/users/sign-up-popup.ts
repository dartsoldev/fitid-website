/**
 * How other parts of the page open the sign-up popup (see components/auth/SignUpPopup.tsx).
 *
 *   invite     a visitor has been on the site for a while
 *   after_try  their free try-on is on the screen
 *   limit      they asked for another picture without an account
 */
export type SignUpReason = "invite" | "after_try" | "limit";

const EVENT = "site:sign-up";
const CLOSED_KEY = "sign_up_popup_closed";
const AGAIN_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

let paused = false;

export function openSignUp(reason: SignUpReason): void {
  window.dispatchEvent(new CustomEvent<SignUpReason>(EVENT, { detail: reason }));
}

export function listenForSignUp(handler: (reason: SignUpReason) => void): () => void {
  const onEvent = (event: Event) => handler((event as CustomEvent<SignUpReason>).detail);
  window.addEventListener(EVENT, onEvent);
  return () => window.removeEventListener(EVENT, onEvent);
}

/** No unasked popup while someone is trying clothes on: they are invited after their picture instead. */
export function pauseSignUpInvite(): void {
  paused = true;
}

export const signUpPaused = () => paused;

export function rememberClosed(): void {
  try {
    localStorage.setItem(CLOSED_KEY, String(Date.now()));
  } catch {
    // Private mode: it may show again on the next visit.
  }
}

export function closedRecently(now = Date.now()): boolean {
  try {
    const at = Number(localStorage.getItem(CLOSED_KEY));
    return at > 0 && now - at < AGAIN_AFTER_MS;
  } catch {
    return false;
  }
}
