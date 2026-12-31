import type { Metadata } from "next";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { JEANS_SOURCE, jeansBy } from "@/lib/size/jeans";
import {
  cmText,
  euNumbers,
  evenSizes,
  inchesText,
  LETTER_SOURCES,
  letterForNumber,
  listText,
  menLetter,
  menLetters,
  numbersText,
  ukNumbers,
  womenLetter,
  womenLetters,
  womenPlus,
} from "@/lib/size/letter-number";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { JsonLd } from "@/components/seo/JsonLd";
import { LetterNumberConverter } from "@/components/size/LetterNumberConverter";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Is a Size 8 a Medium? Letter to Number Sizes",
  description:
    "Turn S, M, L and XL into number sizes and back, for women and men. A size 8 is a medium and a 12 is a large. Free converter with bust and waist charts.",
  path: routes.letterToNumber,
  keywords: [
    "is a size 8 a medium",
    "what size is a medium in numbers",
    "what size is xl in numbers",
    "size 12 is medium or large",
    "letter to number size converter",
    "what size waist is a size 12",
  ],
});

const link = "text-primary-500 underline underline-offset-2";

const womenRows = womenLetters.map((row) => [
  row.letter,
  numbersText(row.us),
  numbersText(ukNumbers(row.us)),
  numbersText(euNumbers(row.us)),
  inchesText(row.bust),
  inchesText(row.waist),
  inchesText(row.hips),
]);
const plusRows = womenPlus.map((row) => [row.letter, `${row.us[0]} to ${row.us[1]}`, inchesText(row.bust), inchesText(row.waist), inchesText(row.hips)]);
const menRows = menLetters.map((row) => [row.letter, inchesText(row.chest), listText(evenSizes(row.chest)), inchesText(row.waist), listText(evenSizes(row.waist))]);

const M = womenLetter("M")!;
const L = womenLetter("L")!;
const XL = womenLetter("XL")!;
const menL = menLetter("L")!;
const menXL = menLetter("XL")!;
const jeans12 = jeansBy("us", "12");
const of = (us: number) => letterForNumber(us)!.letter;

const faq: FaqItem[] = [
  {
    question: "Is a size 8 a medium?",
    answer: `Yes. In US women's sizes a medium is a size ${listText(M.us)}, so a size 8 is a medium. A size 6 is a small (${of(6)}), and a size 12 is a large (${of(12)}).`,
  },
  {
    question: "What size is a medium in numbers?",
    answer: `A women's medium is a US size ${listText(M.us)}, which is UK ${listText(ukNumbers(M.us))} and EU ${listText(euNumbers(M.us))}. It fits a bust of ${inchesText(M.bust)} and a waist of ${inchesText(M.waist)}.`,
  },
  {
    question: "What size is XL in numbers?",
    answer: `A women's XL is a US size ${listText(XL.us)}, which is UK ${listText(ukNumbers(XL.us))}. A men's XL fits a chest of ${inchesText(menXL.chest)}, so it is usually a jacket size ${listText(evenSizes(menXL.chest))}.`,
  },
  {
    question: "Is a size 12 a medium or a large?",
    answer: `A US size 12 is a large. Large covers sizes ${L.us.join(" and ")}. In the UK a size 12 is smaller: it is a US 8, which is a medium.`,
  },
  {
    question: "What waist size is a size 12?",
    answer: `On the chart we use, a US 12 is a large, which fits a waist of ${inchesText(L.waist)} (${cmText(L.waist)}).${
      jeans12 ? ` In Levi's women's jeans a size 12 is a ${jeans12.jeans}, for a waist of ${jeans12.waist[0]} to ${jeans12.waist[1]} in.` : ""
    } Brands differ, so check the chart of the one you are buying.`,
  },
  {
    question: "What size is a men's large in numbers?",
    answer: `A men's large fits a chest of ${inchesText(menL.chest)} and a waist of ${inchesText(menL.waist)}. That is usually a jacket size ${listText(evenSizes(menL.chest))} and a trouser waist of ${listText(evenSizes(menL.waist))}.`,
  },
  {
    question: "What size is 1X?",
    answer: `1X is a plus size. It is a US ${womenPlus[1]!.us[0]} to ${womenPlus[1]!.us[1]}, for a bust of ${inchesText(womenPlus[1]!.bust)}. It is not the same as XL, which fits a bust of ${inchesText(XL.bust)}.`,
  },
  {
    question: "Are letter sizes the same in every brand?",
    answer:
      "No. In the US no rule fixes what a medium is, so each brand decides. Many put a medium at size 8 to 10, but some run a size smaller or bigger. Use the letter as a start, then check the measurements.",
  },
];

export default function LetterToNumberPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Letter to number size converter"
        description="Is a size 8 a medium? What number is an XL? Pick your letter or your number and see the other one, with the bust, chest, waist and hips it fits. For women and men."
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "Letter to Number Sizes", path: routes.letterToNumber },
        ]}
      />

      <Section ariaLabelledBy="letter-tool-title" spacing="compact">
        <h2 id="letter-tool-title" className="sr-only">
          Convert a letter size to a number size
        </h2>
        <LetterNumberConverter />
        <HonestyNote className="mt-6" title="One brand's chart, used as a guide">
          These sizes follow Nike&apos;s US charts. Most brands are the same or one step away, but none has to be. Before you buy, compare your own
          measurements with the chart of that brand.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="women-letters-title">
        <SectionHeading
          id="women-letters-title"
          eyebrow="Women"
          title="Women's letter sizes in numbers"
          description="Each letter covers two number sizes. UK and EU numbers use the usual rule: UK is the US size plus 4, and EU is the US size plus 32."
        />
        <CompareTable className="mt-8" caption="Women's letter sizes with US, UK and EU numbers and body measurements" head={["Letter", "US", "UK", "EU", "Bust", "Waist", "Hips"]} rows={womenRows} />
        <h3 className="mt-10 text-lg font-semibold text-ink">Plus sizes: 1X, 2X and 3X in numbers</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted sm:text-base">
          Plus sizes have their own letters and their own numbers, written with a W. A 1X is not an XL: on this chart it fits a bigger bust, waist and hips.
        </p>
        <CompareTable className="mt-6" caption="Women's plus sizes in US numbers with body measurements" head={["Letter", "US", "Bust", "Waist", "Hips"]} rows={plusRows} />
        <p className="mt-4 text-sm text-muted">
          Source:{" "}
          <a href={LETTER_SOURCES.women.url} className={link} rel="noopener noreferrer" target="_blank">
            {LETTER_SOURCES.women.name}
          </a>
          , read on {LETTER_SOURCES.readOn}.
        </p>
      </Section>

      <Section ariaLabelledBy="men-letters-title">
        <SectionHeading
          id="men-letters-title"
          eyebrow="Men"
          title="Men's letter sizes in numbers"
          description="Men's jackets are sold by the chest in inches, and trousers by the waist in inches. So a men's letter turns into those two numbers."
        />
        <CompareTable className="mt-8" caption="Men's letter sizes with chest, jacket size, waist and trouser size" head={["Letter", "Chest", "Jacket size", "Waist", "Trouser waist"]} rows={menRows} />
        <p className="mt-4 text-sm text-muted">
          Chest and waist ranges:{" "}
          <a href={LETTER_SOURCES.menTops.url} className={link} rel="noopener noreferrer" target="_blank">
            {LETTER_SOURCES.menTops.name}
          </a>{" "}
          and{" "}
          <a href={LETTER_SOURCES.menBottoms.url} className={link} rel="noopener noreferrer" target="_blank">
            {LETTER_SOURCES.menBottoms.name}
          </a>
          , read on {LETTER_SOURCES.readOn}. The jacket and trouser numbers are ours: they are the even inch sizes inside each range.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="letter-why-title" containerSize="narrow">
        <SectionHeading id="letter-why-title" eyebrow="Good to know" title="Why a letter and a number do not always match" />
        <ul className="mt-8 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
          <li>
            <strong className="text-ink">A letter covers two numbers.</strong> A medium is an 8 and a 10. If you are an 8 in a snug dress, a medium top will
            be a little loose on you.
          </li>
          <li>
            <strong className="text-ink">Countries count differently.</strong> A UK 12 is a US 8. So a UK 12 is a medium, and a US 12 is a large. Check which
            country the number is from with the{" "}
            <a href={routes.sizeConverter} className={link}>
              US, UK and EU size converter
            </a>
            .
          </li>
          <li>
            <strong className="text-ink">Jeans use a third number.</strong> A 28 or a 30 on jeans is close to the waist in inches, not a dress size. The{" "}
            <a href={routes.jeansSizes} className={link}>
              jeans size converter
            </a>{" "}
            turns it into a dress size{jeans12 ? `, using the ${JEANS_SOURCE.name}` : ""}.
          </li>
          <li>
            <strong className="text-ink">Your measurements beat both.</strong> Measure your bust or chest, waist and hips once. Have them in centimetres?
            The{" "}
            <a href={routes.cmToInches} className={link}>
              cm to inches converter
            </a>{" "}
            changes them. No tape measure? The{" "}
            <a href={routes.sizeCalculator} className={link}>
              size calculator by height and weight
            </a>{" "}
            gives a first guess.
          </li>
        </ul>
      </Section>

      <Section ariaLabelledBy="letter-faq-title" containerSize="narrow">
        <SectionHeading id="letter-faq-title" title="Questions about letter and number sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.sizeRecommendation} tone="surface" />

      <CtaBand
        title="Know your size? See how it looks."
        description="Add one photo and see a garment on you, free for your first 2 try-ons."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Find my size", href: routes.sizeCalculator }}
      />
    </>
  );
}
