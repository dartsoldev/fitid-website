import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Every FASHN fact here was read on fashn.ai, docs.fashn.ai and help.fashn.ai on the
 * date below. Check them again before you change the date.
 */
const READ_ON = "December 29, 2026";
/** US dollars for one FASHN API credit. */
const API_CREDIT = 0.075;

export const metadata: Metadata = createMetadata({
  title: "FASHN AI Pricing 2026 and an Alternative",
  description:
    "FASHN AI pricing in plain words: app plans, API credits and what 100, 300 or 1,000 try-ons cost. Plus a free alternative for stores with no developer.",
  path: routes.compareFashn,
  keywords: ["fashn ai pricing", "fashn ai", "fashn api pricing", "fashn ai alternative", "fashn virtual try on"],
});

const link = "text-primary-500 underline underline-offset-2";
const body = "text-base leading-relaxed text-muted";
const usd = (amount: number) => amount.toLocaleString("en-US", { style: "currency", currency: "USD" });

/** Monthly price, yearly price and credits a month, from the FASHN pricing page. */
const appPlans = [
  { name: "Basic", month: 19, year: 190, credits: 250, team: "2 people" },
  { name: "Pro", month: 49, year: 490, credits: 1125, team: "5 people" },
  { name: "Agency", month: 99, year: 990, credits: 2250, team: "10 people" },
].map((plan) => [
  plan.name,
  `$${plan.month}`,
  `$${plan.year}`,
  plan.credits.toLocaleString("en-US"),
  `About ${((plan.month / plan.credits) * 100).toFixed(1)}¢`,
  plan.team,
]);

const apiCosts = [100, 300, 1000, 5000].map((count) => [
  `${count.toLocaleString("en-US")} try-ons`,
  usd(count * API_CREDIT),
  usd(count * API_CREDIT * 2),
  usd(count * API_CREDIT * 3),
]);

const differences = [
  ["What you get", "An API. Your developer builds the button, the photo upload and the privacy text", "The finished button, on your product page"],
  ["Who sets it up", "A developer or an agency", "You. Copy and paste one line of code"],
  ["Cost today", "7.5¢ a credit, $7.50 minimum, no free API credits", "Free for stores in early access"],
  ["Products", "Clothes, and also shoes, bags, hats and jewelry with Try-On Max", "Clothes only"],
  ["Size help", "Not included. FASHN suggests adding your size guide", "Size from your own chart, included"],
  ["Photos and videos for your catalog", "Yes. AI models, backgrounds and short videos", "No"],
  ["How it looks on your site", "Any design you can build", "Our button and window, with your text and color"],
  ["Speed", "Try-On Max: about 10 seconds at the fastest setting, about 55 at the highest", "Under a minute"],
  ["Training AI on your content", "No, unless you agree to it", "No"],
];

const choose: Step[] = [
  { title: "Do you have a developer?", description: "If not, an API will not help you by itself. Use a ready-made button or an app for your store." },
  { title: "Do you need catalog photos, or try-on for shoppers?", description: "To put your clothes on AI models, look at the FASHN app plans. To let shoppers see clothes on themselves, you need try-on for shoppers." },
  { title: "How many try-ons will you have?", description: "Multiply them by the credit price above, and add the hours your developer needs to build it and look after it." },
  { title: "Test before you build", description: "Try five of your own products in both tools. Look at the color, the print and the length." },
];

const faq: FaqItem[] = [
  {
    question: "How much does FASHN AI cost?",
    answer: `On ${READ_ON}, the FASHN app cost $19, $49 or $99 a month, or $190, $490 or $990 a year. The API is separate: $0.075 per credit, with a minimum purchase of $7.50 for 100 credits.`,
  },
  {
    question: "How much is one virtual try-on with FASHN?",
    answer: "One credit, or 7.5 cents, with the v1.6 try-on model or a 1K picture from its Agent API. Try-On Max uses 1 to 3 credits, so 7.5 to 22.5 cents, depending on quality and size. Failed pictures are not charged.",
  },
  {
    question: "Is FASHN AI free?",
    answer: "New app accounts get 10 free credits. There are no free credits for the API. Its purchases cannot be refunded, so start with the smallest one.",
  },
  {
    question: "Can I use FASHN app credits for the API?",
    answer: "No. FASHN says API credits are separate from app credits. If you want both the app and the API, you pay for both.",
  },
  {
    question: "Does FASHN have a button I can add to my Shopify store?",
    answer: "FASHN says that your developer or agency connects its API to your Shopify or WooCommerce store. We did not find a ready-made store button on its website. Tryonclick gives you the button, with one line of code.",
  },
  {
    question: "What is a FASHN AI alternative for a small clothing store?",
    answer: `If you want try-on for your shoppers and have no developer, use a tool with a ready-made button. Tryonclick is one of them. It is free in early access, and each shopper gets ${TRYON_STORE_PER_DAY} try-ons a day with a free store key.`,
  },
  {
    question: "Does Tryonclick have an API too?",
    answer: "Yes, in beta. Test keys are free and return a sample picture. FASHN has more features and higher limits today, so for a large custom project, compare both.",
  },
];

export default function CompareFashnPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Prices and comparison"
        title="FASHN AI pricing, and an alternative for stores"
        description="FASHN sells credits for its app and its API. Here is what they really cost, and what to use if you want a try-on button but have no developer."
        breadcrumbs={[
          { name: "For Business", path: routes.business },
          { name: "FASHN AI Pricing", path: routes.compareFashn },
        ]}
        actions={
          <>
            <Button href={routes.install} size="lg" icon={<ArrowRight className="size-4" />}>
              Get the ready-made button
            </Button>
            <Button href={routes.demoStore} size="lg" variant="secondary">
              See the demo store
            </Button>
          </>
        }
      />

      <Section spacing="compact" ariaLabelledBy="answer-title" containerSize="narrow">
        <SectionHeading id="answer-title" title="The short answer" />
        <p className={`mt-6 ${body}`}>
          FASHN has two separate prices. The <strong className="text-ink">app</strong>, for making product photos, starts at $19 a month. The{" "}
          <strong className="text-ink">API</strong>, for developers, costs <strong className="text-ink">7.5 cents a credit</strong>. One simple try-on uses one credit, so
          1,000 try-ons cost $75.
        </p>
        <p className={`mt-4 ${body}`}>
          The API gives you pictures, not a store button. If nobody on your team writes code, a ready-made button is the faster way.
        </p>
        <HonestyNote className="mt-6" title="We make Tryonclick">
          So read this page with that in mind. The FASHN facts come from its{" "}
          <a href="https://fashn.ai/pricing" className={link}>
            pricing page
          </a>{" "}
          and{" "}
          <a href="https://help.fashn.ai/plans-and-pricing/api-pricing" className={link}>
            help center
          </a>
          , read on {READ_ON}. We are not connected with FASHN, and we have not compared the picture quality here.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="api-title" containerSize="narrow">
        <SectionHeading
          id="api-title"
          eyebrow="For developers"
          title="FASHN API pricing: what your try-ons would cost"
          description="There is no monthly fee. The same try-on can cost 1, 2 or 3 credits, depending on the picture quality and size you ask for."
        />
        <CompareTable className="mt-8" caption="FASHN API cost by number of try-ons" head={["In one month", "1 credit each", "2 credits each", "3 credits each"]} rows={apiCosts} />
        <ul className="mt-6 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
          <li>The smallest purchase is 100 credits for $7.50. Credits stop working 12 months after you buy them.</li>
          <li>The Agent API and Try-On Max start at 1 credit for a normal (1K) picture. The highest settings cost up to 3.</li>
          <li>FASHN calls its v1.6 try-on a legacy model. It still works, but new projects are told to use the Agent API.</li>
          <li>Your developer&apos;s time is not in this table. For a small store it can cost more than the credits.</li>
        </ul>
      </Section>

      <Section ariaLabelledBy="app-title">
        <SectionHeading
          id="app-title"
          eyebrow="For product photos"
          title="FASHN app plans"
          description="The app makes photos and short videos of AI models wearing your clothes. It does not put a try-on button on your store."
        />
        <CompareTable className="mt-8" caption="FASHN app plans" head={["Plan", "Monthly", "Paid yearly", "Credits a month", "One credit", "Team"]} rows={appPlans} />
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          The pricing page first shows $16, $41 and $83. Those are the monthly amounts if you pay for a full year. A picture starts at 1 credit, and a 5-second video
          starts at 5. Unused credits carry over, up to 3 months&apos; worth.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="difference-title">
        <SectionHeading id="difference-title" eyebrow="Side by side" title="FASHN or Tryonclick?" description="FASHN is the engine, and you build the car. Tryonclick is a small car that is ready to drive." />
        <CompareTable className="mt-8" caption="FASHN and Tryonclick compared" head={["", "FASHN API", "Tryonclick"]} rows={differences} />
        <div className="mt-8 grid gap-4 sm:gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-6">
            <h3 className="text-lg font-semibold text-ink">Choose FASHN if</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>you have a developer and want your own design</li>
              <li>you need photos or videos of AI models for your catalog</li>
              <li>you sell shoes, bags, hats or jewelry</li>
              <li>you are building an app, not only a store</li>
            </ul>
          </div>
          <div className="rounded-xl border border-primary-500 bg-primary-50/60 p-6">
            <h3 className="text-lg font-semibold text-ink">Choose Tryonclick if</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>you sell clothes and have no developer</li>
              <li>you want the button on your store today</li>
              <li>you want to test with real shoppers before you pay</li>
              <li>you want a size suggestion next to the picture</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section ariaLabelledBy="choose-title">
        <SectionHeading id="choose-title" eyebrow="Decide" title="4 questions before you spend money" />
        <StepList steps={choose} className="mt-10" />
        <p className="mt-6 text-[15px] text-muted">
          Looking at more tools? See{" "}
          <a href={routes.tryOnSoftware} className={link}>
            6 try-on tools with real prices
          </a>{" "}
          or{" "}
          <a href={routes.compareGenlook} className={link}>
            GenLook vs Tryonclick
          </a>
          . Developers can read{" "}
          <a href={routes.developers} className={link}>
            our own API guide
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="fashn-faq-title" containerSize="narrow">
        <SectionHeading id="fashn-faq-title" title="Questions about FASHN AI pricing" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.software} />

      <CtaBand
        title="No developer? You can still add try-on today"
        description="Copy one line of code, paste it in your product page, and test it on your phone. Free in early access."
        primary={{ label: "Get the button", href: routes.install }}
        secondary={{ label: "Talk to us", href: routes.contact }}
      />
    </>
  );
}
