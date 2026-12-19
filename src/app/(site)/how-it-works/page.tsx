import type { Metadata } from "next";
import { ArrowRight, Camera, Ruler, Shirt, Smartphone } from "lucide-react";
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
  title: "How Tryonclick Works: One Photo to Try-On",
  description:
    "How Tryonclick works, step by step: pick clothing, add one photo, see it on you in under a minute, and get a size from four short questions.",
  path: routes.howItWorks,
});

const needs = [
  {
    icon: Smartphone,
    title: "A phone or computer",
    description: "It works in your web browser. There is no app to install.",
  },
  {
    icon: Ruler,
    title: "Your height and weight",
    description: "Only if you want a size suggestion. No tape measure needed.",
  },
  {
    icon: Camera,
    title: "One clear photo",
    description: "Front-facing, well lit, in fitted clothing. This is what virtual try-on uses.",
  },
  {
    icon: Shirt,
    title: "Something to try on",
    description: "A product on a store that uses Tryonclick, or any clear photo of a garment.",
  },
];

const detailed = [
  {
    ...tryonclickSteps[0],
    description:
      "On a store that uses Tryonclick, press 'See it on me' on the product page. Here on tryonclick.com, pick a sample garment or upload a photo of any clothing you are thinking of buying.",
  },
  {
    ...tryonclickSteps[1],
    description:
      "Stand facing the camera in good light, with your upper body visible. Your first 2 try-ons need no account and no card. Your photo is used only to make your picture and is removed within 7 days.",
  },
  {
    ...tryonclickSteps[2],
    description:
      "AI makes a picture of you wearing the garment. It is usually ready in under a minute, and slowest after a quiet period. It shows color, pattern, length and overall look. It is not a fitting, so it cannot confirm that a size will fit.",
  },
  {
    ...tryonclickSteps[3],
    description:
      "Answer four short questions, such as your height and weight. If the store has added its size chart, you are told one of its real sizes. If not, you get a general size. Either way it is an estimate.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="How Tryonclick works"
        description="Add one photo, pick a garment, and see it on you in under a minute. Here is the whole flow, step by step."
        breadcrumbs={[{ name: "How It Works", path: routes.howItWorks }]}
        actions={
          <>
            <Button href={routes.tryOn} size="lg" icon={<ArrowRight className="size-4" />}>
              Try it free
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
        <SectionHeading id="steps-title" eyebrow="The flow" title="Four steps, about a minute" />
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
              Uses your answers to four questions, and the store&apos;s size chart if it has added one. It is an estimate.
            </p>
          </div>
        </div>
        <HonestyNote className="mt-6" title="Neither replaces a return policy">
          Tryonclick is built to reduce guesswork, not to promise a perfect outcome. Always check the store&apos;s return terms
          before ordering.
        </HonestyNote>
      </Section>

      <CtaBand
        title="Ready to try something on?"
        description="Your first 2 try-ons are free, with no account and no card."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "See size guidance", href: routes.sizeRecommendation }}
      />
    </>
  );
}
