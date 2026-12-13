import type { FaqItem } from "@/types/product";

/** Homepage FAQ. Rendered visibly and mirrored into FAQPage JSON-LD. */
export const homeFaq: FaqItem[] = [
  {
    question: "What is Tryonist?",
    answer:
      "Tryonist is a reusable fit profile. You create it once with your measurements and photos, then use it to generate AI-powered virtual try-ons and receive personalized size guidance across supported stores and apps.",
  },
  {
    question: "How does virtual try-on work?",
    answer:
      "You choose a garment and Tryonist generates an image that visualizes how it may look on you, based on your Tryonist profile. It is a visualization to help you decide, not a physical fitting — fabric drape, stretch and cut can differ from the generated image.",
  },
  {
    question: "Does Tryonist guarantee the recommended size will fit?",
    answer:
      "No. Size guidance combines your measurements with garment information and the merchant's size chart where available. It is designed to reduce guesswork, but sizing still varies by brand, cut and personal preference. Always check the store's return policy.",
  },
  {
    question: "Is Tryonist free to use?",
    answer:
      "Pricing for shoppers and businesses has not been finalized. We will publish plans on the Pricing page before launch. Until then, you can join the waitlist to be notified.",
  },
  {
    question: "Which stores and platforms does Tryonist work with?",
    answer:
      "Tryonist is being built as one profile that works across a mobile app, a browser extension and merchant integrations for Shopify and WooCommerce. The Integrations page lists the current status of each — nothing is marked available until it is.",
  },
  {
    question: "What happens to my photos and measurements?",
    answer:
      "Your fit information is used to generate try-ons and size guidance for you. We design Tryonist so that stores you shop with do not receive your photos, and you can delete your profile at any time. Details are in the Privacy Policy and Security pages.",
  },
  {
    question: "Can I use Tryonist for my online store?",
    answer:
      "Yes — Tryonist for Business is designed for fashion stores, ecommerce brands and retailers who want to offer virtual try-on and size guidance. Join the merchant waitlist and we will contact you as integrations open up.",
  },
];

export const pricingFaq: FaqItem[] = [
  {
    question: "Why isn't pricing published yet?",
    answer:
      "Tryonist is still being built. We would rather publish accurate plans once usage patterns and costs are understood than invent numbers now and change them later.",
  },
  {
    question: "Will there be a free tier?",
    answer:
      "A free Developer tier is planned so teams can evaluate the API and integrations before committing. Its limits will be published with the rest of the pricing.",
  },
  {
    question: "How will try-on usage be billed?",
    answer:
      "Our working model is usage-based for generated try-ons, with plan tiers that include an allowance. Final structure will be confirmed on this page.",
  },
  {
    question: "Do you offer enterprise agreements?",
    answer:
      "Yes. Larger retailers with custom volume, security or contract needs can contact us to discuss an enterprise arrangement.",
  },
];
