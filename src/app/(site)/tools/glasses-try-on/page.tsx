import type { Metadata } from "next";
import { Camera, Glasses, ScanFace, Sun } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { FRAME_STYLES, frames, framesFor } from "@/lib/face/glasses";
import { FACE_SHAPES, faceShapeInfo } from "@/lib/face/shape";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { GlassesTryOn } from "@/components/tools/GlassesTryOn";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Virtual Glasses Try-On: Try Frames on Your Face",
  description:
    "Try on glasses online, free. Add one photo and see 7 frame styles and sunglasses on your face, with the styles that suit your face shape. No upload to us.",
  path: routes.glassesTryOn,
  keywords: ["virtual glasses try on", "try on glasses online", "glasses try on with photo", "sunglasses try on virtual", "what glasses suit my face", "virtual try on glasses free"],
});

const link = "text-primary-500 underline underline-offset-2";

const steps: Step[] = [
  { title: "Add a photo of your face", description: "Take a selfie or choose a photo. Look straight at the camera, without glasses on." },
  { title: "Pick a frame", description: "Choose from seven styles, six frame colors and clear or sunglass lenses. The frames marked Suits you match your face shape." },
  { title: "Adjust and save", description: "Make the frame bigger or smaller, move it up or down, and save the picture to compare styles later." },
];

const tips = [
  { icon: ScanFace, title: "Face the camera", description: "Hold the phone at eye level and look straight into it. On a turned head the frame sits off to one side." },
  { icon: Glasses, title: "Take your glasses off", description: "The tool finds your eyes to place the frame. Your own glasses can hide them, and they would show under the new pair." },
  { icon: Sun, title: "Use even light", description: "Face a window. A strong shadow across your eyes makes them harder to find." },
  { icon: Camera, title: "Keep some distance", description: "Hold the phone at arm's length. A very close selfie makes your nose bigger and your face narrower than it is." },
];

const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : (items[0] ?? ""));
/** Face shapes whose advice names this frame style. */
const shapesFor = (style: (typeof FRAME_STYLES)[number]) => FACE_SHAPES.filter((shape) => framesFor(shape).includes(style)).map((shape) => faceShapeInfo[shape].name);

const styleRows = FRAME_STYLES.map((style) => [frames[style].name, frames[style].look, shapesFor(style).join(", ") || "Any"]);
const shapeRows = FACE_SHAPES.map((shape) => [faceShapeInfo[shape].name, faceShapeInfo[shape].glasses.join(", "), faceShapeInfo[shape].avoid]);

const faq: FaqItem[] = [
  {
    question: "How can I try on glasses online?",
    answer:
      "Add a front-facing photo to the tool above. It finds your eyes and the width of your face, then draws the frame you pick in the right place. You can change the style, the color and the lenses, and save the picture.",
  },
  {
    question: "Is the virtual glasses try-on free?",
    answer: "Yes. It is free, with no sign-up and no limit on how many frames you try.",
  },
  {
    question: "Is my photo uploaded or saved?",
    answer:
      "No. The glasses are drawn inside your browser and the photo is never sent to our server. Nothing is saved, and the photo is gone when you close or reload the page.",
  },
  {
    question: "Can I try on sunglasses too?",
    answer: "Yes. Pick dark, brown or green lenses and any frame becomes a pair of sunglasses. Aviator and square frames are the most common sunglass styles.",
  },
  {
    question: "Which glasses suit my face shape?",
    answer: `As a rule, pick a frame that contrasts with your face. Round faces usually suit ${list(faceShapeInfo.round.glasses.slice(0, 3)).toLowerCase()} frames, and square faces usually suit ${list(faceShapeInfo.square.glasses.slice(0, 3)).toLowerCase()} frames. The tool works out your face shape from the photo and marks the styles that suit it.`,
  },
  {
    question: "Are these real glasses I can buy?",
    answer:
      "No. They are our own drawings of the common frame styles, so you can see which style and color suit you before you shop. They are not products from a brand, and the tool cannot tell you a frame size in millimetres.",
  },
  {
    question: "How do I know what size glasses I need?",
    answer:
      "Frames carry three numbers in millimetres, for example 52-18-140: the lens width, the bridge width and the arm length. The easiest way to find yours is to read them inside the arm of a pair that fits you. As a guide, the frame should be about as wide as your face at the temples.",
  },
];

export default function GlassesTryOnPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="Virtual glasses try-on"
        description="See glasses on your own face before you shop. Add one photo, then try seven frame styles, six colors and sunglass lenses. The photo stays on your device."
        breadcrumbs={[
          { name: "Face Shape Detector", path: routes.faceShapeDetector },
          { name: "Glasses Try-On", path: routes.glassesTryOn },
        ]}
      />

      <Section ariaLabelledBy="glasses-tool-title" spacing="compact">
        <h2 id="glasses-tool-title" className="sr-only">
          Try glasses on your photo
        </h2>
        <GlassesTryOn />
        <HonestyNote className="mt-6" title="It shows the style, not a product">
          The frames are drawings of common styles, sized to your face in the photo. They show which shape and color suit you. They are not real products,
          and a real frame can sit a little differently. Try the pair on, or check the store&apos;s return rules, before you buy.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="glasses-steps-title">
        <SectionHeading id="glasses-steps-title" eyebrow="How it works" title="Three steps, about a minute" />
        <StepList className="mt-10" steps={steps} />
      </Section>

      <Section ariaLabelledBy="glasses-styles-title">
        <SectionHeading
          id="glasses-styles-title"
          eyebrow="The frames"
          title="Seven frame styles you can try"
          description="What each style looks like, and the face shapes it usually suits."
        />
        <CompareTable className="mt-8" caption="Glasses frame styles and the face shapes they usually suit" head={["Frame style", "The look", "Usually suits"]} rows={styleRows} />
      </Section>

      <Section tone="surface" ariaLabelledBy="glasses-shape-title">
        <SectionHeading
          id="glasses-shape-title"
          eyebrow="By face shape"
          title="Which glasses suit your face shape"
          description="The usual rule is contrast: soft frames on angular faces, and angular frames on soft faces."
        />
        <CompareTable className="mt-8" caption="Glasses by face shape" head={["Face shape", "Frames that usually suit it", "Usually less flattering"]} rows={shapeRows} />
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          Not sure of your shape? The{" "}
          <a href={routes.faceShapeDetector} className={link}>
            face shape detector
          </a>{" "}
          measures it from one photo and shows the numbers behind the answer. These are style guides, not rules. If a frame looks good on you in the
          try-on, it is a good frame for you.
        </p>
      </Section>

      <Section ariaLabelledBy="glasses-tips-title">
        <SectionHeading id="glasses-tips-title" eyebrow="A better result" title="How to take the photo" />
        <FeatureGrid className="mt-10" columns={4} features={tips} />
      </Section>

      <Section tone="surface" ariaLabelledBy="glasses-faq-title" containerSize="narrow">
        <SectionHeading id="glasses-faq-title" title="Questions about trying on glasses online" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.sizeRecommendation} />

      <CtaBand
        title="Glasses sorted. Now try on the outfit."
        description="Add one photo and see a garment on you, free for your first 2 try-ons."
        primary={{ label: "Try on clothes free", href: routes.tryOn }}
        secondary={{ label: "Find my face shape", href: routes.faceShapeDetector }}
      />
    </>
  );
}
