import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import { tryOnConfigured } from "@/lib/tryon/server";
import { routes } from "@/constants/routes";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HomeTryOn } from "./HomeTryOn";

/** Try before reading: the live demo, straight under the hero. */
export function TryNowSection() {
  return (
    <Section id="try-now" tone="surface" ariaLabelledBy="try-now-title" className="scroll-mt-16">
      <SectionHeading
        id="try-now-title"
        eyebrow="Try it now"
        title="See it on you in about 15 seconds"
        description={`Pick a garment and add one photo of yourself. ${TRYON_FREE_PER_DAY} free try-ons a day, no account and no card.`}
      />
      <div className="mt-10 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8">
        {tryOnConfigured() ? (
          <HomeTryOn />
        ) : (
          <HonestyNote title="The live demo is offline right now">
            Please check back soon, or read{" "}
            <a href={routes.howItWorks} className="text-primary-500 underline underline-offset-2">
              how it works
            </a>
            .
          </HonestyNote>
        )}
      </div>
      <p className="mt-4 text-sm text-muted">
        Your photo is used only to make your picture and is removed within 7 days. The garments here are drawings from our{" "}
        <a href={routes.demoStore} className="text-primary-500 underline underline-offset-2">
          demo store
        </a>
        . The picture shows how a garment may look, not whether a size fits.
      </p>
    </Section>
  );
}
