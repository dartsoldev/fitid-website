import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { DRESS_SOURCE, dressRows, dressSize, LETTER_SIZES, OTHER_BRAND, rangeText } from "@/lib/size/dress";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { DressSizeCalculator } from "@/components/size/DressSizeCalculator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Dress Size Calculator: US, UK, AU and EU",
  description:
    "Find your dress size from your measurements, or from your height and weight. US, UK, Australian and EU sizes, a full size chart and clear answers.",
  path: routes.dressSizeCalculator,
  keywords: ["dress size calculator", "dress size calculator height weight", "what dress size am i", "dress size calculator based on measurements", "dress size calculator uk", "dress size calculator australia"],
});

const link = "text-primary-500 underline underline-offset-2";

/** Read from the shared table so the page and the tool always agree. */
const d = (us: number) => dressRows.find((r) => r.us === String(us))!;
const at = (us: number) => dressRows.indexOf(d(us));
const fits = (us: number) => `a chest of ${rangeText("bust", at(us))} inches, a waist of ${rangeText("waist", at(us))} and hips of ${rangeText("hips", at(us))}`;
const chart = dressRows.map((r, i) => [`US ${r.us}`, `${r.uk}`, `${r.eu}`, `${rangeText("bust", i)}`, `${rangeText("waist", i)}`, `${rangeText("hips", i)}`]);
const medium = LETTER_SIZES.find((entry) => entry.letter === "M")!;
const letters = LETTER_SIZES.map((entry) => [entry.letter, `US ${entry.us[0]} to ${entry.us[1]}`, `UK and AU ${Number(entry.us[0]) + 4} to ${Number(entry.us[1]) + 4}`]);
const example = dressSize({ bust: 36, waist: 29, hips: 39 }, "fitted");
const exampleSize = example.ok ? example.result.size.us : "";
const cuts = [
  ["Fitted: bodycon, sheath, pencil", "Chest, waist and hips", "Go by the largest of the three"],
  ["A-line, wrap, fit and flare", "Chest and waist", "The skirt is loose, so hips matter less"],
  ["Loose: shift, tent, oversized", "Chest", "The dress hangs from the shoulders and chest"],
];
const brands = OTHER_BRAND.rows.map((other) => {
  const ours = d(Number(other.us));
  return [`US ${other.us}`, `${ours.bust} / ${ours.waist} / ${ours.hips} in`, `${other.bust} / ${other.waist} / ${other.hips} in`];
});

const faq: FaqItem[] = [
  {
    question: "What dress size am I?",
    answer: `Measure your chest, waist and hips, then find the smallest size that fits all three. For example, a 36 inch chest, 29 inch waist and 39 inch hips is usually a US ${exampleSize} in a fitted dress. The calculator on this page does it for you.`,
  },
  {
    question: "What are the measurements for a size 8 dress?",
    answer: `On the chart we use, a US 8 (UK and AU ${d(8).uk}, EU ${d(8).eu}) fits ${fits(8)}.`,
  },
  {
    question: "What are the measurements for a size 10 and a size 12 dress?",
    answer: `A US 10 fits ${fits(10)}. A US 12 fits ${fits(12)}.`,
  },
  {
    question: "What if my measurements point to different sizes?",
    answer:
      "That is very common. For a fitted dress, choose the size for your largest measurement, because a dress can be taken in but not let out. For an A-line or wrap dress, go by your chest and waist. For a loose dress, go by your chest.",
  },
  {
    question: "Can I find my dress size from my height and weight?",
    answer:
      "Yes, as an estimate. Choose 'Height and weight only' in the calculator. It works out a likely chest, waist and hips for your height and weight, then finds the size. It can be a size out, because two people of the same height and weight can have different shapes.",
  },
  {
    question: "What size dress am I if I wear a medium?",
    answer: `A medium is usually a US ${medium.us[0]} to ${medium.us[1]} in dresses, which is a UK and Australian ${Number(medium.us[0]) + 4} to ${Number(medium.us[1]) + 4}. A small is usually a US 4 to 6, and a large is a US 12 to 14.`,
  },
  {
    question: "What size dress am I if I wear size 14 pants?",
    answer:
      "Usually the same number, a 14, because women's pants and dresses use the same size scale. If your chest is a larger size than your waist and hips, go up a size in fitted dresses.",
  },
  {
    question: "What is a US dress size in UK, Australian and EU sizes?",
    answer: `Add 4 to the US size for the UK size, and 32 for the EU size. Australian sizes usually use the same numbers as UK sizes. So a US 8 is a UK ${d(8).uk}, an AU ${d(8).uk} and an EU ${d(8).eu}.`,
  },
  {
    question: "Why is my dress size different in every store?",
    answer:
      "There is no law or single standard for dress sizes, so each brand sets its own measurements. On the same day we read two charts where a US 8 differed by an inch at the chest. Use your measurements and the brand's own chart, not the number alone.",
  },
  {
    question: "Can I find my dress size without a tape measure?",
    answer:
      "You can get an estimate from your height and weight, but it is less exact than measuring. A piece of string and a ruler also work: wrap the string around you, mark it, and measure the string.",
  },
  {
    question: "Does this work for plus sizes?",
    answer:
      "The chart goes up to a US 22. Plus sizes marked with a W, such as 18W, are cut differently and use their own chart, so check the brand's plus-size chart for those.",
  },
];

export default function DressSizeCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Dress size calculator"
        description="Type your chest, waist and hips, or just your height and weight. Choose how the dress is cut and see your size in US, UK, Australian and EU sizes. No sign-up, and nothing is saved."
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "Dress Size Calculator", path: routes.dressSizeCalculator },
        ]}
      />

      <Section ariaLabelledBy="dress-tool-title" spacing="compact">
        <h2 id="dress-tool-title" className="sr-only">
          Work out your dress size
        </h2>
        <DressSizeCalculator />
        <HonestyNote className="mt-6" title="Where these numbers come from">
          The sizes and measurements are from{" "}
          <a href={DRESS_SOURCE.url} className={link} target="_blank" rel="noopener noreferrer">
            {DRESS_SOURCE.name}
          </a>
          , read on {DRESS_SOURCE.readOn}. It is one brand&apos;s chart, used here as a common reference. Every brand sets its own sizes, so treat the
          result as a starting point and check the chart of the brand you are buying.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="dress-chart-title" containerSize="narrow">
        <SectionHeading
          id="dress-chart-title"
          eyebrow="Women's dresses"
          title="Dress size chart: US 0 to 22"
          description="Body measurements in inches. Each size starts at the first number and runs up to the second."
        />
        <CompareTable className="mt-8" caption="Women's dress sizes with chest, waist and hip measurements" head={["US", "UK and AU", "EU", "Chest (in)", "Waist (in)", "Hips (in)"]} rows={chart} />
        <h3 className="mt-10 text-lg font-semibold text-ink">Letter sizes in dress sizes</h3>
        <CompareTable className="mt-4" caption="Letter sizes and the dress sizes they usually match" head={["Letter", "US dress size", "UK and Australian size"]} rows={letters} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Your chart is in centimetres? Use the{" "}
          <a href={routes.cmToInches} className={link}>
            cm to inches converter
          </a>
          . For other countries, see the{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="dress-measure-title" containerSize="narrow">
        <SectionHeading id="dress-measure-title" eyebrow="Three numbers" title="How to measure for a dress" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Chest.</strong> Wrap the tape around the fullest part of your chest, under your arms. Keep it level across your back.
          </li>
          <li>
            <strong className="text-ink">Waist.</strong> Find the narrowest part of your middle, usually just above your belly button. Keep the tape snug, not tight.
          </li>
          <li>
            <strong className="text-ink">Hips.</strong> Stand with your feet together and measure around the widest part of your hips and bottom.
          </li>
        </ol>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Wear thin clothes and stand relaxed. The longer guide is{" "}
          <a href={routes.blogPost("how-to-measure-yourself-for-clothes")} className={link}>
            how to measure yourself for clothes
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="dress-cut-title" containerSize="narrow">
        <SectionHeading
          id="dress-cut-title"
          eyebrow="Why the calculator asks about the cut"
          title="Which measurement matters for each kind of dress"
          description="A loose dress and a tight dress can need different sizes on the same body."
        />
        <CompareTable className="mt-8" caption="Which measurements decide the size for each dress cut" head={["Cut", "What matters", "Why"]} rows={cuts} />
      </Section>

      <Section ariaLabelledBy="dress-brands-title" containerSize="narrow">
        <SectionHeading
          id="dress-brands-title"
          eyebrow="Proof that brands differ"
          title="The same size on two charts"
          description="Chest / waist / hips for the same US size, read on the same day."
        />
        <CompareTable className="mt-8" caption="The same dress sizes on two brand charts" head={["Size", "Nike", OTHER_BRAND.name]} rows={brands} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          The second chart is from{" "}
          <a href={OTHER_BRAND.url} className={link} target="_blank" rel="noopener noreferrer">
            Target&apos;s size chart for Wild Fable
          </a>
          . The gap is up to an inch, which is half a size. That is why the brand&apos;s own chart always wins. More on this in{" "}
          <a href={routes.blogPost("why-clothing-sizes-vary-between-brands")} className={link}>
            why clothing sizes vary between brands
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="dress-next-title" containerSize="narrow">
        <SectionHeading id="dress-next-title" eyebrow="After the size" title="See how the dress looks on you" />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          A size tells you if a dress should fit. It does not tell you if you will like it. Add one photo and{" "}
          <a href={routes.dressTryOn} className={link}>
            try the dress on your own photo
          </a>{" "}
          before you buy. No tape measure at home? The{" "}
          <a href={routes.blogPost("what-dress-size-am-i-based-on-height-and-weight")} className={link}>
            dress size by height and weight guide
          </a>{" "}
          and the{" "}
          <a href={routes.sizeRecommendation} className={link}>
            four-question size quiz
          </a>{" "}
          give you an estimate.
        </p>
      </Section>

      <Section ariaLabelledBy="dress-faq-title" containerSize="narrow">
        <SectionHeading id="dress-faq-title" title="Questions about dress sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Know your size? See the dress on you."
        description="Add one photo and try a dress on, free for your first 2 try-ons."
        primary={{ label: "Try on a dress", href: routes.dressTryOn }}
        secondary={{ label: "All size converters", href: routes.sizeConverter }}
      />
    </>
  );
}
