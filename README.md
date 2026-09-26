# FitID — Public Website (PART 1)

Marketing, SEO, merchant-acquisition and developer landing site for FitID. This is **not** the mobile app.

## Stack

- Next.js (App Router, Server Components by default), TypeScript strict
- Tailwind CSS v4 (design tokens in `src/app/globals.css`)
- `next/image`, `next/font` (Inter + Geist Mono), `lucide-react` icons, `zod` validation
- No database yet — data access goes through repository interfaces ready for MongoDB in PART 2

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
npm start
```

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` before deploying (canonical URLs, sitemap and JSON-LD depend on it).

## Structure

```
src/
  app/            routes, layout, sitemap.ts, robots.ts, icon.tsx, opengraph-image.tsx
  components/
    layout/       Header, ProductMenu (client), MobileNav (client), Footer
    home/         homepage sections
    marketing/    shared page building blocks (PageHero, FeatureGrid, CtaBand, forms, …)
    blog/         BlogCard, ArticleContent, TableOfContents, ShareActions (client), RelatedArticles
    ui/           Button, Container, Section, SectionHeading, Badge, Card, Logo
    seo/          JsonLd, Breadcrumbs
  lib/
    seo.ts        createMetadata() — canonical, OpenGraph, Twitter, robots
    schema.ts     JSON-LD builders (Organization, WebSite, BreadcrumbList, FAQPage, Article)
    blog/         repository interface + static seed content
    repositories/ leads repository interface (waitlist + contact)
    actions/      server actions (zod-validated)
  constants/      routes, nav, integrations (single source of truth for statuses), faq, pricing, steps
  config/site.ts  site name, URL, contact addresses, external links, feature flags
  types/          blog, nav, product
```

## Honesty rules baked in

- Integration/feature availability comes only from `src/constants/integrations.ts`. Change a status there and every badge and page updates.
- No prices are shown until set in `src/constants/pricing.ts`.
- FAQPage schema is emitted only where the FAQ is visibly rendered.
- The hero shows an illustrative preview until `NEXT_PUBLIC_HERO_SCREENSHOT` points at a real screenshot.

## PART 2 (not built yet)

Admin dashboard, authentication, MongoDB persistence for blog posts and leads, CSP headers, analytics.
