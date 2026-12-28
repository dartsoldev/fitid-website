import type { Metadata } from "next";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { shapeInfo, type BodyShape } from "@/lib/size/body-shape";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import type { FaqItem } from "@/types/product";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { BodyShapeCalculator } from "@/components/size/BodyShapeCalculator";
import { ShapeFigure } from "@/components/size/ShapeFigure";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Body Shape Calculator: Free, No Sign-Up",
  description:
    "Find your body shape from your chest, waist and hips, in inches or cm. See what the shape means and how to pick clothes that fit. Free and private.",
  path: routes.bodyShapeCalculator,
  keywords: ["body shape calculator", "what is my body shape", "body type calculator", "hourglass body shape calculator", "body measurement calculator"],
});

const measure: Step[] = [
  { title: "Chest", description: "Put the tape around the fullest part of your chest. Keep it level all the way around, and breathe normally." },
  { title: "Waist", description: "Bend to one side. The fold is your waist, the narrowest part of your middle. Measure there, without pulling the tape tight." },
  { title: "Hips", description: "Stand with your feet together. Measure around the widest part of your hips and seat." },
  { title: "High hip (optional)", description: "Measure around the top of your hip bones, a few inches below your waist. We only use it to check for the spoon shape." },
];

const order: BodyShape[] = ["hourglass", "top-hourglass", "bottom-hourglass", "pear", "spoon", "inverted-triangle", "rectangle", "round"];

const rules: [name: string, rule: string][] = [
  ["Hourglass", "Chest is no more than 1 in wider than hips, and hips are less than 3.6 in wider than chest. The waist is at least 9 in smaller than the chest, or 10 in smaller than the hips."],
  ["Top hourglass", "Chest is more than 1 in wider than hips, and at least 9 in wider than the waist."],
  ["Bottom hourglass", "Hips are at least 3.6 in wider than the chest, and at least 9 in wider than the waist."],
  ["Pear (triangle)", "Hips are at least 3.6 in wider than the chest, and less than 9 in wider than the waist."],
  ["Spoon", "Hips are more than 2 in wider than the chest and at least 7 in wider than the waist. The high hip is at least 1.193 times the waist."],
  ["Inverted triangle", "Chest is at least 3.6 in wider than the hips, and less than 9 in wider than the waist."],
  ["Rectangle", "Chest and hips are less than 3.6 in apart, and the waist is not small enough for an hourglass."],
  ["Round (our own rule)", "The waist is as wide as the chest and the hips, or wider."],
];

const faq: FaqItem[] = [
  {
    question: "What is my body shape?",
    answer:
      "Measure your chest, waist and hips and compare them. If your chest and hips are close and your waist is much smaller, you are an hourglass. If your hips are clearly wider, you are a pear, a spoon or a bottom hourglass. If your chest is clearly wider, you are an inverted triangle or a top hourglass. If all three are close, you are a rectangle.",
  },
  {
    question: "What is the most common body shape?",
    answer:
      "Rectangle. In a North Carolina State University study of more than 6,000 women, about 46% were rectangles, just over 20% were spoons, just under 14% were inverted triangles and about 8% were hourglasses.",
  },
  {
    question: "How accurate is a body shape calculator?",
    answer:
      "It is only as good as your tape. A 2021 study found that small changes in where the tape sits can put up to 40% of people in a different shape. That is why this tool tells you when you are close to another one. Measure twice, and use the shape as a guide.",
  },
  {
    question: "Can men use this body shape calculator?",
    answer:
      "The rules were made from women's measurements, so the answer means less for men. You can still enter your numbers to compare your chest, waist and hips. To find a clothing size, our size quiz has separate charts for men and women.",
  },
  {
    question: "Does my body shape tell me my clothing size?",
    answer:
      "No. Two people with the same shape can wear very different sizes. The shape tells you which measurement to trust when you choose: your hips for pants if you are a pear, or your chest for tops if you are an inverted triangle.",
  },
  {
    question: "Can my body shape change?",
    answer: "Yes. It can change with age, weight, pregnancy or training. Measure again when your clothes start to fit differently.",
  },
  {
    question: "Is this a health check?",
    answer: "No. This tool is only for choosing clothes. No shape is better than another, and the result says nothing about your health. Ask a doctor about health questions.",
  },
  {
    question: "Do you save my measurements?",
    answer: "No. The answer is worked out in your browser, and your numbers are not sent to us. They are gone when you close the page.",
  },
];

const link = "text-primary-500 underline underline-offset-2";

export default function BodyShapeCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free tool"
        title="Body shape calculator"
        description="Enter your chest, waist and hips. See your body shape, what it means, and how to choose clothes that fit it. No sign-up."
        breadcrumbs={[{ name: "Body Shape Calculator", path: routes.bodyShapeCalculator }]}
      />

      <Section spacing="compact" ariaLabelledBy="shape-tool-title">
        <h2 id="shape-tool-title" className="sr-only">
          Find your body shape
        </h2>
        <BodyShapeCalculator />
      </Section>

      <Section tone="surface" ariaLabelledBy="measure-title">
        <SectionHeading
          id="measure-title"
          eyebrow="Before you start"
          title="How to measure your body shape"
          description="Use a soft tape measure over thin clothes. No tape? Use a string, then lay it next to a ruler."
        />
        <StepList steps={measure} className="mt-10" />
        <p className="mt-6 text-[15px] text-muted">
          Want more detail? Read{" "}
          <a href={routes.blogPost("how-to-measure-yourself-for-clothes")} className={link}>
            how to measure yourself for clothes
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="shapes-title">
        <SectionHeading
          id="shapes-title"
          eyebrow="All the shapes"
          title="The 8 body shapes, and how clothes fit them"
          description="No shape is better than another. Each one just has its own places where clothes pull or hang loose."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {order.map((shape) => (
            <li key={shape} className="rounded-xl border border-line bg-white p-5">
              <ShapeFigure shape={shape} className="h-28 text-primary-300" />
              <h3 className="mt-4 text-[17px] font-semibold text-ink">{shapeInfo[shape].name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink">{shapeInfo[shape].meaning}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{shapeInfo[shape].fit}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" ariaLabelledBy="rules-title" containerSize="narrow">
        <SectionHeading id="rules-title" eyebrow="How it works" title="The exact rules behind your result" />
        <p className="mt-5 text-base leading-relaxed text-muted">
          We did not make these numbers up. They come from a method made for clothing research at North Carolina State University, called FFIT. You can read the{" "}
          <a href="https://en.wikipedia.org/wiki/Female_body_shape" className={link}>
            published formulas on Wikipedia
          </a>
          . The round shape is our own addition, because that method needs more measurements to find it.
        </p>
        <dl className="mt-8 divide-y divide-line rounded-xl border border-line bg-white">
          {rules.map(([name, rule]) => (
            <div key={name} className="gap-6 p-4 sm:grid sm:grid-cols-[180px_1fr] sm:p-5">
              <dt className="font-semibold text-ink">{name}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-muted sm:mt-0">{rule}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[15px] leading-relaxed text-muted">
          The rules use fixed inches, so they work less well for very small and very large bodies. Looking for a size instead of a shape? Take the{" "}
          <a href={routes.sizeRecommendation} className={link}>
            size quiz
          </a>{" "}
          or use the{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="shape-faq-title" containerSize="narrow">
        <SectionHeading id="shape-faq-title" title="Questions about body shapes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.bodyShape} tone="surface" />

      <CtaBand
        title="Rules are a guess. Your photo is better."
        description="See the outfit on your own photo before you buy. The first 2 try-ons are free, with no account."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Find my size", href: routes.sizeRecommendation }}
      />
    </>
  );
}
