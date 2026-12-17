import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { listStores, storePlans, STORE_LIMITS } from "@/lib/stores";
import { monthUsage, storeScope } from "@/lib/usage";
import { currentUser } from "@/lib/users/session";
import { NewStoreForm } from "@/components/dashboard/NewStoreForm";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = createMetadata({
  title: "Store dashboard",
  description: "Your Tryonclick stores, keys and try-on numbers.",
  path: routes.dashboard,
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect(`${routes.signIn}?next=${encodeURIComponent(routes.dashboard)}`);

  const stores = await listStores(user._id);
  const plans = storePlans();
  const thisMonth = await Promise.all(stores.map((store) => monthUsage(storeScope(store._id.toHexString()))));

  return (
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Store dashboard</h1>
        <p className="mt-2 text-muted">
          Add your store to get a store key. Put the key in your setup line and you will see how many shoppers try your products on.
        </p>

        {stores.length ? (
          <section aria-labelledby="stores-title" className="mt-8">
            <h2 id="stores-title" className="sr-only">
              Your stores
            </h2>
            <ul className="grid gap-3 [&>*]:min-w-0">
              {stores.map((store, index) => (
                <li key={store._id.toHexString()}>
                  <Link
                    href={routes.dashboardStore(store._id.toHexString())}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 hover:border-primary-500 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-lg font-semibold text-ink">
                        {store.name}
                        {store.status === "paused" ? <span className="ml-2 text-sm font-normal text-muted">(paused)</span> : null}
                      </p>
                      <p className="truncate text-sm text-muted">
                        {store.domains.join(", ")} · {plans[store.plan].name}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 sm:text-right">
                      <div>
                        <p className="text-xl font-semibold text-ink">{thisMonth[index].toLocaleString("en-US")}</p>
                        <p className="text-xs text-muted">try-ons this month</p>
                      </div>
                      <ArrowRight className="size-4 text-muted" aria-hidden="true" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="new-store-title" className="mt-8 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="new-store-title" className="text-lg font-semibold text-ink">
            {stores.length ? "Add another store" : "Add your store"}
          </h2>
          {stores.length >= STORE_LIMITS.storesPerOwner ? (
            <p className="mt-2 text-muted">You have the most stores one account can have ({STORE_LIMITS.storesPerOwner}).</p>
          ) : (
            <div className="mt-4">
              <NewStoreForm />
            </div>
          )}
        </section>

        <section aria-labelledby="api-title" className="mt-5 flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 id="api-title" className="text-lg font-semibold text-ink">
              Are you a developer?
            </h2>
            <p className="mt-1 text-[15px] text-muted">Make try-ons and size suggestions from your own code.</p>
          </div>
          <Button href={routes.dashboardDevelopers} variant="secondary" className="shrink-0">
            API keys
          </Button>
        </section>

        <p className="mt-6 text-sm text-muted">
          No store account is needed to try the button: the <Link href={routes.install} className="text-primary-500 underline underline-offset-2">install page</Link> works
          without one. A store key adds your numbers and, later, paid plans.
        </p>
      </div>
    </Container>
  );
}
