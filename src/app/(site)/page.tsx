import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import { routes } from "@/constants/routes";
import { softwareApplicationSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqSection } from "@/components/home/FaqSection";
import { BeforeAfterSection } from "@/components/home/BeforeAfterSection";
import { Hero } from "@/components/home/Hero";
import { RealResultsSection } from "@/components/home/RealResultsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { MadeForSection } from "@/components/home/MadeForSection";
import { PricingSummarySection } from "@/components/home/PricingSummarySection";
import { ToolkitSection } from "@/components/home/ToolkitSection";
import { TryNowSection } from "@/components/home/TryNowSection";

/** Headlines on this page. Loaded here, not in the layout, so other pages do not download it. */
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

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
    <div className={`home-display ${instrumentSerif.variable}`}>
      <JsonLd data={softwareApplicationSchema()} />
      <Hero />
      <RealResultsSection />
      <TryNowSection />
      <BeforeAfterSection />
      <div className="reveal">
        <HowItWorksSection />
      </div>
      <MadeForSection />
      <ToolkitSection />
      <div className="reveal">
        <PricingSummarySection />
      </div>
      <FaqSection />
      <CtaBand
        id="get-started"
        title="Find your fit before you buy."
        description="Add one photo and see how it looks on you. Run a store? Add the button with one line of code."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Tryonclick for Business", href: routes.business }}
      />
    </div>
  );
}
