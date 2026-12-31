import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Image as ImageIcon, Footprints, Shirt, ShieldCheck, UserRound } from "lucide-react";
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
  title: "Virtual Try-On for Dresses: Free, No Sign-Up",
  description:
    "Try on dresses online with your own photo. Pick a dress or upload any dress picture and see it on you in under a minute. First 2 free, no account.",
  path: routes.dressTryOn,
  keywords: ["virtual try on dresses", "virtual dress try on", "try on dresses online", "virtual try on dress free", "AI dress try on"],
});

/** What each sample dress teaches: the things people get wrong when they buy a dress from a picture. */
const looks = [
  {
    slug: "women-emerald-wrap-dress",
    alt: "Emerald green satin wrap dress with long sleeves, laid flat",
    title: "Wrap dresses: look at the neckline",
    text: "See how deep the V sits on you and where the tie crosses your waist. Both change a lot from one person to the next.",
  },
  {
    slug: "women-terracotta-linen-dress",
    alt: "Long terracotta linen dress with thin straps on a hanger",
    title: "Maxi dresses: look at the hem",
    text: "Use a photo that shows your feet. Without them, nobody can say if a long dress stops at the ankle or on the floor.",
  },
  {
    slug: "women-grey-dress",
    alt: "Grey A-line dress with short sleeves and a round neck",
    title: "A-line dresses: look at the waist",
    text: "Check where the waist seam sits. If it looks too high or too low on you, the skirt will flare from the wrong place.",
  },
  {
    slug: "women-floral-dress",
    alt: "Light grey summer dress with orange flowers and a tie at the waist",
    title: "Prints: look at the size of the pattern",
    text: "A big print can feel very different on you than on a hanger. Look at the color next to your face as well.",
  },
];

const photoTips = [
  { icon: Footprints, title: "Show your whole body", description: "Head to toe, with space under your feet. For a short dress, down to the knees is enough." },
  { icon: UserRound, title: "Stand straight, arms a little out", description: "Face the camera. Ask someone to take it, or lean your phone on a shelf at waist height." },
  { icon: Shirt, title: "Wear something close-fitting", description: "Leggings and a plain top work well. A big coat or a wide skirt hides your outline." },
  { icon: ImageIcon, title: "Use a dress photo with the full hem", description: "One dress, front view, nothing cut off. If the bottom is missing from the picture, the AI has to guess it." },
];

const lengths = [
  { name: "Mini", lands: "Above the knee, around mid-thigh", check: "How it looks when you sit down. The picture only shows you standing." },
  { name: "Knee length", lands: "At the knee, or just above or below", check: "Height moves this hem the most. The same dress can be above the knee on one person and below it on another." },
  { name: "Midi", lands: "Between the knee and the ankle", check: "Whether it stops at the widest or the slimmest part of your calf." },
  { name: "Maxi", lands: "At the ankle or lower", check: "Your shoes. Heels lift the hem, flat shoes do not." },
];

const faq: FaqItem[] = [
  {
    question: "Can I try on dresses online for free?",
    answer: `Yes. Your first 2 try-ons on this page are free, with no account and no card. After that, sign in with Google and you get ${SIGNUP_BONUS_CREDITS} more, free.`,
  },
  {
    question: "Can I try on a dress from any store?",
    answer:
      "Yes. Save the dress picture from the store's page, choose 'Your own' above and upload it. A front view of one dress, with the whole hem showing, gives the best picture.",
  },
  {
    question: "Will the picture show if the dress fits me?",
    answer:
      "No. It shows how the dress may look on you: color, neckline, shape and rough length. It cannot show if the zip will close or if the chest is tight. For that, compare your chest, waist and hips with the store's size chart.",
  },
  {
    question: "Can I use it for prom, bridesmaid or wedding dresses?",
    answer:
      "You can upload a photo of any dress. Simple shapes are the easiest for the AI. Lace, beading, long trains and sheer fabric are harder, so expect small details to be wrong and use the picture to choose a style, not to check the finish.",
  },
  {
    question: "Does Google have virtual try-on for dresses?",
    answer:
      "Yes. Google shows a 'try it on' icon on some shirts, pants, dresses and shoes in its shopping results, and asks for a full-length photo of you. Tryonclick is different in one way: you can use any dress picture you have, not only listings with that icon.",
  },
  {
    question: "What happens to my photo?",
    answer:
      "It is used only to make your picture. Your photo and the result are removed within 7 days, and we do not use them to train AI. Please use only your own photo, or one you have permission to use.",
  },
];

const link = "text-primary-500 underline underline-offset-2";

export default function DressTryOnPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free dress try-on"
        title={
          <>
            Virtual <span className="whitespace-nowrap">try-on</span> for dresses
          </>
        }
        description="Pick a dress below, or upload a picture of one you found in any store. Add one photo of yourself and see the dress on you in under a minute. Your first 2 are free, no sign-up."
        breadcrumbs={[
          { name: "Virtual Try-On", path: routes.virtualTryOn },
          { name: "Dresses", path: routes.dressTryOn },
        ]}
      />

      <Section id="try-now" spacing="compact" ariaLabelledBy="try-now-title" className="scroll-mt-10">
        <h2 id="try-now-title" className="sr-only">
          Try a dress on your photo
        </h2>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? (
            <HomeTryOn dressesOnly />
          ) : (
            <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>
          )}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>
            Your photo is used only to make your picture and is removed within 7 days. The dresses shown here are samples to try on, not products for sale.
          </span>
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="looks-title">
        <SectionHeading
          id="looks-title"
          eyebrow="What to look for"
          title="Four dresses, four things to check"
          description="A dress is one piece from shoulder to hem, so one wrong part changes the whole look. Start with the part that matters most for its shape."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {looks.map((look) => (
            <li key={look.slug} className="overflow-hidden rounded-xl border border-line bg-white">
              <Image
                src={getGarment(look.slug)!.image}
                alt={look.alt}
                width={768}
                height={1024}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="p-5">
                <h3 className="text-[17px] font-semibold text-ink">{look.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{look.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section ariaLabelledBy="photo-title">
        <SectionHeading
          id="photo-title"
          eyebrow="Best results"
          title="How to take a photo for trying on dresses"
          description="A selfie can be enough for a top. A dress needs more of you in the picture."
        />
        <FeatureGrid features={photoTips} columns={4} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="length-title" containerSize="narrow">
        <SectionHeading
          id="length-title"
          eyebrow="Dress length"
          title="Where will the dress end on you?"
          description="The picture gives you an idea of the length. To be sure, use a tape measure. It takes a minute."
        />
        <ol className="mt-8 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-muted marker:font-semibold marker:text-ink sm:text-base">
          <li>Find the dress length on the store&apos;s page. It is usually measured from the top of the shoulder down to the hem.</li>
          <li>Hold a tape measure at the top of your own shoulder and let it hang down the front, over your chest.</li>
          <li>Find the store&apos;s number on the tape. That is about where the dress will end on you.</li>
        </ol>
        <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-base">
          For a dress with thin straps, check how the store measured it. Some measure from the strap and some from the top edge of the dress.
        </p>
        <div tabIndex={0} role="region" aria-label="Dress lengths" className="mt-8 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <caption className="sr-only">Dress lengths, where each one usually ends, and what to check</caption>
            <thead className="bg-surface text-sm text-ink">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Length</th>
                <th scope="col" className="px-4 py-3 font-semibold">Usually ends</th>
                <th scope="col" className="px-4 py-3 font-semibold">What to check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-muted">
              {lengths.map((row) => (
                <tr key={row.name} className="align-top">
                  <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold text-ink">{row.name}</th>
                  <td className="px-4 py-3">{row.lands}</td>
                  <td className="px-4 py-3">{row.check}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[15px] text-muted">
          Looking for a gown?{" "}
          <a href={routes.weddingTryOn} className="text-primary-500 underline underline-offset-2">
            Try on wedding dresses
          </a>{" "}
          or{" "}
          <a href={routes.formalTryOn} className="text-primary-500 underline underline-offset-2">
            formal and prom dresses
          </a>{" "}
          with your own photo.
        </p>
      </Section>

      <Section ariaLabelledBy="fit-title" containerSize="narrow">
        <SectionHeading id="fit-title" eyebrow="Look and fit" title="The picture helps you choose the dress. The tape helps you choose the size." />
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
          <p>
            A virtual dress try-on answers one question well: do I like this on me? It does not know how stretchy the fabric is, or how the dress
            feels when you walk and sit. It can also get small things wrong, such as a button, a seam or the exact edge of a print.
          </p>
          <p>
            So choose the size on its own. Measure your chest, waist and hips and compare them with the store&apos;s size chart. If you are between
            two sizes, go by the part where the dress is tightest: usually the chest or waist for A-line and wrap dresses, and the hips for straight
            ones. Our{" "}
            <a href={routes.sizeRecommendation} className={link}>
              size guidance
            </a>{" "}
            gives you a quick estimate, and the{" "}
            <a href={routes.sizeConverter} className={link}>
              US, UK and EU size converter
            </a>{" "}
            helps when the store is in another country.
          </p>
        </div>
      </Section>

      <Section tone="surface" ariaLabelledBy="stores-title">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            id="stores-title"
            eyebrow="For dress stores"
            title="Sell dresses? Put this on your product pages"
            description="Shoppers press one button next to your dress, add a photo and see it on themselves, without leaving your store."
          />
          <div>
            <ul className="list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
              <li>One line of code. It works on Shopify, WooCommerce and any other website.</li>
              <li>It uses the dress photos you already have. Show the full dress from the front, hem included, as the first picture.</li>
              <li>Add your own size chart, and shoppers get one of your real sizes as a suggestion.</li>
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

      <Section ariaLabelledBy="dress-faq-title" containerSize="narrow">
        <SectionHeading id="dress-faq-title" title="Questions about trying on dresses online" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.dresses} tone="surface" />

      <CtaBand
        title="Found a dress you like?"
        description="Upload its picture and see it on you. Your first 2 try-ons are free."
        primary={{ label: "Try it on", href: "#try-now" }}
        secondary={{ label: "Find my size", href: routes.sizeRecommendation }}
      />
    </>
  );
}
