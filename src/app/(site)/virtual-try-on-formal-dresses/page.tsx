import type { Metadata } from "next";
import { ArrowRight, CalendarDays, Palette, Ruler, ShieldCheck, Shirt, Sparkles, Store } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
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

export const metadata: Metadata = createMetadata({
  title: "Virtual Try-On for Formal and Prom Dresses",
  description:
    "Virtual try-on for formal dresses with your own photo. See an evening, prom or cocktail dress on you in under a minute, before you order. First 2 free.",
  path: routes.formalTryOn,
  keywords: ["virtual try on formal dresses", "virtual prom dress try on", "try on prom dresses online", "evening dress virtual try on", "cocktail dress try on"],
});

const link = "text-primary-500 underline underline-offset-2";

const codes = [
  ["Black tie", "A long evening dress, in one dark or rich color", "Does it reach the floor? Does the color still suit you up close?"],
  ["Formal, or black tie optional", "A long dress, or a very dressy shorter one", "Long or short: try one of each and compare"],
  ["Cocktail", "A dress that ends around the knee", "Where the hem stops on your leg"],
  ["Semi-formal", "A simple dress, not too shiny", "Would you wear it again to dinner?"],
  ["Prom", "Long or short, with more color and sparkle", "Your school's dress rules. Check them before you order"],
];

const compare: Step[] = [
  { title: "Choose three, not thirty", description: "Pick three dresses with different shapes: one full skirt, one straight, one you would not normally choose." },
  { title: "Use the same photo each time", description: "Stand straight in good light and show your feet. When only the dress changes, it is easy to compare." },
  { title: "Wait a day, then look again", description: "Download the pictures and put them side by side tomorrow. Send them to one person who tells you the truth." },
  { title: "Then check the size", description: "Compare your chest, waist and hips with the store's chart. Formal dresses often run small, so do not guess." },
];

const checks = [
  { icon: Palette, title: "Color next to your face", description: "You will be in many photos. A color can look great on the model and make you look tired. This is where the picture helps most." },
  { icon: Shirt, title: "Neckline and straps", description: "Look at how high or low it sits, and if you would need a jacket. Check that it matches the dress rules of the event." },
  { icon: Sparkles, title: "Sequins and sheer parts", description: "These are hard for AI. Small sparkles and see-through sleeves may look wrong, so zoom in on the store's own photos too." },
];

const dates = [
  ["The day of the event", "Write it down, and count back from here"],
  ["A week before", "The dress is ready. You have worn it with your shoes for ten minutes at home"],
  ["Before that: sewing", "Long dresses often need a shorter hem. Ask a tailor how many days they need"],
  ["Before that: one exchange", "Leave time to send the dress back once and get another size"],
  ["Before that: delivery", "Use the store's real delivery date. Dresses made to order can take many weeks"],
  ["Your order date", "Add it all up. If it is already late, choose a dress that is in stock near you"],
];

const stores = [
  { icon: Store, title: "A button next to every dress", description: "Shoppers press 'See it on me', add a photo and see your dress on themselves. It uses the photos you already have." },
  { icon: CalendarDays, title: "Ready before your busy season", description: "Add it a few weeks before prom, wedding or holiday season, so you can test it on your best sellers first." },
  { icon: Ruler, title: "Your own size chart inside", description: "Add your chart once. Shoppers get one of your real sizes as a suggestion, next to the picture." },
];

const faq: FaqItem[] = [
  {
    question: "Can I try on formal dresses online for free?",
    answer: `Yes. Your first 2 pictures are free with no account. Sign in with Google and you get ${SIGNUP_BONUS_CREDITS} more. You do not need a card.`,
  },
  {
    question: "Can I try on a prom dress from any store?",
    answer: "Yes. Save the dress photo or take a screenshot, then upload it. Use a front view of one dress, with the whole hem in the picture.",
  },
  {
    question: "How old do I have to be to use it?",
    answer: "Tryonclick is not for children under 16. If you are under 18, ask a parent before you upload a photo of yourself to any website, and use a photo in normal clothes.",
  },
  {
    question: "Does it work with sequins, lace and long trains?",
    answer: "The shape and color usually come out well. Small sparkles, lace and long trains are harder, so details can be wrong. Use the picture to choose a style, and the store's own photos to check the details.",
  },
  {
    question: "Will the dress fit me like it does in the picture?",
    answer: "Not always. The picture shows the look, not the size. Measure your chest, waist and hips, and compare them with the store's chart before you order.",
  },
  {
    question: "Can I see shoes, a bag or jewelry with the dress?",
    answer: "No. Tryonclick changes clothes only. Whatever shoes you wear in your photo will usually stay, so wear shoes of a similar height.",
  },
  {
    question: "Who can see my picture?",
    answer: "You can, and anyone you send it to. We do not show it to others. Your photo is removed within 7 days and is not used to train AI.",
  },
];

export default function FormalDressTryOnPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Evening, cocktail and prom"
        title={
          <>
            Virtual <span className="whitespace-nowrap">try-on</span> for formal dresses
          </>
        }
        description="Found a dress for the big night? Upload its photo and see it on yourself in under a minute, before you spend the money."
        breadcrumbs={[
          { name: "Virtual Try-On for Dresses", path: routes.dressTryOn },
          { name: "Formal Dresses", path: routes.formalTryOn },
        ]}
        actions={
          <>
            <Button href="#try-now" size="lg" icon={<ArrowRight className="size-4" />}>
              Try on a dress free
            </Button>
            <Button href="#dress-stores" size="lg" variant="secondary">
              I sell formal dresses
            </Button>
          </>
        }
      />

      <Section id="try-now" spacing="compact" ariaLabelledBy="formal-try-title" className="scroll-mt-10">
        <SectionHeading
          id="formal-try-title"
          eyebrow="Try it now"
          title="See the dress on your own photo"
          description="Choose 'Your own' and upload the dress you found, or start with one of our samples. The first 2 are free, no account."
        />
        <div className="mt-10 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? <HomeTryOn dressesOnly /> : <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>Your photo is used only to make your picture and is removed within 7 days. Use only your own photo. Not for children under 16.</span>
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="codes-title">
        <SectionHeading
          id="codes-title"
          eyebrow="Start with the invitation"
          title="What does the dress code mean?"
          description="These are the usual meanings in the US. When you are not sure, ask the person who invited you."
        />
        <CompareTable className="mt-8" caption="Dress codes for formal events" head={["It says", "People usually wear", "What to check in your picture"]} rows={codes} />
        <p className="mt-4 text-[15px] text-muted">
          Are you the bride? See{" "}
          <a href={routes.weddingTryOn} className={link}>
            wedding dress try-on
          </a>
          . For everyday dresses and a guide to dress lengths, see{" "}
          <a href={routes.dressTryOn} className={link}>
            try-on for dresses
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="choose-title">
        <SectionHeading id="choose-title" eyebrow="Choose well" title="How to pick between dresses online" />
        <StepList steps={compare} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="check-title">
        <SectionHeading id="check-title" eyebrow="Look closely" title="3 things to check in your picture" />
        <FeatureGrid features={checks} columns={3} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="dates-title" containerSize="narrow">
        <SectionHeading
          id="dates-title"
          eyebrow="Do not order too late"
          title="Count back from the big day"
          description="The most common problem with a formal dress is not the color. It is that there was no time left to change it."
        />
        <CompareTable className="mt-8" caption="When to order a formal dress" head={["When", "What should be done"]} rows={dates} />
        <p className="mt-4 text-[15px] text-muted">
          Read the return policy before you pay. Sale dresses and dresses made to order often cannot be sent back. Need your numbers first? See{" "}
          <a href={routes.blogPost("how-to-measure-yourself-for-clothes")} className={link}>
            how to measure yourself
          </a>
          .
        </p>
      </Section>

      <Section id="dress-stores" tone="surface" ariaLabelledBy="formal-stores-title" className="scroll-mt-10">
        <SectionHeading
          id="formal-stores-title"
          eyebrow="For dress stores"
          title="Sell formal or prom dresses online?"
          description="Your shoppers buy one dress for one night, and they are afraid to choose wrong. Let them see it on themselves on your product page."
        />
        <FeatureGrid features={stores} columns={3} className="mt-10" />
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={routes.install} size="lg" icon={<ArrowRight className="size-4" />}>
            Add it to my store free
          </Button>
          <Button href={routes.demoStore} size="lg" variant="secondary">
            See the demo store
          </Button>
        </div>
        <p className="mt-5 text-[15px] text-muted">
          One line of code, free in early access. It works on Shopify, WooCommerce and other websites. Comparing tools? See{" "}
          <a href={routes.tryOnSoftware} className={link}>
            virtual try-on software with real prices
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="formal-faq-title" containerSize="narrow">
        <SectionHeading id="formal-faq-title" title="Questions about trying on formal dresses" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.dresses} tone="surface" />

      <CtaBand
        title="Is it the one?"
        description="Upload the dress and see it on you in under a minute. Your first 2 are free."
        primary={{ label: "Try it on", href: "#try-now" }}
        secondary={{ label: "Add it to my store", href: routes.install }}
      />
    </>
  );
}
