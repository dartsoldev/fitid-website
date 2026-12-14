import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { softwareApplicationSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CtaBand } from "@/components/marketing/CtaBand";
import { DevelopersSection } from "@/components/home/DevelopersSection";
import { EverywhereSection } from "@/components/home/EverywhereSection";
import { FaqSection } from "@/components/home/FaqSection";
import { ForBusinessSection } from "@/components/home/ForBusinessSection";
import { ForShoppersSection } from "@/components/home/ForShoppersSection";
import { Hero } from "@/components/home/Hero";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { PricingSummarySection } from "@/components/home/PricingSummarySection";
import { ProblemSection } from "@/components/home/ProblemSection";
import { SizeGuidanceSection } from "@/components/home/SizeGuidanceSection";
import { TryNowSection } from "@/components/home/TryNowSection";
import { VirtualTryOnSection } from "@/components/home/VirtualTryOnSection";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Tryonclick — AI Virtual Try-On & Personalized Size Guidance",
    description:
      "Try clothes online with AI virtual try-on and get personalized size guidance from one reusable Tryonclick profile. Shop new brands with fewer guesses.",
    path: routes.home,
    keywords: ["virtual try-on", "size recommendation", "AI try on clothes", "find my size", "fit profile"],
  }),
  // The homepage uses the full default title rather than the "%s | Tryonclick" template.
  title: { absolute: "Tryonclick — AI Virtual Try-On & Personalized Size Guidance" },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={softwareApplicationSchema()} />
      <Hero />
      <TryNowSection />
      <ProblemSection />
      <HowItWorksSection />
      <VirtualTryOnSection />
      <SizeGuidanceSection />
      <EverywhereSection />
      <ForShoppersSection />
      <ForBusinessSection />
      <DevelopersSection />
      <PricingSummarySection />
      <FaqSection />
      <CtaBand
        id="get-started"
        title="Find your fit before you buy."
        description="Create your Tryonclick profile once and use it for every try-on and size decision."
        primary={{ label: "Get Tryonclick", href: siteConfig.links.getApp }}
        secondary={{ label: "Tryonclick for Business", href: routes.business }}
      />
    </>
  );
}
