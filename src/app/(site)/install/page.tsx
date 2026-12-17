import type { Metadata } from "next";
import { siteConfig, WIDGET_SCRIPT_URL } from "@/config/site";
import { installSteps } from "@/constants/install-steps";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";
import { InstallBuilder } from "@/components/install/InstallBuilder";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { StepList } from "@/components/marketing/StepList";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Add Virtual Try-On to Your Store in One Line",
  description:
    "Add a 'See it on me' button to your product pages with one line of code. Works on Shopify, WooCommerce and any website. Free to try.",
  path: routes.install,
  keywords: ["virtual try-on widget", "add virtual try-on to Shopify", "virtual try-on WooCommerce", "try-on script"],
});

export default function InstallPage() {
  return (
    <>
      <PageHero
        eyebrow="For stores"
        title="Add try-on to your store in one line"
        description="Paste one line into your product page. Shoppers get a 'See it on me' button, add one photo, and see your product on themselves. The picture then replaces your product photo."
        breadcrumbs={[{ name: "Add to your store", path: routes.install }]}
        actions={
          <>
            <Button href="#builder" size="lg">
              Get my line
            </Button>
            <Button href={routes.demoStore} size="lg" variant="secondary">
              See it on a demo store
            </Button>
          </>
        }
      />

      <Section id="builder" ariaLabelledBy="builder-title" spacing="compact" containerSize="narrow">
        <SectionHeading id="builder-title" eyebrow="Step by step" title="Make your line" description="No account needed. Nothing you type here is sent to us." />
        <div className="mt-8">
          <InstallBuilder scriptUrl={WIDGET_SCRIPT_URL} />
        </div>
        <p className="mt-6 rounded-xl bg-surface px-4 py-3 text-[15px] text-muted">
          Want to see how many shoppers use it? Sign in and add your store in the{" "}
          <a href={routes.dashboard} className="font-medium text-primary-500 underline underline-offset-2">
            store dashboard
          </a>
          . You get a store key and a ready line with it.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="where-title">
        <SectionHeading id="where-title" eyebrow="3 · Paste it in" title="Where the line goes" description="Pick your platform. It takes a few minutes and you can remove the line at any time." />
        <div className="mt-10 grid gap-12 lg:grid-cols-3">
          <div>
            <h3 className="text-lg font-semibold text-ink">Shopify</h3>
            <StepList steps={installSteps.shopify} layout="timeline" className="mt-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-ink">WooCommerce (WordPress)</h3>
            <StepList steps={installSteps.woocommerce} layout="timeline" className="mt-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-ink">Any other website</h3>
            <StepList steps={installSteps.anySite} layout="timeline" className="mt-6" />
          </div>
        </div>
      </Section>

      <Section ariaLabelledBy="know-title" containerSize="narrow">
        <SectionHeading id="know-title" eyebrow="Before you start" title="What to expect today" />
        <div className="mt-8 grid gap-4">
          <HonestyNote title="Free while we are in early access">
            With a free store key (from your <a href={routes.dashboard} className="text-primary-500 underline underline-offset-2">store dashboard</a>)
            each shopper gets {TRYON_STORE_PER_DAY} free try-ons a day on your store. Without a key they get one, then they are asked to sign in. Paid
            plans with higher limits are not available yet. Write to{" "}
            <a href={`mailto:${siteConfig.contact.business}`} className="text-primary-500 underline underline-offset-2">
              {siteConfig.contact.business}
            </a>{" "}
            if you need more.
          </HonestyNote>
          <HonestyNote title="What shoppers see">
            A picture takes about 15 seconds; the first one after a quiet period can take up to a minute. The picture is a
            visualization of how a garment may look, not a promise of fit. Size advice is an estimate.
          </HonestyNote>
          <HonestyNote title="Photos and privacy">
            A shopper&apos;s photo is sent to Tryonclick only to make their picture and is removed within 7 days. It is never
            sent to your store. Your product images must be on a public https address so our server can read them.
          </HonestyNote>
        </div>
      </Section>
    </>
  );
}
