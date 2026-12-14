import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { routes } from "@/constants/routes";
import type { Integration } from "@/types/product";
import type { ReadingLink } from "@/constants/related-reading";
import type { WaitlistAudience } from "@/lib/repositories/leads";
import { FeatureGrid } from "./FeatureGrid";
import { FlowDiagram, type FlowNode } from "./FlowDiagram";
import { HonestyNote } from "./HonestyNote";
import { PageHero } from "./PageHero";
import { RelatedReading } from "./RelatedReading";
import { WaitlistForm } from "./WaitlistForm";
import { StepList, type Step } from "./StepList";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface IntegrationPageProps {
  integration: Integration;
  eyebrow: string;
  title: string;
  description: string;
  /** What the integration is intended to do */
  capabilities: { icon: LucideIcon; title: string; description: string }[];
  /** Conceptual architecture */
  flow: FlowNode[];
  flowLabel: string;
  /** How it will work, in order */
  steps: { title: string; body: string }[];
  audience: WaitlistAudience;
  waitlistTitle: string;
  waitlistDescription: string;
  contextLabel?: string;
  contextPlaceholder?: string;
  /** Extra honesty text specific to this integration */
  honesty: ReactNode;
  /** Curated articles for this integration */
  reading?: ReadingLink[];
  /** When the store button already works on this platform: where its line goes. */
  worksToday?: { platform: string; steps: Step[] };
}

/**
 * Shared layout for integration detail pages so Shopify, WooCommerce and
 * the Chrome extension stay consistent and every status is sourced from
 * constants/integrations.ts.
 */
export function IntegrationPage({
  integration,
  eyebrow,
  title,
  description,
  capabilities,
  flow,
  flowLabel,
  steps,
  audience,
  waitlistTitle,
  waitlistDescription,
  contextLabel,
  contextPlaceholder,
  honesty,
  reading,
  worksToday,
}: IntegrationPageProps) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumbs={[
          { name: "Integrations", path: routes.integrations },
          { name: integration.name, path: integration.href },
        ]}
        actions={
          worksToday ? (
            <>
              <Button href={routes.install} size="lg">
                Add it to my store today
              </Button>
              <Button href={routes.demoStore} size="lg" variant="secondary">
                See the demo store
              </Button>
            </>
          ) : (
            <StatusBadge status={integration.status} />
          )
        }
      />

      {worksToday ? (
        <Section tone="surface" ariaLabelledBy="int-today-title">
          <SectionHeading
            id="int-today-title"
            eyebrow="Works today"
            title={`Add try-on to your ${worksToday.platform} store now, without waiting for the app`}
            description="Paste one line into your product page. Shoppers get a 'See it on me' button, add one photo and see your product on themselves. It is free while we are in early access."
          />
          <StepList steps={worksToday.steps} layout="timeline" className="mt-10" />
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button href={routes.install} size="lg">
              Get my line
            </Button>
            <Button href={routes.demoStore} size="lg" variant="secondary">
              See it on a demo store
            </Button>
          </div>
        </Section>
      ) : null}

      <Section ariaLabelledBy="int-cap-title">
        <SectionHeading
          id="int-cap-title"
          eyebrow={worksToday ? "Coming next" : "What it's designed to do"}
          title={worksToday ? `The planned one-click ${worksToday.platform} app` : "Intended capabilities"}
        />
        {worksToday ? <div className="mt-4"><StatusBadge status={integration.status} /></div> : null}
        <FeatureGrid features={capabilities} columns={3} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="int-flow-title">
        <SectionHeading id="int-flow-title" eyebrow="How it will work" title="Conceptual architecture" />
        <div className="mt-10">
          <FlowDiagram label={flowLabel} nodes={flow} />
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-xl border border-line bg-white p-5">
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary-500 text-xs font-semibold text-white">
                {index + 1}
              </span>
              <h3 className="mt-3 text-base font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      {reading ? <RelatedReading items={reading} /> : null}

      <Section id="waitlist" ariaLabelledBy="int-wait-title" containerSize="narrow">
        <div className="rounded-2xl border border-line p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <SectionHeading id="int-wait-title" title={waitlistTitle} />
            <StatusBadge status={integration.status} />
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">{waitlistDescription}</p>
          <WaitlistForm
            audience={audience}
            source={`integrations/${integration.slug}`}
            contextLabel={contextLabel}
            contextPlaceholder={contextPlaceholder}
            className="mt-6"
          />
        </div>
        <HonestyNote className="mt-6" title="Current status, plainly">
          {honesty}
        </HonestyNote>
      </Section>
    </>
  );
}
