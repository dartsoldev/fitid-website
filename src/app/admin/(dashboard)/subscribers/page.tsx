import type { Metadata } from "next";
import { removeLead } from "@/lib/actions/admin-leads";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { listLeads } from "@/lib/admin/services/leads";
import { Forbidden } from "@/components/admin/Forbidden";
import { Alert, Input } from "@/components/admin/form";
import { EmptyState, formatDateTime, PageHeader, Pagination, Table, Td, Th } from "@/components/admin/primitives";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Subscribers" };

export default async function SubscribersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "inbox.view")) return <Forbidden permission="inbox.view" />;
  const canManage = hasPermission(admin, "inbox.manage");
  const raw = await searchParams;
  const q = (raw.q ?? "").trim().slice(0, 120);
  const page = Math.max(1, Number.parseInt(raw.page ?? "1", 10) || 1);
  const result = await listLeads({ kind: "waitlist", status: "", q, page, pageSize: 50 });

  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/admin/subscribers${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Subscribers"
        description="People who left their email on the site to hear from you."
        actions={
          canManage ? (
            // A plain link on purpose: this is a file download, not a page to prefetch.
            <a
              href="/api/admin/subscribers/export"
              download
              className="inline-flex h-10 items-center rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-surface"
            >
              Download CSV
            </a>
          ) : undefined
        }
      />

      {raw.notice === "deleted" ? (
        <Alert tone="success" className="mb-4">
          Subscriber removed.
        </Alert>
      ) : null}

      <form className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-[1fr_auto]" role="search">
        <Input name="q" type="search" defaultValue={q} placeholder="Search email or note" aria-label="Search" />
        <div className="flex gap-2">
          <Button type="submit" variant="secondary" className="h-10">
            Search
          </Button>
          {q ? (
            <Button href="/admin/subscribers" variant="ghost" className="h-10">
              Clear
            </Button>
          ) : null}
        </div>
      </form>

      {result.items.length === 0 ? (
        <EmptyState title="No subscribers yet" description="When someone leaves their email on the site, they show up here." />
      ) : (
        <Table className="mt-4">
          <thead>
            <tr>
              <Th>Email</Th>
              <Th>Who</Th>
              <Th>Signed up on</Th>
              <Th>Note</Th>
              <Th>Welcome email</Th>
              <Th>Date</Th>
              {canManage ? <Th /> : null}
            </tr>
          </thead>
          <tbody>
            {result.items.map((lead) => (
              <tr key={lead.id}>
                <Td>
                  <a href={`mailto:${lead.email}`} className="break-all font-medium text-ink hover:text-primary-500">
                    {lead.email}
                  </a>
                </Td>
                <Td className="capitalize text-muted">{lead.audience ?? "—"}</Td>
                <Td className="text-muted">{lead.source ?? "—"}</Td>
                <Td className="max-w-xs truncate text-muted">{lead.context ?? "—"}</Td>
                <Td className={lead.autoReplySent ? "text-success" : "text-muted"}>{lead.autoReplySent ? "Sent" : "Not sent"}</Td>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(lead.createdAt)}</Td>
                {canManage ? (
                  <Td>
                    <form action={removeLead}>
                      <input type="hidden" name="id" value={lead.id} />
                      <input type="hidden" name="back" value="subscribers" />
                      <button type="submit" className="text-sm font-medium text-error hover:underline" aria-label={`Remove ${lead.email}`}>
                        Remove
                      </button>
                    </form>
                  </Td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Pagination page={result.page} totalPages={result.totalPages} total={result.total} pageSize={result.pageSize} buildHref={buildHref} />
    </>
  );
}
