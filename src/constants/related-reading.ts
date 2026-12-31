/**
 * Curated article links for marketing pages (see docs/seo/internal-linking.md).
 * Static on purpose: marketing pages stay fully static and never hit the DB.
 * Slugs must match seeded/published posts; update when a planned post goes live.
 */
export interface ReadingLink {
  slug: string;
  title: string;
  note: string;
}

export const relatedReading = {
  virtualTryOn: [
    { slug: "virtual-try-on-vs-fit-what-the-image-cant-tell-you", title: "Try-on vs fit: what the image can't tell you", note: "Why a convincing image is not a size decision." },
    { slug: "what-is-a-virtual-fitting-room", title: "What is a virtual fitting room?", note: "AR, 3D avatars and AI try-on compared." },
    { slug: "what-is-virtual-try-on", title: "What is virtual try-on? A plain-English guide", note: "How image try-on works, step by step." },
    { slug: "virtual-try-on-privacy-body-photos", title: "How your photo should be handled", note: "Questions to ask any try-on tool about data." },
  ],
  dresses: [
    { slug: "how-to-measure-yourself-for-clothes", title: "How to measure yourself for clothes", note: "Chest, waist and hips, before you pick a dress size." },
    { slug: "virtual-try-on-vs-fit-what-the-image-cant-tell-you", title: "Try-on vs fit: what the image can't tell you", note: "Why a good picture is not a size decision." },
    { slug: "how-to-read-a-size-chart", title: "How to read a size chart correctly", note: "Body charts vs garment charts." },
    { slug: "does-virtual-try-on-reduce-returns", title: "Does virtual try-on reduce returns?", note: "For stores: what the evidence really says." },
  ],
  clothesChanger: [
    { slug: "best-virtual-try-on-clothes-app", title: "Best virtual try-on apps", note: "10 apps compared by price and privacy." },
    { slug: "what-is-virtual-try-on", title: "What is virtual try-on?", note: "How AI puts new clothes on a photo, step by step." },
    { slug: "virtual-try-on-clothes-no-sign-up", title: "Try clothes on with no sign up", note: "Free tools that need no account, compared." },
    { slug: "what-size-am-i-based-on-height-and-weight", title: "What size am I?", note: "Size tables by height and weight." },
    { slug: "virtual-try-on-privacy-body-photos", title: "Your photo and virtual try-on", note: "Questions to ask before you upload a photo." },
  ],
  dressingRoom: [
    { slug: "what-is-a-virtual-fitting-room", title: "What is a virtual fitting room?", note: "AR, 3D avatars and AI try-on compared." },
    { slug: "how-much-does-virtual-try-on-cost", title: "How much does virtual try-on cost?", note: "Real 2026 prices at 100, 300 and 1,000 try-ons." },
    { slug: "does-virtual-try-on-reduce-returns", title: "Does virtual try-on reduce returns?", note: "What the studies really show." },
    { slug: "how-to-make-a-size-chart-for-your-clothing-brand", title: "How to make a size chart", note: "Six steps, with a free template." },
  ],
  software: [
    { slug: "best-virtual-try-on-app-for-shopify", title: "Best virtual try-on app for Shopify", note: "8 apps compared by real monthly cost." },
    { slug: "how-much-does-virtual-try-on-cost", title: "How much does virtual try-on cost?", note: "Real 2026 prices at 100, 300 and 1,000 try-ons." },
    { slug: "virtual-try-on-for-shopify-stores", title: "Virtual try-on for Shopify stores", note: "A checklist before you install any app." },
    { slug: "does-virtual-try-on-reduce-returns", title: "Does virtual try-on reduce returns?", note: "What the studies really show." },
    { slug: "virtual-try-on-privacy-body-photos", title: "How shopper photos should be handled", note: "The questions your customers will ask you." },
  ],
  returns: [
    { slug: "average-ecommerce-return-rate", title: "Average ecommerce return rate by category", note: "Real numbers with sources, and how to compare yours." },
    { slug: "reducing-returns-fashion-ecommerce", title: "How to reduce clothing returns", note: "Practical steps, starting with fit." },
    { slug: "does-virtual-try-on-reduce-returns", title: "Does virtual try-on reduce returns?", note: "What the studies really show." },
    { slug: "how-to-make-a-size-chart-for-your-clothing-brand", title: "How to make a size chart", note: "Six steps, with a free template." },
    { slug: "how-much-does-virtual-try-on-cost", title: "How much does virtual try-on cost?", note: "Check if it would pay for itself." },
  ],
  sizeCharts: [
    { slug: "best-size-chart-app-for-shopify", title: "Best size chart app for Shopify", note: "6 apps by real cost, and the free way with no app." },
    { slug: "how-to-make-a-size-chart-for-your-clothing-brand", title: "How to make a size chart", note: "Measure your samples and turn them into sizes." },
    { slug: "how-to-read-a-size-chart", title: "How to read a size chart", note: "See your chart the way a shopper does." },
    { slug: "why-clothing-sizes-vary-between-brands", title: "Why sizes vary between brands", note: "Why you should not copy another brand's chart." },
    { slug: "reducing-returns-fashion-ecommerce", title: "How to reduce clothing returns", note: "What to fix after your size chart." },
  ],
  bodyShape: [
    { slug: "how-to-measure-yourself-for-clothes", title: "How to measure yourself for clothes", note: "Chest, waist and hips, step by step." },
    { slug: "what-size-am-i-based-on-height-and-weight", title: "What size am I based on height and weight?", note: "Tables for women's and men's tops." },
    { slug: "how-to-read-a-size-chart", title: "How to read a size chart", note: "Match your numbers to the right size." },
    { slug: "why-clothing-sizes-vary-between-brands", title: "Why sizes vary between brands", note: "Why the same letter fits differently." },
  ],
  sizeRecommendation: [
    { slug: "what-size-am-i-based-on-height-and-weight", title: "What size am I based on height and weight?", note: "Tables for women's and men's tops." },
    { slug: "how-size-recommendation-systems-work", title: "How size recommendation systems work", note: "Quiz, measurements or scan — the trade-offs." },
    { slug: "how-to-measure-yourself-for-clothes", title: "How to measure yourself for clothes", note: "Chest, waist, hips, inseam — done right." },
    { slug: "why-clothing-sizes-vary-between-brands", title: "Why sizes vary between brands", note: "Ease, grading and label drift explained." },
    { slug: "how-to-read-a-size-chart", title: "How to read a size chart correctly", note: "Body charts vs garment charts." },
  ],
  business: [
    { slug: "reducing-returns-fashion-ecommerce", title: "Reducing returns in fashion ecommerce", note: "Practical steps that address fit-related returns." },
    { slug: "virtual-try-on-for-shopify-stores", title: "Virtual try-on for Shopify stores", note: "A checklist before you install any app." },
    { slug: "how-size-recommendation-systems-work", title: "How size recommendation systems work", note: "What your size charts feed into." },
    { slug: "virtual-try-on-privacy-body-photos", title: "How shopper photos should be handled", note: "The questions your customers will ask you." },
  ],
  shopify: [
    { slug: "best-virtual-try-on-app-for-shopify", title: "Best virtual try-on app for Shopify", note: "8 apps compared by real monthly cost." },
    { slug: "virtual-try-on-for-shopify-stores", title: "Virtual try-on for Shopify stores", note: "What to check before installing an app." },
    { slug: "what-is-a-virtual-fitting-room", title: "What is a virtual fitting room?", note: "Which try-on technology suits apparel." },
  ],
  forShoppers: [
    { slug: "best-virtual-try-on-clothes-app", title: "Best virtual try-on apps", note: "10 apps compared by price and privacy." },
    { slug: "how-to-try-on-clothes-with-google", title: "How to try on clothes with Google", note: "Exact steps, and what to do when the button is missing." },
    { slug: "how-to-measure-yourself-for-clothes", title: "How to measure yourself for clothes", note: "Five minutes with a tape measure." },
    { slug: "virtual-try-on-vs-fit-what-the-image-cant-tell-you", title: "Try-on vs fit", note: "Use the image for look, measurements for size." },
    { slug: "virtual-try-on-privacy-body-photos", title: "Your photo and virtual try-on", note: "What happens to your data, plainly." },
    { slug: "virtual-try-on-clothes-no-sign-up", title: "Try clothes on with no sign up", note: "Free tools that need no account, compared." },
  ],
} satisfies Record<string, ReadingLink[]>;

export type RelatedReadingKey = keyof typeof relatedReading;
