import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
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

/** The Shopify article quoted below was read on this date (it was last updated on December 1, 2026). */
const READ_ON = "December 31, 2026";

export const metadata: Metadata = createMetadata({
  title: "Virtual Fitting Room vs AR Mirror Compared",
  description:
    "An AR mirror is a screen in a shop. A virtual fitting room usually runs online, on the shopper's phone. Compare what each needs, costs and suits best.",
  path: routes.compareFittingRoomMirror,
  keywords: ["virtual fitting room vs ar mirror", "ar mirror", "smart mirror fitting room", "virtual fitting room", "ar mirror vs virtual try on"],
});

const link = "text-primary-500 underline underline-offset-2";

const rows = [
  ["Where it is used", "On a website or app, at home", "In a physical shop"],
  ["What the shopper uses", "Their own phone or computer", "A large screen with a camera in the store"],
  ["What the store needs", "A try-on tool on its product pages", "A screen, cameras or sensors, and space for each shop"],
  ["What the products need", "AI photo tools: normal product photos. 3D tools: a 3D model of each item", "Usually a digital or 3D version of each item"],
  ["What the shopper sees", "A new picture, or a live camera view", "The product on their live reflection"],
  ["Best for", "Clothes sold online", "Makeup, glasses and jewelry, and in-store events"],
  ["Shows the real fit", "No. It shows the look", "No. It shows the look"],
  ["Cost for the store", "Often a monthly fee, with free plans to test", "Hardware for every location, plus software"],
  ["Time to start", "Minutes to hours", "Weeks, with installation"],
];

const online: Step[] = [
  { title: "The shopper taps a button", description: "A 'See it on me' button sits on your product page, next to the size and the price." },
  { title: "They add one photo", description: "A photo from their phone is enough. No app, no account and no special camera." },
  { title: "They see your item on them", description: "AI uses your normal product photo, so you do not need 3D models. The picture is ready in under a minute." },
];

const faq: FaqItem[] = [
  {
    question: "What is the difference between a virtual fitting room and an AR mirror?",
    answer:
      "An AR mirror is a screen in a physical shop that shows products on your live reflection. A virtual fitting room is the wider idea: any tool that lets you see a product on yourself without wearing it. Most virtual fitting rooms run online, on the shopper's own phone or computer. So an AR mirror is one kind of virtual fitting room.",
  },
  {
    question: "What is an AR mirror?",
    answer:
      "It is an interactive screen with a camera. It adds a product, such as lipstick, glasses or a jacket, on top of your live image, so it looks as if you are wearing it. It is also called a smart mirror or a magic mirror.",
  },
  {
    question: "Which is better for an online clothing store?",
    answer:
      "A virtual fitting room that runs on your website. Your shoppers are at home, so a screen in a shop cannot reach them. For clothes, AI photo try-on is the easiest to start, because it works from the product photos you already have.",
  },
  {
    question: "Which is better for a physical shop?",
    answer:
      "An AR mirror can suit a shop that sells makeup, glasses or jewelry, or that wants an eye-catching experience in store. For clothes in a shop, a real fitting room still tells shoppers the most, because they can feel the fit and the fabric.",
  },
  {
    question: "Do I need 3D models of my products?",
    answer:
      "For AR mirrors and live camera try-on, usually yes. For AI photo try-on, no. It makes the picture from a normal product photo.",
  },
  {
    question: "Which one costs less?",
    answer:
      "An online virtual fitting room usually costs much less to start. Many try-on apps have a free plan and paid plans from about $15 to $20 a month. An AR mirror needs hardware in each shop, and its price is normally given on request.",
  },
  {
    question: "Does either one show if clothes will fit?",
    answer:
      "No. Both show how an item may look on you. Neither measures you or the clothes, so the size still comes from your measurements and the size chart.",
  },
];

export default function FittingRoomVsMirrorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Compare"
        title="Virtual fitting room vs AR mirror: what is the difference?"
        description="An AR mirror is a screen inside a shop. A virtual fitting room usually runs online, on the shopper's own phone. Here is what each one needs, what it costs to start, and which suits your store."
        breadcrumbs={[
          { name: "Virtual Try-On", path: routes.virtualTryOn },
          { name: "Virtual Fitting Room vs AR Mirror", path: routes.compareFittingRoomMirror },
        ]}
        actions={
          <>
            <Button href={routes.demoStore} size="lg" icon={<ArrowRight className="size-4" />}>
              See an online fitting room
            </Button>
            <Button href={routes.tryOn} size="lg" variant="secondary">
              Try it on my photo
            </Button>
          </>
        }
      />

      <Section spacing="compact" ariaLabelledBy="short-title">
        <SectionHeading id="short-title" title="The short answer" />
        <div className="mt-8 grid gap-4 sm:gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-primary-500 bg-primary-50/60 p-6">
            <h3 className="text-lg font-semibold text-ink">Virtual fitting room</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Any tool that lets a shopper see a product on themselves without wearing it. Most run <strong className="text-ink">online</strong>, on
              the shopper&apos;s own phone or computer. For clothes, the shopper adds a photo and gets a picture of themselves in the item.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-white p-6">
            <h3 className="text-lg font-semibold text-ink">AR mirror</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              A screen with a camera <strong className="text-ink">inside a physical shop</strong>. It adds products to the shopper&apos;s live
              reflection. It is also called a smart mirror or magic mirror, and it is one kind of virtual fitting room.
            </p>
          </div>
        </div>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Shopify describes an AR mirror as an interactive display that uses cameras, sensors and imagery to put virtual items on a person&apos;s
          real-time reflection (
          <a href="https://www.shopify.com/blog/ar-mirror" className={link} target="_blank" rel="noopener noreferrer">
            Shopify, AR mirror guide
          </a>
          , read on {READ_ON}). The same idea can also run through a phone or web camera, which is where the two terms overlap.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="table-title">
        <SectionHeading id="table-title" eyebrow="Side by side" title="Virtual fitting room vs AR mirror" />
        <CompareTable className="mt-8" caption="Virtual fitting room and AR mirror compared" head={["", "Virtual fitting room (online)", "AR mirror (in store)"]} rows={rows} />
      </Section>

      <Section ariaLabelledBy="pick-title">
        <SectionHeading id="pick-title" eyebrow="Which one for you" title="How to choose" />
        <div className="mt-8 grid gap-4 sm:gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-6">
            <h3 className="text-lg font-semibold text-ink">Choose an online virtual fitting room if</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>most of your sales happen on your website</li>
              <li>you sell clothes: tops, pants, dresses, jackets</li>
              <li>you want to start this week, without buying hardware</li>
              <li>you have normal product photos and no 3D models</li>
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-white p-6">
            <h3 className="text-lg font-semibold text-ink">Choose an AR mirror if</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>you have a physical shop with regular visitors</li>
              <li>you sell makeup, glasses or jewelry</li>
              <li>you want a show piece that draws people into the shop</li>
              <li>you have a budget for screens, setup and 3D product models</li>
            </ul>
          </div>
        </div>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Many brands use both: a mirror in their main shop and an online fitting room on their website. If you only sell online, the mirror has
          nobody to stand in front of it.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="online-title">
        <SectionHeading
          id="online-title"
          eyebrow="For online clothing stores"
          title="How an online virtual fitting room works"
          description="This is the kind we make. It uses AI and the shopper's photo, with no hardware and no 3D models."
        />
        <StepList steps={online} className="mt-10" />
        <HonestyNote className="mt-8" title="We make one of these">
          Tryonclick is an online virtual fitting room for clothes, so read this page with that in mind. We do not make AR mirrors, and we have not
          tested any. It is free for stores in early access:{" "}
          <a href={routes.install} className={link}>
            add it to your store
          </a>
          , or read more about our{" "}
          <a href={routes.dressingRoom} className={link}>
            virtual dressing room for online stores
          </a>
          .
        </HonestyNote>
      </Section>

      <Section ariaLabelledBy="limits-title" containerSize="narrow">
        <SectionHeading id="limits-title" eyebrow="Be realistic" title="What neither one can do" />
        <ul className="mt-8 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
          <li>
            <strong className="text-ink">Show the real fit.</strong> Both show the look. Neither can feel if a waistband is tight. Keep a clear size
            chart, or add{" "}
            <a href={routes.sizeRecommendation} className={link}>
              size guidance
            </a>
            .
          </li>
          <li>
            <strong className="text-ink">Show the fabric.</strong> Weight, stretch and softness do not come through a screen.
          </li>
          <li>
            <strong className="text-ink">Promise fewer returns.</strong> Big numbers usually come from companies that sell the tools. We looked at the
            studies in{" "}
            <a href={routes.blogPost("does-virtual-try-on-reduce-returns")} className={link}>
              does virtual try-on reduce returns
            </a>
            .
          </li>
        </ul>
      </Section>

      <Section tone="surface" ariaLabelledBy="mirror-faq-title" containerSize="narrow">
        <SectionHeading id="mirror-faq-title" title="Questions about virtual fitting rooms and AR mirrors" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.dressingRoom} />

      <CtaBand
        title="See an online fitting room working"
        description="Open our demo store and try an item on your own photo. No account needed."
        primary={{ label: "Open the demo store", href: routes.demoStore }}
        secondary={{ label: "Add it to my store", href: routes.install }}
      />
    </>
  );
}
