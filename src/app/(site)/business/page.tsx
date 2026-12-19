import type { Metadata } from "next";
import { ArrowRight, BarChart3, Blocks, CalendarClock, Code2, Fingerprint, Lock, MousePointerClick, Ruler, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { integrations } from "@/constants/integrations";
import { BOOK_DEMO_URL } from "@/constants/booking";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { relatedReading } from "@/constants/related-reading";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { IntegrationStatusList } from "@/components/marketing/IntegrationStatusList";
import { PageHero } from "@/components/marketing/PageHero";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "For Business: Try-On & Size Guidance for Stores",
  description:
    "Add AI virtual try-on and size recommendations to your fashion store. Tryonclick connects your catalog and size charts to a reusable shopper fit profile.",
  path: routes.business,
  keywords: ["virtual try-on for ecommerce", "size recommendation for Shopify", "reduce fashion returns", "fit technology"],
});

const capabilities = [
  {
    icon: Sparkles,
    title: "Virtual try-on",
    description: "Let shoppers generate an image of your garment on themselves from the product page.",
  },
  {
    icon: Ruler,
    title: "Size guidance",
    description: "Recommend a size from the shopper's measurements and your own size chart, with the reasoning shown.",
  },
  {
    icon: Fingerprint,
    title: "Universal fit profile",
    description: "Shoppers arrive with a Tryonclick profile already set up. No measurement forms on your site, no drop-off at that step.",
  },
  {
    icon: Code2,
    title: "APIs",
    description: "Programmatic access to try-on and size guidance for custom storefronts and platforms.",
  },
  {
    icon: Blocks,
    title: "Integrations",
    description: "Shopify and WooCommerce apps are planned so most stores can add Tryonclick without custom development.",
  },
  {
    icon: Lock,
    title: "Privacy-conscious architecture",
    description: "Shopper photos stay with Tryonclick. Your store receives try-on results and size guidance, not personal images.",
  },
];

const audiences = [
  { title: "Fashion stores", body: "Independent labels and boutiques selling through their own site." },
  { title: "Ecommerce brands", body: "Direct-to-consumer brands with growing catalogs and return costs." },
  { title: "Online retailers", body: "Multi-brand retailers who need guidance that respects each brand's chart." },
  { title: "Developers & platforms", body: "Teams building storefronts or marketplaces who want fit as an API." },
];

export default function BusinessPage() {
  const merchantIntegrations = integrations.filter((i) => i.audience !== "shoppers");

  return (
    <>
      <PageHero
        eyebrow="For business"
        title="Give every shopper a fitting room"
        description="Tryonclick adds virtual try-on and size guidance to your store, powered by a fit profile shoppers set up once and reuse everywhere. Fewer guesses at checkout, fewer fit-related returns."
        breadcrumbs={[{ name: "For Business", path: routes.business }]}
        actions={
          <>
            <Button href={routes.install} size="lg" icon={<ArrowRight className="size-4" />}>
              Add it to my store free
            </Button>
            <Button href={routes.demoStore} variant="secondary" size="lg">
              See the demo store
            </Button>
          </>
        }
      />

      <Section ariaLabelledBy="arch-title">
        <SectionHeading
          id="arch-title"
          eyebrow="How it fits your store"
          title="One integration, two capabilities"
          description="Tryonclick sits between your storefront and the shopper's profile. Your catalog and size charts go in; try-on results and size guidance come out."
        />
        <div className="mt-10">
          <FlowDiagram
            label="Store integration architecture"
            nodes={[
              { label: "Your store", caption: "Catalog + size charts" },
              { label: "Tryonclick integration", caption: "App, plugin or API", emphasis: true },
              { label: "Virtual try-on", caption: "Generated for the shopper" },
              { label: "Size guidance", caption: "From your chart" },
              { label: "Shopper experience", caption: "On your product page" },
            ]}
          />
        </div>
      </Section>

      <Section tone="surface" ariaLabelledBy="cap-title">
        <SectionHeading id="cap-title" eyebrow="Capabilities" title="What Tryonclick brings to your product pages" />
        <FeatureGrid features={capabilities} columns={3} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="who-title">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              id="who-title"
              eyebrow="Who it's for"
              title="Built for stores that sell clothing online"
              description="If fit uncertainty costs you conversions or returns, Tryonclick is designed for you."
            />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {audiences.map((a) => (
              <li key={a.title} className="rounded-xl border border-line p-5">
                <h3 className="text-[17px] font-semibold text-ink">{a.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="surface" ariaLabelledBy="status-title">
        <SectionHeading
          id="status-title"
          eyebrow="Availability"
          title="Where each integration stands today"
          description="We publish honest statuses. Nothing here is marked available until it is."
        />
        <IntegrationStatusList items={merchantIntegrations} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="start-title" tone="surface">
        <SectionHeading
          id="start-title"
          eyebrow="Get started"
          title="Three ways to start today"
          description="All free while Tryonclick is in early access. Pick the one that suits you."
        />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: MousePointerClick,
              title: "Add the button",
              text: "Copy one line onto your product pages. No account needed. Works on Shopify, WooCommerce and any website.",
              href: routes.install,
              label: "Get the line",
            },
            {
              icon: BarChart3,
              title: "See your numbers",
              text: "Sign in and add your store to get a store key. The dashboard shows how many shoppers try your products on.",
              href: routes.dashboard,
              label: "Open the store dashboard",
            },
            {
              icon: CalendarClock,
              title: "Book a demo",
              text: "A short video call: we look at your store together and set up the button with you. Tell us a time that suits you.",
              href: BOOK_DEMO_URL,
              label: "Book a demo",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className="flex flex-col rounded-2xl border border-line bg-white p-6">
                <Icon className="size-6 text-primary-500" aria-hidden="true" strokeWidth={1.75} />
                <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{item.text}</p>
                <div className="mt-5">
                  <Button href={item.href} variant="secondary" fullWidth>
                    {item.label}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <RelatedReading items={relatedReading.business} />

      <Section id="waitlist" ariaLabelledBy="waitlist-title" containerSize="narrow">
        <div className="rounded-2xl border border-line p-6 sm:p-10">
          <SectionHeading
            id="waitlist-title"
            title="Get news about the one-click apps"
            description="The button works today. If you would rather wait for the one-click Shopify or WooCommerce app, leave your store here and we will tell you when it is ready."
          />
          <WaitlistForm
            audience="merchant"
            source="business"
            contextLabel="Store URL or platform"
            contextPlaceholder="mystore.com · Shopify"
            buttonLabel="Tell me when it's ready"
            className="mt-6"
          />
        </div>
        <HonestyNote className="mt-6" title="No customer logos, no invented results">
          Tryonclick is an early-stage product. We&apos;ll publish case studies and outcomes when we have them from real
          merchants — not before. Prefer a conversation?{" "}
          <a href={`mailto:${siteConfig.contact.business}`} className="text-primary-500 underline underline-offset-2">
            {siteConfig.contact.business}
          </a>
        </HonestyNote>
      </Section>
    </>
  );
}
