import { ArrowRight, Blocks, Code2, LayoutDashboard, Ruler, Sparkles } from "lucide-react";
import { routes } from "@/constants/routes";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

const capabilities = [
  { icon: Sparkles, label: "Virtual try-on on product pages" },
  { icon: Ruler, label: "Size recommendation from your charts" },
  { icon: Code2, label: "Merchant API for custom storefronts" },
  { icon: Blocks, label: "Shopify & WooCommerce apps (planned)" },
  { icon: LayoutDashboard, label: "Merchant dashboard (planned)" },
];

export function ForBusinessSection() {
  return (
    <Section tone="ink" ariaLabelledBy="business-title">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading
            id="business-title"
            eyebrow="For fashion businesses"
            title="Give every shopper a fitting room"
            description="Add virtual try-on and size guidance to your store without asking shoppers to re-enter measurements. Tryonclick connects to your catalog and size charts; shoppers bring their profile."
            inverted
          />
          <Button
            href={routes.business}
            variant="inverse"
            size="lg"
            className="mt-8"
            icon={<ArrowRight className="size-4" />}
          >
            Explore Tryonclick for Business
          </Button>
        </div>
        <div className="lg:col-span-7">
          <ul className="grid gap-3 sm:grid-cols-2">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.label}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-[15px] text-white"
                >
                  <Icon className="size-5 shrink-0 text-primary-300" aria-hidden="true" strokeWidth={1.75} />
                  {item.label}
                </li>
              );
            })}
          </ul>
          <div className="mt-6 [&_ol]:border-white/10 [&_ol]:bg-white/5">
            <FlowDiagram
              label="Store integration flow"
              nodes={[
                { label: "Your store" },
                { label: "Tryonclick integration", emphasis: true },
                { label: "Try-on + size guidance" },
                { label: "Shopper decides" },
              ]}
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
