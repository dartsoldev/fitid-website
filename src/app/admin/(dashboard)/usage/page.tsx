import type { Metadata } from "next";
import { ObjectId } from "mongodb";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { collections, getDb } from "@/lib/db/mongo";
import { TRYON_LIMITS } from "@/lib/tryon/server";
import { ALL_SCOPE, dailyUsage, topStoresToday } from "@/lib/usage";
import { Forbidden } from "@/components/admin/Forbidden";
import { EmptyState, PageHeader, Table, Td, Th } from "@/components/admin/primitives";
import { UsageBars } from "@/components/dashboard/UsageBars";

export const metadata: Metadata = { title: "Try-on usage" };
export const dynamic = "force-dynamic";

/** GPU spend at a glance: today's try-ons against the daily cap, the last 30 days, and the busiest stores. */
export default async function UsagePage() {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "dashboard.view")) return <Forbidden permission="dashboard.view" />;

  const db = await getDb();
  const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));
  const [days, top, storeCount, accountCount, bought] = await Promise.all([
    dailyUsage(ALL_SCOPE, 30),
    topStoresToday(10),
    db.collection(collections.stores).countDocuments(),
    db.collection(collections.users).countDocuments(),
    db
      .collection(collections.creditLedger)
      .aggregate<{ total: number }>([{ $match: { reason: "purchase", createdAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: "$amount" } } }])
      .toArray(),
  ]);
  const names = new Map(
    (
      await db
        .collection<{ _id: ObjectId; name: string; domains: string[] }>(collections.stores)
        .find({ _id: { $in: top.map((t) => new ObjectId(t.storeId)) } }, { projection: { name: 1, domains: 1 } })
        .toArray()
    ).map((s) => [s._id.toHexString(), `${s.name} (${s.domains[0] ?? ""})`]),
  );

  const cap = TRYON_LIMITS.global.limit;
  const today = days.at(-1)?.tryOns ?? 0;
  const share = Math.min(100, Math.round((today / cap) * 100));

  const tiles = [
    { label: "Try-ons today (UTC)", value: today.toLocaleString("en-US") },
    { label: "Daily cap", value: cap.toLocaleString("en-US") },
    { label: "Stores", value: storeCount.toLocaleString("en-US") },
    { label: "Shopper accounts", value: accountCount.toLocaleString("en-US") },
    { label: "Credits bought this month", value: (bought[0]?.total ?? 0).toLocaleString("en-US") },
  ];

  return (
    <>
      <PageHeader title="Try-on usage" description="How many pictures the AI server makes, against the daily limit that keeps GPU costs in check." />

      <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl border border-line bg-white p-4">
            <dt className="text-xs text-muted">{tile.label}</dt>
            <dd className="mt-1 text-2xl font-semibold text-ink">{tile.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <h2 className="text-base font-semibold text-ink">Today against the cap</h2>
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-surface" role="img" aria-label={`${share}% of the daily cap used`}>
          <div className={share >= 90 ? "h-full bg-error" : share >= 70 ? "h-full bg-amber-500" : "h-full bg-primary-500"} style={{ width: `${share}%` }} />
        </div>
        <p className="mt-2 text-sm text-muted">
          {share}% used. When the cap is reached, new try-ons are refused with a friendly message until the oldest ones in the last 24 hours drop
          out; credits are never taken for a refused try-on. The cap counts every picture over a rolling 24 hours (background colour pictures
          too), so it can differ slightly from the calendar-day number above.
        </p>
        <p className="mt-2 text-sm text-muted">
          To change it, set <code className="rounded bg-surface px-1">TRYON_DEMO_GLOBAL_PER_DAY</code> in the hosting settings (Vercel) and redeploy.
        </p>
      </section>

      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <h2 className="text-base font-semibold text-ink">Last 30 days</h2>
        <div className="mt-4">
          <UsageBars days={days} label="All try-ons per day, last 30 days" />
        </div>
        <p className="mt-2 text-xs text-muted">Counting started when this page was added; earlier days show 0.</p>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-base font-semibold text-ink">Busiest stores today</h2>
        {top.length ? (
          <Table>
            <thead>
              <tr>
                <Th>Store</Th>
                <Th>Try-ons today</Th>
              </tr>
            </thead>
            <tbody>
              {top.map((row) => (
                <tr key={row.storeId}>
                  <Td>{names.get(row.storeId) ?? row.storeId}</Td>
                  <Td>{row.tryOns.toLocaleString("en-US")}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState title="No store try-ons today" description="Try-ons made through a store key appear here." />
        )}
      </section>
    </>
  );
}
