import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { CUSTOMER_SHOW, customerStats, listCustomers, readShow } from "@/lib/admin/services/customers";
import { emailAutomationCached } from "@/lib/email/automation";
import { Forbidden } from "@/components/admin/Forbidden";
import { Alert, Input, Select } from "@/components/admin/form";
import { EmptyState, formatDateTime, PageHeader, Pagination, StatCard, StatusPill, Table, Td, Th } from "@/components/admin/primitives";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "customers.view")) return <Forbidden permission="customers.view" />;
  const raw = await searchParams;
  const q = (raw.q ?? "").trim().slice(0, 120);
  const page = Math.max(1, Number.parseInt(raw.page ?? "1", 10) || 1);
  const show = readShow(raw.show);
  const { lowCreditsAt } = await emailAutomationCached();
  const [result, stats] = await Promise.all([listCustomers({ q, page, pageSize: 25, show, lowAt: lowCreditsAt }), customerStats()]);
  const query = (p?: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (show !== "all") params.set("show", show);
    if (p && p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  };
  const buildHref = (p: number) => `/admin/customers${query(p)}`;

  return (
    <>
      <PageHeader title="Customers" description="People who signed in on the website, and their try-on credits. Open one to give or remove credits." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Accounts" value={stats.total} hint={`${stats.today} today · ${stats.week} in the last 7 days`} />
        <StatCard label="Got 10 free credits" value={stats.bonusAccounts} hint={`${stats.bonusCredits} welcome credits given`} />
        <StatCard label="Credits used on try-ons" value={stats.creditsUsed} hint={`${stats.creditsUsedWeek} in the last 7 days`} />
        <StatCard label="Signed in this week" value={stats.activeWeek} hint="Last sign-in within 7 days" />
      </div>

      {raw.notice === "missing" ? (
        <Alert tone="error" className="mb-4">
          That customer no longer exists.
        </Alert>
      ) : null}

      <form className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-[1fr_14rem_auto]" role="search">
        <Input name="q" type="search" defaultValue={q} placeholder="Search name or email" aria-label="Search" />
        <Select name="show" defaultValue={show} aria-label="Show">
          {CUSTOMER_SHOW.map((option) => (
            <option key={option.value} value={option.value}>
              {option.value === "low" ? `Running low (${lowCreditsAt} or fewer)` : option.label}
            </option>
          ))}
        </Select>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="secondary" className="h-10">
            Search
          </Button>
          {/* A plain link: the browser downloads the file. */}
          <a
            href={`/admin/customers/export${query()}`}
            className="inline-flex h-10 items-center rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-surface"
          >
            Download CSV
          </a>
          {q || show !== "all" ? (
            <Button href="/admin/customers" variant="ghost" className="h-10">
              Clear
            </Button>
          ) : null}
        </div>
      </form>

      {result.items.length === 0 ? (
        <EmptyState title={q ? "No match" : "No customers yet"} description={q ? "Try another name or email." : "People show up here after they sign in with Google."} />
      ) : (
        <Table className="mt-4">
          <thead>
            <tr>
              <Th>Customer</Th>
              <Th>Welcome credits</Th>
              <Th>Credits left</Th>
              <Th>Used</Th>
              <Th>Bought</Th>
              <Th>Status</Th>
              <Th>Joined</Th>
              <Th>Last sign-in</Th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((customer) => (
              <tr key={customer.id}>
                <Td>
                  <Link href={`/admin/customers/${customer.id}`} className="font-medium text-ink hover:text-primary-500">
                    {customer.name}
                  </Link>
                  <p className="truncate text-xs text-muted">{customer.email}</p>
                </Td>
                <Td className={customer.gotBonus ? "text-success" : "text-muted"}>{customer.gotBonus ? "Yes" : "No"}</Td>
                <Td className={customer.credits === 0 ? "font-semibold text-error" : "font-semibold text-ink"}>{customer.credits}</Td>
                <Td className="text-muted">{customer.used}</Td>
                <Td className="text-muted">{customer.bought}</Td>
                <Td>{customer.status === "active" ? <StatusPill status="active" /> : <span className="text-sm font-medium text-error">Blocked</span>}</Td>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(customer.createdAt)}</Td>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(customer.lastLoginAt)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <Pagination page={result.page} totalPages={result.totalPages} total={result.total} pageSize={result.pageSize} buildHref={buildHref} />
    </>
  );
}
