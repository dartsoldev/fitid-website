import type { Metadata } from "next";
import { siteConfig, WIDGET_SCRIPT_URL } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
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

const shopify = [
  { title: "Open your theme code", description: "In Shopify admin go to Online Store, then Themes. On your theme choose the three dots, then Edit code." },
  { title: "Open the product template", description: "In the file list open main-product.liquid (in the Sections folder). On older themes it is product.liquid or product-template.liquid." },
  { title: "Paste and save", description: "Scroll to the very end of the file, paste the script line (and the size chart line above it, if you made one), then press Save." },
];

const woo = [
  { title: "Install a code snippet plugin", description: "In WordPress admin go to Plugins, then Add New, and install a free snippet plugin such as WPCode. This avoids editing theme files." },
  { title: "Add a footer snippet for product pages", description: "Create a new HTML snippet, paste the script line (and the size chart line, if you made one), and set it to load in the site footer on single product pages only." },
  { title: "Turn it on", description: "Activate the snippet and open any product page to see the button." },
];

const anySite = [
  { title: "Open the product page's HTML", description: "Use your site builder's custom code or embed block, or edit the page template directly." },
  { title: "Paste before the closing body tag", description: "Put the script line just before </body> on product pages. The size chart line, if you made one, goes anywhere above it." },
  { title: "Reload the page", description: "The button appears. Click it to try the product yourself." },
];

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
      </Section>

      <Section tone="surface" ariaLabelledBy="where-title">
        <SectionHeading id="where-title" eyebrow="3 · Paste it in" title="Where the line goes" description="Pick your platform. It takes a few minutes and you can remove the line at any time." />
        <div className="mt-10 grid gap-12 lg:grid-cols-3">
          <div>
            <h3 className="text-lg font-semibold text-ink">Shopify</h3>
            <StepList steps={shopify} layout="timeline" className="mt-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-ink">WooCommerce (WordPress)</h3>
            <StepList steps={woo} layout="timeline" className="mt-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-ink">Any other website</h3>
            <StepList steps={anySite} layout="timeline" className="mt-6" />
          </div>
        </div>
      </Section>

      <Section ariaLabelledBy="know-title" containerSize="narrow">
        <SectionHeading id="know-title" eyebrow="Before you start" title="What to expect today" />
        <div className="mt-8 grid gap-4">
          <HonestyNote title="Free while we are in early access">
            Each shopper gets {TRYON_FREE_PER_DAY} free try-ons a day on your store. Paid plans with higher limits and a store
            dashboard are not available yet. Write to{" "}
            <a href={`mailto:${siteConfig.contact.business}`} className="text-primary-500 underline underline-offset-2">
              {siteConfig.contact.business}
            </a>{" "}
            if you need more.
          </HonestyNote>
          <HonestyNote title="What shoppers see">
            A picture takes about 20 seconds; the first one after a quiet period can take up to a minute. The picture is a
            visualization of how a garment may look, not a promise of fit. Size advice is an estimate.
          </HonestyNote>
          <HonestyNote title="Photos and privacy">
            A shopper&apos;s photo is sent to Tryonist only to make their picture and is removed within 7 days. It is never
            sent to your store. Your product images must be on a public https address so our server can read them.
          </HonestyNote>
        </div>
      </Section>
    </>
  );
}
