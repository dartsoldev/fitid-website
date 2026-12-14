import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Plug, Ruler, Sparkles, Table2 } from "lucide-react";
import { getIntegration } from "@/constants/integrations";
import { installSteps } from "@/constants/install-steps";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { IntegrationPage } from "@/components/marketing/IntegrationPage";

export const metadata: Metadata = createMetadata({
  title: "WooCommerce Virtual Try-On in One Line of Code",
  description:
    "Add an AI virtual try-on button to your WooCommerce product pages today with one line of code. Free in early access. A WordPress plugin is planned.",
  path: routes.woocommerce,
  keywords: ["WooCommerce virtual try-on", "WooCommerce size recommendation plugin", "WordPress fit plugin"],
});

export default function WooCommerceIntegrationPage() {
  const integration = getIntegration("woocommerce");
  if (!integration) notFound();

  return (
    <IntegrationPage
      integration={integration}
      eyebrow="WooCommerce"
      title="Tryonclick for WooCommerce"
      description="Add virtual try-on and size guidance to your WooCommerce product pages. Today it takes one line of code in a snippet plugin. A Tryonclick WordPress plugin is planned."
      capabilities={[
        {
          icon: Sparkles,
          title: "Try-on on product pages",
          description: "A try-on action rendered through a shortcode or block, for shoppers with a Tryonclick profile.",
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
      flowLabel="WooCommerce integration architecture"
      flow={[
        { label: "WordPress + WooCommerce", caption: "Products, variations, charts" },
        { label: "Tryonclick plugin", caption: "Installed from admin", emphasis: true },
        { label: "Tryonclick API", caption: "Try-on + size guidance" },
        { label: "Product page", caption: "Block or shortcode" },
      ]}
      steps={[
        { title: "Install the plugin", body: "Upload or install Tryonclick from the WordPress plugin directory and connect your API key." },
        { title: "Attach size charts", body: "Assign charts to product categories or individual products." },
        { title: "Place the widgets", body: "Add the try-on and size blocks to your single product template." },
        { title: "Shoppers connect", body: "Shoppers authorize your store with their Tryonclick profile once; no measurement forms on your site." },
      ]}
      audience="merchant"
      waitlistTitle="Join the WooCommerce waitlist"
      waitlistDescription="Tell us your store URL and we'll reach out when the plugin approaches beta."
      contextLabel="Store URL"
      contextPlaceholder="https://yourstore.com"
      worksToday={{ platform: "WooCommerce", steps: installSteps.woocommerce }}
      honesty={
        <>
          The Tryonclick WooCommerce plugin is <strong>planned</strong> and is not yet published to the WordPress plugin
          directory. The design above is our intended approach and may change before release. The script line above works on WooCommerce today.
        </>
      }
    />
  );
}
