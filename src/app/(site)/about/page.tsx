import type { Metadata } from "next";
import { Eye, Fingerprint, Scale, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { PageHero } from "@/components/marketing/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "About Tryonist — Why We're Building a Reusable Fit Profile",
  description:
    "Tryonist is building one reusable fit profile for virtual try-on and size guidance across online fashion. What we believe, where we are, and what we will not claim.",
  path: routes.about,
});

const principles = [
  {
    icon: Fingerprint,
    title: "Fit belongs to the shopper",
    description: "Your measurements and photos are yours. A fit profile should travel with you, not be re-created for every store.",
  },
  {
    icon: Eye,
    title: "Show, don't overpromise",
    description: "A try-on is a visualization and a size suggestion is guidance. We say so on every page where it matters.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy is a product feature",
    description: "Stores get results, not photos. Shoppers can delete their data. This is architecture, not a policy footnote.",
  },
  {
    icon: Scale,
    title: "Honest about status",
    description: "No invented customer counts, statistics or logos. Integrations are labeled planned until they ship.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="Your fit. Everywhere."
        description="Tryonist exists because buying clothes online still means guessing. We're building one reusable fit profile that powers AI virtual try-on and personalized size guidance across the app, stores and the browser."
        breadcrumbs={[{ name: "About", path: routes.about }]}
      />

      <Section ariaLabelledBy="story-title" containerSize="narrow">
        <SectionHeading id="story-title" eyebrow="Why Tryonist" title="The problem we're working on" />
        <div className="prose mt-8">
          <p>
            Two questions stop people from buying clothes online: how will this look on me, and which size should I
            order? Product photos and size charts answer neither well. The result is hesitation, ordering multiple sizes,
            and returns that cost shoppers time and stores money.
          </p>
          <p>
            Most attempts to fix this live inside a single store. You enter your measurements there, and they stay
            there. Tryonist takes a different approach: one profile, created once in the app, that any supported store or
            browser can use with your permission.
          </p>
          <p>
            We are early. The app is in development, the API is being built, and platform integrations are planned. We
            publish our status honestly and will update this page as things change.
          </p>
        </div>
      </Section>

      <Section tone="surface" ariaLabelledBy="principles-title">
        <SectionHeading id="principles-title" eyebrow="Principles" title="What we hold ourselves to" />
        <FeatureGrid features={principles} columns={4} className="mt-10" />
      </Section>

      <Section ariaLabelledBy="contact-title" containerSize="narrow" spacing="compact">
        <SectionHeading id="contact-title" title="Get in touch" />
        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["General", siteConfig.contact.general],
            ["Business", siteConfig.contact.business],
            ["Security", siteConfig.contact.security],
          ].map(([label, email]) => (
            <div key={label} className="rounded-xl border border-line p-4">
              <dt className="text-sm font-semibold text-ink">{label}</dt>
              <dd className="mt-1 text-sm">
                <a href={`mailto:${email}`} className="text-primary-500 underline underline-offset-2 break-all">
                  {email}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <CtaBand
        title="Follow along as Tryonist ships."
        description="Join the waitlist for the app or for merchant integrations."
        primary={{ label: "Get Tryonist", href: siteConfig.links.getApp }}
        secondary={{ label: "For Business", href: routes.business }}
      />
    </>
  );
}
