import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Plug, Ruler, Sparkles, Table2 } from "lucide-react";
import { getIntegration } from "@/constants/integrations";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { IntegrationPage } from "@/components/marketing/IntegrationPage";

export const metadata: Metadata = createMetadata({
  title: "WooCommerce Virtual Try-On Plugin (Planned)",
  description:
    "The planned Tryonist WordPress plugin will bring AI virtual try-on and size recommendations to WooCommerce product pages using your size charts. Join the waitlist.",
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
      title="Tryonist for WooCommerce"
      description="A WordPress plugin that connects your WooCommerce catalog and size charts to Tryonist, adding virtual try-on and size guidance to product pages without custom development."
      capabilities={[
        {
          icon: Sparkles,
          title: "Try-on on product pages",
          description: "A try-on action rendered through a shortcode or block, for shoppers with a Tryonist profile.",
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
        { label: "Tryonist plugin", caption: "Installed from admin", emphasis: true },
        { label: "Tryonist API", caption: "Try-on + size guidance" },
        { label: "Product page", caption: "Block or shortcode" },
      ]}
      steps={[
        { title: "Install the plugin", body: "Upload or install Tryonist from the WordPress plugin directory and connect your API key." },
        { title: "Attach size charts", body: "Assign charts to product categories or individual products." },
        { title: "Place the widgets", body: "Add the try-on and size blocks to your single product template." },
        { title: "Shoppers connect", body: "Shoppers authorize your store with their Tryonist profile once; no measurement forms on your site." },
      ]}
      audience="merchant"
      waitlistTitle="Join the WooCommerce waitlist"
      waitlistDescription="Tell us your store URL and we'll reach out when the plugin approaches beta."
      contextLabel="Store URL"
      contextPlaceholder="https://yourstore.com"
      honesty={
        <>
          The Tryonist WooCommerce plugin is <strong>planned</strong> and is not yet published to the WordPress plugin
          directory. The design above is our intended approach and may change before release.
        </>
      }
    />
  );
}
