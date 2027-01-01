import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { WIDGET_SCRIPT_URL } from "@/config/site";
import { routes } from "@/constants/routes";
import { HttpError } from "@/lib/admin/auth/errors";
import { billingStatus } from "@/lib/billing";
import { formatMoney } from "@/lib/billing/packs";
import { createMetadata } from "@/lib/seo";
import { getOwnedStore, PAID_PLAN_IDS, storePlans, toPublicStore, type StoreDoc } from "@/lib/stores";
import { dailyUsage, monthUsage, storeScope } from "@/lib/usage";
import { currentUser } from "@/lib/users/session";
import { emailConfigured } from "@/lib/email/mailer";
import { listLeads } from "@/lib/stores/leads";
import { salesNumbers } from "@/lib/stores/sales";
import { ShopperEmails } from "@/components/dashboard/ShopperEmails";
import { SalesAfterTryOn } from "@/components/dashboard/SalesAfterTryOn";
import { StoreSettings } from "@/components/dashboard/StoreSettings";
import { UsageBars } from "@/components/dashboard/UsageBars";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = createMetadata({
  title: "Store",
  description: "Your Tryonclick store: key, setup line and numbers.",
  path: routes.dashboard,
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function StorePage({ params, searchParams }: PageProps<"/dashboard/stores/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const user = await currentUser();
  if (!user) redirect(`${routes.signIn}?next=${encodeURIComponent(routes.dashboardStore(id))}`);

  let store: StoreDoc;
  try {
    store = await getOwnedStore(user._id, id);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  }

  const scope = storeScope(store._id.toHexString());
  const emailQuery = typeof query.q === "string" ? query.q.slice(0, 80) : "";
  const [days, month, sales, emails] = await Promise.all([dailyUsage(scope, 30), monthUsage(scope), salesNumbers(store._id), listLeads(store._id, emailQuery)]);
  const plan = storePlans()[store.plan];
  const today = days.at(-1)?.tryOns ?? 0;
  const last7 = days.slice(-7).reduce((sum, d) => sum + d.tryOns, 0);

  const billing = billingStatus();
  const plans = storePlans();
  const offers = billing.plans
    ? PAID_PLAN_IDS.map((planId) => ({
        id: planId,
        name: plans[planId].name,
        price: `${formatMoney(plans[planId].priceCents)}/month`,
        monthlyTryOns: plans[planId].monthlyTryOns,
      }))
    : [];

  const stats = [
    { label: "Today", value: today },
    { label: "Last 7 days", value: last7 },
    { label: "This month", value: month },
  ];

  return (
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href={routes.dashboard} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          All stores
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">{store.name}</h1>
        <p className="mt-1 text-muted">{store.domains.join(", ")}</p>

        {query.upgraded ? (
          <p role="status" className="mt-6 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-success">
            Thank you. Your plan starts as soon as Stripe confirms the payment, usually within a minute.
          </p>
        ) : null}

        <section aria-labelledby="numbers-title" className="mt-8 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="numbers-title" className="text-lg font-semibold text-ink">
            Try-ons on your store
          </h2>
          <dl className="mt-4 grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl bg-surface p-3">
                <dt className="text-xs text-muted">{stat.label}</dt>
                <dd className="mt-1 text-2xl font-semibold text-ink">{stat.value.toLocaleString("en-US")}</dd>
              </div>
            ))}
          </dl>
          {plan.monthlyTryOns !== null ? (
            <p className="mt-3 text-sm text-muted">
              {month.toLocaleString("en-US")} of {plan.monthlyTryOns.toLocaleString("en-US")} try-ons used this month.
            </p>
          ) : null}
          <div className="mt-6">
            <UsageBars days={days} label="Try-ons per day, last 30 days" />
          </div>
          <p className="mt-3 text-xs text-muted">
            Counts try-ons started through your store key, by day (UTC). Shoppers&apos; photos are never stored here.
          </p>
        </section>

        <SalesAfterTryOn numbers={sales} scriptUrl={WIDGET_SCRIPT_URL} storeKey={store.key} />

        <ShopperEmails
          storeId={store._id.toHexString()}
          leads={emails.leads}
          total={emails.total}
          marketing={emails.marketing}
          query={emailQuery}
          emailOn={emailConfigured()}
        />

        <div className="mt-5">
          <StoreSettings store={toPublicStore(store)} scriptUrl={WIDGET_SCRIPT_URL} plansOpen={billing.plans} offers={offers} />
        </div>
      </div>
    </Container>
  );
}
