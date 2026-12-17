import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { changeCustomerBlock, changeCustomerCredits } from "@/lib/actions/admin-customers";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { customerHistory, getCustomer } from "@/lib/admin/services/customers";
import { creditReasonLabels, MAX_ADMIN_ADJUST } from "@/lib/credits/rules";
import { Forbidden } from "@/components/admin/Forbidden";
import { Alert, Field, Input } from "@/components/admin/form";
import { EmptyState, formatDateTime, PageHeader, Panel, StatCard, Table, Td, Th } from "@/components/admin/primitives";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Customer" };

const NOTICES: Record<string, { tone: "success" | "error"; text: string }> = {
  added: { tone: "success", text: "Credits added." },
  removed: { tone: "success", text: "Credits removed." },
  not_enough: { tone: "error", text: "Nothing changed: the customer has fewer credits than that." },
  amount: { tone: "error", text: `Enter a whole number from 1 to ${MAX_ADMIN_ADJUST}.` },
  blocked: { tone: "success", text: "Customer blocked and signed out everywhere." },
  unblocked: { tone: "success", text: "Customer unblocked. They can sign in again." },
};

export default async function CustomerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "customers.view")) return <Forbidden permission="customers.view" />;
  const customer = await getCustomer((await params).id);
  if (!customer) notFound();
  const history = await customerHistory(customer.id);
  const canManage = hasPermission(admin, "customers.manage");
  const notice = NOTICES[(await searchParams).notice ?? ""];
  const blocked = customer.status === "blocked";

  return (
    <>
      <PageHeader title={customer.name} description={`${customer.email} · joined ${formatDateTime(customer.createdAt)}${blocked ? " · blocked" : ""}`} />
      <p className="-mt-2 mb-4 text-sm">
        <Link href="/admin/customers" className="font-medium text-primary-500 hover:underline">
          ← All customers
        </Link>
      </p>
      {notice ? (
        <Alert tone={notice.tone} className="mb-4">
          {notice.text}
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Credits left" value={customer.credits} />
        <StatCard label="Credits used" value={customer.used} hint="The free try-ons without an account are not counted here" />
        <StatCard label="Credits bought" value={customer.bought} />
      </div>

      {canManage ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Panel title="Give or remove credits" className="lg:col-span-2">
            <form action={changeCustomerCredits} className="grid gap-4 sm:grid-cols-[8rem_1fr]">
              <input type="hidden" name="id" value={customer.id} />
              <input type="hidden" name="ref" value={randomUUID()} />
              <Field label="Credits" htmlFor="amount">
                <Input id="amount" name="amount" type="number" min={1} max={MAX_ADMIN_ADJUST} step={1} required />
              </Field>
              <Field label="Reason" htmlFor="note" optional hint="Only your team sees this.">
                <Input id="note" name="note" maxLength={200} placeholder="For example: sorry for a bad picture" />
              </Field>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button type="submit" name="direction" value="add">
                  Add credits
                </Button>
                <Button type="submit" name="direction" value="remove" variant="secondary">
                  Remove credits
                </Button>
              </div>
            </form>
          </Panel>
          <Panel title={blocked ? "Blocked" : "Block customer"}>
            <p className="text-sm text-muted">
              {blocked ? "They cannot sign in or use their credits." : "Signs them out and stops them signing in. Their credits are kept."}
            </p>
            <form action={changeCustomerBlock} className="mt-3">
              <input type="hidden" name="id" value={customer.id} />
              <input type="hidden" name="blocked" value={blocked ? "no" : "yes"} />
              <Button type="submit" variant="secondary" size="sm">
                {blocked ? "Unblock" : "Block this customer"}
              </Button>
            </form>
          </Panel>
        </div>
      ) : null}

      <h2 className="mt-8 text-lg font-semibold text-ink">Credit history</h2>
      {history.length === 0 ? (
        <EmptyState title="Nothing yet" description="Credits given, bought and used show up here." />
      ) : (
        <Table className="mt-3">
          <thead>
            <tr>
              <Th>When</Th>
              <Th>What</Th>
              <Th>Credits</Th>
              <Th>By</Th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry) => (
              <tr key={entry.id}>
                <Td className="whitespace-nowrap text-muted">{formatDateTime(entry.createdAt)}</Td>
                <Td>
                  {entry.reason === "admin_adjust" ? "Changed by your team" : creditReasonLabels[entry.reason]}
                  {entry.note ? <p className="text-xs text-muted">{entry.note}</p> : null}
                </Td>
                <Td className={entry.amount > 0 ? "font-medium text-success" : "font-medium text-ink"}>{entry.amount > 0 ? `+${entry.amount}` : entry.amount}</Td>
                <Td className="text-muted">{entry.adminEmail ?? "—"}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
