import type { Metadata } from "next";
import { Database, EyeOff, KeyRound, Lock, ShieldCheck, Trash2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Security at FitID — How We Protect Fit Profiles and Photos",
  description:
    "How FitID is designed to protect shopper photos and measurements: encryption in transit and at rest, consent-scoped access for stores, deletion on request and responsible disclosure.",
  path: routes.security,
});

const practices = [
  {
    icon: Lock,
    title: "Encryption in transit and at rest",
    description: "All traffic uses TLS. Stored photos and profile data are encrypted at rest in our cloud infrastructure.",
  },
  {
    icon: EyeOff,
    title: "Stores never receive photos",
    description: "Merchants receive try-on results and size guidance. The source photo stays inside FitID.",
  },
  {
    icon: KeyRound,
    title: "Consent-scoped access",
    description: "A store can only use your FitID after you authorize it, and only for what you authorized. Access can be revoked.",
  },
  {
    icon: Database,
    title: "Data minimization",
    description: "We ask for the measurements and images the product actually needs, and nothing else.",
  },
  {
    icon: Trash2,
    title: "Deletion on request",
    description: "You can delete your profile from the app; associated photos and derived data are removed from active systems.",
  },
  {
    icon: ShieldCheck,
    title: "Least-privilege operations",
    description: "Internal access to production data is restricted, logged and reviewed.",
  },
];

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="Security"
        title="Fit data is personal. We treat it that way."
        description="FitID handles body measurements and photos, so security and privacy are part of the architecture rather than an afterthought. This page describes how the system is designed and how to reach us if you find a problem."
        breadcrumbs={[{ name: "Security", path: routes.security }]}
      />

      <Section ariaLabelledBy="practices-title">
        <SectionHeading id="practices-title" eyebrow="Design principles" title="How FitID protects your data" />
        <FeatureGrid features={practices} columns={3} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="tryon-sec-title" containerSize="narrow">
        <SectionHeading
          id="tryon-sec-title"
          eyebrow="Virtual try-on"
          title="What happens to your photo during a try-on"
        />
        <ol className="mt-8 space-y-4">
          {[
            "Your FitID photo is retrieved from encrypted storage for your request only.",
            "It is combined with the garment image to generate the try-on result.",
            "The result is stored in your profile so you can review and compare it.",
            "If a store initiated the try-on, the store receives the result image, never your original photo.",
          ].map((step, index) => (
            <li key={step} className="flex gap-4 rounded-xl border border-line bg-white p-4">
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-500 text-xs font-semibold text-white">
                {index + 1}
              </span>
              <p className="text-[15px] leading-relaxed text-ink">{step}</p>
            </li>
          ))}
        </ol>
        <HonestyNote className="mt-8" title="Third-party processing">
          Try-on generation may rely on specialized model providers. Where that is the case, providers are bound by
          contract to process images only to fulfil the request and not to retain or train on them. The Privacy Policy
          lists the categories of processors we use.
        </HonestyNote>
      </Section>

      <Section ariaLabelledBy="disclosure-title" containerSize="narrow">
        <SectionHeading id="disclosure-title" eyebrow="Responsible disclosure" title="Found a vulnerability?" />
        <div className="prose mt-6">
          <p>
            Please email{" "}
            <a href={`mailto:${siteConfig.contact.security}`}>{siteConfig.contact.security}</a> with enough detail to
            reproduce the issue. We will acknowledge your report, keep you informed as we investigate, and credit you if
            you would like once the issue is resolved. Please avoid accessing other people&apos;s data and give us
            reasonable time to fix problems before public disclosure.
          </p>
        </div>
        <HonestyNote className="mt-8" title="Certifications">
          FitID does not currently hold third-party certifications such as SOC 2 or ISO 27001. We will publish compliance
          details on this page as they are obtained. Enterprise customers can request our security questionnaire via{" "}
          <a href={routes.contact} className="text-primary-500 underline underline-offset-2">
            Contact
          </a>
          .
        </HonestyNote>
      </Section>
    </>
  );
}
