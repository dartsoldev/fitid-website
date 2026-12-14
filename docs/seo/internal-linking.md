# Internal Linking Architecture

Principle: every page links **up** to its cluster's product page, **across** to two or three genuinely related pages, and **down** from product pages to the articles that answer the questions that page raises. Anchor text describes the destination in plain language; no exact-match keyword repetition.

## Hub → spoke map

```
/virtual-try-on  ──────────────┐
  ↔ /how-it-works              │
  ↔ /size-recommendation       │  "Related reading" block (RelatedReading component)
  ↔ /business                  │    → what-is-virtual-try-on
  ↔ /integrations/shopify      │    → virtual-try-on-vs-fit-what-the-image-cant-tell-you
  ↔ /security, /privacy        │    → what-is-a-virtual-fitting-room
                               │    → virtual-try-on-privacy-body-photos
/size-recommendation ──────────┤
  ↔ /for-shoppers              │    → how-to-measure-yourself-for-clothes
  ↔ /business                  │    → how-size-recommendation-systems-work
  ↔ /how-it-works              │    → why-clothing-sizes-vary-between-brands
                               │    → how-to-read-a-size-chart
/business ─────────────────────┤
  ↔ /integrations/*            │    → reducing-returns-fashion-ecommerce
  ↔ /developers                │    → virtual-try-on-for-shopify-stores
  ↔ /pricing, /security        │    → how-size-recommendation-systems-work
                               │    → virtual-try-on-privacy-body-photos
/integrations/shopify ─────────┤
  ↔ /business, /integrations   │    → virtual-try-on-for-shopify-stores
                               │    → what-is-a-virtual-fitting-room
/for-shoppers ─────────────────┘    → how-to-measure-yourself-for-clothes
                                    → virtual-try-on-vs-fit-what-the-image-cant-tell-you
```

## Article → article links (live posts)

| From | Links to |
|---|---|
| what-is-virtual-try-on | /virtual-try-on, /size-recommendation, /privacy, /security |
| virtual-try-on-vs-fit… | /virtual-try-on, /size-recommendation, how-size-recommendation-systems-work, how-to-measure-yourself-for-clothes |
| what-is-a-virtual-fitting-room | /virtual-try-on, /size-recommendation, /integrations, how-size-recommendation-systems-work |
| how-size-recommendation-systems-work | /size-recommendation, /business, how-to-measure…, why-sizes-vary…, reducing-returns… |
| how-to-measure-yourself-for-clothes | (in-text mention of Tryonclick profile) |
| why-clothing-sizes-vary-between-brands | (size guidance mention) |
| how-to-read-a-size-chart | (size guidance mention) |
| reducing-returns-fashion-ecommerce | (Tryonclick integration mention) |
| virtual-try-on-for-shopify-stores | /integrations/shopify, /security, /business#waitlist, what-is-a-virtual-fitting-room, virtual-try-on-vs-fit… |
| virtual-try-on-privacy-body-photos | /privacy, /security, virtual-try-on-for-shopify-stores |

Each post also gets automatic "Related articles" (same category first) and a category badge, so no post is orphaned.

## Rules

1. Marketing pages link to articles through the `RelatedReading` block (curated, static) — not to every article, only the three or four that answer that page's open questions.
2. Blog posts link to at most one product page per section and never repeat the same anchor twice.
3. Footer and header carry navigation links only; no article links in global chrome.
4. Do not solve cannibalization by deleting pages; adjust titles/intents and point the weaker page at the canonical one (see keyword-map.md "Cannibalization rules").
5. When a planned post goes live, add it to the relevant `RelatedReading` list in `src/constants/related-reading.ts` if it answers a product-page question; otherwise rely on category-based related articles.
