import type { Metadata } from "next";
import { ArrowRight, Eye, Globe, RefreshCw, ShieldCheck, Sparkles, Store } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getIntegration } from "@/constants/integrations";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { relatedReading } from "@/constants/related-reading";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "For Shoppers: Try-On and Size Help Online",
  description:
    "Shop online with fewer guesses. Tryonclick gives you AI virtual try-on and personalized size guidance from one profile you set up once and reuse across stores.",
  path: routes.forShoppers,
});

const benefits = [
  { icon: Eye, title: "See it on you", description: "Generate a try-on image of a garment on your body before you order." },
  { icon: Sparkles, title: "Get a size, with reasons", description: "Guidance from your measurements and the brand's chart, not from the label." },
  { icon: RefreshCw, title: "Set up once", description: "Your Tryonclick profile travels with you. No re-entering measurements at every store." },
  { icon: Globe, title: "Shop new brands", description: "Try a store you've never bought from with less risk of a wrong size." },
  { icon: Store, title: "More places over time", description: "App first, then supported stores through integrations and a browser extension." },
  { icon: ShieldCheck, title: "Your data, your call", description: "Update or delete your photos and measurements whenever you want." },
];

const scenarios = [
  {
    title: "A brand you've never bought from",
    body: "You like a jacket from a new label but have no idea how it sizes. Tryonclick compares your measurements with the brand's chart and shows the closest size and why.",
  },
  {
    title: "A color you're unsure about",
    body: "The dress is available in four shades. Generate a try-on for each and compare them on you rather than on the model.",
  },
  {
    title: "Between two sizes",
    body: "Your chest says M but your waist says L. Tryonclick tells you which measurement matters for this garment and how much room each size gives.",
  },
];

export default function ForShoppersPage() {
  const app = getIntegration("mobile-app");

  return (
    <>
      <PageHero
        eyebrow="For shoppers"
        title="Shop online with fewer guesses"
        description="Tryonclick gives you two things product pages can't: a picture of the garment on you, and a size recommendation built from your own measurements."
        breadcrumbs={[{ name: "For Shoppers", path: routes.forShoppers }]}
        actions={
          <>
            <Button href={siteConfig.links.getApp} size="lg" icon={<ArrowRight className="size-4" />}>
              Get Tryonclick
            </Button>
            <Button href={routes.howItWorks} variant="secondary" size="lg">
              See how it works
            </Button>
          </>
        }
      />

      <Section ariaLabelledBy="benefits-title">
        <SectionHeading id="benefits-title" eyebrow="Benefits" title="What you get with a Tryonclick profile" />
        <FeatureGrid features={benefits} columns={3} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="scenarios-title">
        <SectionHeading id="scenarios-title" eyebrow="Everyday situations" title="Where Tryonclick helps most" />
        <ol className="mt-10 grid gap-4 lg:grid-cols-3">
          {scenarios.map((scenario, index) => (
            <li key={scenario.title} className="rounded-xl border border-line bg-white p-6">
              <span className="text-sm font-semibold text-primary-500">0{index + 1}</span>
              <h3 className="mt-2 text-[17px] font-semibold text-ink">{scenario.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{scenario.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <RelatedReading items={relatedReading.forShoppers} tone="surface" />

      <Section id="get-tryonclick" ariaLabelledBy="get-title" containerSize="narrow">
        <div className="rounded-2xl border border-line p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <SectionHeading id="get-title" title="Get Tryonclick" as="h2" />
            {app ? <StatusBadge status={app.status} /> : null}
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
            The Tryonclick app is where you create your profile, add fit information and generate try-ons. Leave your email
            and we&apos;ll let you know the moment it is available on your platform.
          </p>
          <WaitlistForm
            audience="shopper"
            source="for-shoppers"
            layout="inline"
            buttonLabel="Notify me"
            className="mt-6"
          />
        </div>
        <HonestyNote className="mt-6" title="What Tryonclick can't promise">
          Try-ons are visualizations and size guidance is advisory. Neither guarantees that a garment will fit or look
          exactly as shown. Pricing for shoppers has not been finalized; see{" "}
          <a href={routes.pricing} className="text-primary-500 underline underline-offset-2">
            Pricing
          </a>
          .
        </HonestyNote>
      </Section>
    </>
  );
}
