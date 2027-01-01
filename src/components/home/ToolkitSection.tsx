import Link from "next/link";
import { ArrowRight, Globe, Ruler, ShieldCheck, Wrench } from "lucide-react";
import { routes } from "@/constants/routes";
import { Container } from "@/components/ui/Container";

/**
 * Four short cards in place of the long size, integrations and explore sections. Each card
 * links to the page that explains it in full. Every line must stay true to what works today.
 */
const cards = [
  { icon: Ruler, title: "Which size to order", text: "Four short questions, then a suggested size. No tape measure.", href: routes.sizeRecommendation, link: "Size help" },
  { icon: Globe, title: "Works on any store", text: "Shopify, WooCommerce and custom websites, with one line of code.", href: routes.integrations, link: "Integrations" },
  { icon: Wrench, title: "Free size tools", text: "Converters and calculators for US, UK and EU sizes.", href: routes.sizeConverter, link: "All tools" },
  { icon: ShieldCheck, title: "Your photos stay yours", text: "Deleted within 7 days. Stores never receive your photo.", href: routes.privacy, link: "Privacy" },
];

const more = [
  { label: "How it works", href: routes.howItWorks },
  { label: "Shopify", href: routes.shopify },
  { label: "WooCommerce", href: routes.woocommerce },
  { label: "Pricing", href: routes.pricing },
  { label: "About Tryonclick", href: routes.about },
];

export function ToolkitSection() {
  return (
    <section aria-labelledby="toolkit-title" className="reveal bg-surface py-16 sm:py-20 lg:py-24">
      <Container>
        <h2 id="toolkit-title" className="max-w-2xl text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Everything around the try-on
        </h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <li key={card.title}>
              <Link href={card.href} className="lift group flex h-full flex-col rounded-2xl border border-line bg-white p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-primary-50 text-primary-500">
                  <card.icon className="size-5" aria-hidden="true" strokeWidth={1.75} />
                </span>
                <span className="mt-5 block text-lg font-semibold text-ink">{card.title}</span>
                <span className="mt-1.5 block text-[15px] leading-relaxed text-muted">{card.text}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary-500">
                  {card.link}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-8 flex flex-wrap gap-2">
          {more.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-sm font-medium text-ink transition-colors hover:border-ink/30">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
