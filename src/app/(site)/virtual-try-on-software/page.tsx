import type { Metadata } from "next";
import { ArrowRight, Box, Camera, ChartColumn, Image as ImageIcon, Lock, Ruler, Smartphone, Wallet, Wrench } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";
import { tryOnConfigured } from "@/lib/tryon/server";
import type { FaqItem } from "@/types/product";
import { HomeTryOn } from "@/components/home/HomeTryOn";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Ratings and prices below were read on the Shopify App Store on this date. */
const READ_ON = "December 29, 2026";

export const metadata: Metadata = createMetadata({
  title: "Virtual Try-On Software for Clothing Stores",
  description:
    "Virtual try-on software for online clothing stores: the 3 types, real prices for 6 tools and what to check before you pay. Try ours free on your store.",
  path: routes.tryOnSoftware,
  keywords: ["virtual try on software", "virtual try-on software for clothing", "virtual fitting room software", "try on software for online store", "AI try on software"],
});

const link = "text-primary-500 underline underline-offset-2";

const types = [
  { icon: ImageIcon, title: "AI photo try-on", description: "The shopper adds one photo and gets a picture of themselves in your product. It uses the photos you already have. Best for clothes, and it is what Tryonclick does." },
  { icon: Camera, title: "Live camera (AR)", description: "The product moves with the shopper on their camera. Best for glasses, makeup and jewelry. It often needs a 3D model of each item." },
  { icon: Box, title: "3D body or avatar", description: "The shopper builds a body from measurements, and 3D clothes are put on it. It can show fit, but every item must be made in 3D first." },
];

const tools = [
  ["Tryonclick (ours)", "New, no reviews", "Free in early access", "Not on sale yet", "Any website"],
  [<a key="g" className={link} href="https://apps.shopify.com/genlook-virtual-try-on">GenLook</a>, "5.0 (42)", "10 a month", "$19.99 for 100", "Shopify, WooCommerce and more"],
  [<a key="a" className={link} href="https://apps.shopify.com/antla">Antla</a>, "5.0 (66)", "7-day trial", "$19.99 for 100", "Shopify"],
  [<a key="i" className={link} href="https://apps.shopify.com/icona">Icona</a>, "4.8 (27)", "10 a month", "$14.99 for 150", "Shopify"],
  [<a key="t" className={link} href="https://apps.shopify.com/trypoint">TryPoint</a>, "5.0 (15)", "20 a month", "$19.99 for 100, or $0.29 each", "Shopify"],
  [<a key="r" className={link} href="https://apps.shopify.com/virtualtryon">TryOn: AI & AR</a>, "5.0 (8)", "10 a month", "$15 for 150", "Shopify"],
];

const checks = [
  { icon: ImageIcon, title: "Does it look right on your clothes?", description: "Demo pictures are always good. Ask to test five of your own products, with one pattern and one long item." },
  { icon: Wallet, title: "What happens at the limit?", description: "Some tools charge for each extra try-on, and some switch the button off. Ask if you can set a maximum." },
  { icon: Lock, title: "Where do shopper photos go?", description: "Ask how many days photos are kept, who can see them and whether they train AI. Your shoppers will ask you the same." },
  { icon: Smartphone, title: "Is it easy on a phone?", description: "Open the button on your own phone with mobile data. Count the taps and the seconds." },
  { icon: Ruler, title: "Does it help with size?", description: "A picture does not tell anyone their size. Check that size advice is included, or that you can add it." },
  { icon: Wrench, title: "Can you remove it easily?", description: "You should be able to take it out in a minute, without a developer and without breaking your theme." },
];

const start: Step[] = [
  { title: "Copy one line of code", description: "Open the install page, pick the button's text and color, and copy the line. You can add your size chart there." },
  { title: "Paste it in your product page", description: "It works on Shopify, WooCommerce and any site where you can add code. Every product gets the button." },
  { title: "Watch the numbers", description: "Your free dashboard counts the try-ons. Compare your orders and returns for 30 days before and after." },
];

const faq: FaqItem[] = [
  {
    question: "What is virtual try-on software?",
    answer: "It is a tool you add to your online store so shoppers can see a product on themselves before they buy. For clothes, most tools now use AI: the shopper adds a photo, and the software makes a picture of them wearing your item.",
  },
  {
    question: "How much does virtual try-on software cost?",
    answer: `On ${READ_ON}, paid plans for the Shopify apps in our table started between $14.99 and $19.99 a month for 100 to 150 try-ons. Large 3D and AR systems usually have no public price. Tryonclick is free for stores in early access.`,
  },
  {
    question: "Is there free virtual try-on software for my store?",
    answer: `Yes. Several apps have a free plan with 10 to 20 try-ons a month, which is enough for a test. Tryonclick has no monthly limit for your store in early access, and each shopper gets ${TRYON_STORE_PER_DAY} try-ons a day with a free store key.`,
  },
  {
    question: "Do I need 3D models of my products?",
    answer: "Not for AI photo try-on. It works from your normal product photos. Live camera and avatar tools often need a 3D model of each item.",
  },
  {
    question: "Will it raise my sales or lower my returns?",
    answer: "It can, but nobody can promise it for your store. Most big numbers come from the companies that sell the software. Measure your own store for 30 days before and after.",
  },
  {
    question: "Does virtual try-on software work for shoes or glasses?",
    answer: "Some tools do. Tryonclick is made for clothes: tops, jackets, pants, skirts, dresses and jumpsuits. For glasses or jewelry, choose a tool that says it supports them.",
  },
];

export default function VirtualTryOnSoftwarePage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="For clothing stores"
        title="Virtual try-on software for your clothing store"
        description="Put a 'See it on me' button on your product pages. Shoppers add a photo and see your clothes on themselves in under a minute. Free in early access, with one line of code."
        breadcrumbs={[
          { name: "For Business", path: routes.business },
          { name: "Virtual Try-On Software", path: routes.tryOnSoftware },
        ]}
        actions={
          <>
            <Button href={routes.install} size="lg" icon={<ArrowRight className="size-4" />}>
              Add it to my store free
            </Button>
            <Button href="#try-now" size="lg" variant="secondary">
              Test it on my product
            </Button>
          </>
        }
      />

      <Section id="try-now" spacing="compact" ariaLabelledBy="test-title" className="scroll-mt-10">
        <SectionHeading
          id="test-title"
          eyebrow="Test it now"
          title="Try it with your own product photo"
          description="Upload a photo of a person and a photo of something you sell. That tells you more than any feature list. The first 2 are free, no account."
        />
        <div className="mt-10 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? <HomeTryOn /> : <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>}
        </div>
        <p className="mt-4 text-sm text-muted">Use only your own photo, or one you have permission to use. Photos are removed within 7 days.</p>
      </Section>

      <Section tone="surface" ariaLabelledBy="types-title">
        <SectionHeading id="types-title" eyebrow="Know what you are buying" title="The 3 types of virtual try-on software" description="They share a name but work in very different ways. Choose the type first, and the brand second." />
        <FeatureGrid features={types} columns={3} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="tools-title">
        <SectionHeading id="tools-title" eyebrow="Compare" title="6 try-on tools for clothing, with real prices" description={`Ratings and prices come from the Shopify App Store, read on ${READ_ON}. Prices are per month.`} />
        <CompareTable className="mt-8" caption="Virtual try-on software compared" head={["Tool", "Shopify rating", "Free", "First paid plan", "Works on"]} rows={tools} />
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          We make Tryonclick, and we have not tested the picture quality of the others, so this is a list and not a ranking. For the cost at 300 and 1,000 try-ons, read{" "}
          <a href={routes.blogPost("how-much-does-virtual-try-on-cost")} className={link}>
            how much virtual try-on costs
          </a>
          . You can also see{" "}
          <a href={routes.compareGenlook} className={link}>
            GenLook vs Tryonclick
          </a>{" "}
          and{" "}
          <a href={routes.compareAntla} className={link}>
            Antla vs Tryonclick
          </a>{" "}
          in detail. On WordPress? See{" "}
          <a href={routes.wordpressPlugin} className={link}>
            8 try-on plugins for WordPress
          </a>
          . Have a developer? Read about{" "}
          <a href={routes.compareFashn} className={link}>
            FASHN AI pricing
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="checks-title">
        <SectionHeading id="checks-title" eyebrow="Before you pay" title="6 questions to ask any try-on company" />
        <FeatureGrid features={checks} columns={3} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="start-title">
        <SectionHeading id="start-title" eyebrow="Get started" title="Add Tryonclick to your store" description="Most stores need a few minutes. There is no contract and no card." />
        <StepList steps={start} className="mt-10" />
        <p className="mt-6 flex items-start gap-2 text-[15px] text-muted">
          <ChartColumn className="mt-0.5 size-5 shrink-0 text-primary-500" aria-hidden="true" />
          <span>
            Do you know your returns today? Work it out first with the free{" "}
            <a href={routes.returnRateCalculator} className={link}>
              return rate calculator
            </a>
            , so you can see if anything changes.
          </span>
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="software-faq-title" containerSize="narrow">
        <SectionHeading id="software-faq-title" title="Questions about virtual try-on software" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.software} />

      <CtaBand
        title="Put it on one product today"
        description="Free in early access. If you do not like it, delete one line."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "Talk to us", href: routes.contact }}
      />
    </>
  );
}
