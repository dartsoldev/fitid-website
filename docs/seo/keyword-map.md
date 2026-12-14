# Tryonclick Keyword Map

Derived from `research.md` (live SERP review, 2026-09-26). Search volumes and difficulty were **not** available and must be verified in Google Search Console / a keyword tool before prioritising spend. Each intent has exactly one canonical target to prevent cannibalization; supporting pages link to the canonical target rather than competing with it.

Legend — **Page type:** P = product/marketing page, I = integration page, B = blog article, D = developer page. **Status:** live, planned (in roadmap).

---

## Cluster 1 — Virtual Try-On

| Primary keyword | Intent | Canonical URL | Type | Secondary concepts | Internal links to | CTA | Content angle | Status |
|---|---|---|---|---|---|---|---|---|
| virtual try-on clothes / AI virtual try on | commercial (tool) | `/virtual-try-on` | P | AI try-on, photo requirements, limitations, privacy | how-it-works, size-recommendation, blog: try-on vs fit, privacy | Get Tryonclick | Honest product page: look vs fit distinction, photo tips | live |
| how does AI virtual try-on work | informational | `/blog/what-is-virtual-try-on` | B | image generation pipeline, inputs, best results | /virtual-try-on, try-on vs fit | Get Tryonclick | Plain-English pipeline explainer | live |
| virtual fitting room | informational | `/blog/what-is-a-virtual-fitting-room` | B | AR vs 3D avatar vs AI image, what each needs | /virtual-try-on, size-rec systems post, /integrations | Get Tryonclick | Neutral comparison, reusable-profile angle | live |
| virtual try-on vs virtual fitting room | informational | `/blog/what-is-a-virtual-fitting-room` (section) | B | terminology | same | — | Answered inside the VFR article — no separate page (avoids duplicate intent) | live |
| does virtual try-on show fit / try-on accuracy | informational | `/blog/virtual-try-on-vs-fit-what-the-image-cant-tell-you` | B | pixels vs measurements, what it's good for | /size-recommendation, size-rec systems post, measuring guide | Get Tryonclick | Gap #1 from research: nobody explains look ≠ fit | live |
| how to take a photo for virtual try-on | informational | `/blog/how-to-take-a-good-photo-for-ai-try-on` | B | lighting, pose, fitted clothing, background | /virtual-try-on, privacy post | Get Tryonclick | Independent photo guide (only Google's help doc exists) | planned |
| virtual try-on privacy / is my photo stored | informational | `/blog/virtual-try-on-privacy-body-photos` | B | retention, deletion, sharing with stores, consent | /security, /privacy, Shopify checklist | Get Tryonclick | Gap #5: photo data handling | live |

## Cluster 2 — Clothing Size / Fit

| Primary keyword | Intent | Canonical URL | Type | Secondary concepts | Internal links to | CTA | Content angle | Status |
|---|---|---|---|---|---|---|---|---|
| clothing size recommendation / find my size | commercial+informational | `/size-recommendation` | P | measurements, size charts, reasoning, confidence | how-it-works, measuring guide, sizes-vary post | Get Tryonclick | Product page: inputs, process, honesty | live |
| how to measure yourself for clothes | informational | `/blog/how-to-measure-yourself-for-clothes` | B | chest, waist, hips, inseam, mistakes | /size-recommendation | Get Tryonclick | Practical how-to | live |
| why clothing sizes vary between brands | informational | `/blog/why-clothing-sizes-vary-between-brands` | B | ease, grading, vanity sizing, fabric | size-rec page, size chart post | Get Tryonclick | Explainer + what to do | live |
| how to read a size chart | informational | `/blog/how-to-read-a-size-chart` | B | body vs garment chart, ease, units | measuring guide, size-rec page | Get Tryonclick | How-to with table | live |
| how do size recommendation systems work | informational | `/blog/how-size-recommendation-systems-work` | B | quiz vs measurements vs scan, chart parsing | /size-recommendation, /business, sizes-vary | Get Tryonclick / Business | Gap #8: neutral input trade-offs | live |
| between sizes what to do | informational | `/blog/between-two-sizes-how-to-choose` | B | ease, fit preference, fabric stretch | size chart post, size-rec page | Get Tryonclick | Decision guide | planned |
| clothing size converter US UK EU | informational | `/blog/clothing-size-conversion-what-the-charts-miss` | B | regional systems, why converters mislead | sizes-vary, measuring guide | Get Tryonclick | Honest take: conversion ≠ fit | planned |

## Cluster 3 — Shopify / Ecommerce

| Primary keyword | Intent | Canonical URL | Type | Secondary concepts | Internal links to | CTA | Content angle | Status |
|---|---|---|---|---|---|---|---|---|
| virtual try-on Shopify / Shopify virtual fitting room | transactional+commercial | `/integrations/shopify` | I | app blocks, size chart mapping, status | /business, Shopify checklist post | Join waitlist | Honest "planned" integration page | live |
| best virtual try-on app Shopify / what to look for | commercial | `/blog/virtual-try-on-for-shopify-stores` | B | try-on type, categories, photo handling, pricing, measurement | /integrations/shopify, VFR post, try-on vs fit | Merchant waitlist | Evaluation checklist, no vendor ranking | live |
| virtual try-on for ecommerce | commercial | `/business` | P | try-on + size guidance, architecture, privacy | integrations, developers | Merchant waitlist | B2B page | live |
| apparel virtual try-on guide for online stores | informational (merchant) | `/blog/apparel-virtual-try-on-guide-for-online-stores` | B | product photography, categories, rollout, measurement | /business, Shopify checklist | Merchant waitlist | Gap #6: apparel-specific (most guides are eyewear) | planned |
| reduce clothing returns | informational (merchant) | `/blog/reducing-returns-fashion-ecommerce` | B | size charts, fit language, tools, feedback loop | /business, size-rec page | Merchant waitlist | Tactics guide | live |
| fashion ecommerce sizing / size chart best practices | informational (merchant) | `/blog/how-to-build-a-size-chart-that-recommendation-tools-can-use` | B | body vs garment charts, per-product, formats | /business, size-rec systems | Merchant waitlist | Gap #13: chart as input to recommendation | planned |

## Cluster 4 — WooCommerce

| Primary keyword | Intent | Canonical URL | Type | Secondary concepts | Internal links to | CTA | Content angle | Status |
|---|---|---|---|---|---|---|---|---|
| WooCommerce virtual try-on | transactional | `/integrations/woocommerce` | I | plugin, shortcode/block, size charts, status | /business, WooCommerce post | Join waitlist | Honest "planned" page | live |
| virtual try-on plugin WordPress WooCommerce (evaluation) | commercial | `/blog/virtual-try-on-for-woocommerce-stores` | B | plugin requirements, BYO API keys, consent, categories | /integrations/woocommerce, Shopify checklist | Merchant waitlist | Thin SERP — checklist for WordPress owners | planned |
| WooCommerce size chart plugin / size guide | commercial | `/blog/size-guides-in-woocommerce-what-a-recommendation-needs` | B | chart formats, per-product charts | size chart post, /integrations/woocommerce | Merchant waitlist | Merchant how-to | planned |

## Cluster 5 — Fashion Technology

| Primary keyword | Intent | Canonical URL | Type | Secondary concepts | Internal links to | CTA | Content angle | Status |
|---|---|---|---|---|---|---|---|---|
| fashion fit technology | informational (weak SERP) | `/blog/fit-technology-glossary` | B | VTO, VFR, fit profile, grading, ease, bracketing, digital twin | product pages, relevant posts | Get Tryonclick | Glossary hub (low priority, supports other pages) | planned |
| AI in fashion ecommerce | informational | `/blog/ai-in-fashion-ecommerce-what-actually-helps-shoppers` | B | try-on, sizing, search, styling; honest limits | /business, VFR post | Merchant waitlist | Grounded overview, no hype | planned |
| computer vision in online fashion | informational | `/blog/computer-vision-in-online-fashion-plain-english` | B | segmentation, pose, generation, measurement estimation | try-on vs fit, size-rec systems | Get Tryonclick | Plain-English technical explainer | planned |
| how online clothing fit technology works | informational | `/blog/how-online-clothing-fit-technology-works` | B | end-to-end: profile → try-on → guidance | how-it-works, product pages | Get Tryonclick | Overview linking the cluster | planned |

## Cluster 6 — Consumer Informational

| Primary keyword | Intent | Canonical URL | Type | Secondary concepts | Internal links to | CTA | Content angle | Status |
|---|---|---|---|---|---|---|---|---|
| how to choose the right clothing size online | informational | `/blog/how-to-choose-the-right-clothing-size-online` | B | measure, read chart, fit notes, reviews, returns | measuring guide, size chart post, size-rec page | Get Tryonclick | Step-by-step consumer guide (hub for cluster 2) | planned |
| why am I a different size in every store | informational | `/blog/why-clothing-sizes-vary-between-brands` | B | same as sizes-vary | — | — | Same intent as sizes-vary — consolidated, no new page | live |
| how to shop from a new clothing brand online | informational | `/blog/shopping-a-new-clothing-brand-online-without-guessing` | B | fit notes, charts, try-on, return policy | /for-shoppers, product pages | Get Tryonclick | Practical checklist | planned |
| do I need a tape measure to find my size | informational | `/blog/how-to-measure-yourself-for-clothes` (section) | B | alternatives, accuracy | — | — | Answered inside measuring guide | live |
| what is a fit profile | informational | `/blog/what-is-a-fit-profile` | B | reusable profile, what it stores, how stores use it | /how-it-works, privacy post | Get Tryonclick | Gap #2: portable profile concept absent from SERPs | planned |

## Cluster 7 — Merchant / Developer

| Primary keyword | Intent | Canonical URL | Type | Secondary concepts | Internal links to | CTA | Content angle | Status |
|---|---|---|---|---|---|---|---|---|
| virtual try-on API | commercial (developer) | `/developers` | D | REST, async jobs, consent tokens, SDKs | /business, integrations | Developer waitlist | Preview API page (clearly not live) | live |
| size recommendation API | commercial (developer) | `/developers` (section) | D | size-guidance endpoint | — | Developer waitlist | Same page — no separate thin page | live |
| how to integrate virtual try-on into a custom storefront | informational (dev) | `/blog/integrating-virtual-try-on-into-a-custom-storefront` | B | architecture, async, webhooks, consent | /developers | Developer waitlist | Conceptual integration guide | planned |
| virtual try-on pricing / how try-on is billed | commercial | `/pricing` | P | usage-based, tiers, enterprise | /business | Contact | Honest "coming soon" | live |
| Tryonclick for business / fit technology for retailers | commercial | `/business` | P | — | — | Merchant waitlist | — | live |

---

## Cannibalization rules applied

1. **One canonical per intent.** Product pages own commercial intent; blog posts own informational intent for the same topic and link *to* the product page rather than restating its pitch.
2. **Merged intents** (no separate page): "virtual try-on vs virtual fitting room" → inside the VFR article; "why am I a different size in every store" → sizes-vary article; "size recommendation API" → developers page section; "do I need a tape measure" → measuring guide section.
3. **Title differentiation:** the existing `what-is-virtual-try-on` (definition + pipeline) and the new `virtual-try-on-vs-fit…` (limitations + fit) target different questions and cross-link once each.
4. **Integration pages vs blog checklists:** the integration page answers "does Tryonclick have a Shopify app?"; the checklist answers "how do I evaluate any Shopify try-on app?". Different intent, mutual links.
