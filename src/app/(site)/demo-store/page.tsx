import type { Metadata } from "next";
import Link from "next/link";
import { WIDGET_SCRIPT_URL } from "@/config/site";
import { DEMO_STORE_NAME, DEMO_WIDGET_SETTINGS, demoProductPath, demoProducts, formatDemoPrice } from "@/constants/demo-store";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import { DemoStoreFrame } from "@/components/demo-store/DemoStoreFrame";
import { CtaBand } from "@/components/marketing/CtaBand";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { StepList } from "@/components/marketing/StepList";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Demo Store: See Virtual Try-On on a Product Page",
  description:
    "A sample online shop with the Tryonclick button on every product page. Open a product, press 'See it on me', add one photo and see the result. No account needed.",
  path: routes.demoStore,
  keywords: ["virtual try-on demo store", "virtual try-on example", "try-on widget demo", "see it on me button"],
});

const steps = [
  { title: "Open a product", description: "Pick anything in the shop below. Each product page works like a normal store page." },
  { title: "Press 'See it on me'", description: "The blue button under 'Add to bag' is the Tryonclick button. It opens a small panel on top of the page." },
  { title: "Add one photo", description: "Use a clear photo of yourself facing the camera. In about 15 seconds the product photo is replaced by a picture of the product on you." },
];

const scriptLine = `<script src="${WIDGET_SCRIPT_URL}"
  data-target="${DEMO_WIDGET_SETTINGS.target}"
  data-variants="${DEMO_WIDGET_SETTINGS.variants}"
  data-outfit="${DEMO_WIDGET_SETTINGS.outfit}" async></script>`;

export default function DemoStorePage() {
  return (
    <>
      <PageHero
        eyebrow="Demo store"
        title="See the try-on button working in a real shop"
        description={`${DEMO_STORE_NAME} is a small sample shop we made to show what your shoppers would see. Open a product and press 'See it on me'.`}
        breadcrumbs={[{ name: "Demo store", path: routes.demoStore }]}
        actions={
          <>
            <Button href="#shop" size="lg">
              Open the shop
            </Button>
            <Button href={routes.install} size="lg" variant="secondary">
              Add it to my store
            </Button>
          </>
        }
      />

      <Section id="shop" ariaLabelledBy="shop-title" spacing="compact">
        <h2 id="shop-title" className="sr-only">
          {DEMO_STORE_NAME} products
        </h2>
        <DemoStoreFrame>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3">
            {demoProducts.map((product) => (
              <li key={product.slug}>
                <Link href={demoProductPath(product.slug)} className="group block rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element -- small local product drawings */}
                  <img
                    src={product.colours[0]!.image}
                    alt={product.name}
                    width={900}
                    height={1200}
                    loading="lazy"
                    className="aspect-[3/4] w-full rounded-xl bg-surface object-cover"
                  />
                  <span className="mt-3 block text-base font-medium text-ink group-hover:underline">{product.name}</span>
                  <span className="mt-0.5 block text-[15px] text-muted">{formatDemoPrice(product.price)}</span>
                  <span className="mt-2 flex gap-1.5" aria-label={`${product.colours.length} ${product.colours.length === 1 ? "colour" : "colours"}`}>
                    {product.colours.map((colour) => (
                      <span key={colour.name} className="size-4 rounded-full border border-black/10" style={{ backgroundColor: colour.hex }} />
                    ))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </DemoStoreFrame>
      </Section>

      <Section tone="surface" ariaLabelledBy="demo-steps-title">
        <SectionHeading id="demo-steps-title" eyebrow="How to test it" title="Three steps, about a minute" />
        <StepList steps={steps} className="mt-10" />
        <HonestyNote className="mt-10" title="What to expect">
          You get {TRYON_FREE_PER_DAY} free try-ons a day. A picture takes about 15 seconds; the first one after a quiet
          period can take up to a minute. The product pictures in this shop are drawings, so results on a real store with
          real product photos look more natural. Your photo is removed within 7 days and is never sent to the store.
        </HonestyNote>
      </Section>

      <Section ariaLabelledBy="demo-line-title" containerSize="narrow">
        <SectionHeading
          id="demo-line-title"
          eyebrow="For store owners"
          title="This is everything the shop added"
          description="One script line on the product page. It says where the button goes, where the other colours are, and which products go with this one."
        />
        <pre className="mt-8 overflow-x-auto rounded-xl bg-ink p-5 text-[13px] leading-relaxed text-white sm:text-sm">
          <code>{scriptLine}</code>
        </pre>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          The shop also gives its own size chart, so shoppers are told one of the shop&apos;s real sizes. You can make
          both lines for your store, with your own button text and colour, on the{" "}
          <Link href={routes.install} className="text-primary-500 underline underline-offset-2">
            Add to your store
          </Link>{" "}
          page.
        </p>
      </Section>

      <CtaBand
        title="Put this button on your own products"
        description="Paste one line into your product page. It works on Shopify, WooCommerce and any other website."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "Common questions", href: routes.faq }}
      />
    </>
  );
}
