import type { Metadata } from "next";
import { Camera, Glasses, ScanFace, Sun } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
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
import { FaceShapeDetector } from "@/components/tools/FaceShapeDetector";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Face Shape Detector: What Is My Face Shape?",
  description:
    "Free face shape detector. Add one photo to see if your face is oval, round, square, heart, diamond, oblong or triangle. The photo stays on your device.",
  path: routes.faceShapeDetector,
  keywords: ["face shape detector", "what is my face shape", "face shape finder", "face shape for glasses", "face shape analyzer", "face shape detector free"],
});

const link = "text-primary-500 underline underline-offset-2";

const steps: Step[] = [
  { title: "Add a photo of your face", description: "Take a selfie or choose a photo. Look straight at the camera, with your hair off your face." },
  { title: "The tool measures it", description: "It finds your forehead, cheekbones, jaw and chin, and compares their widths and angles. This happens inside your browser." },
  { title: "See your shape", description: "You get your face shape, the measurements behind it, and the glasses styles that usually suit it." },
];

const tips = [
  { icon: ScanFace, title: "Face the camera", description: "Hold the phone at eye level and look straight into it. A turned or tilted head changes the widths." },
  { icon: Sun, title: "Use even light", description: "Stand facing a window. A strong shadow on one side hides the edge of your face." },
  { icon: Glasses, title: "Show your whole face", description: "Take off glasses and hats, and push your hair back from your forehead and jaw." },
  { icon: Camera, title: "Keep some distance", description: "Hold the phone at arm's length. Very close selfies make the nose bigger and the face narrower." },
];

const shapes = FACE_SHAPES.map((shape) => [faceShapeInfo[shape].name, faceShapeInfo[shape].summary.replace(/^Your /, "The ").replace(/ your /g, " the "), faceShapeInfo[shape].glasses.slice(0, 3).join(", ")]);

const faq: FaqItem[] = [
  {
    question: "What is my face shape?",
    answer:
      "Add a front-facing photo to the tool above. It measures your forehead, cheekbones, jaw and chin and tells you which of seven shapes is closest: oval, round, square, oblong, heart, diamond or triangle.",
  },
  {
    question: "How does the face shape detector work?",
    answer:
      "It finds points on your face in the photo, then compares four things: how long your face is for its width, how wide your jaw is next to your cheekbones, how pointed your chin is, and how sharp the corner of your jaw is.",
  },
  {
    question: "Is my photo uploaded or saved?",
    answer:
      "No. The photo is measured inside your browser and never sent to our server. Nothing is saved, and the photo is gone when you close or reload the page.",
  },
  {
    question: "How accurate is it?",
    answer:
      "It is an estimate. Face shape is a judgment, and many faces sit between two shapes. We set the rules on 21 front-facing portraits and it matched the commonly quoted shape for 18 of them. Expect it to be right less often on everyday photos, and try two or three photos to see if the answer stays the same.",
  },
  {
    question: "Which glasses suit my face shape?",
    answer:
      "The common advice is to choose frames that contrast with your face: angular frames for a round face, and round or oval frames for a square face. Oval faces suit most styles. Your result lists the styles usually suggested for your shape.",
  },
  {
    question: "Is the face shape detector free?",
    answer: "Yes. It is free, with no sign-up and no limit on how many photos you try.",
  },
  {
    question: "Why did I get a different shape with another photo?",
    answer:
      "The camera angle, the distance, your expression and your hair all change the measurements. A photo taken from below makes the jaw look wider, and a close selfie makes the face look narrower. Use a straight, level photo at arm's length.",
  },
];

export default function FaceShapeDetectorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free tool"
        title="Face shape detector: what is my face shape?"
        description="Add one photo and find out if your face is oval, round, square, oblong, heart, diamond or triangle. Free, with no sign-up. Your photo never leaves your device."
        breadcrumbs={[{ name: "Face Shape Detector", path: routes.faceShapeDetector }]}
      />

      <Section id="detect" spacing="compact" ariaLabelledBy="detect-title" className="scroll-mt-10">
        <h2 id="detect-title" className="sr-only">
          Find your face shape
        </h2>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
          <FaceShapeDetector />
        </div>
      </Section>

      <Section tone="surface" ariaLabelledBy="face-steps-title">
        <SectionHeading id="face-steps-title" eyebrow="How it works" title="How to find your face shape from a photo" />
        <StepList steps={steps} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="face-shapes-title" containerSize="narrow">
        <SectionHeading
          id="face-shapes-title"
          eyebrow="The seven shapes"
          title="Face shapes and the glasses that suit them"
          description="This is common styling advice, not a rule. The best test is still to try the frames on."
        />
        <CompareTable className="mt-8" caption="Face shapes, how to recognise them, and glasses that usually suit them" head={["Face shape", "How to recognise it", "Glasses that usually suit"]} rows={shapes} />
      </Section>

      <Section tone="surface" ariaLabelledBy="face-tips-title">
        <SectionHeading id="face-tips-title" eyebrow="Best results" title="How to take a photo that gives the right answer" />
        <FeatureGrid features={tips} columns={4} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="face-method-title" containerSize="narrow">
        <SectionHeading id="face-method-title" eyebrow="No mystery" title="What the tool measures" />
        <ul className="mt-8 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-muted sm:text-base">
          <li>
            <strong className="text-ink">Face length</strong>, from the upper forehead to the chin, compared with the width at your cheekbones.
          </li>
          <li>
            <strong className="text-ink">Forehead and jaw width</strong>, each compared with your cheekbones.
          </li>
          <li>
            <strong className="text-ink">Chin angle.</strong> A small angle means a pointed chin, and a large one means a broad chin.
          </li>
          <li>
            <strong className="text-ink">Jaw corner angle.</strong> A sharp corner points to a square jaw, and a soft one to a round jaw.
          </li>
        </ul>
        <HonestyNote className="mt-8" title="What to expect">
          This is an estimate from one photo. The tool cannot see your hairline under your hair, and the top point it tracks sits on the forehead. On
          the 21 front-facing portraits we set the rules on, it matched the commonly quoted shape for 18. Everyday photos will do worse than that, so
          treat the result as a starting point.
        </HonestyNote>
        <p className="mt-6 text-[15px] leading-relaxed text-muted sm:text-base">
          <strong className="text-ink">Privacy:</strong> your photo is not uploaded. The face-tracking files are downloaded from Google and jsDelivr
          the first time you use the tool, which is the only contact with another server. Details are in our{" "}
          <a href={routes.privacy} className={link}>
            Privacy Policy
          </a>
          .
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="face-faq-title" containerSize="narrow">
        <SectionHeading id="face-faq-title" title="Questions about face shapes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.bodyShape} />

      <CtaBand
        title="Found your shape? Now see clothes on you."
        description="Add one photo and try on a top, a dress or a jacket. Your first 2 try-ons are free."
        primary={{ label: "Try on clothes", href: routes.tryClothesOnline }}
        secondary={{ label: "Find my body shape", href: routes.bodyShapeCalculator }}
      />
    </>
  );
}
