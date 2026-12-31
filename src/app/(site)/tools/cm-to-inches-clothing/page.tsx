import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { cmToInches, heightChart, inchesToCm, mensTrousersForWaist, tapeInches, waistChart, womensJeansForWaist } from "@/lib/size/cm-inches";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { CmInchesConverter } from "@/components/size/CmInchesConverter";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "cm to Inches Converter for Clothing Sizes",
  description:
    "Convert your waist, chest, hips and height from cm to inches. A 90 cm waist is 35.4 inches. With a waist chart and the trouser or jeans size it matches.",
  path: routes.cmToInches,
  keywords: ["cm to inches clothing", "90 cm waist in inches", "waist cm to inches", "80 cm waist in inches", "cm to inches size chart", "body measurements cm to inches"],
});

const link = "text-primary-500 underline underline-offset-2";

/** Worked out from the shared maths so the page and the tool always agree. */
const size = (cm: number) => {
  const inches = cm / 2.54;
  const men = mensTrousersForWaist(inches);
  const women = womensJeansForWaist(inches);
  return { men: men ? `${men.us} (EU ${men.eu})` : "Check the brand", women: women ? `${women.jeans} (US ${women.us})` : "Check the brand" };
};
const waists = waistChart.map((row) => [`${row.cm} cm`, `${row.inches} in`, size(row.cm).men, size(row.cm).women]);
const heights = heightChart.map((row) => [`${row.cm} cm`, row.text]);
const reverse = [28, 30, 32, 34, 36, 38, 40].map((inches) => [`${inches} in`, `${inchesToCm(inches)} cm`]);

const faq: FaqItem[] = [
  {
    question: "What is a 90 cm waist in inches?",
    answer: `A 90 cm waist is ${cmToInches(90)} inches, or about ${tapeInches(90 / 2.54)} on a tape measure. In men's trousers that is usually a US and UK ${mensTrousersForWaist(90 / 2.54)?.us}.`,
  },
  {
    question: "What is an 80 cm waist in inches?",
    answer: `An 80 cm waist is ${cmToInches(80)} inches. In men's trousers that is usually a US and UK ${mensTrousersForWaist(80 / 2.54)?.us}.`,
  },
  {
    question: "What is a 100 cm waist in inches?",
    answer: `A 100 cm waist is ${cmToInches(100)} inches. In men's trousers that is usually a US and UK ${mensTrousersForWaist(100 / 2.54)?.us}.`,
  },
  {
    question: "How do I convert cm to inches?",
    answer: "Divide the centimetres by 2.54. For example, 90 divided by 2.54 is 35.4 inches. To go from inches to centimetres, multiply by 2.54.",
  },
  {
    question: "What is a 32 inch waist in cm?",
    answer: `A 32 inch waist is ${inchesToCm(32)} cm. A 34 inch waist is ${inchesToCm(34)} cm, and a 36 inch waist is ${inchesToCm(36)} cm.`,
  },
  {
    question: "Is my waist measurement the same as my trouser size?",
    answer:
      "For men's trousers it is close: the size is the waist in inches, in even numbers. For women's jeans it is not. The number on the label is usually about an inch bigger than the waist it fits, so use a size chart.",
  },
  {
    question: "Why do US charts use inches and European charts use cm?",
    answer:
      "The US uses inches, and most of Europe uses centimetres. UK brands often show both. If a chart does not say which one it uses, a waist above 50 is almost certainly in centimetres.",
  },
];

export default function CmToInchesPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="cm to inches converter for clothing sizes"
        description={`Type your waist, chest, hips or height in centimetres and see it in inches. A 90 cm waist is ${cmToInches(90)} inches. It works the other way too.`}
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "cm to Inches", path: routes.cmToInches },
        ]}
      />

      <Section ariaLabelledBy="cm-tool-title" spacing="compact">
        <h2 id="cm-tool-title" className="sr-only">
          Convert a body measurement between centimetres and inches
        </h2>
        <CmInchesConverter />
        <HonestyNote className="mt-6" title="The maths is exact. The sizes are a guide.">
          One inch is exactly 2.54 centimetres, so the conversion is always right. The trouser and jeans sizes next to it are the usual ones. Brands
          cut differently, so check the brand&apos;s own size chart before you order.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="cm-waist-title" containerSize="narrow">
        <SectionHeading
          id="cm-waist-title"
          eyebrow="Waist"
          title="Waist size chart: cm to inches"
          description="From 60 to 120 cm, with the usual men's trouser size and women's jeans size for that waist."
        />
        <CompareTable className="mt-8" caption="Waist in centimetres and inches, with the usual sizes" head={["Waist (cm)", "Waist (inches)", "Men's trousers", "Women's jeans"]} rows={waists} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Want every jeans size? Use the{" "}
          <a href={routes.jeansSizes} className={link}>
            jeans size converter
          </a>
          . For suits, shirts and EU trouser sizes, use the{" "}
          <a href={routes.mensSizes} className={link}>
            men&apos;s size converter
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="cm-how-title" containerSize="narrow">
        <SectionHeading id="cm-how-title" eyebrow="The rule" title="How to convert cm to inches yourself" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">cm to inches: divide by 2.54.</strong> A 90 cm waist is 90 ÷ 2.54 = {cmToInches(90)} inches.
          </li>
          <li>
            <strong className="text-ink">Inches to cm: multiply by 2.54.</strong> A 32 inch waist is 32 × 2.54 = {inchesToCm(32)} cm.
          </li>
          <li>
            <strong className="text-ink">A quick check in your head:</strong> 10 cm is about 4 inches, so 100 cm is about 40 inches.
          </li>
        </ol>
        <CompareTable className="mt-8" caption="Common waist sizes in inches and centimetres" head={["Waist (inches)", "Waist (cm)"]} rows={reverse} />
      </Section>

      <Section tone="surface" ariaLabelledBy="cm-height-title" containerSize="narrow">
        <SectionHeading id="cm-height-title" eyebrow="Height" title="Height chart: cm to feet and inches" description="Size charts in the US give height in feet and inches." />
        <CompareTable className="mt-8" caption="Height in centimetres, and in feet and inches" head={["Height (cm)", "Height (feet and inches)"]} rows={heights} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Know your height and weight but not your measurements? The{" "}
          <a href={routes.sizeRecommendation} className={link}>
            four-question size quiz
          </a>{" "}
          gives you a size estimate without a tape measure.
        </p>
      </Section>

      <Section ariaLabelledBy="cm-measure-title" containerSize="narrow">
        <SectionHeading id="cm-measure-title" eyebrow="Get the number right" title="Where to measure" />
        <ul className="mt-8 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
          <li>
            <strong className="text-ink">Waist:</strong> the narrowest part of your middle, usually just above your belly button.
          </li>
          <li>
            <strong className="text-ink">Chest:</strong> around the fullest part, under your arms, with the tape level.
          </li>
          <li>
            <strong className="text-ink">Hips:</strong> around the widest part of your hips and bottom.
          </li>
          <li>
            <strong className="text-ink">Inside leg:</strong> from the top of your inner thigh down to your ankle bone.
          </li>
        </ul>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          The full steps are in{" "}
          <a href={routes.blogPost("how-to-measure-yourself-for-clothes")} className={link}>
            how to measure yourself for clothes
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="cm-faq-title" containerSize="narrow">
        <SectionHeading id="cm-faq-title" title="Questions about cm and inches in clothing" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Know your size? See how it looks."
        description="Add one photo and see a garment on you, free for your first 2 try-ons."
        primary={{ label: "Try it free", href: routes.tryClothesOnline }}
        secondary={{ label: "All size converters", href: routes.sizeConverter }}
      />
    </>
  );
}
