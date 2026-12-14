import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { faqGroups } from "@/constants/faq";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "FAQ: Virtual Try-On Questions for Shoppers and Stores",
  description:
    "Plain answers about Tryonist: how virtual try-on works, what it costs, how to add it to a Shopify or WooCommerce store, and what happens to your photo.",
  path: routes.faq,
  keywords: ["virtual try-on FAQ", "how does virtual try-on work", "add virtual try-on to store", "is virtual try-on free"],
});

/** Where to go next, shown under each group. */
const groupLinks: Record<string, { label: string; href: string }[]> = {
  shoppers: [
    { label: "Try it live", href: routes.tryOn },
    { label: "How it works", href: routes.howItWorks },
  ],
  stores: [
    { label: "Add it to your store", href: routes.install },
    { label: "Open the demo store", href: routes.demoStore },
    { label: "Pricing", href: routes.pricing },
  ],
  privacy: [
    { label: "Privacy Policy", href: routes.privacy },
    { label: "Delete account", href: routes.deleteAccount },
  ],
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqSchema(faqGroups.flatMap((group) => group.items))} />
      <PageHero
        eyebrow="FAQ"
        title="Common questions"
        description="Plain answers about what Tryonist does today, what it costs, and what happens to your photo."
        breadcrumbs={[{ name: "FAQ", path: routes.faq }]}
        actions={
          <nav aria-label="Question groups" className="flex flex-wrap gap-2">
            {faqGroups.map((group) => (
              <a
                key={group.id}
                href={`#${group.id}`}
                className="inline-flex h-11 items-center rounded-full border border-line bg-white px-4 text-[15px] font-medium text-ink hover:border-ink/30 hover:bg-surface"
              >
                {group.title}
              </a>
            ))}
          </nav>
        }
      />

      {faqGroups.map((group, index) => (
        <Section key={group.id} id={group.id} tone={index % 2 ? "surface" : "white"} ariaLabelledBy={`${group.id}-title`} className="scroll-mt-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHeading id={`${group.id}-title`} title={group.title} description={group.description} />
              <ul className="mt-6 space-y-2 text-[15px]">
                {(groupLinks[group.id] ?? []).map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-primary-500 underline underline-offset-2">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={group.items} />
            </div>
          </div>
        </Section>
      ))}

      <CtaBand
        title="Did not find your answer?"
        description={`Write to ${siteConfig.contact.general} and a person will reply.`}
        primary={{ label: "Contact us", href: routes.contact }}
        secondary={{ label: "Try it live", href: routes.tryOn }}
      />
    </>
  );
}
