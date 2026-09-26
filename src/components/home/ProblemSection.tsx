import { Eye, PackageX, Ruler, ShoppingBag } from "lucide-react";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

const problems = [
  {
    icon: Eye,
    title: "You can't picture it on you",
    description:
      "Product photos show a garment on a model, in studio light, in one size. How it looks on your body is a guess.",
  },
  {
    icon: Ruler,
    title: "Sizes mean different things",
    description:
      "A medium in one brand is a large in another. Charts are inconsistent, missing, or measured in ways that don't match how you measure yourself.",
  },
  {
    icon: ShoppingBag,
    title: "Shopping becomes hesitation",
    description:
      "Uncertainty turns into abandoned carts, ordering two sizes to be safe, or not buying from a new brand at all.",
  },
  {
    icon: PackageX,
    title: "Returns and exchanges",
    description:
      "When the guess is wrong, both you and the store pay for it: repackaging, shipping, waiting, and sometimes a garment that is never worn.",
  },
];

export function ProblemSection() {
  return (
    <Section tone="surface" ariaLabelledBy="problem-title">
      <SectionHeading
        id="problem-title"
        eyebrow="The problem"
        title="Buying clothes online still means guessing"
        description="Most of the friction in online fashion comes down to two questions a product page can't answer: how will this look on me, and which size should I order?"
      />
      <FeatureGrid features={problems} columns={4} className="mt-12" />
    </Section>
  );
}
