import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { convertSize, convertTable, doubleSizes } from "@/lib/size/convert";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SizeConverter } from "@/components/size/SizeConverter";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "EU to US Size Converter: Women's and Men's",
  description:
    "Convert EU clothing sizes to US sizes. EU 38 is a US 6: subtract 32 for women's clothes. Full chart, Italian sizes, double sizes and men's sizes.",
  path: routes.euToUsSizes,
  keywords: ["eu to us size", "eu 38 to us", "eu size 40 in us", "european size to us", "eu to us size converter", "eu 36 to us"],
});

const link = "text-primary-500 underline underline-offset-2";

/** Read from the shared table so the page and the tool always agree. */
const row = (eu: number) => convertSize("women", "eu", String(eu));
const us = (eu: number) => row(eu)?.us ?? "";
const uk = (eu: number) => row(eu)?.uk ?? "";
const itRow = convertSize("women", "it", "42");

const women = convertTable("women").rows.map((r) => [`EU ${r.eu}`, `US ${r.us}`, `UK ${r.uk}`, `IT ${r.it}`]);
const doubles = doubleSizes("eu", "us").map((pair) => [`EU ${pair.from}`, `US ${pair.to}`]);
const labels = [
  ["EU (most size charts)", "EU size minus 32", `EU 38 = US ${us(38)}`],
  ["Italy (IT)", "Italian size minus 36", `IT 42 = US ${itRow?.us}`],
];
const jacket = convertSize("jackets", "eu", "50");
const trousers = convertSize("trousers", "eu", "50");
const collar = convertSize("collars", "eu", "39");
const men = [
  ["Jackets, coats and suits", "EU size minus 10", `EU 50 = US ${jacket?.us}`],
  ["Trousers (waist)", "EU size minus 16", `EU 50 = US ${trousers?.us}`],
  ["Shirts (collar)", "Centimetres become inches", `EU 39 = US ${collar?.us}`],
];

const faq: FaqItem[] = [
  {
    question: "What is an EU 38 in US sizes?",
    answer: `An EU 38 in women's clothing is usually a US ${us(38)} and a UK ${uk(38)}. Subtract 32 from the EU size to get the US size.`,
  },
  {
    question: "What is an EU 40 in US sizes?",
    answer: `An EU 40 is usually a US ${us(40)} and a UK ${uk(40)}.`,
  },
  {
    question: "What is an EU 36 and an EU 42 in US sizes?",
    answer: `An EU 36 is usually a US ${us(36)}, and an EU 42 is usually a US ${us(42)}.`,
  },
  {
    question: "Is an Italian size the same as an EU size?",
    answer: `No. Italian sizes are 4 higher than the EU number on most size charts. An Italian 42 is an EU 38, which is a US ${itRow?.us}. If the label says IT, subtract 36 to get the US size.`,
  },
  {
    question: "What is an EU 36-38 in US sizes?",
    answer: `An EU 36-38 is a double size that covers two sizes. It is usually a US ${us(36)}-${us(38)}.`,
  },
  {
    question: "How do I convert EU men's sizes to US sizes?",
    answer: `Subtract 10 for jackets and suits, so an EU 50 is a US ${jacket?.us}. Subtract 16 for trousers, so an EU 50 is a US ${trousers?.us} waist. Shirt collars change from centimetres to inches, so an EU 39 is a US ${collar?.us}.`,
  },
  {
    question: "Why does my converted size not fit?",
    answer:
      "A conversion only translates the label. Brands cut their clothes differently, and some US brands run a size bigger. Compare your chest, waist and hips with the brand's own size chart before you order.",
  },
];

export default function EuToUsSizesPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="EU to US size converter"
        description={`For women's clothes, subtract 32 from the EU size: an EU 38 is a US ${us(38)}. Italian sizes are 4 higher than EU sizes, and men's sizes follow their own simple rules.`}
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "EU to US", path: routes.euToUsSizes },
        ]}
      />

      <Section ariaLabelledBy="eu-us-tool-title" spacing="compact">
        <h2 id="eu-us-tool-title" className="sr-only">
          Convert an EU size to a US size
        </h2>
        <SizeConverter start={{ kind: "women", region: "eu", size: "38" }} />
        <HonestyNote className="mt-6" title="Use it as a starting point">
          These are the usual equivalents. Brands do not all follow them, and some differ by a whole size, so check the brand&apos;s own chart. This page
          is for clothes, not shoes. Starting from a British size? Use the{" "}
          <a href={routes.ukToUsSizes} className={link}>
            UK to US size converter
          </a>{" "}
          or the{" "}
          <a href={routes.ukToEuSizes} className={link}>
            UK to EU size converter
          </a>
          .
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="eu-us-women-title" containerSize="narrow">
        <SectionHeading
          id="eu-us-women-title"
          eyebrow="Women's clothing"
          title="EU to US women's size chart"
          description="Dresses, tops, skirts and trousers. The US size is the EU size minus 32."
        />
        <CompareTable className="mt-8" caption="EU to US women's clothing sizes" head={["EU size", "US size", "UK size", "Italy"]} rows={women} />
      </Section>

      <Section ariaLabelledBy="eu-us-labels-title" containerSize="narrow">
        <SectionHeading
          id="eu-us-labels-title"
          eyebrow="Read the label first"
          title="EU and Italian labels convert differently"
          description="A label that says 'EU' uses the first row. A label that says 'IT' uses the second."
        />
        <CompareTable className="mt-8" caption="How EU and Italian sizes convert to US sizes" head={["Label", "Rule for women's sizes", "Example"]} rows={labels} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          French, German and Spanish brands do not always follow one rule, so we do not give a number for them here. When a brand gives measurements
          in centimetres, trust those over the label.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="eu-us-double-title" containerSize="narrow">
        <SectionHeading
          id="eu-us-double-title"
          eyebrow="Double sizes"
          title="EU 36-38, 40-42 and 44-46 in US sizes"
          description="Some brands sell one item for two sizes. Convert both numbers the same way."
        />
        <CompareTable className="mt-8" caption="EU double sizes in US sizes" head={["EU double size", "US double size"]} rows={doubles} />
      </Section>

      <Section ariaLabelledBy="eu-us-men-title" containerSize="narrow">
        <SectionHeading id="eu-us-men-title" eyebrow="Men's clothing" title="EU to US men's sizes" description="Three items, three simple rules." />
        <CompareTable className="mt-8" caption="EU to US men's clothing sizes" head={["Item", "Rule", "Example"]} rows={men} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          The{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>{" "}
          has the full men&apos;s charts for every size.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="eu-us-fit-title" containerSize="narrow">
        <SectionHeading id="eu-us-fit-title" eyebrow="Before you order" title="How to be sure of your US size" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Convert the label.</strong> Use the tool above to get your usual US size.
          </li>
          <li>
            <strong className="text-ink">Check the brand&apos;s chart.</strong> US charts are in inches. Compare your chest, waist and hips with its
            measurements.{" "}
            <a href={routes.blogPost("how-to-measure-yourself-for-clothes")} className={link}>
              How to measure yourself
            </a>
            .
          </li>
          <li>
            <strong className="text-ink">Not sure of your measurements?</strong> The{" "}
            <a href={routes.sizeRecommendation} className={link}>
              four-question size quiz
            </a>{" "}
            gives you an estimate without a tape measure.
          </li>
          <li>
            <strong className="text-ink">See the look.</strong>{" "}
            <a href={routes.tryClothesOnline} className={link}>
              Try the item on your own photo
            </a>{" "}
            before you pay for international shipping.
          </li>
        </ol>
      </Section>

      <Section ariaLabelledBy="eu-us-faq-title" containerSize="narrow">
        <SectionHeading id="eu-us-faq-title" title="Questions about EU and US sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Know your size? See how it looks."
        description="Add one photo and see a garment on you, free for your first 2 try-ons."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Find my size", href: routes.sizeRecommendation }}
      />
    </>
  );
}
