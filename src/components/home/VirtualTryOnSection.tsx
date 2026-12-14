import { ArrowRight, Check } from "lucide-react";
import { routes } from "@/constants/routes";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

const points = [
  "See a garment visualized on a photo of you, not on a model.",
  "Compare colors, patterns and lengths before you commit.",
  "Generate try-ons from the app, and later from supported stores.",
];

export function VirtualTryOnSection() {
  return (
    <Section tone="surface" ariaLabelledBy="tryon-title">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <SectionHeading
            id="tryon-title"
            eyebrow="Virtual try-on"
            title="See it on you before it ships"
            description="Tryonclick uses AI to generate an image of a garment on your body, using your profile photo. It answers the question product photos can't: how might this look on me?"
          />
          <ul className="mt-8 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[15px] text-ink sm:text-base">
                <Check className="mt-1 size-4 shrink-0 text-primary-500" aria-hidden="true" strokeWidth={2.5} />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={routes.tryOn} icon={<ArrowRight className="size-4" />}>
              Try it live
            </Button>
            <Button href={routes.virtualTryOn} variant="secondary">
              Learn about virtual try-on
            </Button>
          </div>
        </div>
        <div className="lg:col-span-6 lg:pt-10">
          <HonestyNote title="Visualization, not a guarantee of fit">
            A try-on image shows how a garment may look. It cannot feel tightness, show real fabric drape, or confirm that
            a size fits. That is what size guidance is for — and even then, fit can vary by brand, cut and preference.
          </HonestyNote>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[
              { label: "Input", value: "Your photo + a garment" },
              { label: "Output", value: "A generated image" },
              { label: "Best for", value: "Look, color, length" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-line bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{item.label}</p>
                <p className="mt-1.5 text-sm font-medium text-ink">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
