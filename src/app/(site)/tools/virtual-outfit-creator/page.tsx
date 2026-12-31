import type { Metadata } from "next";
import { Palette, Ruler, ShieldCheck, Sparkles } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { countOutfits } from "@/lib/tools/outfits";
import { tryOnConfigured } from "@/lib/tryon/server";
import type { FaqItem } from "@/types/product";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { OutfitCreator } from "@/components/tools/OutfitCreator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

const TOTAL = countOutfits("women") + countOutfits("men");

export const metadata: Metadata = createMetadata({
  title: "Virtual Outfit Creator: Mix Tops and Bottoms",
  description:
    "Free virtual outfit creator. Mix tops and bottoms, shuffle for new ideas, then see the outfit on your own photo. No app and no sign-up for your first look.",
  path: routes.outfitCreator,
  keywords: ["virtual outfit creator", "outfit creator", "outfit maker", "mix and match outfits", "outfit builder online"],
});

const link = "text-primary-500 underline underline-offset-2";

const steps: Step[] = [
  { title: "Pick a top and a bottom", description: "Choose Women or Men, then tap one top and one bottom. Your outfit shows on the right." },
  { title: "Shuffle for ideas", description: "Not sure what goes together? Press Shuffle and the tool shows another combination each time." },
  { title: "See it on you", description: "Add one photo of yourself. The top goes on first, then you add the bottom to the same picture." },
];

const rules = [
  { icon: Sparkles, title: "One piece stands out", description: "Pair a pattern or a bright color with something plain. Two loud pieces compete with each other." },
  { icon: Ruler, title: "Balance the shapes", description: "A loose top looks neater with a slimmer bottom, and wide pants with a closer-fitting top." },
  { icon: Palette, title: "Start with calm colors", description: "White, grey, navy, beige and denim go with almost anything. Add one stronger color at a time." },
];

const faq: FaqItem[] = [
  {
    question: "What is a virtual outfit creator?",
    answer:
      "It is a tool that lets you put pieces of clothing together on screen to see if they work as an outfit. This one lets you mix a top with a bottom, and then shows the outfit on your own photo with AI.",
  },
  {
    question: "Is the outfit creator free?",
    answer: `Mixing and shuffling is free and has no limit. Seeing an outfit on your photo uses 2 tries, one for each piece. Your first 2 tries are free with no account, and you get ${SIGNUP_BONUS_CREDITS} more when you sign in with Google.`,
  },
  {
    question: "Can I use my own clothes?",
    answer:
      "Not inside this tool, which uses sample clothes. To see your own item on you, open the try-on page, choose 'Your own' and upload a picture of it. You can add a second piece to the same picture afterwards.",
  },
  {
    question: "How does it show the outfit on me?",
    answer:
      "You add one photo of yourself. AI draws the top onto your photo, and then adds the bottom to that picture. It takes under a minute for each piece.",
  },
  {
    question: "Do I need to install an app?",
    answer: "No. It runs in the browser on your phone or computer.",
  },
  {
    question: "Does it tell me my size?",
    answer: "No. It shows how the outfit may look, not if it fits. For the size, use your measurements and the store's size chart, or our free size quiz.",
  },
  {
    question: "What happens to my photo?",
    answer:
      "It is used only to make your picture. Your photo and the result are removed within 7 days, and we do not use them to train AI. Use only your own photo, or one of an adult who agreed.",
  },
];

export default function OutfitCreatorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free tool"
        title="Virtual outfit creator: mix tops and bottoms"
        description={`Pick a top and a bottom, or shuffle through ${TOTAL} combinations. Then see the outfit on your own photo. No app, and no sign-up for your first look.`}
        breadcrumbs={[
          { name: "Virtual Try-On", path: routes.virtualTryOn },
          { name: "Outfit Creator", path: routes.outfitCreator },
        ]}
      />

      <Section id="create" spacing="compact" ariaLabelledBy="create-title" className="scroll-mt-10">
        <h2 id="create-title" className="sr-only">
          Create an outfit
        </h2>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? <OutfitCreator /> : <HonestyNote title="The tool is offline right now">Please check back in a little while.</HonestyNote>}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>Use only your own photo, or one of an adult who agreed. Photos are removed within 7 days. The clothes shown here are samples, not products for sale.</span>
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="steps-title">
        <SectionHeading id="steps-title" eyebrow="How it works" title="How to create an outfit online" />
        <StepList steps={steps} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="rules-title">
        <SectionHeading
          id="rules-title"
          eyebrow="Simple style rules"
          title="How to mix tops and bottoms that go together"
          description="These three rules are a starting point, not laws. The picture on your own photo is the real test."
        />
        <FeatureGrid features={rules} columns={3} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="own-title" containerSize="narrow">
        <SectionHeading id="own-title" eyebrow="Your own wardrobe" title="Want to use clothes you own or want to buy?" />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          This tool uses sample clothes, so you can test ideas quickly. To try a real item, take a picture of it or save the product photo, then{" "}
          <a href={routes.tryClothesOnline} className={link}>
            try on clothes from any online store
          </a>
          . After the first piece, you can add a second one to the same picture. For dresses, use the{" "}
          <a href={routes.dressTryOn} className={link}>
            dress try-on
          </a>
          , and for the right size take the{" "}
          <a href={routes.sizeRecommendation} className={link}>
            free size quiz
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="outfit-faq-title" containerSize="narrow">
        <SectionHeading id="outfit-faq-title" title="Questions about the outfit creator" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.forShoppers} tone="surface" />

      <CtaBand
        title="Build your next outfit"
        description="Mix, shuffle, and see it on your own photo. Your first look is free."
        primary={{ label: "Create an outfit", href: "#create" }}
        secondary={{ label: "Own a clothing store?", href: routes.business }}
      />
    </>
  );
}
