import type { Metadata } from "next";
import { Image as ImageIcon, Layers, Palette, Ruler, Sparkles, UserRound } from "lucide-react";
import { routes } from "@/constants/routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { tryOnConfigured } from "@/lib/tryon/server";
import type { FaqItem } from "@/types/product";
import { HomeTryOn } from "@/components/home/HomeTryOn";
import { CompareTable } from "@/components/marketing/CompareTable";
import { FaqList } from "@/components/marketing/FaqList";
import { JsonLd } from "@/components/seo/JsonLd";
import { relatedReading } from "@/constants/related-reading";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Virtual Try-On for Clothes: Free, On Your Photo",
  description:
    "Free virtual try-on for clothes. Add your photo, pick an item and see it on you in under a minute. Plus how it works, the 3 types, and what it can't show.",
  path: routes.virtualTryOn,
  keywords: ["virtual try on", "virtual try-on", "virtual try on clothes", "AI virtual try on", "virtual try on free"],
});

const goodFor = [
  { icon: Palette, title: "Color and pattern", description: "See whether a shade or print works on you, not just on a model." },
  { icon: Ruler, title: "Length and proportion", description: "Get a sense of where a hem, sleeve or neckline is likely to sit." },
  { icon: Layers, title: "Comparing options", description: "Generate try-ons for similar items and compare them side by side." },
  { icon: Sparkles, title: "Confidence to try new brands", description: "Reduce the hesitation that comes from never having seen the brand on you." },
];

const tips = [
  { icon: UserRound, title: "Front-facing, full torso", description: "Stand straight with arms slightly away from your body." },
  { icon: ImageIcon, title: "Good, even light", description: "Daylight or a bright room. Avoid strong shadows and backlighting." },
  { icon: Layers, title: "Fitted, plain clothing", description: "Bulky layers hide your outline and reduce quality." },
];

/** The three technologies that share the name "virtual try-on". */
const types = [
  ["AI photo try-on", "One photo of you and a product picture", "A new picture of you in the item", "Clothes. This is what Tryonclick does"],
  ["Live camera (AR)", "Your phone or laptop camera", "The product moves with you, live", "Glasses, makeup, jewelry, shoes"],
  ["3D avatar", "Your measurements", "A 3D body wearing 3D clothes", "Checking fit, when stores have 3D items"],
];

const link = "text-primary-500 underline underline-offset-2";

const faq: FaqItem[] = [
  {
    question: "What is virtual try-on?",
    answer:
      "Virtual try-on is technology that shows a product on you before you buy it. For clothes, you add a photo of yourself and AI makes a new picture of you wearing the item. For glasses or makeup, it usually works live through your camera.",
  },
  {
    question: "Is this virtual try-on free?",
    answer: `Your first 2 pictures are free, with no account and no card. They have a small tryonclick.com mark. After that, sign in with Google and you get ${SIGNUP_BONUS_CREDITS} more, free.`,
  },
  {
    question: "How does AI virtual try-on work?",
    answer:
      "The AI finds your body and pose in your photo, finds the item in the product picture, and draws the item onto you so that it follows your pose. It takes under a minute. No 3D model is needed.",
  },
  {
    question: "Is virtual try-on accurate?",
    answer:
      "It is good at color, pattern, shape and rough length. It does not measure fit, so it cannot tell you if a size is too tight. Small details such as logos or lace can come out wrong.",
  },
  {
    question: "Do I need an app?",
    answer: "No. It runs in the browser on your phone or computer, with nothing to install.",
  },
  {
    question: "Which clothes can I try on?",
    answer: "Tops, shirts, jackets, coats, pants, skirts, dresses and jumpsuits. It does not do shoes, hats, bags, glasses or jewelry.",
  },
  {
    question: "What happens to my photo?",
    answer:
      "It is used only to make your picture. Your photo and the result are removed within 7 days, and we do not use them to train AI. Use only your own photo, or one of an adult who agreed.",
  },
  {
    question: "Can I add virtual try-on to my online store?",
    answer:
      "Yes. Tryonclick adds a try-on button to your product pages with one line of code. It works on Shopify, WooCommerce and any other website, and it is free for stores in early access.",
  },
];

export default function VirtualTryOnPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Virtual try-on"
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        title="Virtual try-on for clothes, on your own photo"
        description="Add one photo of yourself and pick an item. AI makes a new picture of you wearing it, in under a minute. Your first 2 are free, with no sign-up and no app."
        breadcrumbs={[{ name: "Virtual Try-On", path: routes.virtualTryOn }]}
      />

      <Section id="try-now" spacing="compact" ariaLabelledBy="try-now-title" className="scroll-mt-10">
        <h2 id="try-now-title" className="sr-only">
          Try clothes on your photo now
        </h2>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? <HomeTryOn /> : <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>}
        </div>
        <p className="mt-4 text-sm text-muted">
          Use only your own photo, or one of an adult who agreed. Photos are removed within 7 days. The clothes shown here are samples, not products for sale.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="what-title" containerSize="narrow">
        <SectionHeading id="what-title" eyebrow="In one minute" title="What is virtual try-on?" />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          <strong className="text-ink">Virtual try-on shows a product on you before you buy it.</strong> For clothes, you add a photo of yourself, and AI
          makes a new picture of you wearing the item. It answers the question a product photo cannot: how might this look on me? It shows the look, not
          the fit, so you still choose your size from the size chart.
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-base">
          Shopping from another store? You can{" "}
          <a href={routes.tryClothesOnline} className={link}>
            try on clothes from any online store
          </a>{" "}
          with a picture of the item. Run a store? See{" "}
          <a href={routes.tryOnSoftware} className={link}>
            virtual try-on software for clothing stores
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="tryon-how-title">
        <SectionHeading
          id="tryon-how-title"
          eyebrow="How it works"
          title="From your photo to a generated image"
          description="You choose a garment. Tryonclick combines it with your photo and returns a new picture showing the garment on you."
        />
        <div className="mt-10">
          <FlowDiagram
            label="Virtual try-on process"
            nodes={[
              { label: "Your photo", caption: "Removed within 7 days" },
              { label: "Garment image", caption: "From a store, or your own" },
              { label: "AI generation", caption: "Pose-aware rendering", emphasis: true },
              { label: "Try-on image", caption: "Yours to review" },
            ]}
          />
        </div>
      </Section>

      <Section tone="surface" ariaLabelledBy="types-title" containerSize="narrow">
        <SectionHeading
          id="types-title"
          eyebrow="Three technologies, one name"
          title="The 3 types of virtual try-on"
          description="They work in different ways and suit different products."
        />
        <CompareTable className="mt-8" caption="Types of virtual try-on" head={["Type", "What you give it", "What you get", "Best for"]} rows={types} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          More detail is in{" "}
          <a href={routes.blogPost("what-is-a-virtual-fitting-room")} className={link}>
            virtual fitting rooms: AR vs 3D vs AI
          </a>{" "}
          and{" "}
          <a href={routes.compareFittingRoomMirror} className={link}>
            virtual fitting room vs AR mirror
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="goodfor-title">
        <SectionHeading id="goodfor-title" eyebrow="What it's good for" title="The decisions try-on helps with" />
        <FeatureGrid features={goodFor} columns={4} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="limits-title" containerSize="narrow">
        <SectionHeading
          id="limits-title"
          eyebrow="Limitations"
          title="A visualization is not a fitting"
          description="We would rather you know exactly what a try-on can and cannot tell you."
        />
        <ul className="mt-8 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
          <li className="rounded-xl border border-line p-5">
            <span className="font-semibold text-ink">It doesn&apos;t measure fit.</span> The image can&apos;t feel tightness
            across the shoulders or tell you a waistband will be snug. That is what{" "}
            <a href={routes.sizeRecommendation} className="text-primary-500 underline underline-offset-2">
              size guidance
            </a>{" "}
            is for.
          </li>
          <li className="rounded-xl border border-line p-5">
            <span className="font-semibold text-ink">Fabric behaves differently in real life.</span> Drape, stretch,
            weight and movement are approximated, not simulated.
          </li>
          <li className="rounded-xl border border-line p-5">
            <span className="font-semibold text-ink">Quality depends on the inputs.</span> A clear photo and a clean
            product image give a much better result than a blurry photo or a garment shown on a busy background.
          </li>
          <li className="rounded-xl border border-line p-5">
            <span className="font-semibold text-ink">Results can be imperfect.</span> Generative models sometimes get
            details wrong — a seam, a logo position, a hand. Treat the image as guidance for look, not proof of detail.
          </li>
        </ul>
      </Section>

      <Section ariaLabelledBy="tips-title">
        <SectionHeading id="tips-title" eyebrow="Best results" title="Three things that make a big difference" />
        <FeatureGrid features={tips} columns={3} className="mt-10" />
        <HonestyNote className="mt-8" title="Your photo stays yours">
          Your photo is used only to make your picture, and both are removed within 7 days. Stores you shop with do not
          receive it. See our{" "}
          <a href={routes.privacy} className="text-primary-500 underline underline-offset-2">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href={routes.security} className="text-primary-500 underline underline-offset-2">
            Security
          </a>{" "}
          pages.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="vto-faq-title" containerSize="narrow">
        <SectionHeading id="vto-faq-title" title="Questions about virtual try-on" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.virtualTryOn} />

      <CtaBand
        title="Try it on your next purchase."
        description="Your first 2 try-ons are free, with no account and no card."
        primary={{ label: "Try it free", href: "#try-now" }}
        secondary={{ label: "Size guidance", href: routes.sizeRecommendation }}
      />
    </>
  );
}
