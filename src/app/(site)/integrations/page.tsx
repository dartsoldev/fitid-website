import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { integrations, statusLabels } from "@/constants/integrations";
import { createMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/marketing/CtaBand";
import { IntegrationStatusList } from "@/components/marketing/IntegrationStatusList";
import { PageHero } from "@/components/marketing/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Integrations: App, Shopify, WooCommerce, Chrome",
  description:
    "Where Tryonclick works today and what is coming: store button, Shopify, WooCommerce, mobile app, Chrome extension and API, with an honest status for each.",
  path: routes.integrations,
});

export default function IntegrationsPage() {
  const shopperItems = integrations.filter((i) => i.audience === "shoppers");
  const merchantItems = integrations.filter((i) => i.audience !== "shoppers");

  return (
    <>
      <PageHero
        eyebrow="Integrations"
        title="One Tryonclick profile, everywhere you shop"
        description="Tryonclick is designed as a single fit profile that works across the app, supported online stores and your browser. This page lists every surface and its current status."
        breadcrumbs={[{ name: "Integrations", path: routes.integrations }]}
      />

      <Section ariaLabelledBy="shopper-int-title">
        <SectionHeading id="shopper-int-title" eyebrow="For shoppers" title="Where you use your Tryonclick profile" />
        <IntegrationStatusList items={shopperItems} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="merchant-int-title">
        <SectionHeading id="merchant-int-title" eyebrow="For stores & developers" title="How stores connect to Tryonclick" />
        <IntegrationStatusList items={merchantItems} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="legend-title" containerSize="narrow" spacing="compact">
        <h2 id="legend-title" className="text-lg font-semibold text-ink">
          What the statuses mean
        </h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["live", "Publicly available and supported."],
              ["beta", "Available to a limited group while we test."],
              ["in-development", "Actively being built; not yet available."],
              ["coming-soon", "Scheduled next; join the waitlist to be notified."],
              ["planned", "On the roadmap; timing not yet committed."],
            ] as const
          ).map(([status, meaning]) => (
            <div key={status} className="rounded-lg border border-line p-4">
              <dt className="text-sm font-semibold text-ink">{statusLabels[status]}</dt>
              <dd className="mt-1 text-sm text-muted">{meaning}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <CtaBand
        title="Want Tryonclick on your store?"
        description="Join the merchant waitlist and we'll contact you as integrations open up."
        primary={{ label: "Join merchant waitlist", href: `${routes.business}#waitlist` }}
        secondary={{ label: "Developer API", href: routes.developers }}
      />
    </>
  );
}
