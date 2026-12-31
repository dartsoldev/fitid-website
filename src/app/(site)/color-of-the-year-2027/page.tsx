import type { Metadata } from "next";
import { ArrowRight, ShieldCheck } from "lucide-react";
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
import { JsonLd } from "@/components/seo/JsonLd";
import { ColorNearFace } from "@/components/tools/ColorNearFace";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Name, number and date checked on January 1, 2027. The screen color is a common match, not an official value. */
const AQUA = "#85CED1";

export const metadata: Metadata = createMetadata({
  title: "Color of the Year 2027: Aqua Splash Outfits",
  description:
    "The Pantone Color of the Year 2027 is Aqua Splash. See what to wear with it, hold the color under your own face, and try aqua clothes on your photo.",
  path: routes.colorOfTheYear2027,
  keywords: ["color of the year 2027", "aqua splash", "color of the year 2027 clothes", "aqua splash outfits", "what to wear with aqua"],
});

const link = "text-primary-500 underline underline-offset-2";

const pairs = [
  { name: "White", hex: "#FFFFFF", feel: "Fresh and easy", wear: "Aqua shirt, white jeans" },
  { name: "Navy", hex: "#1F2D50", feel: "Safe for work", wear: "Aqua blouse, navy trousers" },
  { name: "Charcoal", hex: "#44474F", feel: "Calm and modern", wear: "Aqua knit, charcoal pants" },
  { name: "Black", hex: "#17181C", feel: "Strong, good for evening", wear: "Aqua satin top, black skirt or pants" },
  { name: "Beige", hex: "#D9C3A0", feel: "Soft and warm", wear: "Aqua linen shirt, beige chinos" },
  { name: "Coral", hex: "#F28C78", feel: "Bright, for summer", wear: "Aqua top, coral skirt or shorts" },
];

const amounts = [
  ["A little", "Scarf, bag, socks or earrings", "You usually wear black, gray or navy"],
  ["Half", "A shirt, knit or skirt with a plain second piece", "You like color, but want to wear it often"],
  ["All of it", "A dress, a suit or a matching set", "A wedding, a holiday or a party"],
];

const faq: FaqItem[] = [
  { question: "What is the Color of the Year 2027?", answer: "Pantone chose Aqua Splash, number 14-4812, on December 1, 2026. It is a light, clear mix of blue and green, like shallow sea water. Other companies, such as paint brands, choose their own colors of the year." },
  { question: "What is the hex code for Aqua Splash?", answer: "A common screen match is #85CED1, or RGB 133, 206, 209. It is close, but not official. Every screen shows color a little differently, so check a real Pantone sample before you order fabric or print." },
  { question: "What colors go with Aqua Splash?", answer: "White, navy, charcoal, black and beige are the easy ones. Coral is brighter, because it sits on the opposite, warm side of the color wheel." },
  { question: "Is Aqua Splash the lucky color for 2027?", answer: "No, these are two different things. Pantone picks a color for design and fashion. Lucky colors come from traditions such as the Lunar New Year, and they have their own rules." },
  { question: "Is Aqua Splash the same as Tiffany Blue?", answer: "No. They look similar, but Tiffany Blue belongs to the jewelry company and usually looks a little greener." },
  { question: "Can I see aqua clothes on myself for free?", answer: `Yes. Upload a photo of the piece and a photo of yourself. Your first 2 pictures are free with no account, and you get ${SIGNUP_BONUS_CREDITS} more when you sign in with Google.` },
  { question: "Can Tryonclick change the color of my clothes?", answer: "Not today. It shows the piece in the color of the photo you upload. So use the store's photo of the aqua version." },
];

/** A shirt and pants in two colors. */
function Outfit({ bottom }: { bottom: string }) {
  return (
    <svg viewBox="0 0 120 170" className="mx-auto h-40 w-auto" aria-hidden="true">
      <g stroke="#17181C" strokeOpacity="0.18" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M38 76h44l7 86H66L60 104l-6 58H31z" fill={bottom} />
        <path d="M42 12l-28 15 9 24 14-7v36h46V44l14 7 9-24-28-15q-18 15-36 0z" fill={AQUA} />
      </g>
    </svg>
  );
}

export default function ColorOfTheYear2027Page() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Pantone 14-4812"
        title="Color of the Year 2027: Aqua Splash, on you"
        description="It is a light mix of blue and green, like shallow sea water. See if it suits you, find what to wear with it, and try aqua clothes on your own photo."
        breadcrumbs={[
          { name: "Virtual Try-On", path: routes.virtualTryOn },
          { name: "Color of the Year 2027", path: routes.colorOfTheYear2027 },
        ]}
        actions={
          <>
            <Button href="#your-color" size="lg" icon={<ArrowRight className="size-4" />}>
              See the color on you
            </Button>
            <Button href="#outfits" size="lg" variant="secondary">
              Outfit ideas
            </Button>
          </>
        }
      />

      <Section spacing="compact" ariaLabelledBy="what-title" containerSize="narrow">
        <SectionHeading id="what-title" title="What is the Color of the Year 2027?" />
        <div className="mt-6 grid gap-6 sm:grid-cols-[11rem_1fr] sm:items-center">
          <div className="overflow-hidden rounded-xl border border-line">
            <div className="h-36" style={{ backgroundColor: AQUA }} aria-hidden="true" />
            <p className="bg-white px-4 py-3 text-sm text-muted">
              <strong className="block text-ink">Aqua Splash</strong>
              On screen, about {AQUA}
            </p>
          </div>
          <p className="text-[15px] leading-relaxed text-muted sm:text-base">
            <strong className="text-ink">Pantone chose Aqua Splash (14-4812) on December 1, 2026.</strong> It follows Cloud Dancer, the soft white of 2026. Pantone sees it in smart fashion, sportswear and everyday clothes, and in light fabrics that move, such as{" "}
            <a href="https://fashionunited.com/news/fashion/what-is-pantones-color-of-the-year-2027-meet-aqua-splash/2026120176035" className={link}>
              chiffon
            </a>
            . Nobody has to wear it. But you will probably see more of it in stores this spring.
          </p>
        </div>
      </Section>

      <Section id="your-color" tone="surface" ariaLabelledBy="your-color-title" className="scroll-mt-10">
        <SectionHeading
          id="your-color-title"
          eyebrow="Free, no account"
          title="Does Aqua Splash suit you?"
          description="Stores hold fabric under your face to check a color. This does the same with your photo, and the photo stays on your device."
        />
        <div className="mt-10">
          <ColorNearFace />
        </div>
      </Section>

      <Section id="outfits" ariaLabelledBy="outfits-title" className="scroll-mt-10">
        <SectionHeading id="outfits-title" eyebrow="Outfit ideas" title="What to wear with Aqua Splash" description="Six colors you may already have at home." />
        <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {pairs.map((pair) => (
            <li key={pair.name} className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
              <Outfit bottom={pair.hex} />
              <h3 className="mt-4 text-lg font-semibold text-ink">Aqua and {pair.name.toLowerCase()}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-muted">{pair.feel}. {pair.wear}.</p>
            </li>
          ))}
        </ul>
        <h3 className="mt-14 text-xl font-semibold text-ink">How much of it should you wear?</h3>
        <CompareTable className="mt-6" caption="How much aqua to wear" head={["Amount", "What to wear", "Good when"]} rows={amounts} />
      </Section>

      <Section id="try-now" tone="surface" ariaLabelledBy="aqua-try-title" className="scroll-mt-10">
        <SectionHeading
          id="aqua-try-title"
          eyebrow="Before you buy"
          title="Try aqua clothes on your own photo"
          description="Save the store's photo of an aqua shirt or dress. Choose 'Your own' below, upload it, and add a photo of yourself. The first 2 are free, no account."
        />
        <div className="mt-10 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? <HomeTryOn /> : <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>For a try-on, your photo is sent to us only to make your picture, and is removed within 7 days. Use only your own photo. Not for children under 16.</span>
        </p>
      </Section>

      <Section ariaLabelledBy="aqua-stores-title" containerSize="narrow">
        <SectionHeading id="aqua-stores-title" eyebrow="For clothing stores" title="Selling aqua this spring?" />
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
          <p>
            <strong className="text-ink">Use the words shoppers search for.</strong> Put &ldquo;aqua&rdquo; in the product name, and not only a name such as &ldquo;Lagoon&rdquo;. Show one photo in daylight, because this color changes a lot under yellow light.
          </p>
          <p>
            <strong className="text-ink">Help people who are not sure.</strong> A new color is a harder choice than black. A{" "}
            <a href={routes.business} className={link}>
              try-on button on your product page
            </a>{" "}
            lets them see it on themselves first. For sale dates, use our{" "}
            <a href={routes.retailCalendar2027} className={link}>
              2027 retail calendar
            </a>
            .
          </p>
        </div>
        <HonestyNote className="mt-8" title="About this page">
          Tryonclick is not connected to Pantone. The colors on this page are close screen matches, and your screen may show them a little differently.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="aqua-faq-title" containerSize="narrow">
        <SectionHeading id="aqua-faq-title" title="Questions about the Color of the Year 2027" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.clothesChanger} />

      <CtaBand
        title="New color, no guessing"
        description="See the piece on your own photo before you spend money on it."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Add it to my store", href: routes.install }}
      />
    </>
  );
}
