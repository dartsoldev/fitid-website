import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { CREDIT_REASONS, listCreditEntries, readReason } from "@/lib/admin/services/customers";
import { creditReasonLabels } from "@/lib/credits/rules";
import { Forbidden } from "@/components/admin/Forbidden";
import { Input, Select } from "@/components/admin/form";
import { EmptyState, formatDateTime, PageHeader, Pagination, Table, Td, Th } from "@/components/admin/primitives";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Credit history" };

const label = (reason: keyof typeof creditReasonLabels) => (reason === "admin_adjust" ? "Changed by your team" : creditReasonLabels[reason]);

/** Every credit given, bought, used and given back, across all customers. */
export default async function CreditsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "customers.view")) return <Forbidden permission="customers.view" />;
  const raw = await searchParams;
  const q = (raw.q ?? "").trim().slice(0, 120);
  const reason = readReason(raw.reason);
  const page = Math.max(1, Number.parseInt(raw.page ?? "1", 10) || 1);
  const result = await listCreditEntries({ q, reason, page, pageSize: 50 });
  const query = (p?: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (reason !== "all") params.set("reason", reason);
    if (p && p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  };

  return (
    <>
      <PageHeader
        title="Credit history"
        description="Every credit given, bought, used and given back, for all customers. To give or remove credits, open the customer."
      />

      <form className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-[1fr_14rem_auto]" role="search">
        <Input name="q" type="search" defaultValue={q} placeholder="Customer name or email" aria-label="Search" />
        <Select name="reason" defaultValue={reason} aria-label="What">
          <option value="all">Everything</option>
          {CREDIT_REASONS.map((r) => (
            <option key={r} value={r}>
              {label(r)}
            </option>
          ))}
        </Select>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="secondary" className="h-10">
            Search
          </Button>
          <a
            href={`/admin/credits/export${query()}`}
            className="inline-flex h-10 items-center rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-surface"
          >
            Download CSV
          </a>
          {q || reason !== "all" ? (
            <Button href="/admin/credits" variant="ghost" className="h-10">
              Clear
            </Button>
          ) : null}
        </div>
      </form>

      {result.items.length === 0 ? (
        <EmptyState title="Nothing here" description={q || reason !== "all" ? "Try another search." : "Credits given, bought and used show up here."} />
      ) : (
        <Table className="mt-4">
          <thead>
            <tr>
              <Th>When</Th>
              <Th>Customer</Th>
              <Th>What</Th>
              <Th>Credits</Th>
              <Th>By</Th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((entry) => (
              <tr key={entry.id}>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(entry.createdAt)}</Td>
                <Td>
                  <Link href={`/admin/customers/${entry.customerId}`} className="font-medium text-ink hover:text-primary-500">
                    {entry.name}
                  </Link>
                  <p className="truncate text-xs text-muted">{entry.email}</p>
                </Td>
                <Td>
                  {label(entry.reason)}
                  {entry.note ? <p className="text-xs text-muted">{entry.note}</p> : null}
                </Td>
                <Td className={entry.amount > 0 ? "font-medium text-success" : "font-medium text-ink"}>{entry.amount > 0 ? `+${entry.amount}` : entry.amount}</Td>
                <Td className="text-muted">{entry.adminEmail ?? "—"}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <Pagination page={result.page} totalPages={result.totalPages} total={result.total} pageSize={result.pageSize} buildHref={(p) => `/admin/credits${query(p)}`} />
    </>
  );
}
