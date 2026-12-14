import { ArrowRight, Eye, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { routes } from "@/constants/routes";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

const benefits = [
  {
    icon: Eye,
    title: "See before you buy",
    description: "Visualize garments on you instead of imagining them from a model photo.",
  },
  {
    icon: Sparkles,
    title: "Size with more confidence",
    description: "Get a size suggestion built from your measurements and the brand's own chart.",
  },
  {
    icon: RefreshCw,
    title: "Set up once, reuse everywhere",
    description: "Your Tryonclick profile travels with you across the app and, over time, supported stores.",
  },
  {
    icon: ShieldCheck,
    title: "You stay in control",
    description: "Your photos and measurements are yours. Update or delete your profile whenever you want.",
  },
];

export function ForShoppersSection() {
  return (
    <Section ariaLabelledBy="shoppers-title">
      <SectionHeading
        id="shoppers-title"
        eyebrow="For shoppers"
        title="Shop new brands the way you shop the ones you already trust"
        description="Tryonclick removes the two biggest hesitations in online fashion, so trying a new store feels less like a gamble."
      />
      <FeatureGrid features={benefits} columns={4} variant="surface" className="mt-12" />
      <div className="mt-8">
        <Button href={routes.forShoppers} variant="secondary" icon={<ArrowRight className="size-4" />}>
          More for shoppers
        </Button>
      </div>
    </Section>
  );
}
