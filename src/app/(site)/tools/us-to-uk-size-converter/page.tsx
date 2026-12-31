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
  title: "US to UK Size Converter: American to British",
  description:
    "Convert US clothing sizes to UK sizes. US 10 is a UK 14: add 4 for women's clothes. Full chart, double sizes like US 12-14, men's sizes and UK words.",
  path: routes.usToUkSizes,
  keywords: ["us to uk size", "us 12-14 in uk", "american to british sizes", "us size 10 in uk", "us to uk size converter", "american sizes to uk"],
});

const link = "text-primary-500 underline underline-offset-2";

/** The UK size for a US women's size, read from the shared table so the page and the tool always agree. */
const uk = (us: number) => convertSize("women", "us", String(us))?.uk ?? "";
const eu = (us: number) => convertSize("women", "us", String(us))?.eu ?? "";

const women = convertTable("women").rows.map((row) => [`US ${row.us}`, `UK ${row.uk}`, `EU ${row.eu}`]);
const doubles = doubleSizes("us", "uk").map((pair) => [`US ${pair.from}`, `UK ${pair.to}`]);
const men = [
  ["Jackets, coats and suits", "The same number", "US 40 = UK 40"],
  ["Pants (waist)", "The same number", "US 34 = UK 34"],
  ["Shirts (collar)", "The same number", "US 15.5 = UK 15.5"],
];
/** The same item often has a different name on a UK store. */
const words = [
  ["Pants", "Trousers"],
  ["Sweater", "Jumper"],
  ["Vest", "Waistcoat"],
  ["Undershirt or tank top", "Vest"],
  ["Sneakers", "Trainers"],
  ["Suspenders", "Braces"],
];

const faq: FaqItem[] = [
  {
    question: "What is a US size 10 in UK sizes?",
    answer: `A US 10 in women's clothing is usually a UK ${uk(10)} and an EU ${eu(10)}. Add 4 to the US size to get the UK size.`,
  },
  {
    question: "What is a US 12-14 in the UK?",
    answer: `A US 12-14 is a double size that covers two sizes. It is usually a UK ${uk(12)}-${uk(14)}.`,
  },
  {
    question: "What is a US size 8 and a US size 12 in the UK?",
    answer: `A US 8 is usually a UK ${uk(8)}, and a US 12 is usually a UK ${uk(12)}.`,
  },
  {
    question: "How do I convert American sizes to British sizes?",
    answer:
      "For women's dresses, tops, skirts and pants, add 4 to the American size. For men's jackets, pants and shirt collars, the number stays the same, because both countries use inches.",
  },
  {
    question: "Is a US size 0 the same as a UK size 0?",
    answer: `No. A US 0 is usually a UK ${uk(0)}. The two labels use different numbers for the same size.`,
  },
  {
    question: "Are US and UK men's sizes the same?",
    answer:
      "Yes for jackets, pants and shirt collars. A US 40 jacket is a UK 40. Letter sizes such as M or L are not a standard, so they depend on the brand.",
  },
  {
    question: "Why does my converted size not fit?",
    answer:
      "A conversion only translates the label. Brands cut their clothes differently, so the same label can fit a size up or down. Compare your chest, waist and hips with the brand's own size chart before you order.",
  },
];

export default function UsToUkSizesPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="US to UK size converter"
        description={`For women's clothes, add 4 to the US size: a US 10 is a UK ${uk(10)}. For men's jackets, pants and shirts, the US and UK numbers are the same.`}
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "US to UK", path: routes.usToUkSizes },
        ]}
      />

      <Section ariaLabelledBy="us-uk-tool-title" spacing="compact">
        <h2 id="us-uk-tool-title" className="sr-only">
          Convert a US size to a UK size
        </h2>
        <SizeConverter start={{ kind: "women", region: "us", size: "10" }} />
        <HonestyNote className="mt-6" title="Use it as a starting point">
          These are the usual equivalents. Brands do not all follow them, and some differ by a whole size, so check the brand&apos;s own chart. This page
          is for clothes, not shoes. Going the other way? Use the{" "}
          <a href={routes.ukToUsSizes} className={link}>
            UK to US size converter
          </a>
          .
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="us-uk-women-title" containerSize="narrow">
        <SectionHeading
          id="us-uk-women-title"
          eyebrow="Women's clothing"
          title="US to UK women's size chart"
          description="Dresses, tops, skirts and pants. The UK size is the US size plus 4."
        />
        <CompareTable className="mt-8" caption="US to UK women's clothing sizes" head={["US size", "UK size", "EU size"]} rows={women} />
      </Section>

      <Section ariaLabelledBy="us-uk-double-title" containerSize="narrow">
        <SectionHeading
          id="us-uk-double-title"
          eyebrow="Double sizes"
          title="US 4-6, 8-10 and 12-14 in UK sizes"
          description="Some brands sell one item for two sizes. Convert both numbers the same way."
        />
        <CompareTable className="mt-8" caption="US double sizes in UK sizes" head={["US double size", "UK double size"]} rows={doubles} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Letter sizes such as S, M and L are different. No country has a standard for them, so a US Medium can be a UK 10 at one brand and a UK 12-14
          at another. Go by the numbers or the measurements.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="us-uk-men-title" containerSize="narrow">
        <SectionHeading
          id="us-uk-men-title"
          eyebrow="Men's clothing"
          title="US to UK men's sizes"
          description="There is nothing to convert. Both countries measure in inches."
        />
        <CompareTable className="mt-8" caption="US to UK men's clothing sizes" head={["Item", "US to UK", "Example"]} rows={men} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Buying from Europe as well? The{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>{" "}
          has every chart, including Italian sizes.
        </p>
      </Section>

      <Section ariaLabelledBy="us-uk-words-title" containerSize="narrow">
        <SectionHeading
          id="us-uk-words-title"
          eyebrow="Shopping on a UK store"
          title="American and British clothing words"
          description="The size is not the only thing that changes. Search a UK store with the British word."
        />
        <CompareTable className="mt-8" caption="American and British words for clothes" head={["In the US", "In the UK"]} rows={words} />
      </Section>

      <Section tone="surface" ariaLabelledBy="us-uk-fit-title" containerSize="narrow">
        <SectionHeading id="us-uk-fit-title" eyebrow="Before you order" title="How to be sure of your UK size" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Convert the label.</strong> Use the tool above to get your usual UK size.
          </li>
          <li>
            <strong className="text-ink">Check the brand&apos;s chart.</strong> UK charts are often in centimetres. Compare your chest, waist and hips with
            its measurements.{" "}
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

      <Section ariaLabelledBy="us-uk-faq-title" containerSize="narrow">
        <SectionHeading id="us-uk-faq-title" title="Questions about US and UK sizes" />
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
