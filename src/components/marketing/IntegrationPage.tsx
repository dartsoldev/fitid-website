import type { ReactNode } from "react";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { routes } from "@/constants/routes";
import type { FaqItem, Integration } from "@/types/product";
import type { ReadingLink } from "@/constants/related-reading";
import type { WaitlistAudience } from "@/lib/repositories/leads";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";
import { FaqList } from "./FaqList";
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
  title: ReactNode;
  description: string;
  /** What the integration is intended to do */
  capabilities: { icon: LucideIcon; title: string; description: string }[];
  /** How it will be built. Only for integrations that do not work yet. */
  design?: { flow: FlowNode[]; flowLabel: string; steps: { title: string; body: string }[] };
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
  worksToday?: WorksToday;
}

export interface Screenshot {
  src: string;
  width: number;
  height: number;
  alt: string;
}

interface WorksToday {
  platform: string;
  steps: Step[];
  /** What we call the planned one-click version: "app" on Shopify, "plugin" on WordPress. */
  plannedName: string;
  /** Real pictures of the button and the panel, taken on our demo store. */
  screenshots: { page: Screenshot; panel: Screenshot };
  /** One line or the planned app? */
  comparison: ReactNode;
  faq: FaqItem[];
}

const link = "font-medium text-primary-500 underline underline-offset-2";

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
  design,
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
        <>
          <Section ariaLabelledBy="int-look-title">
            <SectionHeading
              id="int-look-title"
              eyebrow="See it"
              title="How it looks on your product page"
              description="A 'See it on me' button sits on the page. The shopper presses it, adds one photo and sees your product on themselves, without leaving your store."
            />
            <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
              <figure className="lg:col-span-8">
                <Image
                  {...worksToday.screenshots.page}
                  alt={worksToday.screenshots.page.alt}
                  sizes="(min-width: 1280px) 800px, (min-width: 1024px) 64vw, 100vw"
                  className="h-auto w-full rounded-xl border border-line"
                />
                <figcaption className="mt-3 text-sm text-muted">1. The button on a product page, placed under &ldquo;Add to bag&rdquo;.</figcaption>
              </figure>
              <figure className="mx-auto w-full max-w-[20rem] lg:col-span-4">
                <Image
                  {...worksToday.screenshots.panel}
                  alt={worksToday.screenshots.panel.alt}
                  sizes="320px"
                  className="h-auto w-full rounded-xl border border-line"
                />
                <figcaption className="mt-3 text-sm text-muted">2. The panel that opens, on a phone.</figcaption>
              </figure>
            </div>
            <p className="mt-6 text-[15px] text-muted">
              These are real screenshots from our{" "}
              <a href={routes.demoStore} className={link}>
                demo store
              </a>
              , which is a sample shop on this website and not a {worksToday.platform} store. Your own page keeps your theme and your photos.
            </p>
          </Section>

          <Section tone="surface" ariaLabelledBy="int-today-title">
            <SectionHeading
              id="int-today-title"
              eyebrow="Works today"
              title={`Add it to ${worksToday.platform} in 3 steps`}
              description="Copy your line from the install page, then paste it once. Every product that uses that page gets the button."
            />
            <StepList steps={worksToday.steps} layout="timeline" className="mt-10" />
            <div className="mt-10">
              <Button href={routes.install} size="lg">
                Get my line
              </Button>
            </div>
          </Section>

          <Section ariaLabelledBy="int-price-title" containerSize="narrow">
            <SectionHeading id="int-price-title" eyebrow="Price" title="What it costs" />
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
              <p>
                It is free while we are in early access. With a free store key from your{" "}
                <a href={routes.dashboard} className={link}>
                  store dashboard
                </a>
                , each shopper gets {TRYON_STORE_PER_DAY} free try-ons a day on your store. Without a key they get 2, then they are asked to sign
                in.
              </p>
              <p>
                Paid plans are not on sale yet. They will start at $9.99 a month for 100 try-ons. All the planned prices are on the{" "}
                <a href={routes.pricing} className={link}>
                  pricing page
                </a>
                .
              </p>
            </div>
          </Section>
        </>
      ) : null}

      <Section tone={worksToday ? "surface" : undefined} ariaLabelledBy="int-cap-title">
        <SectionHeading
          id="int-cap-title"
          eyebrow={worksToday ? "Coming next" : "What it's designed to do"}
          title={worksToday ? `One line today, or wait for the ${worksToday.plannedName}?` : "Intended capabilities"}
          description={worksToday?.comparison}
        />
        {worksToday ? <div className="mt-4"><StatusBadge status={integration.status} /></div> : null}
        <FeatureGrid features={capabilities} columns={worksToday ? 4 : 3} className="mt-10" />
      </Section>

      {design ? (
        <Section tone="surface" ariaLabelledBy="int-flow-title">
          <SectionHeading id="int-flow-title" eyebrow="How it will work" title="Conceptual architecture" />
          <div className="mt-10">
            <FlowDiagram label={design.flowLabel} nodes={design.flow} />
          </div>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {design.steps.map((step, index) => (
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
      ) : null}

      {worksToday ? (
        <Section ariaLabelledBy="int-faq-title" containerSize="narrow">
          <SectionHeading id="int-faq-title" title={`Questions from ${worksToday.platform} stores`} />
          <div className="mt-8">
            <FaqList items={worksToday.faq} />
          </div>
        </Section>
      ) : null}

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
