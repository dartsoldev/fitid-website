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
  title: "UK to EU Size Converter: Women's and Men's",
  description:
    "Convert UK clothing sizes to EU sizes. UK 14 is an EU 42: add 28 for women's clothes. Full chart, Italian sizes, double sizes and men's sizes.",
  path: routes.ukToEuSizes,
  keywords: ["uk to eu size", "uk 14 eu", "uk size 12 in eu", "uk to european size", "uk to eu size converter", "uk 14 in european size"],
});

const link = "text-primary-500 underline underline-offset-2";

/** Read from the shared table so the page and the tool always agree. */
const row = (uk: number) => convertSize("women", "uk", String(uk));
const eu = (uk: number) => row(uk)?.eu ?? "";
const it = (uk: number) => row(uk)?.it ?? "";

const women = convertTable("women").rows.map((r) => [`UK ${r.uk}`, `EU ${r.eu}`, `IT ${r.it}`, `US ${r.us}`]);
const doubles = doubleSizes("uk", "eu").map((pair) => [`UK ${pair.from}`, `EU ${pair.to}`]);
const countries = [
  ["EU (most size charts)", "UK size plus 28", `UK 14 = ${eu(14)}`],
  ["Italy (IT)", "UK size plus 32", `UK 14 = ${it(14)}`],
];
const jacket = convertSize("jackets", "uk", "40");
const trousers = convertSize("trousers", "uk", "34");
const collar = convertSize("collars", "uk", "15.5");
const men = [
  ["Jackets, coats and suits", "UK size plus 10", `UK 40 = EU ${jacket?.eu}`],
  ["Trousers (waist)", "UK size plus 16", `UK 34 = EU ${trousers?.eu}`],
  ["Shirts (collar)", "Inches become centimetres", `UK 15.5 = EU ${collar?.eu}`],
];

const faq: FaqItem[] = [
  {
    question: "What is a UK size 14 in EU sizes?",
    answer: `A UK 14 in women's clothing is usually an EU ${eu(14)}. In Italy it is a ${it(14)}. Add 28 to the UK size to get the EU size.`,
  },
  {
    question: "What is a UK size 12 in European sizes?",
    answer: `A UK 12 is usually an EU ${eu(12)} and an Italian ${it(12)}.`,
  },
  {
    question: "What is a UK size 10 and a UK size 16 in EU sizes?",
    answer: `A UK 10 is usually an EU ${eu(10)}, and a UK 16 is usually an EU ${eu(16)}.`,
  },
  {
    question: "Are EU sizes the same in every European country?",
    answer:
      "No. Italian sizes are 4 higher than the EU number on most size charts, so an EU 40 is an Italian 44. Some brands also use their own numbers. If the label names a country or the brand has its own chart, use that.",
  },
  {
    question: "What is a UK 12-14 in EU sizes?",
    answer: `A UK 12-14 is a double size that covers two sizes. It is usually an EU ${eu(12)}-${eu(14)}.`,
  },
  {
    question: "How do I convert UK men's sizes to EU sizes?",
    answer: `Add 10 for jackets and suits, so a UK 40 is an EU ${jacket?.eu}. Add 16 for trousers, so a UK 34 waist is an EU ${trousers?.eu}. Shirt collars change from inches to centimetres, so a UK 15.5 is an EU ${collar?.eu}.`,
  },
  {
    question: "Why does my converted size not fit?",
    answer:
      "A conversion only translates the label. Brands cut their clothes differently, so the same label can fit a size up or down. Compare your chest, waist and hips with the brand's own size chart before you order.",
  },
];

export default function UkToEuSizesPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="UK to EU size converter"
        description={`For women's clothes, add 28 to the UK size: a UK 14 is an EU ${eu(14)}. Italian sizes are 4 higher than that, and men's sizes follow their own simple rules.`}
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "UK to EU", path: routes.ukToEuSizes },
        ]}
      />

      <Section ariaLabelledBy="uk-eu-tool-title" spacing="compact">
        <h2 id="uk-eu-tool-title" className="sr-only">
          Convert a UK size to an EU size
        </h2>
        <SizeConverter start={{ kind: "women", region: "uk", size: "14" }} />
        <HonestyNote className="mt-6" title="Use it as a starting point">
          These are the usual equivalents. Brands do not all follow them, and some differ by a whole size, so check the brand&apos;s own chart. This page
          is for clothes, not shoes. Shopping from America? Use the{" "}
          <a href={routes.ukToUsSizes} className={link}>
            UK to US size converter
          </a>
          .
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="uk-eu-women-title" containerSize="narrow">
        <SectionHeading
          id="uk-eu-women-title"
          eyebrow="Women's clothing"
          title="UK to EU women's size chart"
          description="Dresses, tops, skirts and trousers. The EU size is the UK size plus 28."
        />
        <CompareTable className="mt-8" caption="UK to EU women's clothing sizes" head={["UK size", "EU size", "Italy", "US size"]} rows={women} />
      </Section>

      <Section ariaLabelledBy="uk-eu-countries-title" containerSize="narrow">
        <SectionHeading
          id="uk-eu-countries-title"
          eyebrow="Not one Europe"
          title="EU and Italian sizes are not the same"
          description="A label that says 'EU' uses the first row. A label that says 'IT' uses the second."
        />
        <CompareTable className="mt-8" caption="How UK sizes convert to EU and Italian sizes" head={["Label", "Rule for women's sizes", "Example"]} rows={countries} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          French, German and Spanish brands do not always follow one rule, so we do not give a number for them here. When a brand gives measurements
          in centimetres, trust those over the label.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="uk-eu-double-title" containerSize="narrow">
        <SectionHeading
          id="uk-eu-double-title"
          eyebrow="Double sizes"
          title="UK 8-10, 12-14 and 16-18 in EU sizes"
          description="Some brands sell one item for two sizes. Convert both numbers the same way."
        />
        <CompareTable className="mt-8" caption="UK double sizes in EU sizes" head={["UK double size", "EU double size"]} rows={doubles} />
      </Section>

      <Section ariaLabelledBy="uk-eu-men-title" containerSize="narrow">
        <SectionHeading id="uk-eu-men-title" eyebrow="Men's clothing" title="UK to EU men's sizes" description="Three items, three simple rules." />
        <CompareTable className="mt-8" caption="UK to EU men's clothing sizes" head={["Item", "Rule", "Example"]} rows={men} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          The{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>{" "}
          has the full men&apos;s charts for every size.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="uk-eu-fit-title" containerSize="narrow">
        <SectionHeading id="uk-eu-fit-title" eyebrow="Before you order" title="How to be sure of your EU size" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Convert the label.</strong> Use the tool above to get your usual EU size.
          </li>
          <li>
            <strong className="text-ink">Check the brand&apos;s chart.</strong> European charts are in centimetres. Compare your chest, waist and hips
            with its measurements.{" "}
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

      <Section ariaLabelledBy="uk-eu-faq-title" containerSize="narrow">
        <SectionHeading id="uk-eu-faq-title" title="Questions about UK and EU sizes" />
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
