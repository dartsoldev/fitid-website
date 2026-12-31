import type { Metadata } from "next";
import { ArrowRight, CalendarCheck, FolderLock, KeyRound, Smartphone } from "lucide-react";
import { installSteps } from "@/constants/install-steps";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";
import type { FaqItem } from "@/types/product";
import { CompareTable } from "@/components/marketing/CompareTable";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Every plugin fact here was read in the WordPress.org plugin directory on the date below
 * (active installs, reviews, prices, keys and photo rules). Check them again before you
 * change the date.
 */
const READ_ON = "December 31, 2026";

export const metadata: Metadata = createMetadata({
  title: "Virtual Try-On WordPress Plugin: 8 Compared",
  description:
    "Compare 8 virtual try-on plugins for WordPress and WooCommerce by price, active stores, AI key and photo storage. Plus a way to add try-on with one line.",
  path: routes.wordpressPlugin,
  keywords: ["virtual try on plugin wordpress", "virtual try on wordpress plugin", "woocommerce virtual try on plugin", "try on plugin for woocommerce", "ai virtual try on wordpress"],
});

const link = "text-primary-500 underline underline-offset-2";

const plugin = (slug: string, name: string) => (
  <a key={slug} className={link} href={`https://wordpress.org/plugins/${slug}/`}>
    {name}
  </a>
);

const plugins = [
  [plugin("tryaura", "TryAura"), "50+", "5.0 (2)", "Yes, Google", "Plugin free, you pay Google"],
  [plugin("tryloom", "TryLoom"), "30+", "None yet", "No", "Free tier, paid prices not on its page"],
  [plugin("preview-ai", "Preview AI"), "30+", "5.0 (1)", "No", "Free tier, paid prices not on its page"],
  [plugin("tryly-ai-virtual-try-on-for-woocommerce", "Tryly.ai"), "20+", "5.0 (1)", "No", "$12.97 for 120, $27.97 for 300"],
  [plugin("virtual-try-on-for-shops", "Virtual Try-On for Shops"), "10+", "None yet", "No", "10 free, $12 for 100, $29 for 400"],
  [plugin("genlook-ai-virtual-try-on", "GenLook"), "10+", "None yet", "No", "10 free, then a paid plan"],
  [plugin("tryonx", "TryonX"), "10+", "None yet", "Yes, Google", "Plugin free, you pay Google"],
  [plugin("viewwear-ai-try-on", "ViewWear"), "10+", "None yet", "Yes, Cloudflare or Google", "About 80 a day free with Cloudflare"],
];

const photos = [
  ["TryAura", "Not stored in your website, it says"],
  ["TryLoom", "Saved in a protected folder on your own server. You can turn the history off"],
  ["Preview AI", "Not stored permanently, it says. No number of days given"],
  ["Tryly.ai", "Shopper photos deleted within 72 hours"],
  ["Virtual Try-On for Shops", "Not stored, it says"],
  ["GenLook", "Deleted after 7 days, unless you change it"],
  ["TryonX", "Shopper photo for 24 hours. Finished pictures stay on your server for 30 days, unless you change it"],
  ["ViewWear", "Shopper photo not stored. Finished pictures stay on your server for 1 day, unless you change it"],
  ["Tryonclick (ours)", "Photos removed within 7 days. Nothing is saved on your server"],
];

const checks = [
  { icon: KeyRound, title: "Whose AI key is it?", description: "If the plugin needs your own Google key, you pay Google for every picture. Set a spending limit in your Google account before you turn the button on." },
  { icon: CalendarCheck, title: "When was it updated?", description: "Look at 'Last updated' and 'Tested up to' on the plugin page. If nothing changed for six months, choose another one." },
  { icon: FolderLock, title: "Where do pictures go?", description: "If they are saved on your server, they are your responsibility. Add it to your privacy policy and choose a short time." },
  { icon: Smartphone, title: "Does it work on a phone?", description: "Test it on your own phone with mobile data. Use a real photo, not a perfect one, because your shoppers will do the same." },
];

const faq: FaqItem[] = [
  {
    question: "Is there a free virtual try-on plugin for WordPress?",
    answer: "Yes, but look at who pays for the pictures. TryAura, TryonX and ViewWear are free plugins that use your own AI account. GenLook and Virtual Try-On for Shops each give you 10 free try-ons a month without an AI key.",
  },
  {
    question: "Which WordPress try-on plugin is the best?",
    answer: `There is no clear winner yet. On ${READ_ON}, the most used one for clothes had 50+ active stores and two reviews. Pick two that fit your budget, test the same five products in both, and keep the better one.`,
  },
  {
    question: "Does Tryonclick have a WordPress plugin?",
    answer: "Not yet. It is planned. Today you paste one line with a free snippet plugin such as WPCode, so you do not edit any theme files. You do not need a Google or AI key.",
  },
  {
    question: "Do I need WooCommerce?",
    answer: "Most of these plugins are made for WooCommerce product pages. The Tryonclick line works on any WordPress page that shows a clear product photo, with or without WooCommerce.",
  },
  {
    question: "What does Tryonclick cost for a WordPress store?",
    answer: `It is free during early access. With a free store key, each shopper gets ${TRYON_STORE_PER_DAY} try-ons a day on your store. Paid plans are planned, but nothing is charged today.`,
  },
  {
    question: "Will a try-on plugin slow down my website?",
    answer: "It can, because every plugin adds something to your pages. Test one product page with Google's free PageSpeed Insights before and after. If the page gets clearly slower, remove the plugin.",
  },
];

export default function WordPressTryOnPluginPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="WordPress and WooCommerce"
        title="Virtual try-on WordPress plugin: 8 compared"
        description="Let shoppers see your clothes on their own photo. Here are the main plugins, what they really cost and where they keep the photos. You can also add try-on with one line and no AI key."
        breadcrumbs={[
          { name: "For Business", path: routes.business },
          { name: "WordPress Try-On Plugins", path: routes.wordpressPlugin },
        ]}
        actions={
          <>
            <Button href={routes.install} size="lg" icon={<ArrowRight className="size-4" />}>
              Get my free line
            </Button>
            <Button href={routes.demoStore} size="lg" variant="secondary">
              See the demo store
            </Button>
          </>
        }
      />

      <Section spacing="compact" ariaLabelledBy="answer-title" containerSize="narrow">
        <SectionHeading id="answer-title" title="The short answer" />
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
          <p>
            <strong className="text-ink">No plugin has won yet.</strong> We found 42 try-on plugins in the WordPress directory. 32 of them were added in 2026, and even the most used one has only 60+ active stores. So do not choose by stars. Test two of them on
            your own products.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-ink">You have a Google AI account:</strong> look at TryAura. It has the most active stores of the clothing plugins, and you pay Google directly.
            </li>
            <li>
              <strong className="text-ink">You want a clear monthly price:</strong> look at Virtual Try-On for Shops or Tryly.ai.
            </li>
            <li>
              <strong className="text-ink">You want no key and no bill today:</strong> use our line. It is free in early access.
            </li>
          </ul>
        </div>
        <HonestyNote className="mt-6" title="We make Tryonclick">
          So read this page with that in mind. We do not have a WordPress plugin yet, only a line of code. The facts about the others come from their pages in the{" "}
          <a href="https://wordpress.org/plugins/search/virtual+try+on/" className={link}>
            WordPress plugin directory
          </a>
          , read on {READ_ON}. We have not tested their pictures.
        </HonestyNote>
      </Section>

      <Section tone="surface" ariaLabelledBy="plugins-title">
        <SectionHeading
          id="plugins-title"
          eyebrow="Side by side"
          title="8 WordPress try-on plugins for clothes"
          description="These are the clothing plugins with the most active stores that were updated in the past year. Plugins made mainly for glasses, make-up or 3D models are not here."
        />
        <CompareTable className="mt-8" caption="WordPress virtual try-on plugins" head={["Plugin", "Active stores", "Rating", "Needs your AI key", "Price a month"]} rows={plugins} />
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          &ldquo;Free&rdquo; can mean two things. Some plugins include a few try-ons. Others are free to install, but every picture is charged to your own Google account.
        </p>
      </Section>

      <Section ariaLabelledBy="photos-title" containerSize="narrow">
        <SectionHeading
          id="photos-title"
          eyebrow="Check this first"
          title="Where do the shoppers' photos go?"
          description="These are photos of real people. Some plugins save pictures on your own server, and then keeping them safe is your job."
        />
        <CompareTable className="mt-8" caption="Where each plugin keeps photos" head={["Plugin", "What its page says"]} rows={photos} />
      </Section>

      <Section tone="surface" ariaLabelledBy="line-title">
        <SectionHeading
          id="line-title"
          eyebrow="Without a try-on plugin"
          title="Add try-on to WordPress with one line"
          description="Tryonclick works with a free snippet plugin, so you do not touch your theme. The pictures are made on our side, and you need no AI key."
        />
        <StepList steps={installSteps.woocommerce} className="mt-10" />
        <p className="mt-8 text-[15px] leading-relaxed text-muted sm:text-base">
          First,{" "}
          <a href={routes.install} className={link}>
            make your line here
          </a>
          . You can choose the button&apos;s text and color. If you add your size chart, shoppers also get a size suggestion. To see how it looks on a product page, open{" "}
          <a href={routes.woocommerce} className={link}>
            virtual try-on for WooCommerce
          </a>
          .
        </p>
      </Section>

      <Section ariaLabelledBy="checks-title">
        <SectionHeading id="checks-title" eyebrow="Before you install" title="Four things to check in any try-on plugin" />
        <FeatureGrid features={checks} columns={4} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="plugin-faq-title" containerSize="narrow">
        <SectionHeading id="plugin-faq-title" title="Questions about WordPress try-on plugins" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.software} />

      <CtaBand
        title="Try it on one product today"
        description="One line, no AI key, and free in early access. Remove it any time."
        primary={{ label: "Get my free line", href: routes.install }}
        secondary={{ label: "All try-on software", href: routes.tryOnSoftware }}
      />
    </>
  );
}
