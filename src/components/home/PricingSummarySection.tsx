import { PricingToday } from "@/components/marketing/PricingToday";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Home page pricing summary: what it costs today. */
export function PricingSummarySection() {
  return (
    <Section id="pricing-summary" ariaLabelledBy="pricing-summary-title">
      <SectionHeading
        id="pricing-summary-title"
        eyebrow="Pricing"
        title="Free while we're in early access"
        description="Shoppers and stores pay nothing today. Paid store plans from $9.99 a month will open later."
        align="center"
      />
      <PricingToday className="mx-auto mt-12 max-w-5xl" />
    </Section>
  );
}
