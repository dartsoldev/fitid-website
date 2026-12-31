import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Plug, Ruler, Sparkles, Table2 } from "lucide-react";
import { getIntegration } from "@/constants/integrations";
import { installSteps } from "@/constants/install-steps";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import type { FaqItem } from "@/types/product";
import { IntegrationPage } from "@/components/marketing/IntegrationPage";

export const metadata: Metadata = createMetadata({
  title: "WooCommerce Virtual Try-On, No AI Key Needed",
  description:
    "Add AI virtual try-on to your WooCommerce product pages with one line of code. No Google or AI key to buy. Free in early access.",
  path: routes.woocommerce,
  keywords: ["virtual try on WooCommerce", "virtual try on WordPress", "WooCommerce virtual fitting room"],
});

const faq: FaqItem[] = [
  {
    question: "Do I need a Google or AI key?",
    answer:
      "No. Some try-on plugins ask you to open an AI account and paste in your own key. With Tryonclick the pictures are made on our side, so there is no AI account or key for you to manage.",
  },
  {
    question: "Is there a WordPress plugin?",
    answer:
      "Not yet. It is planned. Today you paste one line with a free snippet plugin such as WPCode, so you do not edit any theme files.",
  },
  {
    question: "Does it work with my theme?",
    answer:
      "It should work with any theme that shows a normal product photo, because the button is added by the script and not by the theme. If it picks the wrong photo, you can tell it which one to use. Open a product page after you turn it on, and check it on your phone too.",
  },
  {
    question: "Can I change where the button goes and how it looks?",
    answer:
      "Yes. On the install page you can choose the button's text, color and place. If you do not choose a place, it floats in the corner of the product page.",
  },
  {
    question: "Will it slow my store down?",
    answer:
      "It should not. The script is small (about 5 KB when it is sent to the browser) and it loads without holding up your page. The try-on panel loads only when a shopper presses the button.",
  },
  {
    question: "Do I get my shoppers' photos?",
    answer:
      "No. A shopper's photo goes to Tryonclick only to make their picture, and it is removed within 7 days. It is never sent to your store.",
  },
];

export default function WooCommerceIntegrationPage() {
  const integration = getIntegration("woocommerce");
  if (!integration) notFound();

  return (
    <IntegrationPage
      integration={integration}
      eyebrow="WooCommerce"
      title={
        <>
          Virtual <span className="whitespace-nowrap">try-on</span> for WooCommerce and WordPress
        </>
      }
      description="Let shoppers see your clothes on their own photo, on your product page. Add it today with one line of code. You do not need a Google or AI key, and it is free in early access."
      capabilities={[
        {
          icon: Sparkles,
          title: "Try-on on product pages",
          description: "The 'See it on me' button as a block or shortcode, with no code to paste.",
        },
        {
          icon: Ruler,
          title: "Size guidance",
          description: "A recommendation beside the variation selector, built from your chart and the shopper's measurements.",
        },
        {
          icon: Table2,
          title: "Size chart management",
          description: "Attach charts to categories or products from the WordPress admin, in cm or inches.",
        },
        {
          icon: Plug,
          title: "Theme-agnostic",
          description: "Designed to work with standard WooCommerce templates and block themes.",
        },
      ]}
      audience="merchant"
      waitlistTitle="Join the WooCommerce waitlist"
      waitlistDescription="Tell us your store URL and we'll reach out when the plugin approaches beta."
      contextLabel="Store URL"
      contextPlaceholder="https://yourstore.com"
      worksToday={{
        platform: "WooCommerce",
        plannedName: "plugin",
        steps: installSteps.woocommerce,
        screenshots: {
          page: { src: "/images/integrations/woocommerce-button.webp", width: 1554, height: 1182, alt: "A hoodie product page with size buttons, an Add to bag button and a blue See it on me button below it" },
          panel: { src: "/images/integrations/woocommerce-panel.webp", width: 780, height: 1448, alt: "The try-on panel on a phone: a box to add your photo next to the hoodie, and a link to find your size" },
        },
        comparison:
          "The line already gives shoppers the try-on button and the size help. The planned WordPress plugin will do the same, with less work for you. You can start with the line now and change later.",
        faq,
      }}
      honesty={
        <>
          The Tryonclick WooCommerce plugin is <strong>planned</strong> and is not yet published to the WordPress plugin
          directory. The features above are our intended design and may change before release. The script line above works on WooCommerce today.
          Want a plugin now? See{" "}
          <a href={routes.wordpressPlugin} className="text-primary-500 underline underline-offset-2">
            8 WordPress try-on plugins compared
          </a>
          .
        </>
      }
    />
  );
}
