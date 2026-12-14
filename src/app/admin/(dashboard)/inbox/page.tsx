import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { LEAD_STATUSES, listLeads } from "@/lib/admin/services/leads";
import { emailConfigured } from "@/lib/email/mailer";
import { Forbidden } from "@/components/admin/Forbidden";
import { Alert, Input, Select } from "@/components/admin/form";
import { EmptyState, formatDateTime, PageHeader, Pagination, Table, Td, Th } from "@/components/admin/primitives";
import { LeadStatusPill } from "@/components/admin/LeadStatusPill";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Inbox" };

const NOTICES: Record<string, string> = {
  archived: "Message archived.",
  deleted: "Message deleted.",
  missing: "That message no longer exists.",
};

export default async function InboxPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "inbox.view")) return <Forbidden permission="inbox.view" />;
  const raw = await searchParams;
  const status = LEAD_STATUSES.includes(raw.status as never) ? (raw.status as string) : "";
  const q = (raw.q ?? "").trim().slice(0, 120);
  const page = Math.max(1, Number.parseInt(raw.page ?? "1", 10) || 1);
  const result = await listLeads({ kind: "contact", status, q, page, pageSize: 25 });

  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/admin/inbox${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Inbox"
        description={`Messages sent through the contact form. ${result.counts.new} new, ${result.counts.read} read, ${result.counts.replied} replied.`}
      />

      {!emailConfigured() ? (
        <Alert tone="info" className="mb-4">
          Email sending is not set up yet, so customers get no automatic reply and you cannot reply from here. Messages are still saved. Add the
          SMTP settings to switch it on.
        </Alert>
      ) : null}
      {raw.notice && NOTICES[raw.notice] ? (
        <Alert tone="success" className="mb-4">
          {NOTICES[raw.notice]}
        </Alert>
      ) : null}

      <form className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-[1fr_2fr_auto]" role="search">
        <Select name="status" defaultValue={status} aria-label="Status">
          <option value="">Open (not archived)</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </Select>
        <Input name="q" type="search" defaultValue={q} placeholder="Search name, email or message" aria-label="Search" />
        <div className="flex gap-2">
          <Button type="submit" variant="secondary" className="h-10">
            Filter
          </Button>
          {status || q ? (
            <Button href="/admin/inbox" variant="ghost" className="h-10">
              Clear
            </Button>
          ) : null}
        </div>
      </form>

      {result.items.length === 0 ? (
        <EmptyState title="No messages" description="When someone fills in the contact form, it shows up here." />
      ) : (
        <Table className="mt-4">
          <thead>
            <tr>
              <Th>From</Th>
              <Th>Message</Th>
              <Th>Topic</Th>
              <Th>Status</Th>
              <Th>Received</Th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((lead) => (
              <tr key={lead.id} className={lead.status === "new" ? "bg-primary-50/40" : undefined}>
                <Td>
                  <Link href={`/admin/inbox/${lead.id}`} className="font-medium text-ink hover:text-primary-500">
                    {lead.name ?? lead.email}
                  </Link>
                  <p className="truncate text-xs text-muted">{lead.email}</p>
                </Td>
                <Td className="max-w-md">
                  <Link href={`/admin/inbox/${lead.id}`} className="line-clamp-2 text-sm text-muted hover:text-ink">
                    {lead.message}
                  </Link>
                </Td>
                <Td className="capitalize text-muted">{lead.topic ?? "—"}</Td>
                <Td>
                  <LeadStatusPill status={lead.status} />
                </Td>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(lead.createdAt)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Pagination page={result.page} totalPages={result.totalPages} total={result.total} pageSize={result.pageSize} buildHref={buildHref} />
    </>
  );
}
