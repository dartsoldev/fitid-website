import type { Metadata } from "next";
import { BarChart3, Check, Palette, Ruler, Sparkles } from "lucide-react";
import { siteConfig, WIDGET_SCRIPT_URL } from "@/config/site";
import { BOOK_DEMO_URL } from "@/constants/booking";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Ad landing page for store owners. One job: get the one-line button onto a store.
 * Not indexed: /business, /install and the platform pages cover these searches.
 */
export const metadata: Metadata = createMetadata({
  title: "Add Virtual Try-On to Your Clothing Store, Free",
  description: "Let shoppers see your clothes on themselves before they buy. One line of code on Shopify, WooCommerce or any site. Free in early access.",
  path: routes.lpStores,
  noIndex: true,
});

const features = [
  { icon: Sparkles, title: "Try-on on your product page", text: "Shoppers add one photo and see your product on themselves, without leaving your store." },
  { icon: Ruler, title: "A size in your own sizes", text: "Paste your size chart once, and shoppers get a suggestion such as M or 32, not a guess." },
  { icon: Palette, title: "Other colours and outfits", text: "Switch colours at once, and add matching pieces to the same picture." },
  { icon: BarChart3, title: "Your numbers", text: "A free dashboard shows how many shoppers try your products on." },
];

const included = [
  "Works on Shopify, WooCommerce and any website",
  "No app to install, nothing changes in your theme files",
  `Shoppers' photos go to ${siteConfig.name}, never to your server`,
  `With a free store key, each shopper gets ${TRYON_STORE_PER_DAY} free try-ons a day`,
  "Remove it any time by deleting the line",
];

export default function AddToStorePage() {
  const line = `<script src="${WIDGET_SCRIPT_URL}" async></script>`;
  return (
    <>
      <section className="bg-primary-50/60 py-12 sm:py-16">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.08em] text-primary-500">For clothing stores</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">Let shoppers try your clothes on before they buy</h1>
            <p className="mt-4 text-lg text-muted">
              Add an AI try-on button to your product pages with one line of code. It takes about five minutes, and it is free while {siteConfig.name} is in early
              access.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button href={routes.install} size="lg">
                Get my free line
              </Button>
              <Button href={routes.demoStore} variant="secondary" size="lg">
                See it on a demo store
              </Button>
            </div>
          </div>
          <div className="mx-auto mt-10 max-w-2xl">
            <p className="text-center text-sm font-medium text-muted">This is the whole setup:</p>
            <pre className="mt-2 overflow-x-auto rounded-xl bg-ink p-4 text-sm text-white">
              <code>{line}</code>
            </pre>
          </div>
        </Container>
      </section>

      <Section ariaLabelledBy="what-title">
        <SectionHeading
          id="what-title"
          eyebrow="What your shoppers get"
          title="Fewer guesses before they buy"
          description={`Many clothing returns come down to fit and to items that look different than expected. ${siteConfig.name} helps with both, right on the product page.`}
          align="center"
        />
        <ul className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-2">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <li key={feature.title} className="rounded-2xl border border-line bg-white p-6">
                <Icon className="size-6 text-primary-500" aria-hidden="true" strokeWidth={1.75} />
                <h3 className="mt-4 text-lg font-semibold text-ink">{feature.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{feature.text}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section tone="surface" ariaLabelledBy="included-title" containerSize="narrow">
        <h2 id="included-title" className="text-2xl font-semibold tracking-tight text-ink">
          Free in early access, and simple to undo
        </h2>
        <ul className="mt-6 space-y-3 text-[15px] text-ink">
          {included.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <Check className="mt-0.5 size-5 shrink-0 text-primary-500" aria-hidden="true" strokeWidth={2.5} />
              {item}
            </li>
          ))}
        </ul>
        <HonestyNote className="mt-8" title="Early access, stated plainly">
          {siteConfig.name} is new. We do not show customer logos or results we do not have yet. Paid plans with higher limits will come later, and prices will be
          published on the pricing page before anyone is charged.
        </HonestyNote>
      </Section>

      <Section ariaLabelledBy="next-title" containerSize="narrow">
        <div className="text-center">
          <h2 id="next-title" className="text-2xl font-semibold tracking-tight text-ink">
            Ready when you are
          </h2>
          <p className="mt-2 text-muted">Copy the line now, or let us set it up with you on a short call.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href={routes.install} size="lg">
              Get my free line
            </Button>
            <Button href={BOOK_DEMO_URL} variant="secondary" size="lg">
              Book a demo
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted">
            Want your numbers? Add your store in the{" "}
            <a href={routes.dashboard} className="text-primary-500 underline underline-offset-2">
              store dashboard
            </a>
            .
          </p>
        </div>
      </Section>
    </>
  );
}
