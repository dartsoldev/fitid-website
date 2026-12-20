import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Globe, Lock, Ruler, Sparkles } from "lucide-react";
import { getIntegration } from "@/constants/integrations";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { IntegrationPage } from "@/components/marketing/IntegrationPage";

export const metadata: Metadata = createMetadata({
  title: "Chrome Extension for Virtual Try-On (Planned)",
  description:
    "The planned Tryonclick Chrome extension brings virtual try-on and size guidance to supported stores while you browse, without leaving the product page.",
  path: routes.chromeExtension,
  keywords: ["virtual try-on chrome extension", "size guide browser extension", "try on clothes while browsing"],
});

export default function ChromeExtensionPage() {
  const integration = getIntegration("chrome-extension");
  if (!integration) notFound();

  return (
    <IntegrationPage
      integration={integration}
      eyebrow="Chrome extension"
      title="Virtual try-on Chrome extension (planned)"
      description="A browser extension that recognizes product pages on supported stores and lets you see the garment on your own photo right there. It is planned and not available yet."
      capabilities={[
        {
          icon: Globe,
          title: "Works on supported stores",
          description: "Detects product pages on stores that provide the garment data Tryonclick needs.",
        },
        {
          icon: Sparkles,
          title: "Try-on from the page",
          description: "Generate a try-on for the item you're looking at without switching to the app.",
        },
        {
          icon: Ruler,
          title: "Size guidance in place",
          description: "See a size suggestion beside the store's own size selector when a chart is available.",
        },
        {
          icon: Lock,
          title: "Privacy-first by design",
          description: "The extension only reads the product page you're on and never uploads your browsing history.",
        },
      ]}
      design={{
        flowLabel: "Browser extension architecture",
        flow: [
          { label: "Product page", caption: "On a supported store" },
          { label: "Tryonclick extension", caption: "Reads garment data", emphasis: true },
          { label: "Tryonclick API", caption: "Try-on + size" },
          { label: "Overlay", caption: "Try-on and size, in place" },
        ],
        steps: [
          { title: "Install the extension", body: "Add Tryonclick from the Chrome Web Store and sign in with your Tryonclick account." },
          { title: "Browse as usual", body: "The extension stays quiet until it recognizes a supported product page." },
          { title: "Tap the Tryonclick button", body: "Generate a try-on or view size guidance without leaving the page." },
          { title: "Decide and buy", body: "Add to cart on the store as normal. Tryonclick never handles your payment." },
        ],
      }}
      audience="shopper"
      waitlistTitle="Get notified about the extension"
      waitlistDescription="Leave your email and we'll tell you when the Chrome extension enters beta."
      honesty={
        <>
          The Chrome extension is <strong>planned</strong> and is not yet available in the Chrome Web Store. Store support
          will roll out gradually and depends on the product data each store exposes.
        </>
      }
    />
  );
}
