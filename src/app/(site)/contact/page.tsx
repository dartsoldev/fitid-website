import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/marketing/ContactForm";
import { PageHero } from "@/components/marketing/PageHero";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = createMetadata({
  title: "Contact Tryonclick: Sales, Developers and Support",
  description:
    "Get in touch with Tryonclick about merchant partnerships, API access, press, security or general questions. We usually reply within a few business days.",
  path: routes.contact,
});

const channels = [
  { label: "General", email: siteConfig.contact.general, note: "Questions about the app or the product." },
  { label: "Business & partnerships", email: siteConfig.contact.business, note: "Stores, brands, platforms and agencies." },
  { label: "Security", email: siteConfig.contact.security, note: "Report a vulnerability or a security concern." },
  { label: "Privacy", email: siteConfig.contact.privacy, note: "Data requests and privacy questions." },
];

const TOPICS = ["general", "business", "developers", "press", "security"] as const;
type Topic = (typeof TOPICS)[number];

/** "/contact?topic=business" (used by "Book a demo") opens the form on that topic. */
export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const raw = (await searchParams).topic;
  const topic = TOPICS.find((value) => value === raw) as Topic | undefined;
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to us"
        description="Whether you run a store, build software, or just have a question about Tryonclick, we'd like to hear from you."
        breadcrumbs={[{ name: "Contact", path: routes.contact }]}
      />
      <Section ariaLabelledBy="contact-form-title">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 id="contact-form-title" className="text-2xl font-semibold tracking-tight text-ink">
              Send a message
            </h2>
            <p className="mt-2 text-muted">We usually reply within a few business days.</p>
            <div className="mt-8">
              <ContactForm defaultTopic={topic} />
            </div>
          </div>
          <aside className="lg:col-span-5" aria-label="Direct email addresses">
            <h2 className="text-lg font-semibold text-ink">Prefer email?</h2>
            <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
              {channels.map((channel) => (
                <li key={channel.label} className="p-4">
                  <p className="text-sm font-semibold text-ink">{channel.label}</p>
                  <a
                    href={`mailto:${channel.email}`}
                    className="mt-0.5 block break-all text-sm text-primary-500 underline underline-offset-2"
                  >
                    {channel.email}
                  </a>
                  <p className="mt-1 text-sm text-muted">{channel.note}</p>
                </li>
              ))}
            </ul>
            <h2 className="mt-8 text-lg font-semibold text-ink">Mailing address</h2>
            <address className="mt-4 rounded-xl border border-line p-4 text-sm not-italic text-muted">
              <span className="block font-semibold text-ink">{siteConfig.legal.entityName}</span>
              <span className="block">{siteConfig.legal.address.street}</span>
              <span className="block">
                {siteConfig.legal.address.city}, {siteConfig.legal.address.region} {siteConfig.legal.address.postalCode}
              </span>
              <span className="block">{siteConfig.legal.address.country}</span>
            </address>
          </aside>
        </div>
      </Section>
    </>
  );
}
