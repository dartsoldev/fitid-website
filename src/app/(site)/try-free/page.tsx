import type { Metadata } from "next";
import { Camera, ShieldCheck, Shirt, Sparkles } from "lucide-react";
import { routes } from "@/constants/routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { createMetadata } from "@/lib/seo";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import { tryOnConfigured } from "@/lib/tryon/server";
import { HomeTryOn } from "@/components/home/HomeTryOn";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

/**
 * Ad landing page for shoppers. One job: get the visitor to try a garment on.
 * The headline repeats what the ad promises; the demo is the first thing below it.
 * Not indexed: the public pages already cover these searches.
 */
export const metadata: Metadata = createMetadata({
  title: "See Clothes on You Before You Buy, Free",
  description: `Upload one photo and see a garment on you in about 20 seconds. ${TRYON_FREE_PER_DAY} free try-ons a day, no account, no card.`,
  path: routes.lpShoppers,
  noIndex: true,
});

const steps = [
  { icon: Shirt, title: "Pick a garment", text: "Choose one of the clothes below." },
  { icon: Camera, title: "Add your photo", text: "One clear photo, facing the camera." },
  { icon: Sparkles, title: "See it on you", text: "Your picture is ready in about 20 seconds." },
];

export default function TryFreePage() {
  return (
    <>
      <section className="bg-primary-50/60 pb-6 pt-10 sm:pt-14">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.08em] text-primary-500">Free virtual try-on</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">See clothes on you before you buy</h1>
            <p className="mt-4 text-lg text-muted">
              Add one photo and pick a garment. {TRYON_FREE_PER_DAY} free try-ons a day, no account and no card.
            </p>
          </div>
          <ol className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-card">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-500 text-white">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">
                      {index + 1}. {step.title}
                    </span>
                    <span className="block text-sm text-muted">{step.text}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      <Section id="try-now" spacing="compact" ariaLabelledBy="try-now-title" className="scroll-mt-16">
        <h2 id="try-now-title" className="sr-only">
          Try a garment on
        </h2>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? (
            <HomeTryOn />
          ) : (
            <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>
          )}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>
            Your photo is used only to make your picture and is removed within 7 days. We do not use it to train AI. The picture shows how a garment may
            look, not whether a size fits; the size suggestion next to it helps with that.
          </span>
        </p>
      </Section>

      <Section tone="surface" spacing="compact" ariaLabelledBy="more-title">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="more-title" className="text-2xl font-semibold tracking-tight text-ink">
            Want more try-ons?
          </h2>
          <p className="mt-2 text-muted">
            Sign in with Google and get {SIGNUP_BONUS_CREDITS} more, free. They are used only after the day&apos;s free try-ons.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href={`${routes.signIn}?next=${encodeURIComponent(routes.lpShoppers)}`} size="lg">
              Sign in for {SIGNUP_BONUS_CREDITS} free credits
            </Button>
            <Button href={routes.faq} variant="secondary" size="lg">
              Questions and answers
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
