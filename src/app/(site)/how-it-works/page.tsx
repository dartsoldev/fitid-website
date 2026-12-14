import type { Metadata } from "next";
import { ArrowRight, Camera, Ruler, ShieldCheck, Smartphone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { tryonclickSteps } from "@/constants/steps";
import { createMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { StepList } from "@/components/marketing/StepList";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "How Tryonclick Works: Profile to Try-On to Size",
  description:
    "A step-by-step look at how Tryonclick works: add a photo and measurements, pick clothing, see a virtual try-on and get a size suggestion.",
  path: routes.howItWorks,
});

const needs = [
  {
    icon: Smartphone,
    title: "The Tryonclick app",
    description: "Your profile lives in the app. Integrations and the browser extension connect to it later.",
  },
  {
    icon: Ruler,
    title: "A few measurements",
    description: "Chest, waist and hips are enough to start. More detail improves size guidance.",
  },
  {
    icon: Camera,
    title: "One clear photo",
    description: "Front-facing, well lit, in fitted clothing. This is what virtual try-on uses.",
  },
  {
    icon: ShieldCheck,
    title: "Your consent",
    description: "You decide what to add, what to share with a store, and when to delete it.",
  },
];

const detailed = [
  {
    ...tryonclickSteps[0],
    description:
      "Download the Tryonclick app and create an account. Your Tryonclick is a single profile that you will reuse for every try-on and size decision — you never have to set it up again for a new store.",
  },
  {
    ...tryonclickSteps[1],
    description:
      "Add your body measurements and a photo. Measurements power size guidance; the photo powers virtual try-on. Both are optional at first, and you can update them as your body or preferences change.",
  },
  {
    ...tryonclickSteps[2],
    description:
      "Pick a garment inside the app. As integrations launch, you will also be able to start from a product page on a supported store — through the Shopify or WooCommerce integration or the browser extension.",
  },
  {
    ...tryonclickSteps[3],
    description:
      "Tryonclick generates an image of the garment on you. It is designed to show color, pattern, length and overall look. It is a visualization, not a fitting, so it cannot confirm that a size will fit.",
  },
  {
    ...tryonclickSteps[4],
    description:
      "Where the garment has size information, Tryonclick compares it with your measurements and shows the closest size along with the reasoning. When data is missing, it tells you rather than guessing.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="Set up once. Use everywhere."
        description="Tryonclick turns your measurements and a photo into a reusable fit profile that powers virtual try-on and size guidance. Here is the whole flow, step by step."
        breadcrumbs={[{ name: "How It Works", path: routes.howItWorks }]}
        actions={
          <>
            <Button href={siteConfig.links.getApp} size="lg" icon={<ArrowRight className="size-4" />}>
              Get Tryonclick
            </Button>
            <Button href={routes.virtualTryOn} variant="secondary" size="lg">
              About virtual try-on
            </Button>
          </>
        }
      />

      <Section ariaLabelledBy="needs-title" spacing="compact">
        <SectionHeading id="needs-title" eyebrow="Before you start" title="What you need" />
        <FeatureGrid features={needs} columns={4} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="steps-title">
        <SectionHeading id="steps-title" eyebrow="The flow" title="Five steps from profile to decision" />
        <StepList steps={detailed} layout="timeline" className="mt-12" />
      </Section>

      <Section ariaLabelledBy="honesty-title" containerSize="narrow">
        <SectionHeading
          id="honesty-title"
          eyebrow="What to expect"
          title="Two different questions, two different answers"
          description="It helps to know which tool answers which question."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.08em] text-primary-500">Virtual try-on</p>
            <p className="mt-2 text-lg font-semibold text-ink">&ldquo;How might this look on me?&rdquo;</p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Uses your photo. Good for color, pattern, length and overall look. Cannot judge tightness or fabric feel.
            </p>
          </div>
          <div className="rounded-xl border border-line p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.08em] text-primary-500">Size guidance</p>
            <p className="mt-2 text-lg font-semibold text-ink">&ldquo;Which size should I order?&rdquo;</p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Uses your measurements, garment data and the store&apos;s size chart. Advisory — brands and preferences vary.
            </p>
          </div>
        </div>
        <HonestyNote className="mt-6" title="Neither replaces a return policy">
          Tryonclick is built to reduce guesswork, not to promise a perfect outcome. Always check the store&apos;s return terms
          before ordering.
        </HonestyNote>
      </Section>

      <CtaBand
        title="Ready to create your Tryonclick profile?"
        description="Set up your profile in a few minutes and reuse it for every try-on."
        primary={{ label: "Get Tryonclick", href: siteConfig.links.getApp }}
        secondary={{ label: "See size guidance", href: routes.sizeRecommendation }}
      />
    </>
  );
}
