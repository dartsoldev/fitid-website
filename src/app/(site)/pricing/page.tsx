import type { Metadata } from "next";
import { pricingFaq } from "@/constants/faq";
import { PricingToday } from "@/components/marketing/PricingToday";
import { StorePlanCards } from "@/components/marketing/StorePlanCards";
import { routes } from "@/constants/routes";
import { faqSchema, softwareApplicationSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Virtual Try-On Pricing for Stores and Shoppers",
  description:
    "Virtual try-on for your store is free in early access. Planned plans start at $9.99 a month for 100 try-ons. Shoppers get 2 free try-ons with no account.",
  path: routes.pricing,
});

export default function PricingPage() {
  return (
    <>
      <JsonLd data={[softwareApplicationSchema(), faqSchema(pricingFaq)]} />
      <PageHero
        eyebrow="Pricing"
        title="Free today. Simple plans from $9.99."
        description="Shoppers and stores pay nothing in early access. When paid plans open, these are the prices."
        breadcrumbs={[{ name: "Pricing", path: routes.pricing }]}
        align="center"
      />

      <Section ariaLabelledBy="today-title" spacing="compact">
        <h2 id="today-title" className="text-2xl font-semibold tracking-tight text-ink">
          What it costs today
        </h2>
        <PricingToday className="mt-6" />
      </Section>

      <Section id="store-plans" ariaLabelledBy="plans-title" className="scroll-mt-16">
        <SectionHeading
          id="plans-title"
          eyebrow="For stores"
          title="Monthly plans with try-ons included"
          description="Use the free plan today. Paid plans are not on sale yet: these are their prices, so you can plan ahead."
          align="center"
        />
        <StorePlanCards className="mt-10" />
        <HonestyNote className="mt-8" title="Before you pay anything">
          Nothing is charged today, and no store is moved to a paid plan by itself. Lines marked &ldquo;Planned&rdquo; are not built yet. Extra
          try-ons will only ever be charged to stores that switch them on.
        </HonestyNote>
        <p className="mt-6 text-center text-[15px] text-muted">
          Shopping for yourself? <a href={routes.credits} className="font-medium text-primary-500 underline underline-offset-2">See the credit packs</a>. Building an
          app? <a href={routes.developers} className="font-medium text-primary-500 underline underline-offset-2">Read the API guide</a>.
        </p>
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
