import type { Metadata } from "next";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { listAuditLogs } from "@/lib/admin/services/audit-logs";
import { auditQuerySchema } from "@/lib/admin/validation";
import { Forbidden } from "@/components/admin/Forbidden";
import { Input, Select } from "@/components/admin/form";
import { EmptyState, formatDateTime, PageHeader, Pagination, Table, Td, Th } from "@/components/admin/primitives";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Audit logs" };

export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "audit.view")) return <Forbidden permission="audit.view" />;
  const raw = await searchParams;
  const parsed = auditQuerySchema.safeParse(raw);
  const query = parsed.success ? parsed.data : auditQuerySchema.parse({});
  const result = await listAuditLogs(query);

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    if (query.action) params.set("action", query.action);
    if (query.actor) params.set("actor", query.actor);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return `/admin/audit-logs${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Audit logs" description="Who did what, and when. Credentials and tokens are never recorded." />

      <form className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-[1fr_1fr_auto]" role="search">
        <Select name="action" defaultValue={query.action} aria-label="Action">
          <option value="">All actions</option>
          {result.actions.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Select>
        <Input name="actor" type="search" defaultValue={query.actor} placeholder="Actor email" aria-label="Actor email" />
        <div className="flex gap-2">
          <Button type="submit" variant="secondary" className="h-10">
            Filter
          </Button>
          {query.action || query.actor ? (
            <Button href="/admin/audit-logs" variant="ghost" className="h-10">
              Clear
            </Button>
          ) : null}
        </div>
      </form>

      {result.items.length === 0 ? (
        <EmptyState title="No audit entries" description="Actions will appear here as the team uses the CMS." />
      ) : (
        <Table className="mt-4">
          <thead>
            <tr>
              <Th>When</Th>
              <Th>Actor</Th>
              <Th>Action</Th>
              <Th>Resource</Th>
              <Th>Details</Th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((log) => (
              <tr key={log.id}>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(log.createdAt)}</Td>
                <Td>
                  <p className="truncate">{log.actorEmail ?? "system"}</p>
                  {log.ip ? <p className="font-mono text-xs text-muted">{log.ip}</p> : null}
                </Td>
                <Td className="font-mono text-xs">{log.action}</Td>
                <Td className="text-muted">
                  {log.resourceType ? (
                    <>
                      <span>{log.resourceType}</span>
                      {log.resourceId ? <span className="block font-mono text-[11px]">{log.resourceId}</span> : null}
                    </>
                  ) : (
                    "—"
                  )}
                </Td>
                <Td>
                  {Object.keys(log.metadata).length ? (
                    <details>
                      <summary className="cursor-pointer text-xs text-primary-500">View</summary>
                      <pre className="mt-1 max-w-md overflow-x-auto rounded-md bg-surface p-2 font-mono text-[11px] text-ink">{JSON.stringify(log.metadata, null, 2)}</pre>
                    </details>
                  ) : (
                    <span className="text-xs text-muted">—</span>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Pagination page={result.page} totalPages={result.totalPages} total={result.total} pageSize={result.pageSize} buildHref={buildHref} />
    </>
  );
}
