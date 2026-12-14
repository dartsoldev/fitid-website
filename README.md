# Tryonclick — Website + CMS

Public marketing site, SEO blog and a permission-based admin CMS for Tryonclick. This is **not** the consumer mobile app; admin accounts are staff-only and completely separate from shopper accounts.

## Stack

- Next.js 16 (App Router, Server Components, `proxy.ts` edge guard), React 19, TypeScript strict
- Tailwind CSS v4, `next/image`, `next/font` (Inter + Geist Mono), `lucide-react`
- MongoDB (official driver) — embedded `mongodb-memory-server` for zero-config local dev
- Tiptap (structured JSON content, allow-list sanitized), `sharp` for image optimization, `zod` validation

## Local setup

```bash
npm install
cp .env.example .env.local      # then set ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD (12+ chars)
npm run dev                     # http://localhost:3000 — embedded MongoDB starts automatically
npm run seed:content            # optional: categories + 10 published articles
```

Open `/admin/login`. The first load creates the Super Admin from the bootstrap variables (only while no admins exist). Remove the variables afterwards.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next core-web-vitals + TS) |
| `npm test` | Unit tests (sanitizer, permissions, password hashing, SEO checks, rate limiter) |
| `npm run seed:content` | Idempotent content seed |
| `npm run admin:bootstrap` | Create the first Super Admin from env (CLI alternative) |

## Structure

```
src/
  app/
    (site)/            public pages, blog, error/not-found boundaries
    admin/(auth)/      login, invite/[token], forgot-password, reset/[token]
    admin/(dashboard)/ protected CMS pages (layout validates the session)
    api/admin/         JSON API — every mutation checks Origin + permission
    uploads/           serves local-disk media (STORAGE_DRIVER=local)
    sitemap.ts, robots.ts, icon.tsx, opengraph-image.tsx
  proxy.ts             edge redirect for /admin + noindex/no-store headers
  components/          layout, home, marketing, blog, admin, ui, seo
  lib/
    admin/             auth (session, password, tokens, rate-limit, bootstrap), services, validation, seed
    blog/              public read model (published posts only)
    content/           rich document schema + sanitizer, TOC, legacy converter
    db/mongo.ts        connection + indexes
    storage/           local disk + S3-compatible (SigV4) providers
    email/             transport abstraction (console by default)
    logger.ts          structured, redacting logger
  constants/ config/ types/
docs/
  seo/                 research.md, keyword-map.md, content-roadmap.md, internal-linking.md
  security/            hardening.md (review, CSP, residual risks)
  operations/          backup-recovery.md
  qa-checklist.md
```

## Roles and permissions

`SUPER_ADMIN` (all) → `ADMIN` (all, cannot manage Super Admins) → `MANAGER` (content incl. publish, team view, SEO, audit) → `EDITOR` (write/edit, no publish). Custom roles and per-user grants/denials are supported; nobody can assign a permission they do not hold. Enforcement is server-side in `lib/admin/auth/current.ts`; UI only hides what the API would refuse.

## Deployment checklist

See `docs/qa-checklist.md`. In short: set `MONGODB_URI`, `NEXT_PUBLIC_SITE_URL`, S3/R2 storage variables, bootstrap variables (then remove), enable database backups, and confirm the CSP/HSTS headers on the deployed origin.
