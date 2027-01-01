import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import {
  heightText,
  menInseamForHeight,
  menInseamRows,
  menPantsForWaist,
  menPantsRows,
  PANTS_SOURCES,
  rangeCmText,
  rangeText,
  WOMEN_LENGTHS,
  womenLengthForHeight,
  womenPantsFor,
  womenPantsRows,
  womenPlusPantsRows,
  type WomenPantsRow,
} from "@/lib/size/pants";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { PantsSizeCalculator } from "@/components/size/PantsSizeCalculator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Pants Size Chart and Calculator: What Size Am I?",
  description:
    "Type your waist and height to get your pants size: men's sizes like 34 x 32, women's US, UK and EU sizes, and short, regular or tall. With full charts.",
  path: routes.pantsSizeCalculator,
  keywords: ["pants size chart", "what size pants am i", "pants size calculator", "what inseam do i need", "mens pants size chart", "womens pants size chart"],
});

const link = "text-primary-500 underline underline-offset-2";

/** Every number below is read from the shared tables, so the page and the tool always agree. */
const menRows = menPantsRows.map((row) => [String(row.size), rangeText(row.waist), rangeCmText(row.waist), rangeText(row.hips)]);
const inseamRows = menInseamRows.map((row) => [`${row.inseam} in`, `${heightText(row.height[0])} to ${heightText(row.height[1])}`, `${Math.round(row.inseam * 2.54)} cm`]);
const womenRow = (row: WomenPantsRow) => [row.letter, row.us.join(" - "), row.uk.join(" - "), row.eu.join(" - "), rangeText(row.waist), rangeText(row.hips)];
const lengthRows = WOMEN_LENGTHS.map((row) => [row.length, row.height, row.note]);

const menSize = (waist: number) => {
  const out = menPantsForWaist(waist);
  if (!out || !out.ok) throw new Error(`No men's size for a ${waist} inch waist`);
  return out;
};
const womenSize = (waist: number) => {
  const out = womenPantsFor(waist);
  if (!out || !out.ok) throw new Error(`No women's size for a ${waist} inch waist`);
  return out;
};
const inseam = (height: number) => {
  const out = menInseamForHeight(height);
  if (!out || !out.ok) throw new Error(`No inseam for ${height} inches`);
  return out;
};
const both = (sizes: readonly string[]) => sizes.join(" and ");

const men36 = menSize(36);
const women36 = womenSize(36);
const women30 = womenSize(30);
const men34 = menSize(34);
const size12 = womenPantsRows.find((row) => row.us.includes("12"))!;
/** The middle of the men's 32, to find the women's size for the same waist. */
const men32 = menPantsRows.find((row) => row.size === 32)!;
const women32 = womenSize((men32.waist[0] + men32.waist[1]) / 2);

const faq: FaqItem[] = [
  {
    question: "What size pants am I?",
    answer: `Measure around the narrowest part of your waist. For men, on the chart we use, a ${men34.row.waist[0]} to ${men34.row.waist[1]} inch waist is a size ${men34.row.size}. For women, a 30 inch waist is a size ${women30.row.letter}, which covers US ${both(women30.row.us)}. Type your own waist into the calculator for an exact answer.`,
  },
  {
    question: "What size pants am I if my waist is 36 inches?",
    answer: `For men, a 36 inch body waist is a size ${men36.row.size} on the Levi's chart${men36.even ? `, or a ${men36.even} in brands that only sell even sizes` : ""}. For women, a 36 inch waist is a size ${women36.row.letter}, which covers US ${both(women36.row.us)}.`,
  },
  {
    question: "What does 34 x 32 mean on pants?",
    answer:
      "The first number is the waist size and the second is the inseam, both in inches. The inseam is the length of the inside leg, from the crotch seam down to the hem. So 34 x 32 is a 34 waist with a 32 inch inside leg.",
  },
  {
    question: "What inseam do I need for 5'7\"?",
    answer: `For men, the Levi's chart gives a ${inseam(67).inseam} inch inseam at 5 ft 7 in. For women at 5 ft 7 in, Nike's chart puts you in the ${womenLengthForHeight(67)!.toLowerCase()} length. Leg length differs from person to person, so measure the inside leg of a pair that fits you well.`,
  },
  {
    question: "What inseam do I need if I am 5'10\" or 6 ft?",
    answer: `For men, 5 ft 10 in gets a ${inseam(70).inseam} inch inseam and 6 ft gets a ${inseam(72).inseam}. Six feet is where two lengths meet, so a ${inseam(72).also} can also fit.`,
  },
  {
    question: "How do I convert men's pants sizes to women's?",
    answer: `Compare the waist in inches, not the label. A men's ${men32.size} fits a waist of ${rangeText(men32.waist)} inches. On the women's chart that waist is a size ${women32.row.letter}, which covers US ${both(women32.row.us)}. Women's pants are cut with more room at the hips, so check your hips too.`,
  },
  {
    question: "What size waist is a size 12 in women's pants?",
    answer: `On Nike's chart a US 12 is a size ${size12.letter}, which fits a waist of ${rangeText(size12.waist)} inches and hips of ${rangeText(size12.hips)} inches. That size also covers US ${size12.us.filter((us) => us !== "12").join(" and ")}.`,
  },
  {
    question: "Are pants sizes and jeans sizes the same?",
    answer:
      "For men, mostly yes: both use the waist and the inseam in inches. For women, jeans often carry a waist number such as 28, while other pants use sizes such as 6 or M. Our jeans size converter shows which waist number matches which dress size.",
  },
];

export default function PantsSizeCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Pants size chart and calculator"
        description="What size pants am I? Type your waist, and your height for the length. Men get a size like 34 x 32. Women get a letter size with US, UK and EU numbers, and short, regular or tall. No sign-up, and nothing is saved."
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "Pants Size Calculator", path: routes.pantsSizeCalculator },
        ]}
      />

      <Section ariaLabelledBy="pants-tool-title" spacing="compact">
        <h2 id="pants-tool-title" className="sr-only">
          Work out your pants size
        </h2>
        <PantsSizeCalculator />
        <HonestyNote className="mt-6" title="Where these numbers come from">
          Men&apos;s waist sizes are from the{" "}
          <a href={PANTS_SOURCES.menWaist.url} className={link} target="_blank" rel="noopener noreferrer">
            {PANTS_SOURCES.menWaist.name}
          </a>
          . Men&apos;s inseams by height are from the{" "}
          <a href={PANTS_SOURCES.menLength.url} className={link} target="_blank" rel="noopener noreferrer">
            {PANTS_SOURCES.menLength.name}
          </a>
          . Women&apos;s sizes and lengths are from{" "}
          <a href={PANTS_SOURCES.women.url} className={link} target="_blank" rel="noopener noreferrer">
            {PANTS_SOURCES.women.name}
          </a>
          , and men&apos;s letter sizes from{" "}
          <a href={PANTS_SOURCES.menLetters.url} className={link} target="_blank" rel="noopener noreferrer">
            {PANTS_SOURCES.menLetters.name}
          </a>
          . All were read on {PANTS_SOURCES.readOn}. Every brand sets its own sizes, so use the result as a starting point and check the chart of the
          pants you are buying.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="pants-men-title" containerSize="narrow">
        <SectionHeading
          id="pants-men-title"
          eyebrow="Men"
          title="Men's pants size chart by waist"
          description="Find your body waist in the second column. The size in the first column is the number on the label."
        />
        <CompareTable className="mt-8" caption="Men's pants sizes by waist and hip measurement" head={["Size", "Waist (inches)", "Waist (cm)", "Hips (inches)"]} rows={menRows} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          On this chart the label is about half an inch to an inch smaller than the body waist it fits: a size {men34.row.size} is for a waist of{" "}
          {rangeText(men34.row.waist)} inches. Between two sizes, take the larger one. For pants sold as S, M or L, see the{" "}
          <a href={routes.letterToNumber} className={link}>
            letter to number size converter
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="pants-inseam-title" containerSize="narrow">
        <SectionHeading
          id="pants-inseam-title"
          eyebrow="Men"
          title="What inseam do I need for my height?"
          description="The inseam is the second number in a size like 34 x 32. This chart gives a starting length for your height."
        />
        <CompareTable className="mt-8" caption="Men's pants inseam by height" head={["Inseam", "Height", "Inseam (cm)"]} rows={inseamRows} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          The source chart lists the 36 for 6 ft 4 in to 6 ft 6 in and the 38 for 6 ft 4 in to 6 ft 8 in. We give the 38 to men over 6 ft 6 in. The
          chart starts at 5 ft 6 in. If you are shorter, measure the inside leg of a pair that fits.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="pants-women-title" containerSize="narrow">
        <SectionHeading
          id="pants-women-title"
          eyebrow="Women"
          title="Women's pants size chart"
          description="Each letter covers one or two number sizes. Measurements are in inches."
        />
        <CompareTable
          className="mt-8"
          caption="Women's pants sizes with US, UK and EU numbers, waist and hips"
          head={["Size", "US", "UK", "EU", "Waist", "Hips"]}
          rows={womenPantsRows.map(womenRow)}
        />
        <h3 className="mt-10 text-lg font-semibold text-ink">Plus sizes</h3>
        <CompareTable
          className="mt-4"
          caption="Women's plus pants sizes with US, UK and EU numbers, waist and hips"
          head={["Size", "US", "UK", "EU", "Waist", "Hips"]}
          rows={womenPlusPantsRows.map(womenRow)}
        />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          When your waist and hips point to two different sizes, Nike says to order the one your hips point to. When a letter covers two numbers, the
          calculator suggests the smaller number for the lower half of the range and the larger for the upper half. That last step is ours. Buying
          jeans? They often use a waist number such as 28, so use the{" "}
          <a href={routes.jeansSizes} className={link}>
            jeans size converter
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="pants-length-title" containerSize="narrow">
        <SectionHeading
          id="pants-length-title"
          eyebrow="Women"
          title="Short, regular or tall?"
          description="Many women's pants are sold in three lengths instead of an inseam number."
        />
        <CompareTable className="mt-8" caption="Women's pants lengths by height" head={["Length", "Height", "What changes"]} rows={lengthRows} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          The inseam in inches is different for each style: cropped, ankle and full-length pants all differ. Look for the inseam on the product page
          and compare it with a pair you own.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="pants-measure-title" containerSize="narrow">
        <SectionHeading id="pants-measure-title" eyebrow="Three numbers" title="How to measure for pants" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Waist.</strong> Bend to one side. The crease is your natural waist. Wrap the tape around that point, level
            and not tight.
          </li>
          <li>
            <strong className="text-ink">Hips.</strong> Stand with your feet together and measure around the fullest part of your hips and seat.
          </li>
          <li>
            <strong className="text-ink">Inseam.</strong> Take a pair of pants that fit well. Lay them flat and measure along the inside seam, from
            the crotch to the bottom of the leg.
          </li>
        </ol>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Your tape is in centimetres? Switch the calculator to cm, or use the{" "}
          <a href={routes.cmToInches} className={link}>
            cm to inches converter
          </a>
          . No tape measure at all? The{" "}
          <a href={routes.sizeCalculator} className={link}>
            size calculator by height and weight
          </a>{" "}
          gives an estimate.
        </p>
      </Section>

      <Section ariaLabelledBy="pants-fit-title" containerSize="narrow">
        <SectionHeading id="pants-fit-title" eyebrow="Between two sizes" title="Which size to choose when you are in between" />
        <ul className="mt-8 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
          <li>
            <strong className="text-ink">Pants with no stretch:</strong> take the larger size. A waist that is too tight cannot be let out much, and
            a belt fixes a loose one.
          </li>
          <li>
            <strong className="text-ink">Stretch pants and joggers:</strong> the smaller size gives a closer fit, the larger a looser one.
          </li>
          <li>
            <strong className="text-ink">Length:</strong> when unsure, buy longer. A tailor can shorten a leg, but cannot add length.
          </li>
        </ul>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          A size tells you if pants should fit, not how they look on you.{" "}
          <a href={routes.tryClothesOnline} className={link}>
            Try the pants on your own photo
          </a>{" "}
          before you buy.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="pants-faq-title" containerSize="narrow">
        <SectionHeading id="pants-faq-title" title="Questions about pants sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Know your size? See the pants on you."
        description="Add one photo and try an outfit on, free for your first 2 try-ons."
        primary={{ label: "Try on an outfit", href: routes.tryClothesOnline }}
        secondary={{ label: "All size converters", href: routes.sizeConverter }}
      />
    </>
  );
}
