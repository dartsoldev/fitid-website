import Link from "next/link";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { customerStats } from "@/lib/admin/services/customers";
import { getDashboardData } from "@/lib/admin/services/dashboard";
import { Forbidden } from "@/components/admin/Forbidden";
import { formatDateTime, PageHeader, Panel, StatCard, StatusPill } from "@/components/admin/primitives";
import { Button } from "@/components/ui/Button";

export default async function AdminDashboardPage() {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "dashboard.view")) return <Forbidden permission="dashboard.view" />;
  const canSeeCustomers = hasPermission(admin, "customers.view");
  const [data, customers] = await Promise.all([getDashboardData(), canSeeCustomers ? customerStats() : null]);
  const canCreate = hasPermission(admin, "blog.create");

  return (
    <>
      <PageHeader
        title={`Welcome back, ${admin!.name.split(" ")[0]}`}
        description="What's happening on the Tryonclick website."
        actions={canCreate ? <Button href="/admin/blogs/new">New post</Button> : undefined}
      />

      {customers ? (
        <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Customer accounts" value={customers.total} href="/admin/customers" hint={`${customers.today} new today`} />
          <StatCard label="New this week" value={customers.week} href="/admin/customers" hint="Signed up with Google" />
          <StatCard label="Got 10 free credits" value={customers.bonusAccounts} href="/admin/customers" />
          <StatCard label="Credits used on try-ons" value={customers.creditsUsed} href="/admin/usage" hint={`${customers.creditsUsedWeek} in the last 7 days`} />
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Published posts" value={data.counts.published} href="/admin/blogs?status=published" />
        <StatCard label="Draft posts" value={data.counts.drafts} href="/admin/blogs?status=draft" />
        <StatCard label="Scheduled posts" value={data.counts.scheduled} href="/admin/blogs?status=scheduled" />
        <StatCard label="Team members" value={data.counts.team} href={hasPermission(admin, "team.view") ? "/admin/users" : undefined} hint="Active and invited" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Panel title="Recent activity" description="Latest administrative actions." className="lg:col-span-3">
          {data.recentActivity.length === 0 ? (
            <p className="text-sm text-muted">No activity yet.</p>
          ) : (
            <ol className="divide-y divide-line">
              {data.recentActivity.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">{item.summary}</p>
                    <p className="truncate text-xs text-muted">{item.actorEmail ?? "system"}</p>
                  </div>
                  <time dateTime={item.createdAt} className="shrink-0 text-xs text-muted">
                    {formatDateTime(item.createdAt)}
                  </time>
                </li>
              ))}
            </ol>
          )}
          {hasPermission(admin, "audit.view") ? (
            <Link href="/admin/audit-logs" className="mt-4 inline-block text-sm font-medium text-primary-500 hover:underline">
              View all audit logs
            </Link>
          ) : null}
        </Panel>

        <Panel title="Recently edited" className="lg:col-span-2">
          {data.recentPosts.length === 0 ? (
            <p className="text-sm text-muted">No posts yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentPosts.map((post) => (
                <li key={post.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <Link href={`/admin/blogs/${post.id}/edit`} className="min-w-0 truncate text-sm font-medium text-ink hover:text-primary-500">
                    {post.title || "Untitled"}
                  </Link>
                  <StatusPill status={post.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
