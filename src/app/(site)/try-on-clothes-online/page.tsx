import type { Metadata } from "next";
import { ArrowRight, Camera, Download, ShieldCheck, Shirt } from "lucide-react";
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
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Try On Clothes Online Free, Without Buying",
  description:
    "Try on clothes online with your own photo. Upload a picture of any item from any store and see it on you in under a minute. First 2 free, no sign-up.",
  path: routes.tryClothesOnline,
  keywords: ["try on clothes online", "try on clothes without buying", "try on clothes online free", "try on clothes virtually", "see clothes on me"],
});

const link = "text-primary-500 underline underline-offset-2";

const anyStore: Step[] = [
  { title: "Save the product picture", description: "On the store's page, save the main photo of the item or take a screenshot. A front view of one item works best." },
  { title: "Upload it here", description: "In the tool above, choose 'Your own' and add the picture. Then add a photo of yourself, standing and facing the camera." },
  { title: "See it on you", description: "Your picture is ready in under a minute. Download it, or try another color before you decide." },
];

/** Four ways to see clothes on yourself before paying, compared honestly. */
const ways = [
  [
    "Photo try-on (this page)",
    "Free for your first 2, then free with sign-in",
    "Under a minute",
    "Clothes from any store, using a product picture",
  ],
  [
    <a key="g" href={routes.blogPost("how-to-try-on-clothes-with-google")} className={link}>
      Google&apos;s &quot;Try it on&quot;
    </a>,
    "Free",
    "A few seconds",
    "Only items that show the button in Google Search",
  ],
  ["A store's own try-on button", "Free for shoppers", "Seconds to a minute", "Only that store's products"],
  ["Order, try at home, send back", "Shipping and return fees may apply", "Days", "Real fit and fabric, but you pay first"],
];

const limits = [
  { icon: Shirt, title: "It shows the look", text: "Color, shape, length and how the item goes with your body and style." },
  { icon: Camera, title: "It does not show the fit", text: "A medium and a large can look the same in the picture. The tool has not measured you or the clothes." },
  { icon: Download, title: "It does not show the fabric", text: "You cannot feel weight, stretch or thickness in a picture. Read the product details too." },
];

const faq: FaqItem[] = [
  {
    question: "How can I try on clothes online without buying them?",
    answer:
      "Use a photo try-on tool. Add a photo of yourself and a picture of the item, and the tool makes a new picture of you wearing it. On this page your first 2 pictures are free and need no account.",
  },
  {
    question: "Is it really free?",
    answer: `Your first 2 pictures are free, with no account and no card. They have a small tryonclick.com mark. After that, sign in with Google and you get ${SIGNUP_BONUS_CREDITS} more, free.`,
  },
  {
    question: "Can I try on clothes from any store?",
    answer:
      "Yes, if you can save or screenshot the product picture. Choose 'Your own' in the tool and upload it. The tool works for tops, jackets, pants, skirts, dresses and jumpsuits. It does not do shoes, hats, bags or jewelry.",
  },
  {
    question: "Do I need to install an app?",
    answer: "No. It runs in the browser on your phone or computer. There is nothing to download.",
  },
  {
    question: "Will the picture tell me my size?",
    answer:
      "No. It shows how the clothes may look on you, not if they fit. For the size, compare your measurements with the store's size chart, or take our free size quiz.",
  },
  {
    question: "What photo of myself should I use?",
    answer:
      "One person, standing straight and facing the camera, in good light, wearing close-fitting clothes. For pants and dresses, use a full-length photo that shows your legs.",
  },
  {
    question: "What happens to my photo?",
    answer:
      "It is used only to make your picture. Your photo and the result are removed within 7 days, and we do not use them to train AI. Use only your own photo, or one of an adult who agreed.",
  },
];

export default function TryClothesOnlinePage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free, no sign-up"
        title="Try on clothes online before you buy"
        description="Add your photo and a picture of any item, from any store. See it on you in under a minute, without ordering anything. Your first 2 are free."
        breadcrumbs={[
          { name: "Virtual Try-On", path: routes.virtualTryOn },
          { name: "Try On Clothes Online", path: routes.tryClothesOnline },
        ]}
      />

      <Section id="try-now" spacing="compact" ariaLabelledBy="try-now-title" className="scroll-mt-10">
        <h2 id="try-now-title" className="sr-only">
          Try clothes on your own photo
        </h2>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? <HomeTryOn /> : <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>Use only your own photo, or one of an adult who agreed. Photos are removed within 7 days. The clothes shown here are samples, not products for sale.</span>
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="any-store-title">
        <SectionHeading
          id="any-store-title"
          eyebrow="Works with any store"
          title="How to try on clothes from any online store"
          description="You do not need the store to offer try-on. A picture of the item is enough."
        />
        <StepList steps={anyStore} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="ways-title" containerSize="narrow">
        <SectionHeading
          id="ways-title"
          eyebrow="Your options"
          title="4 ways to try on clothes without buying first"
          description="Each one answers a different question. Pictures are fast and free. Only the real item tells you about fit and fabric."
        />
        <CompareTable className="mt-8" caption="Ways to try on clothes before you buy" head={["Way", "Cost", "How fast", "Works for"]} rows={ways} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Ordering two sizes to send one back? Check the store&apos;s return rules first, because return shipping is not always free. Often a picture and a
          size check are enough to pick one size.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="limits-title">
        <SectionHeading
          id="limits-title"
          eyebrow="Be realistic"
          title="What an online try-on can and cannot tell you"
          description="The picture is made by AI. It helps you choose a style. It is not a promise about fit."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-3">
          {limits.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-xl border border-line bg-white p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary-500" aria-hidden="true">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 text-[17px] font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href={routes.sizeRecommendation} icon={<ArrowRight className="size-4" />}>
            Find my size in 4 questions
          </Button>
          <Button href={routes.sizeConverter} variant="secondary">
            Convert UK, US and EU sizes
          </Button>
        </div>
      </Section>

      <Section ariaLabelledBy="try-online-faq-title" containerSize="narrow">
        <SectionHeading id="try-online-faq-title" title="Questions about trying on clothes online" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.forShoppers} tone="surface" />

      <CtaBand
        title="See it on you before you pay"
        description="Add your photo and try an item now. Your first 2 pictures are free."
        primary={{ label: "Try on clothes now", href: "#try-now" }}
        secondary={{ label: "Own a clothing store?", href: routes.business }}
      />
    </>
  );
}
