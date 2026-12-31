import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { convertSize, convertTable, regionLabels, type ConvertKind } from "@/lib/size/convert";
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
  title: "Men's Size Converter: US, UK and EU Sizes",
  description:
    "Convert men's clothing sizes between the US, UK and EU: jackets, suits, trousers and shirt collars. US and UK numbers match. With full charts.",
  path: routes.mensSizes,
  keywords: ["mens size converter", "uk to us mens sizes", "mens eu to us size", "mens suit size conversion", "mens trouser size conversion", "us xs in uk"],
});

const link = "text-primary-500 underline underline-offset-2";

/** A full chart for one kind of men's clothing, straight from the shared table. */
const chart = (kind: ConvertKind) => {
  const table = convertTable(kind);
  return { head: table.regions.map((region) => `${regionLabels[region]} size`), rows: table.rows.map((row) => table.regions.map((region) => row[region] ?? "")) };
};
const jackets = chart("jackets");
const trousers = chart("trousers");
const collars = chart("collars");

const jacket = convertSize("jackets", "us", "40");
const waist = convertSize("trousers", "us", "34");
const collar = convertSize("collars", "us", "15.5");

const rules = [
  ["Jackets, coats and suits", "The same number", "Add 10", `US 40 = UK ${jacket?.uk} = EU ${jacket?.eu}`],
  ["Trousers and jeans (waist)", "The same number", "Add 16", `US 34 = UK ${waist?.uk} = EU ${waist?.eu}`],
  ["Shirts (collar)", "The same number", "Inches become centimetres", `US 15.5 = UK ${collar?.uk} = EU ${collar?.eu}`],
];

const faq: FaqItem[] = [
  {
    question: "Are US and UK men's sizes the same?",
    answer:
      "Yes for jackets, suits, trousers and shirt collars. Both countries measure in inches, so a US 40 jacket is a UK 40 and a US 34 waist is a UK 34.",
  },
  {
    question: "How do I convert men's US sizes to EU sizes?",
    answer: `Add 10 for jackets and suits, so a US 40 is an EU ${jacket?.eu}. Add 16 for trousers, so a US 34 waist is an EU ${waist?.eu}. Shirt collars change from inches to centimetres, so a US 15.5 is an EU ${collar?.eu}.`,
  },
  {
    question: "What is a US XS in the UK?",
    answer:
      "The letter usually stays the same: a US XS is sold as an XS in the UK. But letter sizes are not a standard, so one brand's XS can fit like another brand's S. Go by the chest measurement on the brand's size chart.",
  },
  {
    question: "What is an EU 50 jacket in US and UK sizes?",
    answer: `An EU 50 jacket is usually a US ${convertSize("jackets", "eu", "50")?.us} and a UK ${convertSize("jackets", "eu", "50")?.uk}. Take 10 away from the EU size.`,
  },
  {
    question: "What does 40R mean on a suit jacket?",
    answer:
      "The number is your chest in inches. The letter is the length: S is short, R is regular and L is long. The length is about your height and arm length, not your chest.",
  },
  {
    question: "Why does my converted size not fit?",
    answer:
      "A conversion only translates the label. Brands cut their clothes differently, and a slim fit and a regular fit with the same number feel very different. Compare your chest and waist with the brand's own size chart before you order.",
  },
];

export default function MensSizeConverterPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Men's size converter: US, UK and EU"
        description={`US and UK men's sizes use the same numbers. For EU sizes, add 10 for jackets and 16 for trousers: a US 40 jacket is an EU ${jacket?.eu}.`}
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "Men's Sizes", path: routes.mensSizes },
        ]}
      />

      <Section ariaLabelledBy="mens-tool-title" spacing="compact">
        <h2 id="mens-tool-title" className="sr-only">
          Convert a men&apos;s size
        </h2>
        <SizeConverter start={{ kind: "jackets", region: "us", size: "40" }} />
        <HonestyNote className="mt-6" title="Use it as a starting point">
          These are the usual equivalents. Brands do not all follow them, so check the brand&apos;s own chart. This page is for clothes, not shoes. For
          women&apos;s sizes, use the{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>
          .
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="mens-rules-title" containerSize="narrow">
        <SectionHeading id="mens-rules-title" eyebrow="The short version" title="Men's size rules at a glance" description="Three kinds of clothing, three simple rules." />
        <CompareTable className="mt-8" caption="Men's size conversion rules" head={["Item", "US to UK", "US or UK to EU", "Example"]} rows={rules} />
      </Section>

      <Section ariaLabelledBy="mens-jackets-title" containerSize="narrow">
        <SectionHeading
          id="mens-jackets-title"
          eyebrow="Jackets, coats and suits"
          title="Men's jacket and suit size chart"
          description="The US and UK number is your chest in inches. The EU size is that number plus 10."
        />
        <CompareTable className="mt-8" caption="Men's jacket and suit sizes" head={jackets.head} rows={jackets.rows} />
      </Section>

      <Section tone="surface" ariaLabelledBy="mens-trousers-title" containerSize="narrow">
        <SectionHeading
          id="mens-trousers-title"
          eyebrow="Trousers and jeans"
          title="Men's trouser size chart"
          description="The US and UK number is your waist in inches. The EU size is that number plus 16."
        />
        <CompareTable className="mt-8" caption="Men's trouser sizes" head={trousers.head} rows={trousers.rows} />
      </Section>

      <Section ariaLabelledBy="mens-collars-title" containerSize="narrow">
        <SectionHeading
          id="mens-collars-title"
          eyebrow="Dress shirts"
          title="Men's shirt collar size chart"
          description="The US and UK give the collar in inches. The EU gives it in centimetres."
        />
        <CompareTable className="mt-8" caption="Men's shirt collar sizes" head={collars.head} rows={collars.rows} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Letter sizes such as S, M and L are not a standard in any country. The same letter is used in the US and the UK, but each brand decides what
          it means. For T-shirts and sweaters, go by the chest measurement on the brand&apos;s chart.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="mens-measure-title" containerSize="narrow">
        <SectionHeading id="mens-measure-title" eyebrow="Know your numbers" title="How to measure for men's sizes" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Chest, for jackets.</strong> Measure around the fullest part of your chest, under your arms, with the tape level.
          </li>
          <li>
            <strong className="text-ink">Waist, for trousers.</strong> Measure around your waist where you wear your trousers, without pulling the tape tight.
          </li>
          <li>
            <strong className="text-ink">Collar, for shirts.</strong> Measure around the base of your neck and leave room for one finger.
          </li>
          <li>
            <strong className="text-ink">No tape measure?</strong> The{" "}
            <a href={routes.sizeRecommendation} className={link}>
              four-question size quiz
            </a>{" "}
            gives you an estimate. Our guide shows{" "}
            <a href={routes.blogPost("how-to-measure-yourself-for-clothes")} className={link}>
              how to measure yourself
            </a>{" "}
            step by step.
          </li>
        </ol>
      </Section>

      <Section ariaLabelledBy="mens-faq-title" containerSize="narrow">
        <SectionHeading id="mens-faq-title" title="Questions about men's sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Know your size? See how it looks."
        description="Add one photo and see a jacket, shirt or trousers on you, free for your first 2 try-ons."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Find my size", href: routes.sizeRecommendation }}
      />
    </>
  );
}
