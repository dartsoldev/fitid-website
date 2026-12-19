import { ArrowRight, Ruler, Shirt, Table2 } from "lucide-react";
import { routes } from "@/constants/routes";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

const inputs = [
  {
    icon: Ruler,
    title: "Four short questions",
    description: "Who it is for, your height and weight, and how you like clothes to fit. No tape measure.",
  },
  {
    icon: Shirt,
    title: "Garment information",
    description: "Cut, fabric and fit notes for the specific item, where the store provides them.",
  },
  {
    icon: Table2,
    title: "Merchant size charts",
    description: "The brand's own chart, so guidance reflects how that brand actually sizes.",
  },
];

export function SizeGuidanceSection() {
  return (
    <Section ariaLabelledBy="size-title">
      <SectionHeading
        id="size-title"
        eyebrow="Personalized size guidance"
        title="Which size, and why"
        description="Tryonclick compares what it knows about you with what it knows about the garment and shows the closest size along with the reasoning — so you can still apply your own preference for a closer or looser fit."
      />
      <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:gap-12">
        <ul className="grid gap-4 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-1">
          {inputs.map((input) => {
            const Icon = input.icon;
            return (
              <li key={input.title} className="flex gap-4 rounded-xl border border-line p-5">
                <IconTile>
                  <Icon className="size-5" strokeWidth={1.75} />
                </IconTile>
                <div>
                  <h3 className="text-[17px] font-semibold text-ink">{input.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted">{input.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col justify-between rounded-xl bg-surface p-6 lg:col-span-4">
          <div>
            <p className="text-sm font-semibold text-ink">Guidance, not a guarantee</p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Recommendations are only as good as the data behind them. When a store has no size chart, Tryonclick says so
              rather than guessing confidently.
            </p>
          </div>
          <Button href={routes.sizeRecommendation} variant="secondary" className="mt-6" icon={<ArrowRight className="size-4" />}>
            How size guidance works
          </Button>
        </div>
      </div>
    </Section>
  );
}
