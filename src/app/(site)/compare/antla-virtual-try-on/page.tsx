import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { formatMoney } from "@/lib/billing/packs";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { PAID_PLAN_IDS, storePlans } from "@/lib/stores/rules";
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
 * Every Antla fact here was read on antla.io (pricing, FAQ, privacy policy) and its Shopify
 * App Store listing on the date below. Check them again before you change the date.
 */
const READ_ON = "December 31, 2026";

export const metadata: Metadata = createMetadata({
  title: "Antla Alternative: Prices and Features",
  description:
    "Antla vs Tryonclick for clothing stores: real cost at 100, 300 and 1,000 try-ons, live try-on limits, photo privacy, and when Antla is the better pick.",
  path: routes.compareAntla,
  keywords: ["antla", "antla alternative", "antla virtual try on", "antla pricing", "antla vs tryonclick"],
});

const link = "text-primary-500 underline underline-offset-2";

const features = [
  ["Cost today", "7-day free trial, then from $19.99 a month", "Free in early access, with no monthly limit for your store"],
  ["How you install it", "An app from the Shopify App Store", "One line of code in your product template"],
  ["Where it works", "Shopify only", "Any website where you can paste code, Shopify included"],
  ["Products", "Clothes, swimwear, jewelry and accessories", "Clothes only"],
  ["Live try-on", "Yes. It uses your monthly try-ons", "No, pictures only"],
  ["Size help", "Sits next to your own size chart", "Suggests a size from your own chart, included"],
  ["Discount after a try-on", "Yes, automatic", "Not yet"],
  ["Shopper emails", "Yes. Klaviyo from the $49.99 plan", "Not yet"],
  ["Numbers for the owner", "Try-ons, shares and top styles", "Try-ons in your dashboard"],
  ["Shopper photos", "Deleted within 72 hours", "Removed within 7 days, not used to train AI"],
  ["Reviews", "5.0 from 66 reviews on Shopify", "None yet. We are new"],
];

/** Cheapest way to reach 100, 300 and 1,000 try-ons on Antla's plans, extras included. */
const antlaCosts = ["$19.99", "$49.99", "$109.99"];
const antlaHow = ["Trend plan", "Runway plan, which gives you 500", "Runway plan and 500 extra at $0.12"];

const planFacts = [
  ["Trend", "$19.99", "100", "$0.16", "10"],
  ["Runway", "$49.99", "500", "$0.12", "6"],
  ["Unlimited Fashion", "$199.99", "2,000", "$0.10", "6"],
];

const test: Step[] = [
  { title: "Start with the free one", description: "Add Tryonclick to one product and let real shoppers use it for a week. It costs nothing, so your Antla trial days are not running yet." },
  { title: "Then start Antla's trial", description: "You have 7 days, so choose a normal week and not a holiday. Write the end date in your calendar on day one." },
  { title: "Use the same five products", description: "Take three best sellers, one pattern and one long dress. Use the same person and the same phone for both tools." },
  { title: "Compare three things", description: "Are the clothes right? How many shoppers pressed the button? What would that number cost you in a month?" },
];

const faq: FaqItem[] = [
  {
    question: "What is Antla?",
    answer: "Antla is an AI virtual try-on app for Shopify stores, made by a company in Tel Aviv, Israel. Shoppers upload a photo on the product page and see themselves in the item. It has been in the Shopify App Store since August 2024.",
  },
  {
    question: "How much does Antla cost?",
    answer: `On ${READ_ON}, Antla showed three plans: $19.99 a month for 100 try-ons, $49.99 for 500 and $199.99 for 2,000. Extra try-ons cost $0.16, $0.12 or $0.10 each, depending on the plan.`,
  },
  {
    question: "Does Antla have a free plan?",
    answer: "No. It has a 7-day free trial on every plan. If you need more time to test, GenLook has a small free plan, and Tryonclick is free for stores during early access.",
  },
  {
    question: "Is Antla's Unlimited Fashion plan really unlimited?",
    answer: "Not in the way the name sounds. It includes 2,000 try-ons a month, and each one after that costs $0.10. You can add as many as you want, but you pay for them.",
  },
  {
    question: "Does Antla work with WooCommerce or Wix?",
    answer: "No. Antla says it is for Shopify only. Tryonclick works on any website where you can paste one line of code, and that includes WooCommerce.",
  },
  {
    question: "Is there a free Antla alternative?",
    answer: `Tryonclick is free for stores during early access. With a free store key, each shopper gets ${TRYON_STORE_PER_DAY} try-ons a day on your store. Paid plans are planned, but nothing is charged today.`,
  },
];

export default function CompareAntlaPage() {
  const plans = storePlans();
  const prices = PAID_PLAN_IDS.map((id, index) => {
    const plan = plans[id];
    return [`${plan.monthlyTryOns?.toLocaleString("en-US")} a month`, antlaCosts[index], antlaHow[index], formatMoney(plan.priceCents)];
  });

  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Compare"
        title="Antla alternative: Antla vs Tryonclick"
        description="Both show your clothes on the shopper's own photo. Antla is an established Shopify app with live try-on and many reviews. Tryonclick is free in early access and works on any website."
        breadcrumbs={[
          { name: "For Business", path: routes.business },
          { name: "Antla vs Tryonclick", path: routes.compareAntla },
        ]}
        actions={
          <>
            <Button href={routes.install} size="lg" icon={<ArrowRight className="size-4" />}>
              Try Tryonclick free
            </Button>
            <Button href={routes.demoStore} size="lg" variant="secondary">
              See the demo store
            </Button>
          </>
        }
      />

      <Section spacing="compact" ariaLabelledBy="pick-title">
        <SectionHeading id="pick-title" title="The short answer" />
        <div className="mt-8 grid gap-4 sm:gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-6">
            <h3 className="text-lg font-semibold text-ink">Choose Antla if</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>you are on Shopify and want an app that many stores have reviewed</li>
              <li>you want a live try-on as well as pictures</li>
              <li>you want to give a discount or collect an email after a try-on</li>
              <li>you also sell jewelry or accessories</li>
            </ul>
          </div>
          <div className="rounded-xl border border-primary-500 bg-primary-50/60 p-6">
            <h3 className="text-lg font-semibold text-ink">Choose Tryonclick if</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>you sell clothes and want to start without paying</li>
              <li>7 days is too short for you to test with real shoppers</li>
              <li>your store is on WooCommerce or a custom website</li>
              <li>you want a size suggestion from your own chart with the picture</li>
            </ul>
          </div>
        </div>
        <HonestyNote className="mt-6" title="We make Tryonclick">
          So read this page with that in mind. The Antla facts come from{" "}
          <a href="https://antla.io/pricing" className={link}>
            its price page
          </a>
          , its{" "}
          <a href="https://www.antla.io/privacy-policy" className={link}>
            privacy policy
          </a>{" "}
          and its{" "}
          <a href="https://apps.shopify.com/antla" className={link}>
            Shopify App Store page
          </a>
          , read on {READ_ON}. We are not connected with Antla, and we have not compared the picture quality here.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="features-title">
        <SectionHeading id="features-title" eyebrow="Side by side" title="Features compared" />
        <CompareTable className="mt-8" caption="Antla and Tryonclick features" head={["", "Antla", "Tryonclick"]} rows={features} />
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          On photos, Antla is faster than we are: it says try-on images are deleted within 72 hours, and we remove them within 7 days.
        </p>
      </Section>

      <Section ariaLabelledBy="prices-title" containerSize="narrow">
        <SectionHeading
          id="prices-title"
          eyebrow="Prices"
          title="What Antla really costs a month"
          description="This is the cheapest way to reach each number, with extra try-ons included. Tryonclick is free today. The last column is planned and not on sale yet."
        />
        <CompareTable className="mt-8" caption="Monthly cost" head={["Try-ons", "Antla today", "How", "Tryonclick planned"]} rows={prices} />
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          Not sure how many try-ons you need? Our guide to{" "}
          <a href={routes.blogPost("how-much-does-virtual-try-on-cost")} className={link}>
            virtual try-on costs
          </a>{" "}
          shows how to work it out from your visitors.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="limits-title" containerSize="narrow">
        <SectionHeading id="limits-title" eyebrow="Before you choose a plan" title="Two things to know about Antla's plans" />
        <CompareTable
          className="mt-8"
          caption="Antla's plans"
          head={["Plan", "A month", "Try-ons included", "Each extra", "Try-ons used by 10 seconds of live try-on"]}
          rows={planFacts}
        />
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
          <p>
            <strong className="text-ink">Live try-on uses your allowance quickly.</strong> On the Trend plan, 10 seconds counts as 10 try-ons. So 100 try-ons are gone after ten shoppers who each use it for 10 seconds. If you want live try-on, look at the
            Runway plan first.
          </p>
          <p>
            <strong className="text-ink">&ldquo;Unlimited Fashion&rdquo; has a number in it.</strong> It includes 2,000 try-ons, and then each one costs $0.10. That is a fair price for a busy store. Just do not read the name as &ldquo;no extra
            cost&rdquo;.
          </p>
          <p>
            Antla&apos;s home page also promises 35% higher conversions and fewer returns. We did not find the study behind those numbers there. Our own page on{" "}
            <a href={routes.blogPost("does-virtual-try-on-reduce-returns")} className={link}>
              what the evidence says
            </a>{" "}
            explains why we do not promise a number either.
          </p>
        </div>
      </Section>

      <Section ariaLabelledBy="test-title">
        <SectionHeading id="test-title" eyebrow="Do not guess" title="How to test both without wasting the trial" />
        <StepList steps={test} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="antla-faq-title" containerSize="narrow">
        <SectionHeading id="antla-faq-title" title="Questions about Antla and Tryonclick" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
        <p className="mt-8 text-[15px] leading-relaxed text-muted">
          Still comparing? See{" "}
          <a href={routes.compareGenlook} className={link}>
            GenLook vs Tryonclick
          </a>{" "}
          or the{" "}
          <a href={routes.blogPost("best-virtual-try-on-app-for-shopify")} className={link}>
            8 best try-on apps for Shopify
          </a>
          .
        </p>
      </Section>

      <RelatedReading items={relatedReading.software} />

      <CtaBand
        title="See it on your own store"
        description="One line of code, your own product photos, and free in early access."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "All try-on software", href: routes.tryOnSoftware }}
      />
    </>
  );
}
