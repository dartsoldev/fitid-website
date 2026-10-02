# Manual QA Checklist (before each deploy)

Tick every line on the actual deployment (staging or production), not localhost.

## Public site
- [ ] `/` loads; hero CTA links go where `NEXT_PUBLIC_APP_URL` points; no console errors.
- [ ] Resize to 375 px: no horizontal scroll on `/`, `/pricing`, `/developers`, `/blog`, one blog post.
- [ ] Mobile menu opens, traps focus, closes on Escape, links navigate.
- [ ] Waitlist form on `/business`: invalid email shows inline error; valid email shows success; 7th quick submit shows the rate-limit message.
- [ ] Contact form on `/contact` submits and shows success.
- [ ] `/sitemap.xml` lists marketing pages + only published, indexable posts; no `/admin`, no drafts.
- [ ] `/robots.txt` references the sitemap and disallows `/admin`, `/api`.
- [ ] View source on a blog post: one `<h1>`, `<link rel="canonical">`, `og:image`, Article + BreadcrumbList JSON-LD.
- [ ] Response headers on `/`: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy present (production only).

## Admin
- [ ] `/admin` while signed out redirects to `/admin/login`; response has `X-Robots-Tag: noindex`.
- [ ] Sign in with a wrong password → generic error; 5 wrong attempts → locked message; wait 15 min or reactivate.
- [ ] Sign in works; dashboard counts match the blog list.
- [ ] Create a draft, Preview opens in a new tab with the "not public" banner, public URL returns 404.
- [ ] Publish → public URL 200 and appears in the sitemap; Unpublish → 404 and gone from the sitemap.
- [ ] Schedule 5 minutes ahead → not public until the time passes, then appears without a redeploy.
- [ ] Set noindex on a published post → `<meta name="robots" content="noindex">` and absent from the sitemap.
- [ ] Upload a JPEG/PNG/WebP → thumbnail appears; upload an SVG or renamed `.exe` → rejected.
- [ ] Invite an Editor, accept via the link (second use of the link fails), sign in as Editor: Publish button disabled; direct `POST /api/admin/posts/:id/status` returns 403.
- [ ] As Editor, `/admin/users` shows the access-denied page.
- [ ] Sign out → `/admin` redirects to login again; back button does not show admin content.
- [ ] Admin at 375 px: drawer opens/closes; blog table scrolls inside its card; editor toolbar wraps; dialogs fit the screen.
- [ ] Audit logs show the actions you just performed, with no tokens or passwords in metadata.

## Environment
- [ ] `ADMIN_BOOTSTRAP_*` removed from the production environment after first sign-in.
- [ ] `NEXT_PUBLIC_SITE_URL` is the real origin (check canonical URLs).
- [ ] `STORAGE_DRIVER=s3` with bucket credentials in production; local disk only for single-server setups.
- [ ] MongoDB backups enabled and a restore has been tested at least once.
