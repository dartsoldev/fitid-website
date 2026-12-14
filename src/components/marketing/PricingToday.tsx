import { Check } from "lucide-react";
import { pricingToday } from "@/constants/pricing";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface PricingTodayProps {
  /** Heading level for each card title, so the page outline stays correct. */
  cardHeading?: "h3" | "h2";
  className?: string;
}

/** Three cards: what shoppers pay, what stores pay, and paid plans (not yet). */
export function PricingToday({ cardHeading: Heading = "h3", className }: PricingTodayProps) {
  return (
    <ul className={cn("grid gap-5 md:grid-cols-3", className)}>
      {pricingToday.map((item) => {
        const now = item.status === "now";
        return (
          <li
            key={item.id}
            className={cn(
              "flex flex-col rounded-2xl border bg-white p-6 sm:p-7",
              item.id === "stores" ? "border-primary-500 ring-1 ring-primary-500" : "border-line",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <Heading className="text-lg font-semibold text-ink">{item.who}</Heading>
              <Badge tone={now ? "success" : "neutral"}>{now ? "Available now" : "Coming later"}</Badge>
            </div>
            <p className={cn("mt-4 text-2xl font-semibold tracking-tight", now ? "text-ink" : "text-muted")}>
              {item.price}
            </p>
            <ul className="mt-5 space-y-2.5 text-[15px] text-ink">
              {item.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check className="mt-1 size-4 shrink-0 text-primary-500" aria-hidden="true" strokeWidth={2.5} />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-7">
              <Button href={item.cta.href} variant={item.id === "stores" ? "primary" : "secondary"} fullWidth>
                {item.cta.label}
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
