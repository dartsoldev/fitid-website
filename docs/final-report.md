# Tryonclick Website — PART 2 + PART 3 Final Report

Date: 2026-09-26. Build: `next build` passes; `tsc --noEmit`, `eslint`, and `npm test` (18 tests) pass.

## 1. Architecture

- **Next.js 16 App Router.** Public site in `src/app/(site)` (static), blog dynamic (`force-dynamic`), admin in `src/app/admin/(auth)` and `(dashboard)`, JSON API in `src/app/api/admin`.
- **Edge guard** `src/proxy.ts`: redirects unauthenticated `/admin/*`, adds `X-Robots-Tag` + `Cache-Control: private, no-store`.
- **Auth core** `src/lib/admin/auth`: scrypt passwords, hashed random session tokens in MongoDB, request-cached `getCurrentAdmin`, `requirePermission`, rate limiter (memory in dev, MongoDB shared store in production), env-based one-time bootstrap.
- **Services** `src/lib/admin/services`: posts, categories/tags, media, admins (team), roles, settings, dashboard, audit logs, auth flows. All input via Zod (`validation.ts`); all writes audited (`audit.ts`).
- **Content model** `src/lib/content`: Tiptap JSON, allow-list sanitizer, TOC, legacy converter. Rendered by `components/blog/RichContent.tsx` (no raw HTML).
- **Storage** `src/lib/storage`: local disk (dev) or S3/R2 via built-in SigV4 signer. **Email** `src/lib/email`: console transport + interface. **Logger** `src/lib/logger.ts`: structured, redacting.
- **Public blog read model** `src/lib/blog/index.ts`: only `published` posts; scheduled posts promoted on read; noindex respected in metadata and sitemap.

## 2. Public routes (18 static + blog)
`/`, `/how-it-works`, `/virtual-try-on`, `/size-recommendation`, `/for-shoppers`, `/business`, `/developers`, `/integrations`, `/integrations/shopify`, `/integrations/woocommerce`, `/integrations/chrome-extension`, `/pricing`, `/about`, `/contact`, `/security`, `/privacy`, `/terms`, `/blog`, `/blog/[slug]` (+ `opengraph-image`), `/sitemap.xml`, `/robots.txt`, `/icon`, `/opengraph-image`, `/uploads/[...path]` (local media only).

## 3. Admin routes
`/admin/login`, `/admin/forgot-password`, `/admin/reset/[token]`, `/admin/invite/[token]` (public), and protected: `/admin`, `/admin/blogs`, `/admin/blogs/new`, `/admin/blogs/[id]/edit`, `/admin/blogs/[id]/preview`, `/admin/categories`, `/admin/media`, `/admin/users`, `/admin/roles`, `/admin/settings`, `/admin/audit-logs`.
API: `/api/admin/auth/{login,logout,forgot-password,reset-password,accept-invite}`, `/api/admin/posts`, `/api/admin/posts/[id]`, `/api/admin/posts/[id]/status`, `/api/admin/categories[/id]`, `/api/admin/media[/id]`, `/api/admin/users[/id]`, `/api/admin/users/[id]/{status,reinvite,reset-link}`, `/api/admin/roles[/id]`, `/api/admin/settings`.

## 4. Database collections (MongoDB)
`admins` (unique email), `roles` (unique key), `admin_sessions` (unique tokenHash, TTL), `admin_invitations` (unique tokenHash, TTL), `admin_password_resets` (unique tokenHash, TTL), `blog_posts` (unique slug; status+publishedAt; status+scheduledAt; text index), `blog_categories` (unique slug), `blog_tags` (unique slug), `media` (createdAt), `audit_logs` (createdAt; actorId+createdAt), `seo_settings` (singleton `default`), `rate_limits` (TTL, production).

## 5. Roles
SUPER_ADMIN (all, manages Super Admins) · ADMIN (all permissions, cannot touch Super Admins) · MANAGER (content incl. publish/delete, categories, media, team.view, seo.manage, audit.view) · EDITOR (dashboard, blog.view/create/edit, media). Custom roles + per-user grants/denials supported.

## 6. Permission matrix

| Permission | SUPER | ADMIN | MANAGER | EDITOR |
|---|---|---|---|---|
| dashboard.view | ✓ | ✓ | ✓ | ✓ |
| blog.view / create / edit | ✓ | ✓ | ✓ | ✓ |
| blog.publish | ✓ | ✓ | ✓ | – |
| blog.delete | ✓ | ✓ | ✓ | – |
| category.manage | ✓ | ✓ | ✓ | – |
| media.manage | ✓ | ✓ | ✓ | ✓ |
| team.view | ✓ | ✓ | ✓ | – |
| team.invite / edit / remove | ✓ | ✓ | – | – |
| seo.manage | ✓ | ✓ | ✓ | – |
| settings.manage | ✓ | ✓ | – | – |
| audit.view | ✓ | ✓ | ✓ | – |

Enforced server-side in every route handler and page; verified by API tests (403s for editor publish/delete/invite/role edit, manager self-grant and super-admin creation; escalation guard for grants/roles).

## 7. Security protections
See `docs/security/hardening.md`. Highlights: scrypt hashing; generic login errors + timing equalisation; lockout after 5 failures; HttpOnly/Secure/SameSite=Lax sessions with idle+absolute expiry, deleted on logout/disable/reset; Origin-check CSRF; Zod + ObjectId validation everywhere; allow-list content sanitizer; magic-byte upload validation + sharp re-encode + random names; per-IP rate limits on login, reset, token acceptance, uploads, all admin mutations and public forms (MongoDB-backed in production); production CSP, HSTS, frame-ancestors, nosniff, Referrer-Policy, Permissions-Policy; noindex + no-store on admin/API/uploads; structured logging with redaction; error boundaries that expose only a digest.

## 8. SEO implementation
Metadata API with unique titles/descriptions (crawl verified: no duplicates, no orphans, no broken links, one H1 per page, canonicals correct, titles tightened to ≤ ~55 chars), OpenGraph/Twitter, per-post canonical/noindex/OG overrides, generated OG images, Organization/WebSite/BreadcrumbList/Article/FAQPage JSON-LD only where visible content exists, curated `RelatedReading` links from product pages to articles, automatic related articles per post.

## 9. Keyword clusters
`docs/seo/keyword-map.md` (7 clusters, one canonical URL per intent, cannibalization rules) built from live SERP research in `docs/seo/research.md`; 30-post roadmap in `docs/seo/content-roadmap.md` (10 live, 20 planned).

## 10. Sitemap behaviour
Dynamic. Static marketing routes + only `published` posts with `seo.noindex !== true`; drafts, scheduled (future), archived and noindex posts excluded; admin/API never listed; `lastModified` from the post's updated/published date. Sitemap-index split is a one-file change when posts exceed ~10k.

## 11. robots behaviour
Allow `/`; disallow `/admin`, `/api`, `/login`, `/account`, `/dashboard`, `/_next`; references `sitemap.xml`. Not a security control — admin is protected server-side and noindexed via headers.

## 12. Structured data
Organization (192px logo, contact points), WebSite, BreadcrumbList (all inner pages), Article (blog posts; Person author, dates, image, section, keywords), FAQPage (home, pricing — visible FAQs only). No ratings, reviews or counts.

## 13. Performance
Marketing pages fully static; fonts self-hosted via `next/font`; inline SVG hero; `next/image` with explicit dimensions and `sizes`; `priority` only on LCP images; client JS limited to nav, forms, share and the admin editor; blog rendered on request (no ISR staleness for scheduling); native `<details>`/`<dialog>` instead of JS libraries.

## 14. Accessibility
Skip link, one H1 per page, landmarks, labelled controls, native dialogs with focus management, focus-visible rings, `aria-live` alerts on forms, keyboard-closable menus/drawers, contrast-checked palette, table headers with scope.

## 15. Environment variables
See `.env.example`: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SIGN_IN_URL`, `NEXT_PUBLIC_HERO_SCREENSHOT`, `NEXT_PUBLIC_*_EMAIL`, `MONGODB_URI`, `MONGODB_DB`, `RATE_LIMIT_STORE`, `ADMIN_BOOTSTRAP_EMAIL/PASSWORD/NAME`, `STORAGE_DRIVER`, `UPLOAD_DIR`, `S3_*`, `NEXT_PUBLIC_MEDIA_HOST`. No secret carries a `NEXT_PUBLIC_` prefix; no signing secret is needed.

## 16. Local setup
`npm install` → copy `.env.example` to `.env.local` and set bootstrap credentials → `npm run dev` → open `/admin/login` → `npm run seed:content` (optional). Embedded MongoDB persists in `.data/mongo`.

## 17. Production deployment checklist
1. Provision MongoDB (Atlas or self-hosted) with backups; set `MONGODB_URI`, `MONGODB_DB`.
2. Set `NEXT_PUBLIC_SITE_URL` to the real origin.
3. Set `STORAGE_DRIVER=s3` and bucket credentials; set `NEXT_PUBLIC_MEDIA_HOST`.
4. Set `ADMIN_BOOTSTRAP_EMAIL/PASSWORD`, deploy, sign in once, then remove them.
5. Confirm headers (CSP, HSTS) on the live origin; run `docs/qa-checklist.md`.
6. Configure an email transport (implement `EmailTransport`) before inviting a larger team.
7. Enable `npm audit` / dependency scanning in CI.

## 18. Remaining risks / TODOs
- No 2FA for admins (recommended before meaningful traffic).
- CSP allows `'unsafe-inline'` scripts (static pages cannot carry nonces); no external origins are needed today.
- Email delivery not wired; invitation/reset links are shown once in the UI.
- Admin-to-admin collusion can escalate within held permissions; only Super Admin is protected.
- Legacy seeded posts have long `<title>`s (content titles); set `metaTitle` in the editor if truncation matters.
- Local disk storage is single-instance only.
- Search volumes/difficulty for the keyword map are unverified (no keyword tool access).
- Lead repository still logs rather than persists (waitlist/contact); wire to MongoDB or a CRM when needed.
