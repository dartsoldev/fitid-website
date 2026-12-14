import { PricingToday } from "@/components/marketing/PricingToday";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Home page pricing summary: what it costs today, with no invented prices. */
export function PricingSummarySection() {
  return (
    <Section id="pricing-summary" ariaLabelledBy="pricing-summary-title">
      <SectionHeading
        id="pricing-summary-title"
        eyebrow="Pricing"
        title="Free while we're in early access"
        description="Shoppers and stores pay nothing today. Paid plans will come later, and their prices will be on the Pricing page before anyone is charged."
        align="center"
      />
      <PricingToday className="mx-auto mt-12 max-w-5xl" />
    </Section>
  );
}
