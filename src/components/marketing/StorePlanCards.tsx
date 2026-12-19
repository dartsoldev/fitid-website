import { Check } from "lucide-react";
import { BOOK_DEMO_URL } from "@/constants/booking";
import { storePlanFeatures } from "@/constants/pricing";
import { routes } from "@/constants/routes";
import { formatMoney } from "@/lib/billing/packs";
import { PAID_PLAN_IDS, storePlans } from "@/lib/stores/rules";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

/** The free plan and the three paid store plans. Prices come from lib/stores/rules.ts. */
export function StorePlanCards({ className }: { className?: string }) {
  const plans = storePlans();
  return (
    <ul className={cn("grid gap-4 md:grid-cols-2 xl:grid-cols-4", className)}>
      {(["early_access", ...PAID_PLAN_IDS] as const).map((id) => {
        const plan = plans[id];
        const { intro, features } = storePlanFeatures[id];
        const dark = Boolean(plan.popular);
        const soft = dark ? "text-white/70" : "text-muted";
        return (
          <li key={id} className={cn("flex flex-col rounded-3xl border p-6 sm:p-7", dark ? "border-ink bg-ink text-white shadow-float" : "border-line bg-white text-ink")}>
            <div className="flex min-h-7 items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">{plan.paid ? plan.name : "Early access"}</h3>
              {dark ? <span className="rounded-full bg-primary-500 px-2.5 py-1 text-xs font-semibold text-white">Most popular</span> : null}
            </div>
            <p className="mt-5 flex items-baseline gap-1.5">
              <span className="text-[2.75rem] font-semibold leading-none tracking-tight">{formatMoney(plan.priceCents)}</span>
              {plan.paid ? <span className={cn("text-sm", soft)}>/month</span> : null}
            </p>
            <p className="mt-4 text-[15px] font-medium">{plan.monthlyTryOns ? `${plan.monthlyTryOns.toLocaleString("en-US")} try-ons / month` : "No monthly limit for your store"}</p>
            <p className={cn("mt-1 text-sm", soft)}>{plan.paid ? `+ $${(plan.extraCents / 100).toFixed(2)} per extra try-on` : "No card needed"}</p>
            <div className="mt-6">
              {plan.paid ? (
                // Not on sale yet, so the button leads to a conversation instead of a checkout.
                <Button href={BOOK_DEMO_URL} variant={dark ? "primary" : "secondary"} fullWidth>
                  Book a demo
                </Button>
              ) : (
                <Button href={routes.install} fullWidth>
                  Start free
                </Button>
              )}
              <p className={cn("mt-2 text-center text-xs", soft)}>{plan.paid ? "Not on sale yet" : "Available now"}</p>
            </div>
            <div className={cn("mt-5 border-t pt-5", dark ? "border-white/15" : "border-line")}>
              {intro ? <p className={cn("mb-3 text-sm", soft)}>{intro}</p> : null}
              <ul className="space-y-2.5 text-[15px]">
                {features.map((feature) => (
                  <li key={feature.text} className="flex items-start gap-2.5">
                    <Check className={cn("mt-1 size-4 shrink-0", feature.planned ? (dark ? "text-white/40" : "text-muted/60") : dark ? "text-primary-300" : "text-primary-500")} aria-hidden="true" strokeWidth={2.5} />
                    <span>
                      {feature.text}
                      {feature.planned ? (
                        <span className={cn("ml-2 whitespace-nowrap rounded-full px-2 py-0.5 text-xs", dark ? "bg-white/10 text-white/80" : "bg-surface text-muted ring-1 ring-line")}>Planned</span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
