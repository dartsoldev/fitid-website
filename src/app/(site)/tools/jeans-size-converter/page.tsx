import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { convertSize } from "@/lib/size/convert";
import { JEANS_SOURCE, jeansBy, jeansRows, waistText } from "@/lib/size/jeans";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { JeansConverter } from "@/components/size/JeansConverter";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Jeans Size Converter: What Size Is a 28?",
  description:
    "A 28 in women's jeans is usually a US 6, UK 10 and EU 38. Convert any jeans size, find your size from your waist, and see the full chart from 24 to 33.",
  path: routes.jeansSizes,
  keywords: ["jeans size converter", "what size is 28 in jeans", "what size is 28 in womens jeans", "jeans size chart women", "waist size to jeans size", "size 27 jeans in us"],
});

const link = "text-primary-500 underline underline-offset-2";

/** Read from the shared table so the page and the tool always agree. */
const j = (size: number) => jeansBy("jeans", String(size))!;
const chart = jeansRows.map((r) => [r.jeans, `US ${r.us}`, `UK ${r.uk}`, `EU ${r.eu}`, `${r.waist[0]} to ${r.waist[1]} in`]);
const mens = convertSize("trousers", "us", "32");
const mensRows = [
  ["W (first number)", "Waist in inches", "32 in a 32x30"],
  ["L (second number)", "Inside leg length in inches", "30 in a 32x30"],
  ["EU size", "US waist plus 16", `US 32 = EU ${mens?.eu}`],
];

const faq: FaqItem[] = [
  {
    question: "What size is 28 in women's jeans?",
    answer: `A 28 in women's jeans is usually a US ${j(28).us}, a UK ${j(28).uk} and an EU ${j(28).eu}. On the Levi's chart it fits a waist of ${waistText(j(28))}.`,
  },
  {
    question: "Is a size 28 in jeans a 28-inch waist?",
    answer: `Not in women's jeans. On the Levi's chart, a 28 fits a body waist of about ${j(28).waist[0]} to ${j(28).waist[1]} inches, which is smaller than 28. In men's jeans, the first number is much closer to the real waist in inches.`,
  },
  {
    question: "What size is 27 and 29 in women's jeans?",
    answer: `A 27 is usually a US ${j(27).us}, and a 29 is usually a US ${j(29).us}.`,
  },
  {
    question: "What size is 30 and 32 in women's jeans?",
    answer: `A 30 is usually a US ${j(30).us}, and a 32 is usually a US ${j(32).us}.`,
  },
  {
    question: "What jeans size is a US 6 or a US 8?",
    answer: `A US 6 is usually a 28 in jeans, and a US 8 is usually a 29. In UK sizes those are a 10 and a 12.`,
  },
  {
    question: "What does 32x30 mean on men's jeans?",
    answer: "The first number is the waist in inches and the second is the inside leg length in inches. So 32x30 is a 32-inch waist and a 30-inch leg. It is also written W32 L30.",
  },
  {
    question: "Why do my jeans fit differently in each brand?",
    answer:
      "There is no single rule that every brand follows. Stretch fabric, a high or low rise and the brand's own cut all change the fit, so the same number can feel a size bigger or smaller. Always check the brand's own chart.",
  },
];

export default function JeansSizesPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Jeans size converter"
        description={`A 28 in women's jeans is usually a US ${j(28).us}, a UK ${j(28).uk} and an EU ${j(28).eu}. Pick the size you know, or type your waist, and see your jeans size.`}
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "Jeans Sizes", path: routes.jeansSizes },
        ]}
      />

      <Section ariaLabelledBy="jeans-tool-title" spacing="compact">
        <h2 id="jeans-tool-title" className="sr-only">
          Convert a women&apos;s jeans size
        </h2>
        <JeansConverter />
        <HonestyNote className="mt-6" title="Where these numbers come from">
          The jeans sizes, US sizes and waists are from the{" "}
          <a href={JEANS_SOURCE.url} className={link} target="_blank" rel="noopener noreferrer">
            {JEANS_SOURCE.name}
          </a>
          , read on {JEANS_SOURCE.readOn}. UK and EU sizes follow the usual rule (US plus 4, and US plus 32). Other brands can differ by a size, so check
          the brand&apos;s own chart before you order.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="jeans-chart-title" containerSize="narrow">
        <SectionHeading
          id="jeans-chart-title"
          eyebrow="Women's jeans"
          title="Women's jeans size chart: 24 to 33"
          description="The number on the label, the dress size it matches, and the waist it fits."
        />
        <CompareTable className="mt-8" caption="Women's jeans sizes in US, UK and EU sizes" head={["Jeans size", "US size", "UK size", "EU size", "Fits waist"]} rows={chart} />
      </Section>

      <Section ariaLabelledBy="jeans-waist-title" containerSize="narrow">
        <SectionHeading id="jeans-waist-title" eyebrow="A common mistake" title="The number is not your waist in inches" />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Many people think a size 28 means a 28-inch waist. In women&apos;s jeans it usually does not. On the chart above, a{" "}
          <strong className="text-ink">28 fits a waist of {waistText(j(28))}</strong>. The label number runs about one inch above the body
          measurement, and the gap grows a little in larger sizes.
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-base">
          So do not order from your tape measure alone. Measure your waist, then find it in the &quot;Fits waist&quot; column, or choose &quot;My waist
          measurement&quot; in the tool. If you are between two sizes, the tool gives you the larger one.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="jeans-measure-title" containerSize="narrow">
        <SectionHeading id="jeans-measure-title" eyebrow="Two minutes" title="How to measure your waist for jeans" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Find your natural waist.</strong> It is the narrowest part of your middle, usually just above your belly button.
          </li>
          <li>
            <strong className="text-ink">Wrap the tape around it.</strong> Keep the tape flat and level, snug but not tight. Breathe out normally.
          </li>
          <li>
            <strong className="text-ink">Read the number.</strong> Use inches for US and UK charts, and centimetres for European ones.
          </li>
          <li>
            <strong className="text-ink">Think about the rise.</strong> Low-rise jeans sit on your hips, so check the brand&apos;s hip measurement too.
          </li>
        </ol>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          No tape measure? Read{" "}
          <a href={routes.blogPost("how-to-measure-yourself-for-clothes")} className={link}>
            how to measure yourself for clothes
          </a>
          , or take the{" "}
          <a href={routes.sizeRecommendation} className={link}>
            four-question size quiz
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="jeans-men-title" containerSize="narrow">
        <SectionHeading
          id="jeans-men-title"
          eyebrow="Men's jeans"
          title="Men's jeans sizes: what 32x30 means"
          description="Men's jeans use two numbers, and they are real measurements."
        />
        <CompareTable className="mt-8" caption="How men's jeans sizes work" head={["Part of the size", "What it means", "Example"]} rows={mensRows} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          US and UK men&apos;s jeans use the same numbers. For every waist size in EU sizes, use the{" "}
          <a href={routes.mensSizes} className={link}>
            men&apos;s size converter
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="jeans-faq-title" containerSize="narrow">
        <SectionHeading id="jeans-faq-title" title="Questions about jeans sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Know your size? See how the jeans look."
        description="Add one photo and see a pair of jeans on you, free for your first 2 try-ons."
        primary={{ label: "Try jeans on my photo", href: routes.tryClothesOnline }}
        secondary={{ label: "All size converters", href: routes.sizeConverter }}
      />
    </>
  );
}
