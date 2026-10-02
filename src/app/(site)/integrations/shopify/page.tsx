import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LayoutDashboard, Ruler, Sparkles, Table2 } from "lucide-react";
import { getIntegration } from "@/constants/integrations";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { IntegrationPage } from "@/components/marketing/IntegrationPage";
import { relatedReading } from "@/constants/related-reading";

export const metadata: Metadata = createMetadata({
  title: "Shopify Virtual Try-On & Size App (Planned)",
  description:
    "The planned FitID Shopify app adds AI virtual try-on and size recommendations to product pages using your own size charts. Join the merchant waitlist.",
  path: routes.shopify,
  keywords: ["Shopify virtual try-on app", "Shopify size recommendation", "Shopify fit app"],
});

export default function ShopifyIntegrationPage() {
  const integration = getIntegration("shopify");
  if (!integration) notFound();

  return (
    <IntegrationPage
      integration={integration}
      eyebrow="Shopify"
      title="FitID for Shopify"
      description="A Shopify app that adds virtual try-on and size guidance to your product pages, using your catalog and size charts. Shoppers connect their FitID; you install from your admin."
      capabilities={[
        {
          icon: Sparkles,
          title: "Try-on on product pages",
          description: "A 'See it on you' action that generates a try-on image for shoppers with a FitID.",
        },
        {
          icon: Ruler,
          title: "Size guidance widget",
          description: "A recommendation next to the size selector, built from the shopper's measurements and your chart.",
        },
        {
          icon: Table2,
          title: "Size chart mapping",
          description: "Map your existing size charts to product types and variants without re-entering them.",
        },
        {
          icon: LayoutDashboard,
          title: "Merchant dashboard (planned)",
          description: "Try-on usage, guidance coverage across your catalog and basic fit insights.",
        },
      ]}
      flowLabel="Shopify integration architecture"
      flow={[
        { label: "Shopify store", caption: "Products, variants, charts" },
        { label: "FitID app", caption: "Installed from admin", emphasis: true },
        { label: "FitID API", caption: "Try-on + size guidance" },
        { label: "Product page", caption: "Widgets via theme blocks" },
      ]}
      steps={[
        { title: "Install the app", body: "Add FitID from the Shopify App Store and grant the product and theme scopes it needs." },
        { title: "Connect size charts", body: "Import or map your charts to product types so guidance uses your real sizing." },
        { title: "Add the blocks", body: "Place the try-on and size widgets on your product template using theme app blocks." },
        { title: "Shoppers connect", body: "A shopper with a FitID authorizes your store once; their profile does the rest." },
      ]}
      reading={relatedReading.shopify}
      audience="merchant"
      waitlistTitle="Join the Shopify waitlist"
      waitlistDescription="Leave your store URL and we'll contact you as the Shopify app approaches beta. Early merchants get direct input on the widget design."
      contextLabel="Shopify store URL"
      contextPlaceholder="yourstore.myshopify.com"
      honesty={
        <>
          The FitID Shopify app is <strong>planned</strong> and is not yet listed on the Shopify App Store. Feature
          details above describe the intended design and may change before release.
        </>
      }
    />
  );
}
