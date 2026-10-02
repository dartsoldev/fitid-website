# Backup, Recovery and Secret Rotation

## What holds state

| Store | Contents | Loss impact |
|---|---|---|
| MongoDB (`MONGODB_URI`, db `MONGODB_DB`) | admins, roles, sessions, invitations, password resets, blog posts, categories, tags, media metadata, audit logs, seo settings, rate limits | Total: CMS content and all admin accounts |
| Object storage (S3/R2 bucket) or `UPLOAD_DIR` | uploaded images (the files themselves) | Images referenced by posts become broken links |
| Environment variables | connection strings, storage keys, bootstrap creds | Site cannot start / cannot upload |

Sessions, invitations, password resets and rate-limit documents are transient (TTL indexes) and need not be restored.

## MongoDB backups

- **Managed (Atlas):** enable continuous backups with point-in-time restore; retain at least 7 daily + 4 weekly snapshots. Test a restore into a scratch cluster quarterly.
- **Self-hosted:** run `mongodump --uri "$MONGODB_URI" --gzip --archive=fitid-$(date +%F).archive` from a scheduled job; ship archives off-host (object storage with versioning + lifecycle rules). Restore with `mongorestore --gzip --archive=... --nsInclude 'fitid.*'`.
- Collections to prioritise if restoring selectively: `blog_posts`, `blog_categories`, `blog_tags`, `media`, `admins`, `roles`, `seo_settings`, `audit_logs`.
- Never include `.env*` files in the same archive as data.

## Media backups

- **S3/R2:** turn on bucket versioning and a lifecycle rule (e.g. keep non-current versions 30 days). Consider cross-region replication for R2/S3.
- **Local disk (`UPLOAD_DIR`, single server only):** include the directory in the host's filesystem backup. Local storage is not recommended for multi-instance deployments.
- `media.storageKey` in MongoDB is the bucket key; restoring the bucket and the `media` collection together restores the library.

## Admin recovery

**Lost password (any admin):** a Super Admin opens *Users → Reset link*, which creates a single-use, one-hour link shown once. If email delivery is configured, it is emailed instead.

**Lost Super Admin access (no Super Admin can sign in):**
1. Confirm no active Super Admin exists: `db.admins.find({ roleKey: "SUPER_ADMIN", status: "active" })`.
2. Preferred: with database access, promote an existing active admin — `db.admins.updateOne({ email: "..." }, { $set: { roleKey: "SUPER_ADMIN", roleId: db.roles.findOne({ key: "SUPER_ADMIN" })._id, status: "active", lockedUntil: null, failedLoginCount: 0 } })` — then have them sign in and reset others.
3. Alternative: if the `admins` collection is genuinely empty (e.g. fresh restore without accounts), set `ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD`, run `npm run admin:bootstrap` (or load `/admin/login` once), then remove the variables. Bootstrap refuses to run when any admin exists — this is deliberate; it is not a backdoor.
4. Record the intervention in the audit log by signing in afterwards (a login event is written automatically) and note the change in your incident log.

**Locked account (5 failed sign-ins):** clears automatically after 15 minutes, or a Super Admin can clear it via *Users → Reactivate* (which resets the counter).

## Secret rotation

| Secret | How to rotate | Side effects |
|---|---|---|
| `MONGODB_URI` credentials | Create a new DB user, deploy the new URI, delete the old user | None if done in that order |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Create a new key pair, deploy, revoke old | Uploads fail during the gap if reversed |
| Admin passwords | Users → Reset link, or self-service via Forgot password once email is configured | All of that user's sessions are invalidated |
| Sessions (mass sign-out) | `db.admin_sessions.deleteMany({})` | Everyone signs in again |
| Invitation / reset tokens | `db.admin_invitations.deleteMany({ usedAt: null })`, same for `admin_password_resets` | Pending links stop working |

There is no signing key: sessions are random 256-bit tokens stored hashed (SHA-256) in MongoDB, so there is no `AUTH_SECRET` to rotate.

## Retention

- Audit logs are kept indefinitely by default. Add a TTL index on `audit_logs.createdAt` if your retention policy requires it (e.g. 400 days).
- Rate-limit documents expire after 24 hours automatically.
