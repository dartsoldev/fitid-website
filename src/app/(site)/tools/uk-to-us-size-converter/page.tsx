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
  title: "UK to US Size Converter: Women's and Men's",
  description:
    "Convert UK clothing sizes to US sizes. UK 14 is a US 10: take 4 away for women's clothes. Full chart, double sizes like UK 12-14, and men's sizes.",
  path: routes.ukToUsSizes,
  keywords: ["uk to us size", "uk size 14 to us", "uk sizing to us", "uk 12-14 to us", "uk to us size converter", "british to american sizes"],
});

const link = "text-primary-500 underline underline-offset-2";

/** The US size for a UK women's size, read from the shared table so the page and the tool always agree. */
const us = (uk: number) => convertSize("women", "uk", String(uk))?.us ?? "";
const eu = (uk: number) => convertSize("women", "uk", String(uk))?.eu ?? "";

const women = convertTable("women").rows.map((row) => [`UK ${row.uk}`, `US ${row.us}`, `EU ${row.eu}`]);
const doubles = doubleSizes("uk", "us").map((pair) => [`UK ${pair.from}`, `US ${pair.to}`]);
const men = [
  ["Jackets, coats and suits", "The same number", "UK 40 = US 40"],
  ["Trousers (waist)", "The same number", "UK 34 = US 34"],
  ["Shirts (collar)", "The same number", "UK 15.5 = US 15.5"],
];

const faq: FaqItem[] = [
  {
    question: "What is a UK size 14 in US sizes?",
    answer: `A UK 14 in women's clothing is usually a US ${us(14)} and an EU ${eu(14)}. Take 4 away from the UK size to get the US size.`,
  },
  {
    question: "What is a UK size 12 in the US?",
    answer: `A UK 12 is usually a US ${us(12)} and an EU ${eu(12)}.`,
  },
  {
    question: "What is a UK 12-14 in US sizes?",
    answer: `A UK 12-14 is a double size that covers two sizes. It is usually a US ${us(12)}-${us(14)}.`,
  },
  {
    question: "What is a UK size 10 and a UK size 16 in the US?",
    answer: `A UK 10 is usually a US ${us(10)}, and a UK 16 is usually a US ${us(16)}.`,
  },
  {
    question: "Are UK sizes bigger than US sizes?",
    answer:
      "The number is bigger, but the clothes are not. A UK 12 and a US 8 are meant for the same body. The UK label is simply 4 higher than the US label for women's clothing.",
  },
  {
    question: "Are UK and US men's sizes the same?",
    answer:
      "Yes for jackets, trousers and shirt collars, because both countries use inches. A UK 40 jacket is a US 40. Letter sizes such as M or L are not a standard, so they depend on the brand.",
  },
  {
    question: "Why does my converted size not fit?",
    answer:
      "A conversion only translates the label. Brands cut their clothes differently, so the same label can fit a size up or down. Compare your chest, waist and hips with the brand's own size chart before you order.",
  },
];

export default function UkToUsSizesPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="UK to US size converter"
        description={`For women's clothes, take 4 away from the UK size: a UK 14 is a US ${us(14)}. For men's jackets, trousers and shirts, the UK and US numbers are the same.`}
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "UK to US", path: routes.ukToUsSizes },
        ]}
      />

      <Section ariaLabelledBy="uk-us-tool-title" spacing="compact">
        <h2 id="uk-us-tool-title" className="sr-only">
          Convert a UK size to a US size
        </h2>
        <SizeConverter start={{ kind: "women", region: "uk", size: "14" }} />
        <HonestyNote className="mt-6" title="Use it as a starting point">
          These are the usual equivalents. Brands do not all follow them, and some differ by a whole size, so check the brand&apos;s own chart. This page
          is for clothes, not shoes. Going the other way? Use the{" "}
          <a href={routes.usToUkSizes} className={link}>
            US to UK size converter
          </a>
          .
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="uk-us-women-title" containerSize="narrow">
        <SectionHeading
          id="uk-us-women-title"
          eyebrow="Women's clothing"
          title="UK to US women's size chart"
          description="Dresses, tops, skirts and trousers. The US size is the UK size minus 4."
        />
        <CompareTable className="mt-8" caption="UK to US women's clothing sizes" head={["UK size", "US size", "EU size"]} rows={women} />
      </Section>

      <Section ariaLabelledBy="uk-us-double-title" containerSize="narrow">
        <SectionHeading
          id="uk-us-double-title"
          eyebrow="Double sizes"
          title="UK 8-10, 12-14 and 16-18 in US sizes"
          description="Some UK brands sell one item for two sizes. Convert both numbers the same way."
        />
        <CompareTable className="mt-8" caption="UK double sizes in US sizes" head={["UK double size", "US double size"]} rows={doubles} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Letter sizes such as S, M and L are different. No country has a standard for them, so a UK 12-14 is a Medium at one brand and a Large at
          another. Go by the numbers or the measurements.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="uk-us-men-title" containerSize="narrow">
        <SectionHeading
          id="uk-us-men-title"
          eyebrow="Men's clothing"
          title="UK to US men's sizes"
          description="Good news: there is nothing to convert. Both countries measure in inches."
        />
        <CompareTable className="mt-8" caption="UK to US men's clothing sizes" head={["Item", "UK to US", "Example"]} rows={men} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Buying from Europe as well? The{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>{" "}
          has every chart, including Italian sizes.
        </p>
      </Section>

      <Section ariaLabelledBy="uk-us-fit-title" containerSize="narrow">
        <SectionHeading id="uk-us-fit-title" eyebrow="Before you order" title="How to be sure of your US size" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Convert the label.</strong> Use the tool above to get your usual US size.
          </li>
          <li>
            <strong className="text-ink">Check the brand&apos;s chart.</strong> Compare your chest, waist and hips with its measurements.{" "}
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

      <Section tone="surface" ariaLabelledBy="uk-us-faq-title" containerSize="narrow">
        <SectionHeading id="uk-us-faq-title" title="Questions about UK and US sizes" />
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
