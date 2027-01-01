import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { softwareApplicationSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CtaBand } from "@/components/marketing/CtaBand";
import { DevelopersSection } from "@/components/home/DevelopersSection";
import { EverywhereSection } from "@/components/home/EverywhereSection";
import { ExploreSection } from "@/components/home/ExploreSection";
import { FaqSection } from "@/components/home/FaqSection";
import { ForBusinessSection } from "@/components/home/ForBusinessSection";
import { ForShoppersSection } from "@/components/home/ForShoppersSection";
import { Hero } from "@/components/home/Hero";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { RealResultsSection } from "@/components/home/RealResultsSection";
import { PricingSummarySection } from "@/components/home/PricingSummarySection";
import { ProblemSection } from "@/components/home/ProblemSection";
import { SizeGuidanceSection } from "@/components/home/SizeGuidanceSection";
import { TryNowSection } from "@/components/home/TryNowSection";
import { VirtualTryOnSection } from "@/components/home/VirtualTryOnSection";

/** The brand comes first here, so a search for the name shows it first. */
const HOME_TITLE = "Tryonclick - AI Virtual Try-On for Clothing Stores";

export const metadata: Metadata = {
  ...createMetadata({
    title: HOME_TITLE,
    description:
      "AI virtual try-on for clothing stores on Shopify, WooCommerce and any website. Shoppers add one photo and see your clothes on themselves. Free to try.",
    path: routes.home,
    keywords: ["virtual try-on", "AI virtual try-on", "virtual try-on for Shopify", "try on clothes online", "size recommendation"],
  }),
  // The homepage uses the full default title rather than the "%s | Tryonclick" template.
  title: { absolute: HOME_TITLE },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={softwareApplicationSchema()} />
      <Hero />
      <RealResultsSection />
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
      <ExploreSection />
      <CtaBand
        id="get-started"
        title="Find your fit before you buy."
        description="Add one photo and see how it looks on you. Run a store? Add the button with one line of code."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Tryonclick for Business", href: routes.business }}
      />
    </>
  );
}
