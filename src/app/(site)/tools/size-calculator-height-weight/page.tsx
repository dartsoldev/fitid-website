import type { Metadata } from "next";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { feetInchesToCm, lbToKg, recommendSizes, type Sex } from "@/lib/size/quick-size";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { JsonLd } from "@/components/seo/JsonLd";
import { HeightWeightCalculator } from "@/components/size/HeightWeightCalculator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Size Calculator by Height and Weight",
  description:
    "What size am I? Enter your height and weight and get your clothing size for tops, bottoms and dresses, for women and men. Free, instant, with size charts.",
  path: routes.sizeCalculator,
  keywords: [
    "what size am i based on height and weight calculator",
    "size calculator height weight",
    "clothing size calculator",
    "weight to size chart",
    "what size am i",
    "shirt size by height and weight",
  ],
});

const link = "text-primary-500 underline underline-offset-2";

/** The top size for one height and weight, from the same rules as the calculator. */
const topSize = (sex: Sex, feet: number, inches: number, lb: number) =>
  recommendSizes({ sex, heightCm: feetInchesToCm(feet, inches), weightKg: lbToKg(lb), fit: "regular" }).find((result) => result.category === "tops")?.size ?? "";
const bottomSize = (sex: Sex, feet: number, inches: number, lb: number) =>
  recommendSizes({ sex, heightCm: feetInchesToCm(feet, inches), weightKg: lbToKg(lb), fit: "regular" }).find((result) => result.category === "bottoms")?.size ?? "";

const HEIGHTS: Record<Sex, [feet: number, inches: number][]> = {
  female: [[5, 0], [5, 2], [5, 4], [5, 6], [5, 8], [5, 10]],
  male: [[5, 5], [5, 7], [5, 9], [5, 11], [6, 1], [6, 3]],
};
const WEIGHTS: Record<Sex, number[]> = {
  female: [100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 220, 240],
  male: [120, 130, 140, 150, 160, 170, 180, 190, 200, 220, 240, 260, 280],
};
const chart = (sex: Sex) => ({
  head: ["Weight", ...HEIGHTS[sex].map(([feet, inches]) => `${feet}'${inches}"`)],
  rows: WEIGHTS[sex].map((lb) => [`${lb} lb`, ...HEIGHTS[sex].map(([feet, inches]) => topSize(sex, feet, inches, lb))]),
});
const women = chart("female");
const men = chart("male");

const faq: FaqItem[] = [
  {
    question: "What size am I based on my height and weight?",
    answer:
      "Enter your height and weight in the calculator above. It estimates your chest, waist and hips from them, then matches those to a standard US size chart for tops, bottoms and dresses.",
  },
  {
    question: "What size is a 170 pound woman?",
    answer: `It depends on her height. At 5'4" a woman of 170 lb is usually size ${topSize("female", 5, 4, 170)} in tops and size ${bottomSize("female", 5, 4, 170)} in bottoms. At 5'8" she is usually size ${topSize("female", 5, 8, 170)} in tops and size ${bottomSize("female", 5, 8, 170)} in bottoms.`,
  },
  {
    question: "What size is a 180 pound man?",
    answer: `At 5'9" a man of 180 lb is usually size ${topSize("male", 5, 9, 180)} in tops and size ${bottomSize("male", 5, 9, 180)} in bottoms. At 6'1" he is usually size ${topSize("male", 6, 1, 180)} in tops and size ${bottomSize("male", 6, 1, 180)} in bottoms.`,
  },
  {
    question: "How accurate is a size from height and weight?",
    answer:
      "It is a good first guess, and it is right more often for average builds. Two people with the same height and weight can carry it very differently, for example in the shoulders or the hips. If you can, measure your chest and waist and check the brand's own size chart.",
  },
  {
    question: "Why are my top and bottom sizes different?",
    answer:
      "Tops are sized by your chest and bottoms by your waist. Many people are one size on top and another on the bottom, so the calculator gives each one separately.",
  },
  {
    question: "Does this work for every brand?",
    answer:
      "No. It uses a standard US letter chart (XS to XXL). Brands cut their clothes differently, and one brand's medium can be another's large. Use this as your usual size, then check the brand's chart.",
  },
  {
    question: "Is the size calculator free?",
    answer: "Yes. It is free, with no sign-up, and your numbers stay in your browser. Nothing is sent to us.",
  },
];

export default function SizeCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Size calculator by height and weight"
        description="What size am I? Enter your height and weight to get your size for tops, bottoms and dresses. It works for women and men, in feet and pounds or centimetres and kilograms."
        breadcrumbs={[
          { name: "Size Recommendation", path: routes.sizeRecommendation },
          { name: "Height and Weight Calculator", path: routes.sizeCalculator },
        ]}
      />

      <Section ariaLabelledBy="calc-title" spacing="compact">
        <h2 id="calc-title" className="sr-only">
          Calculate your clothing size
        </h2>
        <HeightWeightCalculator />
        <HonestyNote className="mt-6" title="A first guess, not a fitting">
          Height and weight cannot show how your weight is spread. For a closer answer, measure your chest and waist, or take the{" "}
          <a href={routes.sizeRecommendation} className={link}>
            four-question size quiz
          </a>
          , which also asks about your build.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="women-chart-title" containerSize="narrow">
        <SectionHeading
          id="women-chart-title"
          eyebrow="Women"
          title="Women's size chart by height and weight"
          description="Top and dress sizes for a regular fit. Find your weight on the left and your height along the top."
        />
        <CompareTable className="mt-8" caption="Women's top size by height and weight" head={women.head} rows={women.rows} />
      </Section>

      <Section ariaLabelledBy="men-chart-title" containerSize="narrow">
        <SectionHeading
          id="men-chart-title"
          eyebrow="Men"
          title="Men's size chart by height and weight"
          description="Shirt and top sizes for a regular fit. Find your weight on the left and your height along the top."
        />
        <CompareTable className="mt-8" caption="Men's top size by height and weight" head={men.head} rows={men.rows} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          These charts come from the same rules as the calculator. Our article{" "}
          <a href={routes.blogPost("what-size-am-i-based-on-height-and-weight")} className={link}>
            what size am I based on height and weight
          </a>{" "}
          explains where the numbers come from and when they go wrong.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="calc-how-title" containerSize="narrow">
        <SectionHeading id="calc-how-title" eyebrow="No mystery" title="How the calculator works" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">It estimates your measurements.</strong> From your height and weight, it works out an average chest, waist and hip
            size for a person of your build.
          </li>
          <li>
            <strong className="text-ink">It matches them to a size chart.</strong> Tops and dresses go by your chest, and bottoms by your waist, on a
            standard US chart from XS to XXL.
          </li>
          <li>
            <strong className="text-ink">It uses your fit choice only at the edge.</strong> If you sit between two sizes, snug picks the smaller one and
            relaxed picks the larger one.
          </li>
        </ol>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Buying from another country? Convert your size with the{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>
          . Want to know your proportions? Try the{" "}
          <a href={routes.bodyShapeCalculator} className={link}>
            body shape calculator
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="calc-faq-title" containerSize="narrow">
        <SectionHeading id="calc-faq-title" title="Questions about size, height and weight" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.sizeRecommendation} tone="surface" />

      <CtaBand
        title="Know your size? See how it looks."
        description="Add one photo and see a garment on you, free for your first 2 try-ons."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Take the size quiz", href: routes.sizeRecommendation }}
      />
    </>
  );
}
