import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getCurrentAdmin, hasAnyPermission, hasPermission } from "@/lib/admin/auth/current";
import { getSeoSettings } from "@/lib/admin/services/settings";
import { Forbidden } from "@/components/admin/Forbidden";
import { PageHeader, Panel } from "@/components/admin/primitives";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { Alert, Checkbox, Field, Input } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";
import { saveCustomerEmails } from "@/lib/actions/admin-email";
import { canSellCredits, readBillingConfig } from "@/lib/billing/rules";
import { getEmailAutomation } from "@/lib/email/automation";
import { LOW_CREDITS_MAX } from "@/lib/email/automation-rules";
import { emailConfigured, teamInbox } from "@/lib/email/mailer";

export const metadata: Metadata = { title: "Settings" };

/** The automatic emails, in the order a customer meets them. */
const AUTOMATIC_EMAILS = [
  { name: "Welcome", when: "First sign-in (Google or email), with their free credits", to: "Customer" },
  { name: "New sign-up alert", when: "Every new account", to: "Your team inbox" },
  { name: "Running low", when: "Credits fall to your number below (at most weekly)", to: "Customer" },
  { name: "Out of credits", when: "Credits reach 0 (at most weekly)", to: "Customer" },
  { name: "Receipt", when: "After each payment", to: "Customer" },
] as const;

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const admin = await getCurrentAdmin();
  if (!hasAnyPermission(admin, ["seo.manage", "settings.manage"])) return <Forbidden permission="seo.manage" />;
  const [settings, emails] = await Promise.all([getSeoSettings(), getEmailAutomation()]);
  const storageDriver = process.env.STORAGE_DRIVER ?? "local";
  const sending = emailConfigured();
  const selling = canSellCredits(readBillingConfig());
  const canEditEmails = hasPermission(admin, "settings.manage");
  const notice = (await searchParams).emails;

  return (
    <>
      <PageHeader title="Settings" description="Site-wide SEO defaults for the blog. Marketing pages keep their hand-written metadata." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="Blog SEO defaults" description="Used when a post does not set its own values.">
            <SettingsForm initial={settings} canEdit={hasPermission(admin, "seo.manage")} />
          </Panel>
        </div>
        <Panel title="Environment" description="Read-only. Configure via environment variables.">
          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Site URL</dt>
              <dd className="truncate text-ink">{siteConfig.url}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Media storage</dt>
              <dd className="text-ink">{storageDriver === "s3" ? "S3-compatible bucket" : "Local disk"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Email delivery</dt>
              <dd className={sending ? "text-success" : "text-error"}>{sending ? "On" : "Not configured"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Payments (Stripe)</dt>
              <dd className={selling ? "text-success" : "text-muted"}>{selling ? "On" : "Off"}</dd>
            </div>
          </dl>
        </Panel>
      </div>

      <div id="customer-emails" className="mt-6 grid scroll-mt-20 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="Customer emails" description="Sent automatically. Each one is sent at most as often as shown.">
            {notice === "saved" ? (
              <Alert tone="success" className="mb-4">
                Saved.
              </Alert>
            ) : notice === "bad_number" ? (
              <Alert tone="error" className="mb-4">
                Enter a whole number from 1 to {LOW_CREDITS_MAX}.
              </Alert>
            ) : null}
            {!sending ? (
              <Alert tone="error" className="mb-4">
                Email sending is off, so none of these are sent. Add SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and EMAIL_NOTIFY_TO in Vercel (Settings → Environment Variables), then redeploy.
              </Alert>
            ) : null}
            <ul className="divide-y divide-line text-sm">
              {AUTOMATIC_EMAILS.map((email) => (
                <li key={email.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 first:pt-0">
                  <span className="font-medium text-ink">{email.name}</span>
                  <span className="text-muted">
                    {email.when} · to {email.to}
                  </span>
                </li>
              ))}
            </ul>
            <form action={saveCustomerEmails} className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-[1fr_10rem] sm:items-end">
              <Checkbox
                name="lowCreditsOn"
                defaultChecked={emails.lowCreditsOn}
                disabled={!canEditEmails}
                label="Send the “running low” email"
                description={selling ? "Suggests the cheapest credit pack." : "Waits until payments are on: there is nothing to buy yet."}
              />
              <Field label="When credits fall to" htmlFor="lowCreditsAt">
                <Input id="lowCreditsAt" name="lowCreditsAt" type="number" min={1} max={LOW_CREDITS_MAX} step={1} defaultValue={emails.lowCreditsAt} disabled={!canEditEmails} required />
              </Field>
              {canEditEmails ? (
                <div className="sm:col-span-2">
                  <Button type="submit">Save</Button>
                </div>
              ) : null}
            </form>
          </Panel>
        </div>
        <Panel title="Where alerts go" description="Your team inbox, from EMAIL_NOTIFY_TO.">
          <p className="break-all text-sm text-ink">{teamInbox()}</p>
          {emails.updatedBy ? <p className="mt-3 text-xs text-muted">Last changed by {emails.updatedBy}.</p> : null}
        </Panel>
      </div>
    </>
  );
}
