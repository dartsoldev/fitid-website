import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { routes } from "@/constants/routes";
import { API_LIMITS, apiScope, listApiKeys } from "@/lib/developer";
import { createMetadata } from "@/lib/seo";
import { dailyUsage, monthUsage } from "@/lib/usage";
import { currentUser } from "@/lib/users/session";
import { UsageBars } from "@/components/dashboard/UsageBars";
import { ApiKeys } from "@/components/developers/ApiKeys";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = createMetadata({
  title: "API keys",
  description: "Your Tryonclick API keys and usage.",
  path: routes.dashboardDevelopers,
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function DeveloperDashboardPage() {
  const user = await currentUser();
  if (!user) redirect(`${routes.signIn}?next=${encodeURIComponent(routes.dashboardDevelopers)}`);

  const scope = apiScope(user._id.toHexString());
  const [keys, days, month] = await Promise.all([listApiKeys(user._id), dailyUsage(scope, 30), monthUsage(scope)]);
  const stats = [
    { label: "Credits left", value: Math.max(0, user.credits ?? 0) },
    { label: "Pictures today", value: days.at(-1)?.tryOns ?? 0 },
    { label: "This month", value: month },
  ];

  return (
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href={routes.dashboard} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Dashboard
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">API keys</h1>
        <p className="mt-2 text-muted">
          Use Tryonclick from your own code. Start with a free test key, then switch to a live key.{" "}
          <Link href={routes.developers} className="text-primary-500 underline underline-offset-2">
            Read the API guide
          </Link>
        </p>

        <section aria-labelledby="keys-title" className="mt-8 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="keys-title" className="text-lg font-semibold text-ink">
            Your keys
          </h2>
          <p className="mb-4 mt-1 text-[15px] text-muted">A key works like a password. Anyone who has your live key can use your credits.</p>
          <ApiKeys initial={keys} max={API_LIMITS.keysPerUser} />
        </section>

        <section aria-labelledby="usage-title" className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="usage-title" className="text-lg font-semibold text-ink">
            Live pictures
          </h2>
          <dl className="mt-4 grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl bg-surface p-3">
                <dt className="text-xs text-muted">{stat.label}</dt>
                <dd className="mt-1 text-2xl font-semibold text-ink">{stat.value.toLocaleString("en-US")}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <UsageBars days={days} label="Live API pictures per day, last 30 days" />
          </div>
          <p className="mt-3 text-sm text-muted">
            One live picture uses one credit. A failed picture gives it back when you check its status.{" "}
            <Link href={routes.credits} className="text-primary-500 underline underline-offset-2">
              See credit packs
            </Link>
          </p>
        </section>
      </div>
    </Container>
  );
}
