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
    title: "AI Virtual Try-On for Clothes and Stores | Tryonclick",
    description:
      "See clothes on your own photo with AI virtual try-on. 2 free try-ons, no account. Stores add it to Shopify, WooCommerce or any site with one line.",
    path: routes.home,
    keywords: ["virtual try-on", "AI virtual try-on", "virtual try-on for Shopify", "try on clothes online", "size recommendation"],
  }),
  // The homepage uses the full default title rather than the "%s | Tryonclick" template.
  title: { absolute: "AI Virtual Try-On for Clothes and Stores | Tryonclick" },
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
