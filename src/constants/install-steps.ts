import type { Step } from "@/components/marketing/StepList";

/**
 * Where the widget's script line goes on each platform. Shown on the install
 * page and on the Shopify and WooCommerce pages, so they always agree.
 */
export const installSteps: Record<"shopify" | "woocommerce" | "anySite", Step[]> = {
  shopify: [
    { title: "Open your theme code", description: "In Shopify admin go to Online Store, then Themes. On your theme choose the three dots, then Edit code." },
    { title: "Open the product template", description: "In the file list open main-product.liquid (in the Sections folder). On older themes it is product.liquid or product-template.liquid." },
    { title: "Paste and save", description: "Scroll to the very end of the file, paste the script line (and the size chart line above it, if you made one), then press Save." },
  ],
  woocommerce: [
    { title: "Install a code snippet plugin", description: "In WordPress admin go to Plugins, then Add New, and install a free snippet plugin such as WPCode. This avoids editing theme files." },
    { title: "Add a footer snippet for product pages", description: "Create a new HTML snippet, paste the script line (and the size chart line, if you made one), and set it to load in the site footer on single product pages only." },
    { title: "Turn it on", description: "Activate the snippet and open any product page to see the button." },
  ],
  anySite: [
    { title: "Open the product page's HTML", description: "Use your site builder's custom code or embed block, or edit the page template directly." },
    { title: "Paste before the closing body tag", description: "Put the script line just before </body> on product pages. The size chart line, if you made one, goes anywhere above it." },
    { title: "Reload the page", description: "The button appears. Click it to try the product yourself." },
  ],
};
