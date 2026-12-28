import type { Metadata } from "next";
import { ArrowRight, GitCompare, Ruler, Shirt, Table2 } from "lucide-react";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { relatedReading } from "@/constants/related-reading";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { SizeQuiz } from "@/components/size/SizeQuiz";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Clothing Size Recommendation That Shows Why",
  description:
    "Tryonclick suggests a clothing size from your measurements, the garment and the brand's own size chart, and shows why. Guidance, not guesswork.",
  path: routes.sizeRecommendation,
  keywords: ["size recommendation", "find my size", "clothing size guide", "which size should I order"],
});

const inputs = [
  {
    icon: Ruler,
    title: "Four short questions",
    description: "Who it is for, your height and weight, and how you like clothes to fit. Your answers stay on your device.",
  },
  {
    icon: Shirt,
    title: "Garment information",
    description: "Category, cut, fabric and fit notes for the specific item, where the store or brand provides them.",
  },
  {
    icon: Table2,
    title: "Merchant size charts",
    description: "The brand's own chart for that product line, so guidance reflects how that brand actually sizes.",
  },
  {
    icon: GitCompare,
    title: "Your preference",
    description: "Whether you like a closer or roomier fit. Tryonclick shows the closest size and the neighbors so you can choose.",
  },
];

export default function SizeRecommendationPage() {
  return (
    <>
      <PageHero
        eyebrow="Size recommendation"
        title="Which size — and why"
        description="Tryonclick compares what it knows about you with what it knows about the garment and the brand, then shows the closest size with the reasoning. It is designed to replace guessing, not your judgment."
        breadcrumbs={[{ name: "Size Recommendation", path: routes.sizeRecommendation }]}
        actions={
          <>
            <Button href="#quick-size-title" size="lg" icon={<ArrowRight className="size-4" />}>
              Find my size
            </Button>
            <Button href={routes.blogPost("how-to-measure-yourself-for-clothes")} variant="secondary" size="lg">
              How to measure yourself
            </Button>
          </>
        }
      />

      <Section ariaLabelledBy="quick-size-title" spacing="compact" containerSize="narrow">
        <SectionHeading
          id="quick-size-title"
          eyebrow="Try it now"
          title="Find your size in four taps"
          description="No tape measure and no account. Answer four easy questions and get a size."
        />
        <SizeQuiz className="mt-8" />
      </Section>

      <Section ariaLabelledBy="inputs-title">
        <SectionHeading
          id="inputs-title"
          eyebrow="What goes in"
          title="Four inputs, weighed together"
          description="Recommendations are only as good as the data behind them, so Tryonclick is explicit about what it used."
        />
        <FeatureGrid features={inputs} columns={4} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="process-title">
        <SectionHeading
          id="process-title"
          eyebrow="How it reasons"
          title="From measurements to a recommendation"
        />
        <div className="mt-10">
          <FlowDiagram
            label="Size recommendation process"
            nodes={[
              { label: "Your answers", caption: "Four questions" },
              { label: "Garment + chart", caption: "From the merchant" },
              { label: "Comparison", caption: "Per measurement, per size", emphasis: true },
              { label: "Closest size", caption: "With reasoning" },
            ]}
          />
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Per-measurement comparison",
              body: "Each of your measurements is compared with the chart row for every size. The garment type decides which measurement matters most — chest for tops, hips for skirts, waist for trousers.",
            },
            {
              title: "Ease and fabric",
              body: "Where the garment provides it, intended ease (the room between body and garment) and stretch content adjust how strictly the chart is applied.",
            },
            {
              title: "Transparent output",
              body: "You see the recommended size, the neighboring sizes, and which measurement drove the decision — so you can size up or down deliberately.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-line bg-white p-5 sm:p-6">
              <h3 className="text-[17px] font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section ariaLabelledBy="why-vary-title" containerSize="narrow">
        <SectionHeading
          id="why-vary-title"
          eyebrow="Why this is hard"
          title="Sizes aren't standardized, so labels aren't enough"
          description="A medium in one brand can be a large in another. Brands cut for different bodies, add different ease, and shift their labels over time. That is why Tryonclick works from measurements and the brand's own chart instead of the letter on the tag."
        />
        <HonestyNote className="mt-8" title="Guidance, not a guarantee">
          When a store has no size chart or the garment lacks fit information, Tryonclick says so and offers a lower-confidence
          suggestion or none at all. Even with good data, cut and personal preference vary — check the return policy.
        </HonestyNote>
        <p className="mt-6 text-[15px] text-muted">
          Read more:{" "}
          <a href={routes.blogPost("why-clothing-sizes-vary-between-brands")} className="text-primary-500 underline underline-offset-2">
            Why clothing sizes vary between brands
          </a>{" "}
          and{" "}
          <a href={routes.blogPost("how-to-read-a-size-chart")} className="text-primary-500 underline underline-offset-2">
            How to read a size chart correctly
          </a>
          . Curious about your proportions? Use the{" "}
          <a href={routes.bodyShapeCalculator} className="text-primary-500 underline underline-offset-2">
            body shape calculator
          </a>
          .
        </p>
      </Section>

      <RelatedReading items={relatedReading.sizeRecommendation} tone="surface" />

      <CtaBand
        title="Stop ordering two sizes to be safe."
        description="Save your measurements once and get size guidance wherever Tryonclick is supported."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "For stores: add size guidance", href: routes.business }}
      />
    </>
  );
}
