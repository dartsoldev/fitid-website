import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { PAID_PLAN_IDS, storePlans } from "@/lib/stores/rules";
import { calculateRoi, DEFAULT_USE_PERCENT, PICTURES_PER_SHOPPER } from "@/lib/tools/try-on-roi";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { TryOnRoiCalculator } from "@/components/tools/TryOnRoiCalculator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Virtual Try-On ROI Calculator: Free",
  description:
    "See how many extra orders a virtual try-on tool needs to pay for itself in your store, and what your own guess is worth each month. Free, no sign-up.",
  path: routes.tryOnRoiCalculator,
  keywords: ["virtual try-on roi calculator", "virtual try on roi", "is virtual try-on worth it", "virtual try-on cost", "virtual fitting room roi"],
});

const link = "text-primary-500 underline underline-offset-2";
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });
const num = (n: number) => n.toLocaleString("en-US");

/** The worked example and the tables are calculated, so the page and the tool always agree. */
const example = { visitors: 5000, orders: 150, orderValue: 60, marginPercent: 40, usePercent: DEFAULT_USE_PERCENT };
const plans = storePlans();
const paidPlans = PAID_PLAN_IDS.map((id) => plans[id]);
const base = calculateRoi(example, paidPlans);
const withGuess = calculateRoi({ ...example, extraOrdersPercent: 2 }, paidPlans);
const guess = withGuess.guess!;

const sizes = [1000, 5000, 15000, 50000].map((visitors) => {
  const r = calculateRoi({ ...example, visitors }, paidPlans);
  return [`${num(visitors)} visits`, num(r.tryOns), `${r.plan!.name}, ${usd(r.cost)}`, `${r.breakEvenOrders} ${r.breakEvenOrders === 1 ? "order" : "orders"}`];
});

const planRows = PAID_PLAN_IDS.map((id) => [plans[id].name, `${usd(plans[id].priceCents / 100)} a month`, `${num(plans[id].monthlyTryOns ?? 0)} try-ons`, `${usd(plans[id].extraCents / 100)} each`]);

const steps: Step[] = [
  { title: "Write down last month", description: "Orders, product page visits, average order value and return rate. This is what you compare against." },
  { title: "Turn try-on on for 30 days", description: "Put it on your best sellers first. Change nothing else in those weeks: no sale, no new ads, no new prices." },
  { title: "Compare, then put real numbers in", description: "Count the orders that came after a try-on. Type your real numbers into the calculator in place of the guesses." },
];

const faq: FaqItem[] = [
  {
    question: "How do you calculate the ROI of virtual try-on?",
    answer: `Add the profit from extra orders to the money saved on returns, take away what the tool costs, then divide by that cost and multiply by 100. For example, ${usd(guess.extraProfit)} gained for a tool that costs ${usd(base.cost)} is an ROI of ${guess.roiPercent}%.`,
  },
  {
    question: "How many extra orders does a try-on tool need to pay for itself?",
    answer: `Divide the monthly price of the tool by your profit on one order, and round up. A store with a ${usd(example.orderValue)} average order and a ${example.marginPercent}% margin keeps ${usd(base.profitPerOrder)} an order, so a ${usd(base.cost)} tool needs ${base.breakEvenOrders} extra order a month.`,
  },
  {
    question: "Does virtual try-on increase sales?",
    answer:
      "It can, but nobody can promise a number for your store. Most figures you see online come from companies that sell try-on tools, measured on their own customers. Measure your own store for 30 days and use that.",
  },
  {
    question: "Does virtual try-on reduce returns?",
    answer:
      "It may reduce returns for 'it did not suit me'. It does not check the size, so it will not fix returns for fit. Leave the returns boxes empty if you are not sure, and the calculator will count extra orders only.",
  },
  {
    question: "How many shoppers use a try-on button?",
    answer: `It depends on the store and where the button sits. The calculator starts at ${DEFAULT_USE_PERCENT}% of product page visitors, with ${PICTURES_PER_SHOPPER} pictures each, as a planning guess. Change it as soon as you have your own number.`,
  },
  {
    question: "How much does virtual try-on cost?",
    answer: `Tryonclick is free for stores in early access. The planned plans are ${PAID_PLAN_IDS.map((id) => `${plans[id].name} at ${usd(plans[id].priceCents / 100)} a month for ${num(plans[id].monthlyTryOns ?? 0)} try-ons`).join(", ")}. To check another tool, type its monthly price into the calculator.`,
  },
  { question: "Do you save my store's numbers?", answer: "No. Everything is worked out in your browser, and nothing is sent to us." },
];

export default function TryOnRoiCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free tool for stores"
        title="Virtual try-on ROI calculator"
        description="Type four numbers from your store. See how many extra orders a try-on tool needs to pay for itself, and what your own guess would be worth each month. No sign-up."
        breadcrumbs={[{ name: "Try-On ROI Calculator", path: routes.tryOnRoiCalculator }]}
      />

      <Section spacing="compact" ariaLabelledBy="roi-tool-title">
        <h2 id="roi-tool-title" className="sr-only">
          Work out the ROI of virtual try-on for your store
        </h2>
        <TryOnRoiCalculator plans={paidPlans} />
        <HonestyNote className="mt-6" title="This calculator does not promise a result">
          Many ROI calculators fill in a big sales increase for you. This one does not, because nobody knows that number for your store before you test. It shows the point
          where the tool pays for itself, and then the value of a guess that you type yourself.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="roi-formula-title" containerSize="narrow">
        <SectionHeading id="roi-formula-title" eyebrow="The formula" title="How to calculate virtual try-on ROI" />
        <p className="mt-6 rounded-xl border border-line bg-white p-5 text-lg font-semibold text-ink">ROI = (extra profit + money saved on returns − tool cost) ÷ tool cost × 100</p>
        <p className="mt-6 text-base leading-relaxed text-muted">
          Say your store has {num(example.visitors)} product page visits and {example.orders} orders a month, with a {usd(example.orderValue)} average order and a{" "}
          {example.marginPercent}% margin. You keep <strong className="text-ink">{usd(base.profitPerOrder)} on each order</strong>. If {DEFAULT_USE_PERCENT} in every 100 visitors
          try on {PICTURES_PER_SHOPPER} items, that is {num(base.tryOns)} try-ons, which fits the {base.plan!.name} plan at {usd(base.cost)} a month. So the tool pays for itself with{" "}
          <strong className="text-ink">
            {base.breakEvenOrders} extra {base.breakEvenOrders === 1 ? "order" : "orders"} a month
          </strong>
          .
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted">
          If you guess that try-on brings 2% more orders, that is {guess.extraOrders} orders and {usd(guess.extraProfit)} in profit. Take away {usd(base.cost)}, and you are{" "}
          {usd(guess.net)} ahead, an ROI of <strong className="text-ink">{guess.roiPercent}%</strong>. The guess is the weak part, which is why you should test it.
        </p>
      </Section>

      <Section ariaLabelledBy="roi-size-title" containerSize="narrow">
        <SectionHeading
          id="roi-size-title"
          eyebrow="By store size"
          title="Orders needed to cover the cost"
          description={`For a store that keeps ${usd(base.profitPerOrder)} on each order, with ${DEFAULT_USE_PERCENT}% of visitors trying on ${PICTURES_PER_SHOPPER} items, at Tryonclick's planned prices.`}
        />
        <CompareTable className="mt-8" caption="Extra orders a try-on tool needs each month, by store size" head={["Product page visits a month", "Try-ons", "Plan and cost", "To pay for itself"]} rows={sizes} />
      </Section>

      <Section tone="surface" ariaLabelledBy="roi-cost-title" containerSize="narrow">
        <SectionHeading id="roi-cost-title" eyebrow="The cost side" title="What the tool costs" description="The calculator picks the cheapest plan for your number of try-ons." />
        <CompareTable className="mt-8" caption="Tryonclick's planned store plans" head={["Plan", "Price", "Included", "Extra try-ons"]} rows={planRows} />
        <p className="mt-4 text-sm text-muted">
          These are planned prices. Nothing is charged today, because stores are free in early access. See the{" "}
          <a href={routes.pricing} className={link}>
            pricing page
          </a>{" "}
          for details. Checking another tool? Type its monthly price into the calculator.
        </p>
      </Section>

      <Section ariaLabelledBy="roi-test-title">
        <SectionHeading id="roi-test-title" eyebrow="Get a real number" title="How to measure it in 30 days" description="A guess is only a start. This is how you replace it with your own result." />
        <StepList steps={steps} className="mt-10" />
        <p className="mt-8 text-[15px] leading-relaxed text-muted sm:text-base">
          Do not know your return rate yet? Work it out with the{" "}
          <a href={routes.returnRateCalculator} className={link}>
            return rate calculator
          </a>{" "}
          first.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="roi-faq-title" containerSize="narrow">
        <SectionHeading id="roi-faq-title" title="Questions about try-on ROI" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <CtaBand
        title="Test it on your own store"
        description="Add a try-on button with one line of code. It is free in early access, so the test costs you nothing."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "See the demo store", href: routes.demoStore }}
      />
    </>
  );
}
