import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getCurrentAdmin, hasAnyPermission, hasPermission } from "@/lib/admin/auth/current";
import { getSeoSettings } from "@/lib/admin/services/settings";
import { Forbidden } from "@/components/admin/Forbidden";
import { PageHeader, Panel } from "@/components/admin/primitives";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const admin = await getCurrentAdmin();
  if (!hasAnyPermission(admin, ["seo.manage", "settings.manage"])) return <Forbidden permission="seo.manage" />;
  const settings = await getSeoSettings();
  const storageDriver = process.env.STORAGE_DRIVER ?? "local";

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
              <dd className="text-ink">Not configured</dd>
            </div>
          </dl>
        </Panel>
      </div>
    </>
  );
}
