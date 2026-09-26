import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/marketing/CtaBand";
import { DevelopersSection } from "@/components/home/DevelopersSection";
import { EverywhereSection } from "@/components/home/EverywhereSection";
import { FaqSection } from "@/components/home/FaqSection";
import { ForBusinessSection } from "@/components/home/ForBusinessSection";
import { ForShoppersSection } from "@/components/home/ForShoppersSection";
import { Hero } from "@/components/home/Hero";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { ProblemSection } from "@/components/home/ProblemSection";
import { SizeGuidanceSection } from "@/components/home/SizeGuidanceSection";
import { VirtualTryOnSection } from "@/components/home/VirtualTryOnSection";

export const metadata: Metadata = {
  ...createMetadata({
    title: "FitID — AI Virtual Try-On & Personalized Size Guidance",
    description:
      "Try clothes online with AI virtual try-on and get personalized size guidance from one reusable FitID profile. Shop new brands with fewer guesses and fewer returns.",
    path: routes.home,
    keywords: ["virtual try-on", "size recommendation", "AI try on clothes", "find my size", "fit profile"],
  }),
  // The homepage uses the full default title rather than the "%s | FitID" template.
  title: { absolute: "FitID — AI Virtual Try-On & Personalized Size Guidance" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProblemSection />
      <HowItWorksSection />
      <VirtualTryOnSection />
      <SizeGuidanceSection />
      <EverywhereSection />
      <ForShoppersSection />
      <ForBusinessSection />
      <DevelopersSection />
      <FaqSection />
      <CtaBand
        id="get-started"
        title="Find your fit before you buy."
        description="Create your FitID once and use it for every try-on and size decision."
        primary={{ label: "Get FitID", href: siteConfig.links.getApp }}
        secondary={{ label: "FitID for Business", href: routes.business }}
      />
    </>
  );
}
