import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Camera, ListChecks, Palette, Ruler, Shirt, ShieldCheck, Smartphone } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";
import { tryOnConfigured } from "@/lib/tryon/server";
import type { FaqItem } from "@/types/product";
import { HomeTryOn } from "@/components/home/HomeTryOn";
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
  title: "Virtual Dressing Room for Online Stores",
  description:
    "Add a virtual dressing room to your clothing store with one line of code. Shoppers add a photo and see your clothes on themselves. Try it live, free.",
  path: routes.dressingRoom,
  keywords: ["virtual dressing room", "virtual dressing room for online stores", "online dressing room", "virtual changing room", "virtual dressing room app"],
});

/** An honest side by side: what a shop's own dressing room gives, and what the online one can and cannot. */
const rooms = [
  { question: "Does this color and style suit me?", shop: "Yes, in the mirror", online: "Yes, on their own photo" },
  { question: "Which size should I take?", shop: "Yes, by putting it on", online: "An estimate from four questions or your size chart" },
  { question: "How does the fabric feel?", shop: "Yes", online: "No. Describe the fabric in your product text" },
  { question: "Can I move and sit in it?", shop: "Yes", online: "No. The picture shows one standing pose" },
  { question: "Can I try it at home, at any hour?", shop: "No", online: "Yes, on a phone or a computer" },
];

const setup: Step[] = [
  { title: "Make your line", description: "Open the install page, choose the button's text, color and place, and copy one line of code. You can add your size chart there too." },
  { title: "Paste it once", description: "Put the line in your product page template. Every product that uses the template gets the button. There are steps for Shopify, WooCommerce and other sites." },
  { title: "Try five products yourself", description: "Use your own photo on your phone. If one product looks poor, change its first photo and test again." },
];

const photoRules = [
  { icon: Shirt, title: "One item, front view", description: "Show the whole piece with nothing cut off. If the hem is missing, the AI has to guess it." },
  { icon: Camera, title: "Clear light, plain background", description: "A flat photo, a hanger or a model all work. Dark and busy photos do not." },
  { icon: Palette, title: "The true color", description: "The picture copies the color in your photo. If the photo is too yellow, the result will be too." },
  { icon: ListChecks, title: "No text on the photo", description: "Sale stickers and logos over the clothing can end up on the shopper." },
];

const measures = [
  { icon: Smartphone, title: "How many shoppers use it", description: "Your free store dashboard counts the try-ons made on your store. If the number is very low, move the button closer to the size buttons." },
  { icon: Shirt, title: "Orders on those products", description: "Compare the same products for 30 days before and after. Try not to start a sale in the same month." },
  { icon: Ruler, title: "Why people return things", description: "Ask for a reason with every return. A dressing room can help with 'it did not suit me'. For 'wrong size', improve your size chart." },
];

const faq: FaqItem[] = [
  {
    question: "What is a virtual dressing room?",
    answer:
      "It is the online version of a shop's changing room. The shopper sees clothes on themselves on a screen before buying. Some tools use a live camera, some build a 3D body, and some, like Tryonclick, make a picture from the shopper's own photo.",
  },
  {
    question: "Is a virtual dressing room the same as a virtual fitting room?",
    answer:
      "Most people use the two names for the same thing. Be careful with the word 'fitting', though. A picture shows how clothes may look, and it does not prove that a size will fit. That is why Tryonclick keeps the size suggestion separate from the picture.",
  },
  {
    question: "How much does a virtual dressing room cost?",
    answer: `Tryonclick is free for stores during early access. With a free store key, each shopper gets ${TRYON_STORE_PER_DAY} try-ons a day on your store. Paid plans from $9.99 a month are planned but not on sale yet, and nothing is charged today.`,
  },
  {
    question: "Do I need 3D models of my clothes?",
    answer: "No. It uses the product photos you already have. Tools that dress a 3D body do need a 3D model of each item, and that takes more time and money.",
  },
  {
    question: "Do shoppers need an app or an account?",
    answer: "No. The dressing room opens on your product page, on a phone or a computer. With a free store key, your shoppers are never asked to sign in.",
  },
  {
    question: "Which products does it work for?",
    answer:
      "Tops, jackets, pants, skirts, dresses and jumpsuits. It is made for clothing, so it is not the right tool for shoes, glasses or jewelry. Lace, sheer fabric and small printed text are harder for the AI, so test those items first.",
  },
  {
    question: "What happens to my shoppers' photos?",
    answer:
      "A photo is sent to Tryonclick only when the shopper presses the button on your store. It is used to make their picture, removed within 7 days, and never sent to you. We do not use it to train AI.",
  },
];

const link = "text-primary-500 underline underline-offset-2";
const body = "text-[15px] leading-relaxed text-muted sm:text-base";

export default function VirtualDressingRoomPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="For online clothing stores"
        title="A virtual dressing room for your online store"
        description="Shoppers press one button on your product page, add a photo, and see your clothes on themselves in under a minute. You add it with one line of code. It is free in early access."
        breadcrumbs={[
          { name: "For Business", path: routes.business },
          { name: "Virtual Dressing Room", path: routes.dressingRoom },
        ]}
        actions={
          <>
            <Button href={routes.install} size="lg" icon={<ArrowRight className="size-4" />}>
              Add it to my store free
            </Button>
            <Button href="#try-now" size="lg" variant="secondary">
              Try the dressing room
            </Button>
          </>
        }
      />

      <Section spacing="compact" ariaLabelledBy="see-title">
        <SectionHeading
          id="see-title"
          eyebrow="On your product page"
          title="What your shoppers see"
          description="A 'See it on me' button sits where you place it, for example under your cart button. The dressing room opens on top of the page, so shoppers never leave your store."
        />
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          <figure className="lg:col-span-8">
            <Image
              src="/images/integrations/shopify-button.webp"
              width={1554}
              height={1182}
              alt="A dress product page with size buttons, an Add to bag button and a blue See it on me button below it"
              sizes="(min-width: 1280px) 800px, (min-width: 1024px) 64vw, 100vw"
              className="h-auto w-full rounded-xl border border-line"
            />
            <figcaption className="mt-3 text-sm text-muted">1. The button on a product page.</figcaption>
          </figure>
          <figure className="mx-auto w-full max-w-[20rem] lg:col-span-4">
            <Image
              src="/images/integrations/shopify-panel.webp"
              width={780}
              height={1344}
              alt="The dressing room on a phone: a box to add your photo next to the dress, and a link to find your size"
              sizes="320px"
              className="h-auto w-full rounded-xl border border-line"
            />
            <figcaption className="mt-3 text-sm text-muted">2. The dressing room that opens, on a phone.</figcaption>
          </figure>
        </div>
        <p className="mt-6 text-[15px] text-muted">
          These are real screenshots from our{" "}
          <a href={routes.demoStore} className={link}>
            demo store
          </a>
          , which is a sample shop on this website.
        </p>
      </Section>

      <Section id="try-now" tone="surface" ariaLabelledBy="try-now-title" className="scroll-mt-10">
        <SectionHeading
          id="try-now-title"
          eyebrow="Try it now"
          title="Step into the dressing room"
          description="Use one of our samples, or upload a photo of your own product to see how your clothes come out. Your first 2 tries are free, no account."
        />
        <div className="mt-10 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? (
            <HomeTryOn />
          ) : (
            <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>
          )}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>Your photo is used only to make your picture and is removed within 7 days. Use only your own photo, or one you have permission to use.</span>
        </p>
      </Section>

      <Section ariaLabelledBy="compare-title" containerSize="narrow">
        <SectionHeading
          id="compare-title"
          eyebrow="Be clear with shoppers"
          title="Shop dressing room or virtual dressing room?"
          description="An online dressing room answers some questions very well and others not at all. Tell shoppers which is which, and they will trust it more."
        />
        <div tabIndex={0} role="region" aria-label="Dressing rooms compared" className="mt-8 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[36rem] text-left text-[15px]">
            <caption className="sr-only">What a shopper can find out in a shop&apos;s dressing room and in a virtual one</caption>
            <thead className="bg-surface text-sm text-ink">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">The shopper asks</th>
                <th scope="col" className="px-4 py-3 font-semibold">In a shop</th>
                <th scope="col" className="px-4 py-3 font-semibold">On your website</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-muted">
              {rooms.map((row) => (
                <tr key={row.question} className="align-top">
                  <th scope="row" className="px-4 py-3 font-semibold text-ink">{row.question}</th>
                  <td className="px-4 py-3">{row.shop}</td>
                  <td className="px-4 py-3">{row.online}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mt-6 ${body}`}>
          For the size question, add{" "}
          <a href={routes.blogPost("how-to-make-a-size-chart-for-your-clothing-brand")} className={link}>
            your own size chart
          </a>
          . You can make one with our free{" "}
          <a href={routes.sizeChartGenerator} className={link}>
            size chart generator
          </a>
          . Shoppers then get one of your real sizes as a suggestion, next to the picture.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="setup-title">
        <SectionHeading
          id="setup-title"
          eyebrow="Set it up"
          title="Open your dressing room in 3 steps"
          description="It takes a few minutes, and you can remove the line at any time."
        />
        <StepList steps={setup} className="mt-10" />
        <p className={`mt-6 ${body}`}>
          Detailed steps:{" "}
          <a href={routes.shopify} className={link}>
            Shopify
          </a>
          ,{" "}
          <a href={routes.woocommerce} className={link}>
            WooCommerce
          </a>{" "}
          and{" "}
          <a href={routes.install} className={link}>
            any other website
          </a>
          . A one-click Shopify app and a WordPress plugin are planned, but not ready yet.
        </p>
      </Section>

      <Section ariaLabelledBy="photos-title">
        <SectionHeading
          id="photos-title"
          eyebrow="Your product photos"
          title="Good photos make a good dressing room"
          description="You do not need a new photo shoot. Check that the first photo of each product follows these four rules."
        />
        <FeatureGrid features={photoRules} columns={4} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="measure-title">
        <SectionHeading
          id="measure-title"
          eyebrow="After 30 days"
          title="How to tell if it is working"
          description="We are a new product and have no sales results to show you yet. So measure it in your own store, with these three numbers."
        />
        <FeatureGrid features={measures} columns={3} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="room-faq-title" containerSize="narrow">
        <SectionHeading id="room-faq-title" title="Questions about virtual dressing rooms" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.dressingRoom} tone="surface" />

      <CtaBand
        title="Give your online store a dressing room"
        description="One line of code, your own product photos, and free in early access."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "See the demo store", href: routes.demoStore }}
      />
    </>
  );
}
