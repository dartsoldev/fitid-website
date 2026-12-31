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
 * Every GenLook fact here was read on its own website and Shopify App Store listing on
 * the date below. Check them again before you change the date.
 */
const READ_ON = "December 29, 2026";

export const metadata: Metadata = createMetadata({
  title: "GenLook Alternative: Prices and Features",
  description:
    "GenLook vs Tryonclick for clothing stores: prices at 100, 300 and 1,000 try-ons, features, privacy and platforms. Including when GenLook is the better pick.",
  path: routes.compareGenlook,
  keywords: ["genlook", "genlook alternative", "genlook vs tryonclick", "genlook pricing", "genlook virtual try on"],
});

const link = "text-primary-500 underline underline-offset-2";

const features = [
  ["Cost today", "Free plan with 10 try-ons a month, then from $19.99", "Free in early access, with no monthly limit for your store"],
  ["How you install it", "An app from the Shopify App Store or WooCommerce", "One line of code in your product template"],
  ["Where it works", "Shopify, WooCommerce, more platforms and an API", "Any website where you can paste code"],
  ["Products", "Clothes, glasses, jewelry, hats and wigs", "Clothes only"],
  ["Size help", "AI size assistant (beta), from the $29 plan", "Size from your own chart, included"],
  ["Sales tracking", "Yes, sales made after a try-on", "Not yet. The dashboard counts try-ons"],
  ["Shopper emails", "Yes, from the $19.99 plan", "Not yet"],
  ["Live camera try-on", "Yes, on some stores", "No, pictures only"],
  ["Time for one picture", "About 8 seconds, it says", "Under a minute"],
  ["Shopper photos", "Deleted after 7 days, not used to train AI", "Removed within 7 days, not used to train AI"],
  ["Reviews", "5.0 from 42 reviews on Shopify", "None yet. We are new"],
];

const genlookPrices = ["$19.99, then $0.17 each", "$29.00, then $0.12 each", "$79.00, then $0.08 each"];

const test: Step[] = [
  { title: "Pick five products", description: "Take your best sellers, and add one hard item such as a pattern or a long dress." },
  { title: "Try both with the same photo", description: "Use the free plan of each tool, the same person and the same product pictures. Do it on a phone, because that is what most shoppers use." },
  { title: "Look at the clothes, not the face", description: "Check the color, the length, the print and the neckline. Would you be happy if a customer ordered from this picture?" },
  { title: "Keep one", description: "Two try-on buttons on one page confuse shoppers. Remove the line or the app you did not choose." },
];

const faq: FaqItem[] = [
  {
    question: "What is GenLook?",
    answer: "GenLook is an AI virtual try-on app for online stores, made by a company in Lyon, France. Shoppers add a photo and see a product on themselves. It launched on the Shopify App Store in September 2025.",
  },
  {
    question: "How much does GenLook cost?",
    answer: `On ${READ_ON}, its Shopify listing showed a free plan with 10 try-ons a month, $19.99 for 100, $29 for 300 and $79 for 1,000. Extra try-ons cost $0.17, $0.12 or $0.08 each, depending on the plan.`,
  },
  {
    question: "Is there a free GenLook alternative?",
    answer: `Tryonclick is free for stores during early access. With a free store key, each shopper gets ${TRYON_STORE_PER_DAY} try-ons a day on your store. Paid plans are planned, but nothing is charged today.`,
  },
  {
    question: "Does Tryonclick have a Shopify app?",
    answer: "Not yet. It works on Shopify today with one line of code that you paste into your product template. A one-click app is planned. If you want to install from the Shopify App Store, GenLook is ready now.",
  },
  {
    question: "Can I move from GenLook to Tryonclick?",
    answer: "Yes. Test our button on one product first. When you are happy, add the line to your main product template and remove the GenLook app in your Shopify admin. Check when your GenLook billing month ends before you remove it.",
  },
  {
    question: "Which one makes better pictures?",
    answer: "We make one of them, so do not take our word for it. The result depends on your product photos too. Run the same five products through both free plans and compare.",
  },
];

export default function CompareGenlookPage() {
  const plans = storePlans();
  const prices = PAID_PLAN_IDS.map((id, index) => {
    const plan = plans[id];
    return [
      `${plan.monthlyTryOns?.toLocaleString("en-US")} a month`,
      genlookPrices[index],
      `${formatMoney(plan.priceCents)}, then $${(plan.extraCents / 100).toFixed(2)} each`,
    ];
  });

  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Compare"
        title="GenLook alternative: GenLook vs Tryonclick"
        description="Both let shoppers see your clothes on their own photo. GenLook has more features and a Shopify app. Tryonclick is free in early access and works on any website with one line of code."
        breadcrumbs={[
          { name: "For Business", path: routes.business },
          { name: "GenLook vs Tryonclick", path: routes.compareGenlook },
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
            <h3 className="text-lg font-semibold text-ink">Choose GenLook if</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>you want a Shopify app with reviews from other stores</li>
              <li>you sell glasses, jewelry, hats or wigs</li>
              <li>you need to see which sales came after a try-on today</li>
              <li>you want to collect shopper emails inside the try-on</li>
            </ul>
          </div>
          <div className="rounded-xl border border-primary-500 bg-primary-50/60 p-6">
            <h3 className="text-lg font-semibold text-ink">Choose Tryonclick if</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>you sell clothes and want to start without paying</li>
              <li>10 free try-ons a month is too few to test with real shoppers</li>
              <li>your website is custom built, and you want one line of code instead of an API</li>
              <li>you want a size suggestion from your own chart, without a higher plan</li>
            </ul>
          </div>
        </div>
        <HonestyNote className="mt-6" title="We make Tryonclick">
          So read this page with that in mind. The GenLook facts come from{" "}
          <a href="https://genlook.app/" className={link}>
            its website
          </a>{" "}
          and its{" "}
          <a href="https://apps.shopify.com/genlook-virtual-try-on" className={link}>
            Shopify App Store page
          </a>
          , read on {READ_ON}. We are not connected with GenLook, and we have not compared the picture quality here.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="features-title">
        <SectionHeading id="features-title" eyebrow="Side by side" title="Features compared" />
        <CompareTable className="mt-8" caption="GenLook and Tryonclick features" head={["", "GenLook", "Tryonclick"]} rows={features} />
      </Section>

      <Section ariaLabelledBy="prices-title" containerSize="narrow">
        <SectionHeading
          id="prices-title"
          eyebrow="Prices"
          title="GenLook pricing next to ours"
          description="Tryonclick is free today. The prices in the last column are planned and not on sale yet, so you can see what comes later."
        />
        <CompareTable className="mt-8" caption="Monthly prices" head={["Try-ons", "GenLook today", "Tryonclick planned"]} rows={prices} />
        <p className="mt-4 text-[15px] text-muted">
          Want more tools in the list? See{" "}
          <a href={routes.blogPost("how-much-does-virtual-try-on-cost")} className={link}>
            what six try-on apps cost
          </a>{" "}
          or{" "}
          <a href={routes.compareAntla} className={link}>
            Antla vs Tryonclick
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="test-title">
        <SectionHeading id="test-title" eyebrow="Do not guess" title="Test both in 20 minutes" />
        <StepList steps={test} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="genlook-faq-title" containerSize="narrow">
        <SectionHeading id="genlook-faq-title" title="Questions about GenLook and Tryonclick" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.software} tone="surface" />

      <CtaBand
        title="See it on your own store"
        description="One line of code, your own product photos, and free in early access."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "All try-on software", href: routes.tryOnSoftware }}
      />
    </>
  );
}
