/**
 * Search targets for the starter articles, from keyword research on 14 Dec 2026
 * (Google suggestions for US searches, and what currently ranks). Each article
 * aims at one real search: what shoppers or clothing stores actually type.
 *
 * metaTitle stays at 50 characters or less, because " | Tryonclick" is added
 * after it and Google shows about 60. metaDescription stays at 155 or less.
 * Slugs never change here: other pages link to them.
 */
export interface SeoTarget {
  focusKeyword: string;
  metaTitle: string;
  metaDescription: string;
}

export const seoTargets: Record<string, SeoTarget> = {
  "how-to-measure-yourself-for-clothes": {
    focusKeyword: "how to measure yourself for clothes",
    metaTitle: "How to Measure Yourself for Clothes at Home",
    metaDescription:
      "Measure your chest, waist, hips and inseam at home, even without a tape measure. Simple steps and the mistakes that make online clothes not fit.",
  },
  "why-clothing-sizes-vary-between-brands": {
    focusKeyword: "why are clothing sizes so inconsistent",
    metaTitle: "Why Are Clothing Sizes So Inconsistent?",
    metaDescription:
      "A medium in one brand is a large in another. Why clothing sizes differ between brands, what vanity sizing is, and how to pick the right size anyway.",
  },
  "what-is-virtual-try-on": {
    focusKeyword: "what is virtual try on",
    metaTitle: "What Is Virtual Try-On and How Does It Work?",
    metaDescription:
      "Virtual try-on shows clothes on a photo of you before you buy. How AI try-on works, what it gets right, where it falls short, and how to try it free.",
  },
  "how-to-read-a-size-chart": {
    focusKeyword: "how to read a clothing size chart",
    metaTitle: "How to Read a Clothing Size Chart Correctly",
    metaDescription:
      "Body measurements or garment measurements? How to read a clothing size chart the right way, and how to choose when you fall between two sizes.",
  },
  "reducing-returns-fashion-ecommerce": {
    focusKeyword: "how to reduce clothing returns",
    metaTitle: "How to Reduce Clothing Returns in Your Store",
    metaDescription:
      "Most clothing returns come down to fit. Practical ways for online fashion stores to cut returns: size charts, product photos, fit tools and policy.",
  },
  "what-is-a-virtual-fitting-room": {
    focusKeyword: "virtual fitting room",
    metaTitle: "Virtual Fitting Room: AR vs 3D vs AI Try-On",
    metaDescription:
      "What a virtual fitting room is, and how AR, 3D avatars and AI try-on compare for clothes. Which one shows the look, and which one helps with fit.",
  },
  "virtual-try-on-vs-fit-what-the-image-cant-tell-you": {
    focusKeyword: "is virtual try on accurate",
    metaTitle: "Is Virtual Try-On Accurate? What It Can't Show",
    metaDescription:
      "AI try-on shows how clothes look on you, not whether they fit. What virtual try-on gets right, what it can't tell you, and how to check the size.",
  },
  "how-size-recommendation-systems-work": {
    focusKeyword: "size recommendation tool",
    metaTitle: "How Size Recommendation Tools Work",
    metaDescription:
      "Size quiz, measurements or body scan? How size recommendation tools pick a clothing size for you, the trade-offs of each, and what stores must provide.",
  },
  "virtual-try-on-for-shopify-stores": {
    focusKeyword: "virtual try on shopify app",
    metaTitle: "Virtual Try-On Shopify App: What to Check",
    metaDescription:
      "Choosing a virtual try-on app for your Shopify store? A 9-point checklist: try-on type, categories, photos, privacy, size help, pricing and testing.",
  },
  "virtual-try-on-privacy-body-photos": {
    focusKeyword: "is virtual try on safe",
    metaTitle: "Is Virtual Try-On Safe? What Happens to Your Photo",
    metaDescription:
      "Before you upload a photo for virtual try-on, ask these 6 questions about who sees it, how long it is kept and how to delete it. Plus Tryonclick's answers.",
  },
  "how-to-make-a-size-chart-for-your-clothing-brand": {
    focusKeyword: "how to make a size chart",
    metaTitle: "How to Make a Size Chart for a Clothing Brand",
    metaDescription:
      "Build a size chart for your clothing brand in 6 steps: measure samples, set size steps, add ease, publish on Shopify. Free size chart template included.",
  },
  "virtual-try-on-for-woocommerce": {
    focusKeyword: "virtual try on for woocommerce",
    metaTitle: "Virtual Try-On for WooCommerce: Plugin or Code?",
    metaDescription:
      "Add virtual try-on to your WooCommerce store: compare try-on plugins with a one-line button (API keys, photos, speed), then set it up in 5 minutes.",
  },
  "how-to-find-your-clothing-size": {
    focusKeyword: "how to find your clothing size",
    metaTitle: "How to Find Your Clothing Size (What Size Am I?)",
    metaDescription:
      "4 ways to find your clothing size for online shopping: use clothes that fit, measure once, estimate from height and weight, and read the brand's chart.",
  },
  "how-much-does-virtual-try-on-cost": {
    focusKeyword: "virtual try on cost",
    metaTitle: "How Much Does Virtual Try-On Cost? (2026 Prices)",
    metaDescription:
      "Virtual try-on costs $15 to $60 a month for most small clothing stores. Compare 6 Shopify apps and 2 APIs at 100, 300 and 1,000 try-ons.",
  },
  "does-virtual-try-on-reduce-returns": {
    focusKeyword: "does virtual try on reduce returns",
    metaTitle: "Does Virtual Try-On Reduce Returns? The Evidence",
    metaDescription:
      "Is \"40% fewer returns\" true? We traced the virtual try-on numbers back to the real studies. What holds up, what doesn't, and how to test it yourself.",
  },
  "average-ecommerce-return-rate": {
    focusKeyword: "average ecommerce return rate",
    metaTitle: "Average Ecommerce Return Rate by Category (2026)",
    metaDescription:
      "The average ecommerce return rate is about 19% in the US. See clothing, shoes, electronics and beauty by category, with sources, and why numbers disagree.",
  },
  "best-size-chart-app-for-shopify": {
    focusKeyword: "best size chart app for shopify",
    metaTitle: "Best Size Chart App for Shopify: 6 Compared",
    metaDescription:
      "Find the best size chart app for Shopify by real monthly cost. Compare Kiwi, MP, BF and Jotly, avoid order fees, and see the free way with no app.",
  },
  "virtual-try-on-clothes-no-sign-up": {
    focusKeyword: "virtual try on clothes no sign up",
    metaTitle: "Virtual Try-On Clothes: No Sign Up, Free Tools",
    metaDescription:
      "Try clothes on your own photo free, with no account. 5 tools that need no sign up, their limits and watermarks, and how to get a good picture first time.",
  },
  "google-doppl-alternative": {
    focusKeyword: "google doppl alternative",
    metaTitle: "Google Doppl Alternative: 7 Tools That Still Work",
    metaDescription:
      "Google shut down Doppl on April 30, 2026. Compare 7 ways to try on clothes now, including any screenshot, short videos, free limits and app prices.",
  },
  "how-to-try-on-clothes-with-google": {
    focusKeyword: "how to try on clothes with google",
    metaTitle: "How to Try On Clothes With Google (2026 Guide)",
    metaDescription:
      "Use Google's free 'Try it on' button in Search, with a selfie or in Chrome. Exact steps, best photo, how to delete it, and fixes if the button is missing.",
  },
  "best-virtual-try-on-api": {
    focusKeyword: "best virtual try on api",
    metaTitle: "Best Virtual Try-On API: 7 Compared by Price",
    metaDescription:
      "Virtual try-on API pricing from each company's own page: Google, FASHN, Genlook, Photoroom and more. Cost per picture, free tests, speed and products.",
  },
  "prom-dress-trends-2027": {
    focusKeyword: "prom dress trends 2027",
    metaTitle: "Prom Dress Trends 2027: Styles and Colors",
    metaDescription:
      "The prom dress trends of 2027, from five reports compared. See the top styles and colors, what to skip, and the date to buy your dress for your prom.",
  },
  "what-size-hoodie-should-i-get": {
    focusKeyword: "what size hoodie should i get",
    metaTitle: "What Size Hoodie Should I Get? Height and Weight",
    metaDescription:
      "Find your hoodie size from your height and weight. Charts for men and women from S to 3XL, women's to unisex sizes, and when to size up for a baggy fit.",
  },
  "mens-shirt-size-by-height-and-weight": {
    focusKeyword: "men's shirt size by height and weight",
    metaTitle: "Men's Shirt Size by Height and Weight Chart",
    metaDescription:
      "Find your shirt size from your height and weight. Men's charts from S to 3XL, answers for 180, 200, 250 and 300 pounds, and when to buy a tall size.",
  },
  "what-dress-size-am-i-based-on-height-and-weight": {
    focusKeyword: "what dress size am i based on height and weight",
    metaTitle: "What Dress Size Am I? Height and Weight Chart",
    metaDescription:
      "Find your US dress size from your height and weight. One chart from size 0 to 24, S, M and L in numbers, and quick answers for 150, 180 and 200 pounds.",
  },
  "what-size-am-i-based-on-height-and-weight": {
    focusKeyword: "what size am i based on height and weight",
    metaTitle: "What Size Am I Based on Height and Weight? Charts",
    metaDescription:
      "Find your clothing size from your height and weight. Charts for women's and men's tops from XS to XXL, how accurate they are, and how to check your size.",
  },
  "best-virtual-try-on-clothes-app": {
    focusKeyword: "best virtual try on clothes app",
    metaTitle: "Best Virtual Try-On Clothes App: 10 Compared",
    metaDescription:
      "10 apps that show clothes on you, compared by rating, yearly cost and privacy label. Which work on Android, what is free, and when you need no app.",
  },
  "best-virtual-try-on-app-for-shopify": {
    focusKeyword: "best virtual try on app for shopify",
    metaTitle: "Best Virtual Try-On App for Shopify (2027)",
    metaDescription:
      "8 Shopify try-on apps compared: GenLook, Antla, AI Frame and more. Real cost at 100, 300 and 1,000 try-ons, reviews, size help and the best pick for you.",
  },
};
