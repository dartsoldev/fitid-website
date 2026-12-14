import type { Metadata } from "next";
import { Check } from "lucide-react";
import { pricingFaq } from "@/constants/faq";
import { pricingTiers } from "@/constants/pricing";
import { PricingToday } from "@/components/marketing/PricingToday";
import { routes } from "@/constants/routes";
import { faqSchema, softwareApplicationSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Pricing: Developer, Store and Enterprise Plans",
  description:
    "Tryonclick is free in early access for shoppers and stores. See what is free today and the planned paid plans, with prices published before anything is charged.",
  path: routes.pricing,
});

export default function PricingPage() {
  return (
    <>
      <JsonLd data={[softwareApplicationSchema(), faqSchema(pricingFaq)]} />
      <PageHero
        eyebrow="Pricing"
        title="Free today. Paid plans when they're real."
        description="Shoppers and stores pay nothing in early access. We haven't set prices for paid plans yet, and we'd rather say so than invent numbers."
        breadcrumbs={[{ name: "Pricing", path: routes.pricing }]}
        align="center"
      />

      <Section ariaLabelledBy="today-title" spacing="compact">
        <h2 id="today-title" className="text-2xl font-semibold tracking-tight text-ink">
          What it costs today
        </h2>
        <PricingToday className="mt-6" />
      </Section>

      <Section ariaLabelledBy="plans-title">
        <h2 id="plans-title" className="text-2xl font-semibold tracking-tight text-ink">
          Planned paid plans
        </h2>
        <p className="mt-2 max-w-2xl text-[15px] text-muted">
          Not on sale yet. This is the shape the plans will take, so you can see where you would fit.
        </p>
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {pricingTiers.map((tier) => (
            <li
              key={tier.id}
              className={cn(
                "flex flex-col rounded-2xl border p-6 sm:p-7",
                tier.highlighted ? "border-primary-500 ring-1 ring-primary-500" : "border-line",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-semibold text-ink">{tier.name}</h3>
                {tier.highlighted ? <Badge tone="primary">Most stores</Badge> : null}
              </div>
              <p className="mt-1 text-sm text-muted">{tier.audience}</p>
              <p className="mt-6 text-3xl font-semibold tracking-tight text-ink">{tier.priceLabel}</p>
              {tier.priceNote ? <p className="mt-1 text-sm text-muted">{tier.priceNote}</p> : null}
              <p className="mt-4 text-[15px] leading-relaxed text-muted">{tier.description}</p>
              <ul className="mt-6 space-y-2.5 text-[15px] text-ink">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-1 size-4 shrink-0 text-primary-500" aria-hidden="true" strokeWidth={2.5} />
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="mt-8 pt-2">
                <Button href={tier.cta.href} variant={tier.highlighted ? "primary" : "secondary"} fullWidth>
                  {tier.cta.label}
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <HonestyNote className="mt-8" title="What's fixed, what isn't">
          Plan names and the shape of each tier are settled. Prices, allowances and limits are not, and there are no
          introductory discounts. Shopper pricing for the app will be announced separately before launch.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="pricing-faq-title">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeading id="pricing-faq-title" eyebrow="FAQ" title="Pricing questions" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={pricingFaq} />
          </div>
        </div>
      </Section>

      <CtaBand
        title="Need something custom?"
        description="Larger retailers and platforms can talk to us about volume, security review and contract terms."
        primary={{ label: "Talk to us", href: routes.contact }}
        secondary={{ label: "For Business", href: routes.business }}
      />
    </>
  );
}
