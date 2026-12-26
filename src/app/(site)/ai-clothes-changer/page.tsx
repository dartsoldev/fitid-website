import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Image as ImageIcon, Shirt, ShieldCheck, Sun, UserRound } from "lucide-react";
import { getGarment } from "@/constants/garments";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { tryOnConfigured } from "@/lib/tryon/server";
import type { FaqItem } from "@/types/product";
import { HomeTryOn } from "@/components/home/HomeTryOn";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "AI Clothes Changer: Free, No Sign-Up",
  description:
    "Change clothes in a photo with AI. Add your photo, pick an outfit or upload any clothing picture, and see it on you in under a minute. First 2 free.",
  path: routes.clothesChanger,
  keywords: ["ai clothes changer", "ai outfit changer", "change clothes in photo", "ai clothes changer free", "change outfit in photo"],
});

/** One example for each kind of change the tool can make. */
const swaps = [
  {
    slug: "men-charcoal-blazer",
    alt: "Charcoal grey blazer",
    title: "Change a top",
    text: "Shirts, sweaters, jackets and coats. Your pants stay as they are in the photo.",
  },
  {
    slug: "women-blue-jeans",
    alt: "Blue wide leg jeans",
    title: "Change pants or a skirt",
    text: "Jeans, chinos, trousers and skirts. Your legs and feet need to be in the photo.",
  },
  {
    slug: "women-terracotta-linen-dress",
    alt: "Long terracotta linen dress with thin straps",
    title: "Change to a dress or jumpsuit",
    text: "One piece replaces both your top and your bottoms. Use a full-length photo.",
  },
];

const photoTips = [
  { icon: UserRound, title: "One person, facing the camera", description: "Stand straight with your arms a little away from your body. Nobody else in the photo." },
  { icon: Shirt, title: "Close-fitting clothes", description: "A plain T-shirt works well. A big coat hides your shape, so the AI has to guess it." },
  { icon: Sun, title: "Even light", description: "Daylight from a window is best. Avoid blur, filters and strong shadows." },
  { icon: ImageIcon, title: "A clear clothing picture", description: "One item, front view, nothing cut off. It can be laid flat, on a hanger or on a model." },
];

const results = [
  { item: "Plain tops, shirts and sweaters", works: "Good", note: "The easiest change. Color and shape are usually close to the picture." },
  { item: "Jeans, pants and skirts", works: "Good", note: "Best with a full-length photo." },
  { item: "Dresses and jumpsuits", works: "Good", note: "Show the whole hem in the clothing picture." },
  { item: "Small text, logos and lace", works: "Mixed", note: "Letters and fine details can come out wrong." },
  { item: "Crossed arms, sitting or side poses", works: "Mixed", note: "Hidden parts have to be guessed. Use a standing photo." },
  { item: "Shoes, hats, bags and jewelry", works: "Not supported", note: "The tool changes tops, bottoms and one-piece outfits only." },
];

const faq: FaqItem[] = [
  {
    question: "Is this AI clothes changer free?",
    answer: `Your first 2 pictures are free, with no account and no card. They have a small tryonclick.com mark. After that, sign in with Google and you get ${SIGNUP_BONUS_CREDITS} more, free.`,
  },
  {
    question: "Can I change my clothes to something I found online?",
    answer:
      "Yes. Save the product picture or take a screenshot, choose 'Your own' in the tool and upload it. A picture with one item, seen from the front, works best.",
  },
  {
    question: "Can I type what I want to wear?",
    answer:
      "No. Tryonclick works from a picture of real clothing, not from a written description. That way you see an item you can actually buy or already own.",
  },
  {
    question: "Can I change my whole outfit?",
    answer:
      "Yes, one piece at a time. Pick a top from our row, make the picture, then tap a matching piece under 'Wear it with' to add pants or a skirt. For your own clothing pictures, download the first result and use it as your photo for the next piece. Each piece uses one try.",
  },
  {
    question: "Will my face and background change?",
    answer:
      "The tool is made to change only the clothes. AI can still alter small things, such as hands, hair near the collar or the edge of the background, so look closely before you share the picture.",
  },
  {
    question: "Does the picture show my size?",
    answer:
      "No. It shows how the clothes may look on you, not if they fit. A medium and a large can look the same in the picture. For the size, use your measurements and the store's size chart.",
  },
  {
    question: "Whose photo can I use?",
    answer:
      "Your own, or a photo of another adult who said yes. Do not upload photos of children or of people who have not agreed. The tool puts clothes on a person. It is not made to remove them, and our terms do not allow sexual or misleading pictures.",
  },
  {
    question: "What happens to my photo?",
    answer:
      "It is used only to make your picture. Your photo and the result are removed within 7 days, and we do not use them to train AI.",
  },
];

const link = "text-primary-500 underline underline-offset-2";

export default function ClothesChangerPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free outfit changer"
        title="AI clothes changer for your photos"
        description="Add a photo of yourself, pick an outfit or upload a picture of any clothes, and see your photo with the new outfit in under a minute. Your first 2 are free, no sign-up."
        breadcrumbs={[
          { name: "Virtual Try-On", path: routes.virtualTryOn },
          { name: "AI Clothes Changer", path: routes.clothesChanger },
        ]}
      />

      <Section id="change-now" spacing="compact" ariaLabelledBy="change-now-title" className="scroll-mt-10">
        <h2 id="change-now-title" className="sr-only">
          Change the clothes in your photo
        </h2>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? (
            <HomeTryOn />
          ) : (
            <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>
          )}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>
            Use only your own photo, or one of an adult who agreed. Photos are removed within 7 days. The clothes shown here are samples, not products for sale.
          </span>
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="how-title" containerSize="narrow">
        <SectionHeading id="how-title" eyebrow="How it works" title="How to change clothes in a photo" />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>
            <strong className="text-ink">Pick the clothes.</strong> Choose an item from the row above, or choose &quot;Your own&quot; and upload a clothing picture.
          </li>
          <li>
            <strong className="text-ink">Add your photo.</strong> Take one now or choose one from your phone or computer.
          </li>
          <li>
            <strong className="text-ink">Make the picture.</strong> The AI finds your old top or bottoms and draws the new item in its place.
          </li>
          <li>
            <strong className="text-ink">Download it, or change another piece.</strong> Add pants to a new shirt, or try a different color.
          </li>
        </ol>
      </Section>

      <Section ariaLabelledBy="swaps-title">
        <SectionHeading
          id="swaps-title"
          eyebrow="What you can change"
          title="Three kinds of outfit change"
          description="You do not have to choose the type yourself. The tool looks at the clothing picture and works it out."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-3">
          {swaps.map((swap) => (
            <li key={swap.slug} className="overflow-hidden rounded-xl border border-line bg-white">
              <Image
                src={getGarment(swap.slug)!.image}
                alt={swap.alt}
                width={768}
                height={1024}
                sizes="(min-width: 640px) 33vw, 100vw"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="p-5">
                <h3 className="text-[17px] font-semibold text-ink">{swap.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{swap.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" ariaLabelledBy="photo-title">
        <SectionHeading
          id="photo-title"
          eyebrow="Best results"
          title="Which photos work best"
          description="Most bad results come from the photo, not from the AI. These four things help the most."
        />
        <FeatureGrid features={photoTips} columns={4} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="results-title" containerSize="narrow">
        <SectionHeading
          id="results-title"
          eyebrow="What to expect"
          title="What an AI outfit changer does well, and where it fails"
        />
        <div tabIndex={0} role="region" aria-label="What to expect for each kind of clothing" className="mt-8 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <caption className="sr-only">Kinds of clothing, how well the change works, and why</caption>
            <thead className="bg-surface text-sm text-ink">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">In your picture</th>
                <th scope="col" className="px-4 py-3 font-semibold">Result</th>
                <th scope="col" className="px-4 py-3 font-semibold">Good to know</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-muted">
              {results.map((row) => (
                <tr key={row.item} className="align-top">
                  <th scope="row" className="px-4 py-3 font-semibold text-ink">{row.item}</th>
                  <td className="whitespace-nowrap px-4 py-3">{row.works}</td>
                  <td className="px-4 py-3">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Buying the item? The picture helps you choose the style, not the size. Get a quick estimate with our{" "}
          <a href={routes.sizeRecommendation} className={link}>
            size guidance
          </a>
          , then check the store&apos;s chart. For dresses, we have a{" "}
          <a href={routes.dressTryOn} className={link}>
            page just for trying on dresses
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="stores-title">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            id="stores-title"
            eyebrow="For clothing stores"
            title="Let shoppers change into your clothes"
            description="Put the same tool on your product pages. Shoppers press one button, add a photo and see your item on themselves, without leaving your store."
          />
          <div>
            <ul className="list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
              <li>One line of code. It works on Shopify, WooCommerce and any other website.</li>
              <li>It uses the product photos you already have.</li>
              <li>Free while we are in early access.</li>
            </ul>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button href={routes.install} icon={<ArrowRight className="size-4" />}>
                Add it to my store
              </Button>
              <Button href={routes.demoStore} variant="secondary">
                See the demo store
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section ariaLabelledBy="changer-faq-title" containerSize="narrow">
        <SectionHeading id="changer-faq-title" title="Questions about changing clothes with AI" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.clothesChanger} tone="surface" />

      <CtaBand
        title="Ready for a new outfit?"
        description="Add your photo and change your clothes. Your first 2 pictures are free."
        primary={{ label: "Change my outfit", href: "#change-now" }}
        secondary={{ label: "Find my size", href: routes.sizeRecommendation }}
      />
    </>
  );
}
