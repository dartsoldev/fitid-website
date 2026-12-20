import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LayoutDashboard, Ruler, Sparkles, Table2 } from "lucide-react";
import { getIntegration } from "@/constants/integrations";
import { installSteps } from "@/constants/install-steps";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import type { FaqItem } from "@/types/product";
import { IntegrationPage } from "@/components/marketing/IntegrationPage";
import { relatedReading } from "@/constants/related-reading";

export const metadata: Metadata = createMetadata({
  title: "Virtual Try-On for Shopify: Add It Without an App",
  description:
    "Add an AI try-on button to your Shopify product pages with one line of code. No app to install. Free in early access.",
  path: routes.shopify,
  keywords: ["virtual try on Shopify", "virtual try on clothes Shopify", "Shopify AI virtual try on"],
});

const faq: FaqItem[] = [
  {
    question: "Do I need to install a Shopify app?",
    answer:
      "No. Today you paste one line of code into your theme. A one-click Shopify app is planned, but it is not in the Shopify App Store yet.",
  },
  {
    question: "Does it work with the Dawn theme?",
    answer:
      "The steps above use the file names of Dawn and themes like it. Some newer themes use a different name for the product file. If you cannot find main-product.liquid, write to us and tell us your theme's name. Work on a copy of your theme first, so nothing changes for shoppers until you publish it.",
  },
  {
    question: "Can I show the button on some products only?",
    answer:
      "Yes, with a product tag. Add a tag such as try-on to the products you want. Then put {% if product.tags contains 'try-on' %} on the line before the script, and {% endif %} on the line after it.",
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

export default function ShopifyIntegrationPage() {
  const integration = getIntegration("shopify");
  if (!integration) notFound();

  return (
    <IntegrationPage
      integration={integration}
      eyebrow="Shopify"
      title={
        <>
          Virtual <span className="whitespace-nowrap">try-on</span> for Shopify clothing stores
        </>
      }
      description="Let shoppers see your clothes on their own photo, on your product page. Add it today with one line of code. There is no app to install, and it is free in early access."
      capabilities={[
        {
          icon: Sparkles,
          title: "Try-on on product pages",
          description: "The 'See it on me' button as a theme block, with no code to paste.",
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
          title: "Dashboard inside Shopify",
          description: "The try-on numbers you can already see in your Tryonclick dashboard, inside your Shopify admin.",
        },
      ]}
      reading={relatedReading.shopify}
      worksToday={{
        platform: "Shopify",
        plannedName: "app",
        steps: installSteps.shopify,
        screenshots: {
          page: { src: "/images/integrations/shopify-button.webp", width: 1554, height: 1182, alt: "A dress product page with size buttons, an Add to bag button and a blue See it on me button below it" },
          panel: { src: "/images/integrations/shopify-panel.webp", width: 780, height: 1344, alt: "The try-on panel on a phone: a box to add your photo next to the dress, and a link to find your size" },
        },
        comparison:
          "The line already gives shoppers the try-on button and the size help. The planned Shopify app will do the same, with less work for you. You can start with the line now and change later.",
        faq,
      }}
      audience="merchant"
      waitlistTitle="Join the Shopify waitlist"
      waitlistDescription="Leave your store URL and we'll contact you as the Shopify app approaches beta. Early merchants get direct input on the widget design."
      contextLabel="Shopify store URL"
      contextPlaceholder="yourstore.myshopify.com"
      honesty={
        <>
          The one-click Tryonclick Shopify app is <strong>planned</strong> and is not yet listed on the Shopify App Store. The features above describe the intended design and may change before release. The script line above works on Shopify today.
        </>
      }
    />
  );
}
