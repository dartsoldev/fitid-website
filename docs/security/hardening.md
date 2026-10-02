# Security Hardening Notes (PART 3)

This records what was reviewed, what was changed, and what remains. It is not a claim of complete security.

## Review scope and outcome

| Area | Finding | Action |
|---|---|---|
| Authentication | scrypt (N=16384, r=8, p=1, 64-byte key, per-user salt), constant-time compare, timing-equalised for unknown accounts; generic error message; 5-failure lockout for 15 min; per-IP and per-email login throttles | Kept; login errors verified identical for wrong password vs unknown email |
| Sessions | 256-bit random token, SHA-256 hash stored, HttpOnly, `Secure` in production, `SameSite=Lax`, 4 h idle / 24 h absolute, server-side validation on every request, logout deletes the record, disable/revoke/password change delete all sessions | Kept |
| CSRF | Origin/Referer host check on every mutating admin API; SameSite cookie | Added structured security log on rejection |
| Open redirect | `next` param must start with `/admin`, no `//` or `\\` | Hardened in login page and proxy |
| XSS | Content stored as JSON, rebuilt from an allow-list on save, rendered by a fixed React renderer; no `dangerouslySetInnerHTML` except JSON-LD (escaped `<`); links limited to http(s)/mailto/relative | Verified `javascript:` links are stripped in tests |
| NoSQL injection | All inputs pass Zod (strings only), ObjectIds validated, regex search escaped, no client object reaches a filter | Verified `{"$ne":null}` payload is rejected |
| Mass assignment | Explicit field allow-lists in every service; `status`, `authorId`, `roleKey` etc. cannot be set through input | Verified via API test |
| IDOR | Every record access checks ObjectId validity and permission; posts are not owner-scoped by design (team CMS) | Kept; documented |
| Privilege escalation | Self-edits blocked; only Super Admins touch Super Admins; last active Super Admin protected | **Added:** an actor can only assign permissions (grants, role bundles, custom roles) that they hold themselves |
| Invitation / reset tokens | 256-bit, hashed at rest, single-use (atomic `findOneAndUpdate`), 72 h / 1 h TTL, never emailed as plaintext passwords, shown once to the inviter when no email provider exists | Kept |
| File uploads | Magic-byte sniffing, extension allow-list, 10 MB cap, sharp re-encode (strips metadata, caps 2400 px, 50 MP input limit), random storage names, served with `nosniff`, path regex on read, no SVG/HTML | **Added:** per-IP upload throttle; `X-Robots-Tag: noindex` on `/uploads` |
| Rate limiting | Login, reset, token acceptance | **Added:** every admin mutation (240/min/IP), uploads (40/10 min), public forms (6/10 min); MongoDB-backed shared limiter in production, memory in dev; `RATE_LIMIT_STORE` override |
| Secrets | No `NEXT_PUBLIC_` secret; no signing key needed; `.env.example` names only | Removed unused `NEXT_PUBLIC_DOCS_URL` |
| Error leakage | Route handlers return generic 500s; public/admin error boundaries show only a digest; no stack traces in production logs | **Added:** `error.tsx`, `global-error.tsx`, root `not-found.tsx` |
| Logging | — | **Added:** `lib/logger.ts` with key/value redaction; all server `console.*` replaced; security events (`unauthorized`, `forbidden`, `csrf_rejected`, `rate_limited`, `honeypot_triggered`, `bootstrap_admin_created`) |
| Admin exposure | Proxy redirects unauthenticated, layout re-validates, `X-Robots-Tag` + `Cache-Control: private, no-store` on `/admin` and `/api/admin`; excluded from sitemap; robots disallows | **Added:** setup hints on the login page hidden in production |
| Security headers | X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy | **Added (production):** CSP, HSTS (2 y, preload), `frame-ancestors 'none'` |

## Content-Security-Policy

Production header (see `next.config.ts`):

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: [https://<NEXT_PUBLIC_MEDIA_HOST>]; font-src 'self' data:;
connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';
frame-ancestors 'none'; upgrade-insecure-requests
```

- **Required external origins today: none.** Fonts are self-hosted by `next/font`; icons are inline SVG; no analytics or third-party scripts are loaded.
- `'unsafe-inline'` for scripts is a deliberate trade-off: the marketing pages are static HTML, so a per-request nonce is impossible, and Next.js relies on inline bootstrap scripts. External script origins are still blocked. If analytics or a chat widget is added, append its origin to `script-src`/`connect-src` and re-test.
- If the whole site becomes dynamic later, move to a nonce-based CSP generated in `src/proxy.ts`.
- CSP is disabled in development because Turbopack needs `eval`.

## Threat notes and residual risks

1. **Admin-to-admin collusion:** two Admins can grant each other permissions they both hold; only the Super Admin role is protected. Acceptable for a small team; use custom limited roles for contractors.
2. **Memory rate limiter in dev only.** Production uses MongoDB. For very high traffic, move the limiter to Redis (same interface).
3. **No 2FA.** Recommended for Super Admins before the site carries meaningful traffic (TOTP is a contained addition to the login service).
4. **Email delivery not configured.** Invitation/reset links are shown once in the UI; treat them like passwords when sharing.
5. **Local disk storage** is single-instance only and not backed up by default.
6. **CSP allows inline scripts** (see above).
7. **No automated dependency scanning** in this repo; run `npm audit` in CI.
