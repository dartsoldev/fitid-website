import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { billingStatus, priceLabel, readBillingConfig } from "@/lib/billing";
import { creditHistory, creditReasonLabels, SIGNUP_BONUS_CREDITS } from "@/lib/credits";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import { currentUser } from "@/lib/users/session";
import { BuyCredits } from "@/components/account/BuyCredits";
import { AccountActions } from "@/components/auth/AccountActions";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = createMetadata({
  title: "My account",
  description: "Your Tryonclick account.",
  path: routes.account,
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const user = await currentUser();
  if (!user) redirect(`${routes.signIn}?next=${encodeURIComponent(routes.account)}`);
  const query = await searchParams;

  const credits = Math.max(0, user.credits ?? 0);
  const history = await creditHistory(user._id, 10);
  const billing = billingStatus();
  const packPrice = billing.credits ? await priceLabel(readBillingConfig().creditsPrice) : "";
  const shortDate = (date: Date) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);

  const since = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(user.createdAt);
  const initial = user.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">My account</h1>

        <section aria-label="Profile" className="mt-8 flex items-center gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-500 text-xl font-semibold text-white">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-ink">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
            <p className="mt-1 text-xs text-muted">Signed in with Google · Member since {since}</p>
          </div>
        </section>

        <section id="credits" aria-labelledby="credits-title" className="mt-5 scroll-mt-24 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="credits-title" className="text-lg font-semibold text-ink">
            Try-on credits
          </h2>
          {query.bought ? (
            <p role="status" className="mt-3 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-success">
              Thank you. Your credits appear as soon as Stripe confirms the payment, usually within a minute. Refresh this page to see them.
            </p>
          ) : null}
          <p className="mt-3 text-4xl font-semibold text-ink">{credits}</p>
          <p className="mt-1 text-[15px] text-muted">
            You get {TRYON_FREE_PER_DAY} free try-ons every day. Credits are used only after those, one per picture. If a picture fails, its credit
            comes back. New accounts start with {SIGNUP_BONUS_CREDITS} free credits.
          </p>
          {billing.credits ? (
            <div className="mt-4">
              <BuyCredits label={`Buy ${billing.creditsPerPack} credits${packPrice ? ` for ${packPrice}` : ""}`} />
              <p className="mt-2 text-xs text-muted">
                Paid securely with Stripe. See the <a href={routes.refundPolicy} className="underline underline-offset-2">refund policy</a>.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">Buying more credits will open soon.</p>
          )}
          {history.length ? (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-medium text-ink">Recent credit history</summary>
              <ul className="mt-2 divide-y divide-line text-sm">
                {history.map((entry) => (
                  <li key={entry._id.toHexString()} className="flex justify-between py-2">
                    <span className="text-muted">
                      {shortDate(entry.createdAt)} · {creditReasonLabels[entry.reason] ?? entry.reason}
                    </span>
                    <span className={entry.amount > 0 ? "font-medium text-success" : "font-medium text-ink"}>
                      {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </section>

        <section aria-label="Store" className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Do you run an online store?</h2>
          <p className="mt-1 text-muted">Add your store to get a store key and see how many shoppers try your products on.</p>
          <div className="mt-4">
            <Button href={routes.dashboard} variant="secondary" size="lg">
              Open store dashboard
            </Button>
          </div>
        </section>

        <section aria-label="Try-on" className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Ready to try something on?</h2>
          <p className="mt-1 text-muted">Add your photo and a garment and see it on you.</p>
          <div className="mt-4">
            <Button href={routes.tryOn} size="lg">
              Open try-on
            </Button>
          </div>
        </section>

        <section aria-label="Account actions" className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Account</h2>
          <div className="mt-4">
            <AccountActions />
          </div>
        </section>
      </div>
    </Container>
  );
}
