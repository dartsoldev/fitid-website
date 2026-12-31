import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { collarRows, dressShirtFor, letterRows, SHIRT_SOURCES, SLEEVES } from "@/lib/size/shirt";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { ShirtSizeCalculator } from "@/components/size/ShirtSizeCalculator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Men's Shirt Size Calculator: Chest and Neck",
  description:
    "Type your chest, neck and sleeve and get your men's shirt size: S to 3XL for casual shirts and a size like 15.5 / 34-35 for dress shirts. With full charts.",
  path: routes.shirtSizeCalculator,
  keywords: ["shirt size calculator", "mens shirt size calculator", "dress shirt size calculator", "neck and sleeve size", "what size shirt am i", "mens shirt size chart"],
});

const link = "text-primary-500 underline underline-offset-2";

/** Read from the shared tables so the page and the tool always agree. */
const size = (letter: string) => letterRows.find((row) => row.size === letter)!;
const letters = letterRows.map((row) => [row.size, `${row.min} to ${row.max} in`, `${Math.round(row.min * 2.54)} to ${Math.round(row.max * 2.54)} cm`]);
const collars = collarRows.map((row) => [row.letter, row.collars.map((c) => `${c}`).join(" and "), row.collars.map((c) => `${dressShirtFor(c)!.collarCm}`).join(" and ")]);
const example = dressShirtFor(15.3, 34.5)!;

const faq: FaqItem[] = [
  {
    question: "What size shirt am I?",
    answer: `Measure around the fullest part of your chest. On the chart we use, ${size("S").min} to ${size("S").max} inches is a small, ${size("M").min} to ${size("M").max} is a medium, ${size("L").min} to ${size("L").max} is a large and ${size("XL").min} to ${size("XL").max} is an extra large.`,
  },
  {
    question: "What does 15.5 / 34-35 mean on a dress shirt?",
    answer:
      "The first number is the collar in inches, so 15.5 fits a neck of about 15 to 15.5 inches. The second is the sleeve length in inches, measured from the middle of the back of your neck to your wrist. 34-35 means the sleeve fits both lengths.",
  },
  {
    question: "What size is a 15.5 neck?",
    answer: "A 15.5 inch collar is usually a medium. It is a 39 on European shirts, which give the collar in centimetres.",
  },
  {
    question: "What neck size is a large dress shirt?",
    answer: "A large is usually a 16 or 16.5 inch collar. A medium is 15 or 15.5, and an extra large is 17 or 17.5.",
  },
  {
    question: "How do I measure my neck for a shirt?",
    answer:
      "Wrap the tape around your neck where the collar sits, just below the Adam's apple. Keep one finger between the tape and your skin so the collar will not be tight. Round up to the next half inch.",
  },
  {
    question: "How do I measure my sleeve length?",
    answer:
      "Ask someone to help. Start at the middle of the back of your neck, go over the top of your shoulder and down to your wrist bone, with your arm slightly bent.",
  },
  {
    question: "Should I buy a tall size?",
    answer:
      "On Nike's chart, regular sizes are for men from 5 ft 7 in to 6 ft, and tall sizes are for men from 6 ft to 6 ft 5 in. A tall size has the same chest but a longer body and sleeves.",
  },
  {
    question: "Can I find my shirt size from my height and weight?",
    answer: "Yes, as an estimate. We have a separate chart for that, linked on this page. Measuring your chest is more exact.",
  },
];

export default function ShirtSizeCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Men's shirt size calculator"
        description="Type your chest for T-shirts and casual shirts, and your neck and sleeve for dress shirts. See your size in letters, and as a dress shirt size like 15.5 / 34-35. No sign-up, and nothing is saved."
        breadcrumbs={[
          { name: "Size Converter", path: routes.sizeConverter },
          { name: "Shirt Size Calculator", path: routes.shirtSizeCalculator },
        ]}
      />

      <Section ariaLabelledBy="shirt-tool-title" spacing="compact">
        <h2 id="shirt-tool-title" className="sr-only">
          Work out your shirt size
        </h2>
        <ShirtSizeCalculator />
        <HonestyNote className="mt-6" title="Where these numbers come from">
          Letter sizes are from{" "}
          <a href={SHIRT_SOURCES.letters.url} className={link} target="_blank" rel="noopener noreferrer">
            {SHIRT_SOURCES.letters.name}
          </a>
          . Dress shirt sizes are from{" "}
          <a href={SHIRT_SOURCES.dress.url} className={link} target="_blank" rel="noopener noreferrer">
            {SHIRT_SOURCES.dress.name}
          </a>
          . Both were read on {SHIRT_SOURCES.readOn}. Every brand sets its own sizes, so use the result as a starting point and check the chart of
          the shirt you are buying.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="shirt-letters-title" containerSize="narrow">
        <SectionHeading
          id="shirt-letters-title"
          eyebrow="T-shirts, polos and casual shirts"
          title="Men's shirt size chart by chest"
          description="Each size starts at the first number and runs up to the second."
        />
        <CompareTable className="mt-8" caption="Men's letter shirt sizes by chest measurement" head={["Size", "Chest (inches)", "Chest (cm)"]} rows={letters} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          No tape measure? See{" "}
          <a href={routes.blogPost("mens-shirt-size-by-height-and-weight")} className={link}>
            men&apos;s shirt size by height and weight
          </a>
          . Not sure if a medium is a 38 or a 40? Use the{" "}
          <a href={routes.letterToNumber} className={link}>
            letter to number size converter
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="shirt-dress-title" containerSize="narrow">
        <SectionHeading
          id="shirt-dress-title"
          eyebrow="Dress shirts"
          title="Dress shirt sizes: neck and sleeve"
          description={`A dress shirt size has two numbers, such as ${example.collar} / ${example.sleeve}. The first is the collar and the second is the sleeve, both in inches.`}
        />
        <CompareTable className="mt-8" caption="Dress shirt collar sizes and the letter size each one matches" head={["Letter size", "Collar (inches)", "Collar (cm, EU)"]} rows={collars} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Sleeves are sold in pairs: {SLEEVES.join(", ")} inches. The source chart lists collars of 14.5, 15, 15.5, 16, 16.5, 17, 17.5, 18.5 and 19.5
          inches. We placed 14, 18 and 19 with the size next to them. For US, UK and EU numbers side by side, use the{" "}
          <a href={routes.mensSizes} className={link}>
            men&apos;s size converter
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="shirt-measure-title" containerSize="narrow">
        <SectionHeading id="shirt-measure-title" eyebrow="Three numbers" title="How to measure for a shirt" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Chest.</strong> Wrap the tape around the fullest part of your chest, under your arms and over your shoulder
            blades. Stand relaxed and breathe normally.
          </li>
          <li>
            <strong className="text-ink">Neck.</strong> Measure where the collar sits, just below the Adam&apos;s apple. Keep one finger under the tape.
          </li>
          <li>
            <strong className="text-ink">Sleeve.</strong> From the middle of the back of your neck, over the shoulder, down to the wrist bone. This is
            easier with a helper.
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

      <Section ariaLabelledBy="shirt-fit-title" containerSize="narrow">
        <SectionHeading id="shirt-fit-title" eyebrow="Between two sizes" title="Which size to choose when you are in between" />
        <ul className="mt-8 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
          <li>
            <strong className="text-ink">Slim or fitted shirts:</strong> take the larger size. A shirt that pulls at the buttons cannot be fixed.
          </li>
          <li>
            <strong className="text-ink">Regular or relaxed shirts:</strong> the smaller size usually works, because the cut already has room.
          </li>
          <li>
            <strong className="text-ink">Dress shirts:</strong> get the collar right first. A tailor can shorten sleeves and take in the body, but not
            widen a collar.
          </li>
        </ul>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          A size tells you if a shirt should fit, not if it suits you.{" "}
          <a href={routes.tryClothesOnline} className={link}>
            Try the shirt on your own photo
          </a>{" "}
          before you buy.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="shirt-faq-title" containerSize="narrow">
        <SectionHeading id="shirt-faq-title" title="Questions about men's shirt sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Know your size? See the shirt on you."
        description="Add one photo and try a shirt on, free for your first 2 try-ons."
        primary={{ label: "Try on a shirt", href: routes.tryClothesOnline }}
        secondary={{ label: "All size converters", href: routes.sizeConverter }}
      />
    </>
  );
}
