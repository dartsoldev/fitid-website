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
  title: "About Tryonclick and DartSol LLC",
  description:
    "Tryonclick is an AI virtual try-on tool for online clothing stores, made by DartSol LLC in Austin, Texas. What works today, and what we won't claim.",
  path: routes.about,
});

const principles = [
  {
    icon: Fingerprint,
    title: "Fit belongs to the shopper",
    description: "Your photos and sizes are yours. We use them for your picture and your size, and nothing else.",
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
        title="About Tryonclick"
        description="Tryonclick is an AI virtual try-on tool for online clothing stores. Shoppers add one photo and see a garment on themselves in under a minute. It is made by DartSol LLC in Austin, Texas."
        breadcrumbs={[{ name: "About", path: routes.about }]}
      />

      <Section ariaLabelledBy="story-title" containerSize="narrow">
        <SectionHeading id="story-title" eyebrow="Why Tryonclick" title="The problem we're working on" />
        <div className="prose mt-8">
          <p>
            Two questions stop people from buying clothes online: how will this look on me, and which size should I
            order? Product photos and size charts answer neither well. The result is hesitation, ordering multiple sizes,
            and returns that cost shoppers time and stores money.
          </p>
          <p>
            Large retailers can build their own try-on tools. Small stores usually can&apos;t. Tryonclick gives them the
            same kind of button with one line of code, and no AI account to set up.
          </p>
          <p>
            We are early. Working today: the try-on on this website, the store button for Shopify, WooCommerce and any
            other website, the store dashboard, and the developer API in beta. Still to come: one-click Shopify and
            WooCommerce apps, the mobile app and the Chrome extension.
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
        title="See it working."
        description="Try a garment on your own photo, or see the button on a demo store."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "See the demo store", href: routes.demoStore }}
      />
    </>
  );
}
