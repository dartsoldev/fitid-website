import { ArrowRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { IntegrationStatusList } from "@/components/marketing/IntegrationStatusList";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function EverywhereSection() {
  return (
    <Section tone="surface" ariaLabelledBy="everywhere-title">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          id="everywhere-title"
          eyebrow="One Tryonclick profile, many stores"
          title="Your fit profile, wherever you shop"
          description="Tryonclick is being built as a single profile that travels with you: the mobile app first, then supported online stores through merchant integrations and a browser extension. Statuses below are current and honest."
        />
        <Button href={routes.integrations} variant="secondary" icon={<ArrowRight className="size-4" />}>
          All integrations
        </Button>
      </div>
      <IntegrationStatusList className="mt-12" />
    </Section>
  );
}
