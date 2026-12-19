import type { FaqItem } from "@/types/product";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { TRYON_STORE_PER_DAY } from "@/lib/tryon/config";

/** Homepage FAQ. Rendered visibly and mirrored into FAQPage JSON-LD. */
export const homeFaq: FaqItem[] = [
  {
    question: "What is Tryonclick?",
    answer:
      "Tryonclick is a reusable fit profile. You create it once with your measurements and photos, then use it to generate AI-powered virtual try-ons and receive personalized size guidance across supported stores and apps.",
  },
  {
    question: "How does virtual try-on work?",
    answer:
      "You choose a garment and Tryonclick generates an image that visualizes how it may look on you, based on your Tryonclick profile. It is a visualization to help you decide, not a physical fitting — fabric drape, stretch and cut can differ from the generated image.",
  },
  {
    question: "Does Tryonclick guarantee the recommended size will fit?",
    answer:
      "No. Size guidance combines your measurements with garment information and the merchant's size chart where available. It is designed to reduce guesswork, but sizing still varies by brand, cut and personal preference. Always check the store's return policy.",
  },
  {
    question: "Is Tryonclick free to use?",
    answer:
      `Yes, today it is. Your first 2 try-ons are free with no account or card, and you get ${SIGNUP_BONUS_CREDITS} more when you sign in with Google. Also, stores can add the try-on button free while we are in early access. Paid store plans from $9.99 a month will open later. Their prices are on the Pricing page.`,
  },
  {
    question: "Which stores and platforms does Tryonclick work with?",
    answer:
      "Today the try-on button works on any store website, including Shopify and WooCommerce, with one line of code, and you can try it here on tryonclick.com. A mobile app, a Chrome extension and one-click Shopify and WooCommerce apps are planned. The Integrations page shows the honest status of each.",
  },
  {
    question: "What happens to my photos and measurements?",
    answer:
      "Your fit information is used to generate try-ons and size guidance for you. We design Tryonclick so that stores you shop with do not receive your photos, and you can delete your profile at any time. Details are in the Privacy Policy and Security pages.",
  },
  {
    question: "Can I use Tryonclick for my online store?",
    answer:
      "Yes. Copy one line from the Install page into your product pages and a Try it on button appears for your shoppers. It is free in early access, and you can see it working first on our demo store.",
  },
];

export const pricingFaq: FaqItem[] = [
  {
    question: "Can I buy a store plan now?",
    answer:
      "Not yet. The plans are $9.99 a month for 100 try-ons, $17.99 for 300 and $47.99 for 1,000. Until they open, the store button is free in early access and nothing is charged.",
  },
  {
    question: "Will there be a free tier?",
    answer:
      "Yes, today. Shoppers get a first try-on without an account and free credits when they sign in, the store button is free in early access, and developers get free test keys plus the free credits that come with a new account.",
  },
  {
    question: "How will try-on usage be billed?",
    answer:
      "Each plan includes a number of try-ons a month. After that, stores that switch extra try-ons on will pay for each one: $0.10 on Starter, $0.07 on Growth and $0.05 on Pro. Stores that leave it off are never charged more than their plan.",
  },
  {
    question: "Do you offer enterprise agreements?",
    answer:
      "Yes. Larger retailers with custom volume, security or contract needs can contact us to discuss an enterprise arrangement.",
  },
];

export interface FaqGroup {
  /** Used as the section's anchor, e.g. /faq#stores */
  id: string;
  title: string;
  description: string;
  items: FaqItem[];
}

/** The full FAQ page (/faq). Every answer must be true today; update it when the product changes. */
export const faqGroups: FaqGroup[] = [
  {
    id: "shoppers",
    title: "For shoppers",
    description: "Trying clothes on your own photo and getting a size.",
    items: [
      {
        question: "What does Tryonclick do?",
        answer:
          "Tryonclick shows a piece of clothing on your own photo before you buy it, and suggests a size. You can use it on tryonclick.com, and on online stores that have added the Tryonclick button to their product pages.",
      },
      {
        question: "How do I try something on?",
        answer:
          "On the Try It Live page, add a photo of yourself and a photo of the clothing. On a store that uses Tryonclick, press 'See it on me' on the product page and add one photo of yourself. The store's product photo is used for the clothing.",
      },
      {
        question: "Do I need an account?",
        answer: `Not for your first try-on. After that, sign in with Google and you get ${SIGNUP_BONUS_CREDITS} more, free. The size guide never needs an account.`,
      },
      {
        question: "Is it free?",
        answer: `Your first 2 try-ons are free, with no account and no card. Sign in with Google and you get ${SIGNUP_BONUS_CREDITS} free credits. One credit makes one picture. Packs of extra credits will be on sale on your account page soon.`,
      },
      {
        question: "How long does a picture take?",
        answer:
          "About 15 seconds. The first picture after a quiet period can take up to a minute, because the AI server has to wake up first.",
      },
      {
        question: "How real is the picture?",
        answer:
          "It is a picture made by AI to show how the clothing may look on you. It helps you decide, but it is not a fitting. Fabric, stretch and cut can look different in real life, and the picture does not tell you whether a size fits.",
      },
      {
        question: "Which photo works best?",
        answer:
          "Stand facing the camera with your upper body visible and your arms a little away from your sides. Use daylight or a bright room, and avoid blur and strong shadows.",
      },
      {
        question: "How does the size suggestion work?",
        answer:
          "You answer four short questions and Tryonclick estimates a size. If the store has given us its own size chart, you are told one of that store's real sizes. It is an estimate, not a promise, so check the store's return policy.",
      },
      {
        question: "Is there a mobile app or a browser extension?",
        answer:
          "Both are being built and neither is available yet. The mobile app is not in the app stores and the Chrome extension is not in the Chrome Web Store. Today Tryonclick works on this website and on stores that use the button.",
      },
    ],
  },
  {
    id: "stores",
    title: "For online stores",
    description: "Adding the 'See it on me' button to your product pages.",
    items: [
      {
        question: "How do I add Tryonclick to my store?",
        answer:
          "Paste one script line into your product page. The Add to your store page makes the line for you and shows where it goes on Shopify, WooCommerce and other websites. It takes a few minutes and you do not need an account.",
      },
      {
        question: "Can I see it working before I add it?",
        answer:
          "Yes. The demo store is a sample shop with the button on every product page. Open a product, press 'See it on me' and add a photo.",
      },
      {
        question: "Which platforms does it work on?",
        answer:
          "Any website where you can paste a script line into the product page. That includes Shopify, WooCommerce (WordPress) and custom sites. A Shopify app and a WooCommerce plugin are planned, but they are not available yet.",
      },
      {
        question: "What does it cost?",
        answer: `It is free while we are in early access. With a free store key, each shopper gets ${TRYON_STORE_PER_DAY} free try-ons a day on your store. A free store dashboard shows how many shoppers use it. Paid plans from $9.99 a month are planned but not on sale yet. Their prices are on the Pricing page.`,
      },
      {
        question: "Can shoppers get my own sizes?",
        answer:
          "Yes. Upload your size chart as a CSV file on the Add to your store page. It gives you a second line to paste, and shoppers are then told one of your real sizes instead of a general S, M or L.",
      },
      {
        question: "Can I change how the button looks?",
        answer:
          "Yes. You can change the button text and colour and choose where on the page it appears. Without a chosen place it shows as a floating button in the corner.",
      },
      {
        question: "What do my product photos need?",
        answer:
          "Each photo must be on a public https address so our server can read it, and it should show one piece of clothing clearly, either worn by a person or on a plain background.",
      },
      {
        question: "Will it slow my pages down?",
        answer:
          "The script is small and loads in the background, so it does not block your page. The try-on panel is only loaded when a shopper presses the button.",
      },
      {
        question: "Do I receive my shoppers' photos?",
        answer:
          "No. A shopper's photo goes only to Tryonclick to make their picture. It is never sent to your store, and you do not need to store or protect it.",
      },
      {
        question: "How do I remove it?",
        answer: "Delete the script line from your product page. Nothing else is installed.",
      },
      {
        question: "How do I see how many shoppers use it?",
        answer:
          "Sign in, open the store dashboard and add your store with its website address. You get a store key: put it in your script line (the install page has a box for it). The dashboard then shows try-ons today, this week and this month. It counts only try-ons on your own website, and never shows shoppers' photos.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Photos and privacy",
    description: "What happens to the photo you add.",
    items: [
      {
        question: "What happens to my photo?",
        answer:
          "Your photo is sent to Tryonclick's AI server only to make your picture. The photo and the result are kept for a short time, up to 7 days, and are then removed.",
      },
      {
        question: "Are my photos used to train AI?",
        answer: "No. We do not use your photos to train AI models unless you give separate, clear permission.",
      },
      {
        question: "Does the store see my photo?",
        answer: "No. The store only shows the button. Your photo and your picture are not sent to the store.",
      },
      {
        question: "Do you sell my data?",
        answer: "No. We do not sell personal data.",
      },
      {
        question: "How do I delete my data?",
        answer:
          "Photos used on the website and on stores are removed by themselves within 7 days. If you have a Tryonclick account, the Delete account page explains how to delete the account and everything in it.",
      },
    ],
  },
];
