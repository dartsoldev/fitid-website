import { ArrowRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { tryonclickSteps } from "@/constants/steps";
import { StepList } from "@/components/marketing/StepList";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HowItWorksSection() {
  return (
    <Section id="how-it-works" ariaLabelledBy="how-title">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          id="how-title"
          eyebrow="How Tryonclick works"
          title="One photo. Four steps. No app to install."
          description="This is how it works today, on this website and on stores that use the button."
        />
        <Button href={routes.howItWorks} variant="secondary" icon={<ArrowRight className="size-4" />}>
          Full walkthrough
        </Button>
      </div>
      <StepList steps={tryonclickSteps} className="mt-12" />
    </Section>
  );
}
