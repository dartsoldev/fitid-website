import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Check, CreditCard, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { routes } from "@/constants/routes";
import { billingStatus } from "@/lib/billing";
import { CREDIT_PACKS, formatMoney, perTryOn } from "@/lib/billing/packs";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { createMetadata } from "@/lib/seo";
import { currentUser } from "@/lib/users/session";
import { cn } from "@/lib/utils";
import { BuyCredits } from "@/components/account/BuyCredits";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = createMetadata({
  title: "Get more try-on credits",
  description: "Buy a pack of Tryonclick credits. One credit makes one try-on picture. Pay once, no subscription.",
  path: routes.credits,
  noIndex: true,
});

export const dynamic = "force-dynamic";

const promises = [
  { icon: CalendarCheck, title: "No subscription", text: "Pay once. Credits do not expire while your account is open." },
  { icon: RotateCcw, title: "Failed pictures are free", text: "If a picture can't be made, its credit comes back by itself." },
  { icon: ShieldCheck, title: "14-day refund", text: "Full refund if you haven't used any credits from the pack." },
];

export default async function CreditsPage() {
  const user = await currentUser();
  const open = billingStatus().credits;
  const credits = Math.max(0, user?.credits ?? 0);

  return (
    <div className="bg-gradient-to-b from-primary-50/70 to-white">
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          {user ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-primary-100 bg-white px-4 py-1.5 text-sm font-medium text-ink">
              <Sparkles className="size-4 text-primary-500" aria-hidden="true" />
              You have {credits} {credits === 1 ? "credit" : "credits"}
            </p>
          ) : null}
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-5xl">Try on more clothes</h1>
          <p className="mt-4 text-lg text-muted">
            One credit makes one picture. If a picture fails, you get the credit back.
          </p>
        </div>

        {!open ? (
          <p role="status" className="mx-auto mt-8 max-w-xl rounded-xl border border-line bg-white px-4 py-3 text-center text-sm text-ink">
            Buying credits opens soon. These are the planned packs, and prices may change before then.
          </p>
        ) : null}

        <ul className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-3 md:items-center">
          {CREDIT_PACKS.filter((pack) => !pack.big).map((pack) => (
            <li
              key={pack.id}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-white p-6 sm:p-7",
                pack.popular ? "border-primary-500 shadow-float ring-1 ring-primary-500 md:py-10" : "border-line shadow-card",
              )}
            >
              {pack.popular ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary-500 px-3 py-1 text-xs font-semibold text-white">
                  Our pick
                </span>
              ) : null}
              <h2 className="text-lg font-semibold text-ink">{pack.name}</h2>
              <p className="mt-1 text-sm text-muted">{pack.note}</p>
              <p className="mt-5 text-5xl font-semibold tracking-tight text-ink">{formatMoney(pack.priceCents)}</p>
              <p className="mt-1 text-sm text-muted">one payment</p>
              <ul className="mt-5 space-y-2.5 text-[15px] text-ink">
                {[`${pack.credits} try-on pictures`, `About ${perTryOn(pack)} per picture`, "Use them whenever you like"].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                {!open ? (
                  <button type="button" disabled className="h-12 w-full rounded-lg border border-line bg-surface text-[15px] font-medium text-muted">
                    Opens soon
                  </button>
                ) : user ? (
                  <BuyCredits pack={pack.id} label={`Get ${pack.credits} credits`} primary={Boolean(pack.popular)} />
                ) : (
                  <Button href={`${routes.signIn}?next=${encodeURIComponent(routes.credits)}`} variant={pack.popular ? "primary" : "secondary"} size="lg" fullWidth>
                    Sign in to buy
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>

        <section aria-labelledby="big-packs-title" className="mx-auto mt-6 grid max-w-5xl gap-5 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-7 md:grid-cols-3 md:items-center">
          <div>
            <h2 id="big-packs-title" className="text-lg font-semibold text-ink">
              Big packs
            </h2>
            <p className="mt-1 text-sm text-muted">For families, stylists and creators who try on a lot.</p>
          </div>
          {CREDIT_PACKS.filter((pack) => pack.big).map((pack) => (
            <div key={pack.id} className="flex items-center justify-between gap-4 border-t border-line pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <div>
                <p className="text-sm font-medium text-ink">
                  {pack.credits.toLocaleString("en-US")} credits
                </p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">{formatMoney(pack.priceCents)}</p>
                <p className="mt-1 text-sm text-muted">About {perTryOn(pack)} per picture</p>
              </div>
              <div className="w-36 shrink-0">
                {!open ? (
                  <button type="button" disabled className="h-11 w-full rounded-lg border border-line bg-surface text-sm font-medium text-muted">
                    Opens soon
                  </button>
                ) : user ? (
                  <BuyCredits pack={pack.id} label="Get credits" primary={false} />
                ) : (
                  <Button href={`${routes.signIn}?next=${encodeURIComponent(routes.credits)}`} variant="secondary" fullWidth>
                    Sign in to buy
                  </Button>
                )}
              </div>
            </div>
          ))}
        </section>

        {open ? (
          <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-muted">
            <CreditCard className="size-4 shrink-0" aria-hidden="true" />
            You pay on Stripe&apos;s secure page. We never see your card number.
          </p>
        ) : null}

        <ul className="mx-auto mt-12 grid max-w-5xl gap-6 border-t border-line pt-10 md:grid-cols-3">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-ink">{title}</h3>
                <p className="mt-0.5 text-sm text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-sm text-muted">
          {user ? null : <>New here? Signing in gives you {SIGNUP_BONUS_CREDITS} free credits. </>}
          Read the{" "}
          <Link href={routes.refundPolicy} className="underline underline-offset-2">
            refund policy
          </Link>
          .
        </p>
      </Container>
    </div>
  );
}
