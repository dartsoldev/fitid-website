import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { cmFromInches, KIDS_SOURCE, kidsRows, sizeNames, sizesForAge, type KidsGroup, type KidsRow } from "@/lib/size/kids";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { KidsSizeCalculator } from "@/components/size/KidsSizeCalculator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Kids' Size Chart by Age and Height",
  description:
    "Find a child's clothing size from height or age: baby, toddler (2T to 4T), little kids (4 to 7) and big kids (XS to XL). Charts in inches and cm.",
  path: routes.kidsSizeCalculator,
  keywords: ["kids size chart by age", "kids size chart", "kids clothing size by age", "toddler size chart by age", "4t vs 4", "what size does a 7 year old wear", "kids size chart by cm"],
});

const link = "text-primary-500 underline underline-offset-2";

/** Read from the shared table so the page and the tool always agree. */
const get = (size: string) => kidsRows.find((row) => row.size === size)!;
const age = (row: KidsRow) =>
  row.ageMax <= 36 ? `${row.ageMin} to ${row.ageMax} months` : `${row.ageMin / 12} to ${row.ageMax / 12} years`;
const inches = (row: KidsRow) => `${row.heightMin} to ${row.heightMax} in`;
const cm = (row: KidsRow) => `${cmFromInches(row.heightMin)} to ${cmFromInches(row.heightMax)} cm`;
const table = (group: KidsGroup) => kidsRows.filter((row) => row.group === group);
const babyRows = [...table("baby"), ...table("toddler")].map((row) => [row.size, age(row), inches(row), cm(row), row.weight ? `${row.weight[0]} to ${row.weight[1]} lb` : ""]);
const littleRows = table("little").map((row) => [row.size, age(row), inches(row), cm(row), `${row.chest[0]} to ${row.chest[1]} in`]);
const bigRows = table("big").map((row) => [row.size, row.numeric ?? "", age(row), inches(row), cm(row)]);
const byYear = Array.from({ length: 14 }, (_, i) => i + 1).map((year) => {
  const rows = sizesForAge(year * 12);
  const low = Math.min(...rows.map((row) => row.heightMin));
  const high = Math.max(...rows.map((row) => row.heightMax));
  return [`${year} ${year === 1 ? "year" : "years"}`, sizeNames(rows), `${low} to ${high} in`, `${cmFromInches(low)} to ${cmFromInches(high)} cm`];
});
const at = (year: number) => sizeNames(sizesForAge(year * 12));

const faq: FaqItem[] = [
  {
    question: "What size does a 7 year old wear?",
    answer: `A 7 year old usually wears a kids' ${at(7)}, which fits a height of ${inches(get("XS"))}. An 8 year old usually wears ${at(8)}, and a 10 year old usually wears ${at(10)}. Go by height if your child is tall or short for their age.`,
  },
  {
    question: "What size is 2T in months?",
    answer: `2T is for about ${get("2T").ageMin} to ${get("2T").ageMax} months, which is 2 to 3 years old. On the chart we use it fits a height of ${inches(get("2T"))} (${cm(get("2T"))}) and a weight of ${get("2T").weight![0]} to ${get("2T").weight![1]} pounds.`,
  },
  {
    question: "What is the difference between 4T and 4?",
    answer: `On the chart we use, both fit the same height, ${inches(get("4T"))}. 4T is a toddler size with a chest of ${get("4T").chest[0]} to ${get("4T").chest[1]} inches, and 4 is a little kids' size with a chest of ${get("4").chest[0]} to ${get("4").chest[1]} inches. So a 4 is a little bigger around the chest.`,
  },
  {
    question: "What is the difference between 24 months and 2T?",
    answer: `They overlap. On the chart we use, 24M fits a height of ${inches(get("24M"))} and 2T fits ${inches(get("2T"))}, both for 24 to 36 months. 24M is the last baby size and 2T is the first toddler size.`,
  },
  {
    question: "What number is a kids' small, medium and large?",
    answer: `In big kids' sizes, XS is ${get("XS").numeric}, small is ${get("S").numeric}, medium is ${get("M").numeric}, large is ${get("L").numeric} and XL is ${get("XL").numeric}.`,
  },
  {
    question: "Should I buy by age or by height?",
    answer:
      "By height. The age on a label is only the usual age for that size, and children of the same age can differ by several inches. Use age only when you cannot measure, for example for a gift.",
  },
  {
    question: "Should I buy a size up for a child?",
    answer:
      "If your child is near the top of a size, the next size will last longer. For pajamas and anything that must fit closely, buy the size that fits now.",
  },
  {
    question: "Are kids' sizes the same in every store?",
    answer:
      "No. There is no single standard, so each brand has its own chart. Use this as a starting point, and check the chart of the brand you are buying.",
  },
];

export default function KidsSizeCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Kids' size chart and calculator, by age and height"
        description={`Type your child's height, or choose an age, and see the clothing size: baby, toddler, little kids or big kids. A 7 year old usually wears a kids' ${at(7)}. No sign-up, and nothing is saved.`}
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "Kids' Size Chart", path: routes.kidsSizeCalculator },
        ]}
      />

      <Section ariaLabelledBy="kids-tool-title" spacing="compact">
        <h2 id="kids-tool-title" className="sr-only">
          Find a child&apos;s clothing size
        </h2>
        <KidsSizeCalculator />
        <HonestyNote className="mt-6" title="Where these numbers come from">
          Every size here is from {KIDS_SOURCE.name}, read on {KIDS_SOURCE.readOn}:{" "}
          <a href={KIDS_SOURCE.urls.baby} className={link} target="_blank" rel="noopener noreferrer">
            baby and toddler
          </a>
          ,{" "}
          <a href={KIDS_SOURCE.urls.little} className={link} target="_blank" rel="noopener noreferrer">
            little kids
          </a>{" "}
          and{" "}
          <a href={KIDS_SOURCE.urls.big} className={link} target="_blank" rel="noopener noreferrer">
            big kids
          </a>
          . It is one brand&apos;s chart, used here as a common reference. Other brands differ, so check the chart of the brand you are buying.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="kids-age-title" containerSize="narrow">
        <SectionHeading
          id="kids-age-title"
          eyebrow="The quick answer"
          title="Kids' clothing size by age"
          description="The usual size for each age, from 1 to 14 years. Where two sizes are shown, both fit that age."
        />
        <CompareTable className="mt-8" caption="Usual kids' clothing size for each age" head={["Age", "Usual size", "Height (inches)", "Height (cm)"]} rows={byYear} />
      </Section>

      <Section ariaLabelledBy="kids-baby-title" containerSize="narrow">
        <SectionHeading id="kids-baby-title" eyebrow="0 to 5 years" title="Baby and toddler size chart" description="Baby sizes are in months (M). Toddler sizes end in T." />
        <CompareTable className="mt-8" caption="Baby and toddler clothing sizes by age, height and weight" head={["Size", "Age", "Height (inches)", "Height (cm)", "Weight"]} rows={babyRows} />
      </Section>

      <Section tone="surface" ariaLabelledBy="kids-little-title" containerSize="narrow">
        <SectionHeading id="kids-little-title" eyebrow="3 to 7 years" title="Little kids' size chart: 4 to 6X/7" />
        <CompareTable className="mt-8" caption="Little kids' clothing sizes by age, height and chest" head={["Size", "Age", "Height (inches)", "Height (cm)", "Chest"]} rows={littleRows} />
      </Section>

      <Section ariaLabelledBy="kids-big-title" containerSize="narrow">
        <SectionHeading
          id="kids-big-title"
          eyebrow="7 to 15 years"
          title="Big kids' size chart: XS to XL"
          description="Big kids' sizes use letters. The second column shows the numbers each letter stands for."
        />
        <CompareTable className="mt-8" caption="Big kids' clothing sizes in letters and numbers, by age and height" head={["Letter", "Number", "Age", "Height (inches)", "Height (cm)"]} rows={bigRows} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Taller than {get("XL").heightMax} inches? Your child needs adult sizes. Use the{" "}
          <a href={routes.sizeCalculator} className={link}>
            size calculator by height and weight
          </a>{" "}
          or the{" "}
          <a href={routes.letterToNumber} className={link}>
            letter to number size converter
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="kids-measure-title" containerSize="narrow">
        <SectionHeading id="kids-measure-title" eyebrow="One minute" title="How to measure a child's height" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Shoes off, back to a wall.</strong> Heels together and touching the wall, looking straight ahead.
          </li>
          <li>
            <strong className="text-ink">Put a flat book on their head.</strong> Keep it level and mark the wall under it with a pencil.
          </li>
          <li>
            <strong className="text-ink">Measure from the floor to the mark.</strong> For a baby, lay them down and measure from the top of the head to the heel.
          </li>
        </ol>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Your tape is in centimetres? Switch the calculator to cm, or use the{" "}
          <a href={routes.cmToInches} className={link}>
            cm to inches converter
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="kids-faq-title" containerSize="narrow">
        <SectionHeading id="kids-faq-title" title="Questions about kids' sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Shopping for yourself too?"
        description="Find your own size, then see the clothes on your own photo."
        primary={{ label: "All size converters", href: routes.sizeConverter }}
        secondary={{ label: "Try clothes on my photo", href: routes.tryClothesOnline }}
      />
    </>
  );
}
