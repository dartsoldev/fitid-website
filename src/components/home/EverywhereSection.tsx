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
          eyebrow="Where it works"
          title="Works on any store website today"
          description="The store button works now on Shopify, WooCommerce and custom websites, and developers can use the API. The one-click apps, the mobile app and the Chrome extension are still to come. Each one shows its real status."
        />
        <Button href={routes.integrations} variant="secondary" icon={<ArrowRight className="size-4" />}>
          All integrations
        </Button>
      </div>
      <IntegrationStatusList className="mt-12" />
    </Section>
  );
}
