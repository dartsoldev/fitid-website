import type { Metadata } from "next";
import { ArrowRight, CalendarCheck, Camera, Image as ImageIcon, ShieldCheck, Shirt, Store, UserRound, Users } from "lucide-react";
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
  title: "Virtual Wedding Dress Try-On: Free, Your Photo",
  description:
    "Try on wedding dresses online with your own photo. Upload any gown picture and see it on you in under a minute. For brides, and for bridal stores.",
  path: routes.weddingTryOn,
  keywords: ["virtual wedding dress try on", "try on wedding dresses online", "virtual bridal try on", "wedding dress try on with photo", "wedding dress simulator"],
});

const link = "text-primary-500 underline underline-offset-2";

const steps: Step[] = [
  { title: "Save a gown photo", description: "Use a picture that shows the whole dress from the front, from the straps to the hem. A plain background works best." },
  { title: "Add your own photo", description: "Stand straight, facing the camera, in good light. Wear something close to your body, and show your feet." },
  { title: "Look at the shape first", description: "You get your picture in under a minute. Try two very different shapes before you compare small details." },
];

const shapes = [
  ["A-line", "Where the skirt starts to open", "The most forgiving shape. A good one to try first"],
  ["Ball gown", "Is the skirt too big for your height?", "Wide skirts can be drawn smaller than they are"],
  ["Mermaid", "Where the skirt opens: thigh or knee", "The picture cannot tell you if you can sit or dance"],
  ["Sheath or slip", "How the fabric falls over your hips", "Thin satin shows everything. See it in real life"],
  ["Empire", "Is the seam at the right height?", "Often a good shape if you want room at the waist"],
];

const limits = [
  ["Does this shape suit me?", "Yes, this is what it is for", "Yes"],
  ["White, ivory or blush next to my skin?", "A first idea. Screens change colors", "Yes, in daylight"],
  ["Is the lace really like this?", "No. Fine lace and beads can come out wrong", "Yes"],
  ["Which size do I order?", "No. Use the store's own chart", "Yes, with a fitting"],
  ["Can I walk, sit and dance?", "No. It is one standing picture", "Yes"],
];

const people = [
  { icon: UserRound, title: "Brides", description: "Find the two or three shapes you like before your first appointment. You arrive with a short list, not with 200 saved photos." },
  { icon: Users, title: "Bridesmaids in different cities", description: "Send everyone the same dress photo. Each person tries it on their own picture, and the group can compare." },
  { icon: Camera, title: "Small weddings and online orders", description: "Buying a dress you have never tried on? See the shape on yourself first, and still read the return policy." },
];

const stores = [
  { icon: Store, title: "A button on every gown page", description: "Shoppers press 'See it on me', add a photo and see your gown on themselves. It uses the product photos you already have." },
  { icon: CalendarCheck, title: "Better appointments", description: "Put your booking link near the button. Brides can come in with the gowns they already like on themselves." },
  { icon: Shirt, title: "Start with your simple gowns", description: "Satin, crepe and clean shapes give the best pictures. Test heavy lace and long trains yourself before you switch the button on for them." },
];

const faq: FaqItem[] = [
  {
    question: "Can I try on wedding dresses online for free?",
    answer: `Yes. Your first 2 pictures are free with no account. Sign in with Google and you get ${SIGNUP_BONUS_CREDITS} more. No card is needed.`,
  },
  {
    question: "Can I upload a wedding dress from any store?",
    answer: "Yes. Save the gown's photo or take a screenshot, then upload it. A front view with the whole dress in the picture gives the best result.",
  },
  {
    question: "How real does it look?",
    answer: "The overall shape, length and color are usually the useful part. Lace, beading, sheer sleeves and long trains are harder for AI, so small details can be wrong. Use the picture to choose a style, not to check the finish.",
  },
  {
    question: "Can I add a veil, shoes or jewelry?",
    answer: "No. Tryonclick is made for clothes, so it shows the dress only.",
  },
  {
    question: "Does it tell me my wedding dress size?",
    answer: "No. Bridal sizes are often different from your everyday size, and each maker has its own chart. Measure your chest, waist and hips, and ask the store which size to order.",
  },
  {
    question: "Can my mother or a friend see the picture?",
    answer: "You can download it and send it to anyone you like. We do not show it to other people.",
  },
  {
    question: "What happens to my photo?",
    answer: "It is used only to make your picture, removed within 7 days, and never used to train AI. Please use your own photo, or one you have permission to use.",
  },
  {
    question: "I own a bridal store. What does it cost?",
    answer: "It is free for stores in early access. You add one line of code to your website, and your shoppers do not need an account or an app.",
  },
];

export default function VirtualWeddingDressTryOnPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="For brides and bridal stores"
        title={
          <>
            Virtual wedding dress <span className="whitespace-nowrap">try-on</span>, with your own photo
          </>
        }
        description="Upload a gown you love and see its shape on you in under a minute. Then book the fitting for the ones that made you smile."
        breadcrumbs={[
          { name: "Virtual Try-On for Dresses", path: routes.dressTryOn },
          { name: "Wedding Dresses", path: routes.weddingTryOn },
        ]}
        actions={
          <>
            <Button href="#try-now" size="lg" icon={<ArrowRight className="size-4" />}>
              Try on a gown free
            </Button>
            <Button href="#bridal-stores" size="lg" variant="secondary">
              I own a bridal store
            </Button>
          </>
        }
      />

      <Section id="try-now" spacing="compact" ariaLabelledBy="try-title" className="scroll-mt-10">
        <SectionHeading
          id="try-title"
          eyebrow="Try it now"
          title="See a wedding dress on yourself"
          description="Upload the gown photo you saved. No photo ready? Test it with one of our sample dresses first. The first 2 are free, no account."
        />
        <div className="mt-10 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          {tryOnConfigured() ? <HomeTryOn dressesOnly /> : <HonestyNote title="The live demo is offline right now">Please check back in a little while.</HonestyNote>}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>Your photo is used only to make your picture and is removed within 7 days. Our samples are everyday dresses, not wedding gowns.</span>
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="how-title">
        <SectionHeading id="how-title" eyebrow="How it works" title="Try on wedding dresses online in 3 steps" />
        <StepList steps={steps} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="shapes-title">
        <SectionHeading id="shapes-title" eyebrow="What to look at" title="Which wedding dress shape should you try?" description="Try at least one that you think is not for you. Many people are surprised." />
        <CompareTable className="mt-8" caption="Wedding dress shapes" head={["Shape", "Look at this in your picture", "Good to know"]} rows={shapes} />
        <p className="mt-4 text-[15px] text-muted">
          Not sure what your shape is? Use the free{" "}
          <a href={routes.bodyShapeCalculator} className={link}>
            body shape calculator
          </a>
          . For guests and parties, see{" "}
          <a href={routes.formalTryOn} className={link}>
            try-on for formal dresses
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="people-title">
        <SectionHeading id="people-title" eyebrow="Who uses it" title="Made for the long search" />
        <FeatureGrid features={people} columns={3} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="limits-title" containerSize="narrow">
        <SectionHeading id="limits-title" eyebrow="Be honest" title="Online picture or real fitting?" description="You need both. The picture makes the list shorter, and the fitting makes the decision." />
        <CompareTable className="mt-8" caption="What an online picture and a real fitting can tell you" head={["Your question", "Online picture", "Real fitting"]} rows={limits} />
      </Section>

      <Section id="bridal-stores" tone="surface" ariaLabelledBy="stores-title" className="scroll-mt-10">
        <SectionHeading
          id="stores-title"
          eyebrow="For bridal stores and boutiques"
          title="Let brides see your gowns on themselves"
          description="Brides look at your website long before they visit. Give them a reason to pick your gown for the first appointment."
        />
        <FeatureGrid features={stores} columns={3} className="mt-10" />
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={routes.install} size="lg" icon={<ArrowRight className="size-4" />}>
            Add it to my bridal store
          </Button>
          <Button href={routes.contact} size="lg" variant="secondary">
            Talk to us
          </Button>
        </div>
        <p className="mt-5 flex items-start gap-2 text-[15px] text-muted">
          <ImageIcon className="mt-0.5 size-5 shrink-0 text-primary-500" aria-hidden="true" />
          <span>
            Free in early access. Want to compare first? See{" "}
            <a href={routes.tryOnSoftware} className={link}>
              virtual try-on software for stores
            </a>
            .
          </span>
        </p>
      </Section>

      <Section ariaLabelledBy="wedding-faq-title" containerSize="narrow">
        <SectionHeading id="wedding-faq-title" title="Questions about trying on wedding dresses online" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.dresses} tone="surface" />

      <CtaBand
        title="Which gown is the first one you want to see?"
        description="Upload its photo and find out in under a minute. The first 2 are free."
        primary={{ label: "Try on a gown", href: "#try-now" }}
        secondary={{ label: "Add it to my store", href: routes.install }}
      />
    </>
  );
}
