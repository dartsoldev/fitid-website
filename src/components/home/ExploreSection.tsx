import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Plain links to the main pages. The names match the menu, so search engines and
 * visitors see one clear name for each page.
 */
const pages = [
  { label: "For stores", href: routes.business, description: "What a try-on button does for a small clothing store." },
  { label: "Shopify", href: routes.shopify, description: "Add virtual try-on to your Shopify product pages." },
  { label: "WooCommerce", href: routes.woocommerce, description: "Add virtual try-on to WooCommerce and WordPress." },
  { label: "Pricing", href: routes.pricing, description: "What is free today, and the planned store plans." },
  { label: "How it works", href: routes.howItWorks, description: "From one photo to a try-on picture, step by step." },
  { label: "About Tryonclick", href: routes.about, description: "Who makes Tryonclick, and what works today." },
];

export function ExploreSection() {
  return (
    <Section id="explore" ariaLabelledBy="explore-title">
      <SectionHeading id="explore-title" eyebrow="Explore" title="Find your way around Tryonclick" />
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((page) => (
          <li key={page.href}>
            <Link
              href={page.href}
              className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-primary-500"
            >
              <span>
                <span className="block text-lg font-semibold text-ink">{page.label}</span>
                <span className="mt-1 block text-[15px] leading-relaxed text-muted">{page.description}</span>
              </span>
              <ArrowRight aria-hidden className="mt-1.5 size-4 shrink-0 text-primary-500" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
