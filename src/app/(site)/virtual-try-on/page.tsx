import type { Metadata } from "next";
import { ArrowRight, Image as ImageIcon, Layers, Palette, Ruler, Sparkles, UserRound } from "lucide-react";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { relatedReading } from "@/constants/related-reading";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "AI Virtual Try-On: See Clothes On You First",
  description:
    "Tryonclick's AI virtual try-on generates an image of a garment on you from your fit profile. Learn what it shows, what it can't, and how to get the best result.",
  path: routes.virtualTryOn,
  keywords: ["virtual try-on", "AI try on clothes", "try clothes online", "virtual fitting"],
});

const goodFor = [
  { icon: Palette, title: "Color and pattern", description: "See whether a shade or print works on you, not just on a model." },
  { icon: Ruler, title: "Length and proportion", description: "Get a sense of where a hem, sleeve or neckline is likely to sit." },
  { icon: Layers, title: "Comparing options", description: "Generate try-ons for similar items and compare them side by side." },
  { icon: Sparkles, title: "Confidence to try new brands", description: "Reduce the hesitation that comes from never having seen the brand on you." },
];

const tips = [
  { icon: UserRound, title: "Front-facing, full torso", description: "Stand straight with arms slightly away from your body." },
  { icon: ImageIcon, title: "Good, even light", description: "Daylight or a bright room. Avoid strong shadows and backlighting." },
  { icon: Layers, title: "Fitted, plain clothing", description: "Bulky layers hide your outline and reduce quality." },
];

export default function VirtualTryOnPage() {
  return (
    <>
      <PageHero
        eyebrow="Virtual try-on"
        title="See clothing on you, before it ships"
        description="Tryonclick's virtual try-on uses AI to generate an image of a garment on your body from the photo in your Tryonclick profile. It answers the question product photos can't: how might this look on me?"
        breadcrumbs={[{ name: "Virtual Try-On", path: routes.virtualTryOn }]}
        actions={
          <>
            <Button href={siteConfig.links.getApp} size="lg" icon={<ArrowRight className="size-4" />}>
              Get Tryonclick
            </Button>
            <Button href={routes.howItWorks} variant="secondary" size="lg">
              How it works
            </Button>
          </>
        }
      />

      <Section ariaLabelledBy="tryon-how-title">
        <SectionHeading
          id="tryon-how-title"
          eyebrow="How it works"
          title="From your photo to a generated image"
          description="You choose a garment; Tryonclick combines it with your profile photo and returns a new image showing the garment on you."
        />
        <div className="mt-10">
          <FlowDiagram
            label="Virtual try-on process"
            nodes={[
              { label: "Your profile photo", caption: "Stored in your profile" },
              { label: "Garment image", caption: "From the app or a store" },
              { label: "AI generation", caption: "Pose-aware rendering", emphasis: true },
              { label: "Try-on image", caption: "Yours to review" },
            ]}
          />
        </div>
      </Section>

      <Section tone="surface" ariaLabelledBy="goodfor-title">
        <SectionHeading id="goodfor-title" eyebrow="What it's good for" title="The decisions try-on helps with" />
        <FeatureGrid features={goodFor} columns={4} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="limits-title" containerSize="narrow">
        <SectionHeading
          id="limits-title"
          eyebrow="Limitations"
          title="A visualization is not a fitting"
          description="We would rather you know exactly what a try-on can and cannot tell you."
        />
        <ul className="mt-8 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
          <li className="rounded-xl border border-line p-5">
            <span className="font-semibold text-ink">It doesn&apos;t measure fit.</span> The image can&apos;t feel tightness
            across the shoulders or tell you a waistband will be snug. That is what{" "}
            <a href={routes.sizeRecommendation} className="text-primary-500 underline underline-offset-2">
              size guidance
            </a>{" "}
            is for.
          </li>
          <li className="rounded-xl border border-line p-5">
            <span className="font-semibold text-ink">Fabric behaves differently in real life.</span> Drape, stretch,
            weight and movement are approximated, not simulated.
          </li>
          <li className="rounded-xl border border-line p-5">
            <span className="font-semibold text-ink">Quality depends on the inputs.</span> A clear photo and a clean
            product image give a much better result than a blurry photo or a garment shown on a busy background.
          </li>
          <li className="rounded-xl border border-line p-5">
            <span className="font-semibold text-ink">Results can be imperfect.</span> Generative models sometimes get
            details wrong — a seam, a logo position, a hand. Treat the image as guidance for look, not proof of detail.
          </li>
        </ul>
      </Section>

      <Section tone="surface" ariaLabelledBy="tips-title">
        <SectionHeading id="tips-title" eyebrow="Best results" title="Three things that make a big difference" />
        <FeatureGrid features={tips} columns={3} className="mt-10" />
        <HonestyNote className="mt-8" title="Your photo stays yours">
          Your profile photo is used to generate try-ons for you. Stores you shop with do not receive it. You can replace or
          delete it at any time from the app. See our{" "}
          <a href={routes.privacy} className="text-primary-500 underline underline-offset-2">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href={routes.security} className="text-primary-500 underline underline-offset-2">
            Security
          </a>{" "}
          pages.
        </HonestyNote>
      </Section>

      <RelatedReading items={relatedReading.virtualTryOn} tone="surface" />

      <CtaBand
        title="Try it on your next purchase."
        description="Create your Tryonclick profile and generate your first virtual try-on."
        primary={{ label: "Get Tryonclick", href: siteConfig.links.getApp }}
        secondary={{ label: "Size guidance", href: routes.sizeRecommendation }}
      />
    </>
  );
}
