/**
 * Credit rules, shared by the server, the pages and the tests (no server-only imports).
 *
 * Everyone gets TRYON_FREE_PER_DAY free try-ons a day. A signed-in shopper also has a
 * credit balance: SIGNUP_BONUS credits when the account is made, plus any credits bought.
 * A credit is only used once the day's free try-ons are gone, and a failed try-on gives it back.
 */
export const SIGNUP_BONUS_CREDITS = 10;

export type CreditReason = "signup_bonus" | "tryon" | "refund_failed_tryon" | "purchase" | "admin_adjust";

/** Plain words for the account page's history list. */
export const creditReasonLabels: Record<CreditReason, string> = {
  signup_bonus: "Welcome bonus",
  tryon: "Try-on",
  refund_failed_tryon: "Returned (try-on failed)",
  purchase: "Bought",
  admin_adjust: "Adjusted by Tryonclick",
};

/** What the try-on API should do when a shopper starts a picture. */
export type TryOnPayment = { kind: "free" } | { kind: "credit" } | { kind: "blocked"; reason: "sign_in" | "no_credits" };

/** Free first, then a credit if signed in and the balance allows, otherwise blocked with a reason. */
export function choosePayment(input: { freeLeft: boolean; signedIn: boolean; credits: number }): TryOnPayment {
  if (input.freeLeft) return { kind: "free" };
  if (!input.signedIn) return { kind: "blocked", reason: "sign_in" };
  if (input.credits > 0) return { kind: "credit" };
  return { kind: "blocked", reason: "no_credits" };
}

export function blockedMessage(reason: "sign_in" | "no_credits", freePerDay: number): string {
  return reason === "sign_in"
    ? `You have used today's ${freePerDay} free try-ons. Sign in with Google to get ${SIGNUP_BONUS_CREDITS} more, free.`
    : "You have used today's free try-ons and your credits. Buy more credits on your account page, or come back tomorrow.";
}
