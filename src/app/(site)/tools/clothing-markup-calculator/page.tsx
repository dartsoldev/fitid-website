import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { CHART_MARKUPS, markupToMargin, priceFromMarkup, type MarkupResult } from "@/lib/tools/markup";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkupCalculator } from "@/components/tools/MarkupCalculator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Clothing Markup Calculator: Price and Margin",
  description:
    "Type what an item cost you and get the selling price, markup and profit margin. With a markup vs margin chart and keystone pricing explained. Free.",
  path: routes.clothingMarkupCalculator,
  keywords: ["clothing markup calculator", "clothing markup percentage", "markup vs margin", "keystone pricing", "wholesale to retail price calculator", "how much to mark up clothing"],
});

const link = "text-primary-500 underline underline-offset-2";
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

/** Every number in the text is calculated, so the page and the tool always agree. */
const at = (cost: number, markup: number, extra = 0) => priceFromMarkup({ cost, extra, markup }) as MarkupResult;
const keystone = at(20, 100);
const half = at(20, 50);
const withExtras = at(20, 100, 4);
const chart = CHART_MARKUPS.map((markup) => {
  const r = at(20, markup);
  return [`${markup}%${markup === 100 ? " (keystone)" : ""}`, `${markupToMargin(markup)}%`, usd(r.price), usd(r.profit)];
});

const steps: Step[] = [
  { title: "Add up the full cost of one item", description: "The wholesale price or the fabric and sewing, plus shipping to you, tags and packing. Divide shared costs by the number of items." },
  { title: "Choose a markup", description: "Many shops start at 100%, which doubles the cost. Go higher for your own designs and small runs, and lower for basics that many shops sell." },
  { title: "Check the price against the market", description: "Look at what similar items sell for. If your price is far above them, lower your cost or explain what makes yours better." },
];

const faq: FaqItem[] = [
  {
    question: "How do you calculate markup on clothing?",
    answer: `Take the selling price, subtract your cost, divide by your cost and multiply by 100. A shirt that cost ${usd(keystone.cost)} and sells for ${usd(keystone.price)} has a markup of (${keystone.price} − ${keystone.cost}) ÷ ${keystone.cost} × 100 = ${keystone.markupPercent}%.`,
  },
  {
    question: "What is the markup on clothing?",
    answer:
      "There is no single official number, because it changes with the type of shop and the item. The traditional starting rule in clothing retail is keystone pricing, a 100% markup that doubles the cost. Brands that design their own clothes often go higher, and discount shops go lower.",
  },
  {
    question: "What is the difference between markup and margin?",
    answer: `Both use the same profit. Markup divides it by your cost, and margin divides it by the selling price. A ${usd(keystone.cost)} item sold for ${usd(keystone.price)} has a ${keystone.markupPercent}% markup and a ${keystone.marginPercent}% margin.`,
  },
  {
    question: "What is keystone pricing?",
    answer: `Keystone pricing means selling an item for twice what it cost you. That is a 100% markup and a 50% margin. An item that cost ${usd(keystone.cost)} sells for ${usd(keystone.price)}.`,
  },
  {
    question: "How do I get the retail price from the wholesale price?",
    answer: `Multiply the wholesale price by 1 plus your markup. With a 100% markup that is wholesale × 2. With a 50% markup it is wholesale × 1.5, so a ${usd(half.cost)} item sells for ${usd(half.price)}.`,
  },
  {
    question: "Is a 50% markup good for clothing?",
    answer: `A 50% markup gives a ${half.marginPercent}% margin: you keep ${usd(half.profit)} from a ${usd(half.price)} sale. Whether that is enough depends on your other costs, such as rent, ads, returns and discounts. Many clothing shops need more than that to cover them.`,
  },
  { question: "Do you save my numbers?", answer: "No. Everything is worked out in your browser, and nothing is sent to us." },
];

export default function ClothingMarkupCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free tool for stores"
        title="Clothing markup calculator"
        description="Type what an item cost you and choose a markup to get the selling price. Or type your price to see your markup and profit margin. No sign-up."
        breadcrumbs={[{ name: "Clothing Markup Calculator", path: routes.clothingMarkupCalculator }]}
      />

      <Section spacing="compact" ariaLabelledBy="markup-tool-title">
        <h2 id="markup-tool-title" className="sr-only">
          Work out a selling price or a markup
        </h2>
        <MarkupCalculator />
        <HonestyNote className="mt-6" title="What this does not include">
          The result is your profit on one item before rent, ads, staff, returns and discounts. Sales tax and VAT are not included either. A price can look good here and
          still lose money once those are counted.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="markup-formula-title" containerSize="narrow">
        <SectionHeading id="markup-formula-title" eyebrow="The formulas" title="How to calculate markup on clothing" />
        <p className="mt-6 rounded-xl border border-line bg-white p-5 text-lg font-semibold text-ink">
          Selling price = cost × (1 + markup ÷ 100)
          <br />
          Markup = (price − cost) ÷ cost × 100
          <br />
          Margin = (price − cost) ÷ price × 100
        </p>
        <p className="mt-6 text-base leading-relaxed text-muted">
          Say a shirt cost you {usd(keystone.cost)}. With a {keystone.markupPercent}% markup the price is {usd(keystone.cost)} × 2 ={" "}
          <strong className="text-ink">{usd(keystone.price)}</strong>. You keep {usd(keystone.profit)}, which is a {keystone.marginPercent}% margin. If shipping and tags add{" "}
          {usd(4)} to each shirt, your real cost is {usd(withExtras.cost)}, and the same markup gives <strong className="text-ink">{usd(withExtras.price)}</strong>. Leaving
          those extras out is the most common pricing mistake.
        </p>
      </Section>

      <Section ariaLabelledBy="markup-chart-title" containerSize="narrow">
        <SectionHeading
          id="markup-chart-title"
          eyebrow="Chart"
          title="Markup vs margin chart"
          description={`The same profit looks different as a markup and as a margin. The last two columns use an item that cost ${usd(20)}.`}
        />
        <CompareTable className="mt-8" caption="Markup and the margin it gives, with the price of a $20 item" head={["Markup", "Margin", "Selling price", "Profit"]} rows={chart} />
        <p className="mt-4 text-sm text-muted">A markup can be over 100%. A margin cannot, because you can never keep more than the whole price.</p>
      </Section>

      <Section tone="surface" ariaLabelledBy="markup-steps-title">
        <SectionHeading id="markup-steps-title" eyebrow="Three steps" title="How to price a clothing item" />
        <StepList steps={steps} className="mt-10" />
        <p className="mt-8 text-[15px] leading-relaxed text-muted sm:text-base">
          Returns eat into your margin too. See what they cost you with the{" "}
          <a href={routes.returnRateCalculator} className={link}>
            return rate calculator
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="markup-faq-title" containerSize="narrow">
        <SectionHeading id="markup-faq-title" title="Questions about clothing markup" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Help shoppers say yes at your price"
        description="Let them see your clothes on their own photo. The try-on button is free for stores in early access."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "See the demo store", href: routes.demoStore }}
      />
    </>
  );
}
