import type { Metadata } from "next";
import { ArrowRight, Eye, Globe, RefreshCw, ShieldCheck, Sparkles, Store } from "lucide-react";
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
    "See clothes on your own photo before you buy, and get a size from four short questions. 2 free try-ons with no account. Works in your browser.",
  path: routes.forShoppers,
});

const benefits = [
  { icon: Eye, title: "See it on you", description: "Generate a try-on image of a garment on your body before you order." },
  { icon: Sparkles, title: "Get a size, with reasons", description: "Answer four questions. If the store added its chart, you get one of its real sizes." },
  { icon: RefreshCw, title: "Add your photo once", description: "This browser can remember your photo for 7 days, so the next garment takes one tap." },
  { icon: Globe, title: "Shop new brands", description: "Try a store you've never bought from with less risk of a wrong size." },
  { icon: Store, title: "More places over time", description: "Any store can add the button today. A mobile app and a browser extension are still to come." },
  { icon: ShieldCheck, title: "Your data, your call", description: "Photos on our servers are removed within 7 days, and stores never receive them." },
];

const scenarios = [
  {
    title: "A brand you've never bought from",
    body: "You like a jacket from a new label but have no idea how it sizes. See it on your own photo first. If the store added its size chart, you also get one of its real sizes.",
  },
  {
    title: "A color you're unsure about",
    body: "The dress is available in four shades. Generate a try-on for each and compare them on you rather than on the model.",
  },
  {
    title: "Between two sizes",
    body: "You are often an M in one shop and an L in the next. Answer four questions, say how you like clothes to fit, and get one clear suggestion.",
  },
];

export default function ForShoppersPage() {
  const app = getIntegration("mobile-app");

  return (
    <>
      <PageHero
        eyebrow="For shoppers"
        title="Shop online with fewer guesses"
        description="Tryonclick gives you two things product pages can't: a picture of the garment on you, and a size suggestion from four short questions."
        breadcrumbs={[{ name: "For Shoppers", path: routes.forShoppers }]}
        actions={
          <>
            <Button href={routes.tryOn} size="lg" icon={<ArrowRight className="size-4" />}>
              Try it free
            </Button>
            <Button href={routes.howItWorks} variant="secondary" size="lg">
              See how it works
            </Button>
          </>
        }
      />

      <Section ariaLabelledBy="benefits-title">
        <SectionHeading id="benefits-title" eyebrow="Benefits" title="What you get" />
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
            <SectionHeading id="get-title" title="The mobile app is coming" as="h2" />
            {app ? <StatusBadge status={app.status} /> : null}
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
            Tryonclick already works in your phone&apos;s browser. If you would like an app too, leave your email and
            we&apos;ll tell you when it is ready.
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
          exactly as shown. What it costs is on{" "}
          <a href={routes.pricing} className="text-primary-500 underline underline-offset-2">
            Pricing
          </a>
          .
        </HonestyNote>
      </Section>
    </>
  );
}
