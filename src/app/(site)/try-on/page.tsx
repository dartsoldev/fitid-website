import type { Metadata } from "next";
import { Image as ImageIcon, Layers, UserRound } from "lucide-react";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import { tryOnConfigured } from "@/lib/tryon/server";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { SizeQuiz } from "@/components/size/SizeQuiz";
import { TryOnDemo } from "@/components/tryon/TryOnDemo";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Free Virtual Try-On for Clothes Online",
  description:
    "Try clothes on a photo of yourself with AI. Upload your photo and a garment, and see it on you in under a minute. Free, no sign-up needed.",
  path: routes.tryOn,
  keywords: ["virtual try on clothes online free", "try clothes on virtually", "AI try on clothes free", "virtual try on no sign up"],
});

// The demo availability depends on server env vars, so render per request.
export const dynamic = "force-dynamic";

const tips = [
  { icon: UserRound, title: "Stand facing the camera", description: "Upper body visible, arms slightly away from your sides." },
  { icon: ImageIcon, title: "Use even light", description: "Daylight or a bright room. Avoid strong shadows and blur." },
  { icon: Layers, title: "Pick a clean garment photo", description: "One garment, clearly visible, on a person or on a plain background." },
];

export default function TryOnPage() {
  const available = tryOnConfigured();

  return (
    <>
      <PageHero
        eyebrow="Live demo"
        title="Try a garment on your own photo"
        description={`Add a photo of yourself and a photo of the clothing. Tryonclick's AI generates a new image with the garment on you. ${TRYON_FREE_PER_DAY} free try-ons a day, no account needed.`}
        breadcrumbs={[{ name: "Try It Live", path: routes.tryOn }]}
      />

      <Section ariaLabelledBy="demo-title" spacing="compact">
        <h2 id="demo-title" className="sr-only">
          Virtual try-on demo
        </h2>
        {available ? (
          <TryOnDemo />
        ) : (
          <HonestyNote title="The live demo is offline right now">
            The model server is not connected to this site at the moment. Please check back soon, or read{" "}
            <a href={routes.virtualTryOn} className="text-primary-500 underline underline-offset-2">
              how virtual try-on works
            </a>
            .
          </HonestyNote>
        )}
      </Section>

      <Section id="quick-size" ariaLabelledBy="quick-size-title" spacing="compact" containerSize="narrow">
        <SectionHeading
          id="quick-size-title"
          eyebrow="Not sure about your size?"
          title="Find your size in four taps"
          description="No tape measure and no account. Answer four easy questions and get a size."
        />
        <SizeQuiz className="mt-8" />
      </Section>

      <Section tone="surface" ariaLabelledBy="demo-tips-title">
        <SectionHeading id="demo-tips-title" eyebrow="Best results" title="Three things that make a big difference" />
        <FeatureGrid features={tips} columns={3} className="mt-10" />
        <HonestyNote className="mt-8" title="What happens to your photos">
          Your photos are sent to Tryonclick&apos;s model server only to generate this image. The request and its result are kept
          temporarily, for up to 7 days, and are not used for anything else. The result is a visualization: it shows how a
          garment may look, not whether a size fits. See our{" "}
          <a href={routes.privacy} className="text-primary-500 underline underline-offset-2">
            Privacy Policy
          </a>
          .
        </HonestyNote>
      </Section>
    </>
  );
}
