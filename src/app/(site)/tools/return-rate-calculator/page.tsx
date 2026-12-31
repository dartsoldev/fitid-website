import Link from "next/link";
import type { Metadata } from "next";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { ReturnRateCalculator } from "@/components/tools/ReturnRateCalculator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Return Rate Calculator for Online Stores: Free",
  description:
    "Work out your store's return rate and what returns cost you each month. See the formula, real clothing averages and what to fix first. Free, no sign-up.",
  path: routes.returnRateCalculator,
  keywords: ["return rate calculator", "ecommerce return rate calculator", "how to calculate return rate", "return rate formula", "cost of returns calculator"],
});

const link = "text-primary-500 underline underline-offset-2";

const mistakes: Step[] = [
  { title: "Counting too early", description: "If customers have 30 days to return, this month's orders are not finished yet. Use a month that ended at least 30 days ago." },
  { title: "Mixing orders and items", description: "One order can hold three items. Count orders and returned orders, or items and returned items. Never one of each." },
  { title: "One number for the whole store", description: "A 20% average can hide one dress at 45%. Work out the rate for each of your ten best sellers too." },
];

const averages = [
  ["All online shopping, US", "19.3%", <a key="nrf" className={link} href="https://nrf.com/media-center/press-releases/consumers-expected-to-return-nearly-850-billion-in-merchandise-in-2025">National Retail Federation, 2025 forecast</a>],
  ["Clothing bought online, US", "24.4%", <a key="core" className={link} href="https://coresight.com/research/the-true-cost-of-apparel-returns-alarming-return-rates-require-loss-minimization-solutions/">Coresight Research, 2023 survey of 100 brands</a>],
  ["Zalando, a large fashion store in Europe", "About 50% of items", <a key="zal" className={link} href="https://corporate.zalando.com/en/about-us/what-we-do/returns-zalando">Zalando</a>],
];

const reasons = [
  ["Too small or too big", "Your size chart", <a key="a" className={link} href={routes.sizeChartGenerator}>Make a clear chart</a>],
  ["It did not suit me", "Shoppers cannot see it on themselves", <a key="b" className={link} href={routes.tryOnSoftware}>Add a try-on button</a>],
  ["Not like the picture", "Photos or color", "Take a new photo in daylight and name the fabric"],
  ["Ordered two sizes to pick one", "They were not sure of the size", <a key="d" className={link} href={routes.sizeRecommendation}>Offer a size suggestion</a>],
  ["Arrived late or damaged", "Packing or shipping", "Talk to your carrier. A new product page will not help"],
];

const faq: FaqItem[] = [
  {
    question: "How do you calculate return rate?",
    answer: "Divide the number of returned orders by the number of orders, then multiply by 100. If you had 400 orders and 90 came back, your return rate is 90 ÷ 400 × 100 = 22.5%.",
  },
  {
    question: "What is a good return rate for an online clothing store?",
    answer: "There is no official number. A 2023 US survey found an average of 24.4% for clothing bought online, so a store clearly below that is doing better than those brands. The best comparison is your own rate three months ago.",
  },
  {
    question: "Do exchanges count as returns?",
    answer: "They cost you shipping and time, so count them, but keep them on their own line. An exchange keeps the sale and a refund does not.",
  },
  {
    question: "What should I put for the cost of one return?",
    answer: "Add the return label if you pay it, the packing, and the staff time to open, check and fold the item. If you lose the card fee on a refund, add that as well. Leave out the refund itself, because you get the product back.",
  },
  {
    question: "Why does the calculator use my product cost and not my price?",
    answer: "When an item cannot be sold again, you have lost what you paid for it. Using the full selling price would make returns look more expensive than they are.",
  },
  {
    question: "Does virtual try-on lower the return rate?",
    answer: "It may help with 'it did not suit me' returns. The evidence is mixed, and a try-on picture does not check the size. Write down your rate first, test for 30 days or more, then compare.",
  },
  { question: "Do you save my store's numbers?", answer: "No. Everything is worked out in your browser, and nothing is sent to us." },
];

export default function ReturnRateCalculatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free tool for stores"
        title="Return rate calculator"
        description="Two numbers give you your return rate. Three more show what returns really cost your store each month. No sign-up."
        breadcrumbs={[{ name: "Return Rate Calculator", path: routes.returnRateCalculator }]}
      />

      <Section spacing="compact" ariaLabelledBy="return-tool-title">
        <h2 id="return-tool-title" className="sr-only">
          Work out your return rate
        </h2>
        <ReturnRateCalculator />
      </Section>

      <Section tone="surface" ariaLabelledBy="formula-title" containerSize="narrow">
        <SectionHeading id="formula-title" eyebrow="The formula" title="How to calculate your return rate" />
        <p className="mt-6 rounded-xl border border-line bg-white p-5 text-lg font-semibold text-ink">Return rate = returned orders ÷ all orders × 100</p>
        <p className="mt-6 text-base leading-relaxed text-muted">
          Say you had 400 orders and 90 came back. 90 ÷ 400 × 100 = <strong className="text-ink">22.5%</strong>. Each return cost you $8 in shipping and time, so that is
          $720. If 20 in every 100 returned items cannot be sold again and each one cost you $15, you lose another $270. Those returns cost you{" "}
          <strong className="text-ink">$990 in one month</strong>, before you count the sales you lost.
        </p>
      </Section>

      <Section ariaLabelledBy="average-title" containerSize="narrow">
        <SectionHeading id="average-title" eyebrow="Compare" title="Average return rates you can check" description="Many websites copy return numbers without a source. These three come with one." />
        <CompareTable className="mt-8" caption="Average return rates" head={["Who", "Return rate", "Source"]} rows={averages} />
        <p className="mt-4 text-sm text-muted">The Coresight report was sponsored by a company that sells body scanning, so treat it as a guide. For shoes, electronics, beauty and more, see{" "}<Link className={link} href="/blog/average-ecommerce-return-rate">average return rates by category</Link>.</p>
      </Section>

      <Section tone="surface" ariaLabelledBy="mistakes-title">
        <SectionHeading id="mistakes-title" eyebrow="Before you trust the number" title="Three mistakes that give a wrong rate" />
        <StepList steps={mistakes} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="fix-title" containerSize="narrow">
        <SectionHeading id="fix-title" eyebrow="Next step" title="Find the reason, then fix that one" description="Ask every customer why they send an item back. Start with the reason you see most." />
        <CompareTable className="mt-8" caption="Return reasons and what to fix" head={["They say", "The problem is often", "What to do"]} rows={reasons} />
      </Section>

      <Section tone="surface" ariaLabelledBy="return-faq-title" containerSize="narrow">
        <SectionHeading id="return-faq-title" title="Questions about return rates" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.returns} />

      <CtaBand
        title="Let shoppers see it on themselves first"
        description="Add a try-on button to your store with one line of code. It is free in early access."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "See the demo store", href: routes.demoStore }}
      />
    </>
  );
}
